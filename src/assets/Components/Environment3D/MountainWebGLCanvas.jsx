import React, { useEffect, useRef } from 'react'
import darkMountainUrl from '../../Images/dark-mountain.jpg'
import lightMountainUrl from '../../Images/light-mountain.jpg'
import { envMotionState, getPerformanceProfile, subscribeEnvMotion } from './webglSupport.js'

const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;

void main() {
    // Fullscreen triangle (no vertex buffers required)
    vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uDarkTex;
uniform sampler2D uLightTex;
uniform vec2 uResolution;
uniform vec2 uTexAspect;      // (darkAspect, lightAspect)
uniform vec2 uPointer;        // damped pointer in [-1, 1]
uniform float uScroll;        // page scroll progress in [0, 1]
uniform float uThemeMix;      // smooth transition 0.0 = Dark Mountain, 1.0 = Light Mountain
uniform float uTime;
uniform float uReducedMotion;

in vec2 vUv;
out vec4 fragColor;

// Scrolltide 32-bit integer hashing & smooth noise (zero float-hash seam artifacts)
uint st_mix(uint x) {
    x ^= x >> 16; x *= 0x7feb352du;
    x ^= x >> 15; x *= 0x846ca68bu;
    x ^= x >> 16;
    return x;
}

uint st_hash(ivec3 c) {
    uvec3 u = uvec3(c);
    return st_mix(u.x * 0x8da6b343u ^ st_mix(u.y * 0xd8163841u ^ st_mix(u.z * 0xcb1ab31fu ^ 0x517cc1b7u)));
}

float st_rand(ivec3 c) {
    return float(st_hash(c) >> 8) * (1.0 / 16777216.0);
}

float st_noise2(vec2 p) {
    ivec2 i = ivec2(floor(p));
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    float a = st_rand(ivec3(i.x,     i.y,     0));
    float b = st_rand(ivec3(i.x + 1, i.y,     0));
    float c = st_rand(ivec3(i.x,     i.y + 1, 0));
    float d = st_rand(ivec3(i.x + 1, i.y + 1, 0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float st_fbm(vec2 p) {
    float sum = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
        sum += amp * st_noise2(p);
        p = rot * p * 2.04 + vec2(11.3, 5.7);
        amp *= 0.48;
    }
    return sum;
}

// Compute cover UV with a subtle safe zoom margin so parallax & scroll never expose texture edges
vec2 coverUv(vec2 screenUv, float screenAspect, float texAspect, float zoom, vec2 panOffset) {
    vec2 uv = screenUv - 0.5;
    if (screenAspect > texAspect) {
        uv.y *= texAspect / screenAspect;
    } else {
        uv.x *= screenAspect / texAspect;
    }
    uv /= zoom;
    uv += 0.5 + panOffset;
    return uv;
}

// Anatomical 2.5D depth field for Dark Monochrome Alpine Range (0 = far night sky, 1 = foreground switchback ridge)
float darkDepthField(vec2 uv) {
    // Jagged multi-peak alpine skyline: towering main summit (x≈0.655), central crest (x≈0.485), left peaks (x≈0.225), right ridge (x≈0.86)
    float mainSummit   = 0.65 - abs(uv.x - 0.655) * 0.58 - pow(abs(uv.x - 0.655), 1.6) * 0.14;
    float centerPeak   = 0.61 - abs(uv.x - 0.485) * 0.55;
    float leftCrest    = 0.63 - abs(uv.x - 0.225) * 0.42;
    float farLeftSlope = 0.62 - max(0.0, uv.x - 0.04) * 0.28;
    float rightRidge   = 0.55 - abs(uv.x - 0.86) * 0.36;
    float horizonY = clamp(
        max(max(max(mainSummit, centerPeak), max(leftCrest, farLeftSlope)), rightRidge),
        0.50,
        0.66
    );

    // Sky behind the jagged alpine horizon stays distant so peaks glide naturally over the starry sky
    float skyMask = smoothstep(horizonY + 0.04, horizonY - 0.03, uv.y);
    float massifDepth = mix(0.34, 0.68, clamp((horizonY - uv.y) / max(0.22, horizonY), 0.0, 1.0));

    // Prominent foreground switchback road ridge sweeping across lower-center & lower-right
    float roadRidgeY = 0.415 - abs(uv.x - 0.54) * 0.22 + 0.04 * smoothstep(0.65, 0.95, uv.x);
    float foreRidgeMask = smoothstep(roadRidgeY + 0.055, roadRidgeY - 0.045, uv.y);
    float deepValleyMask = smoothstep(0.22, 0.04, uv.y);

    float depth = mix(0.04, massifDepth, skyMask);
    depth = mix(depth, 0.84, foreRidgeMask * 0.55);
    depth = mix(depth, 0.98, deepValleyMask * 0.65);
    return clamp(depth, 0.04, 1.0);
}

// Anatomical 2.5D depth field for Light Alpine Pyramid Peak (0 = far sky, 1 = snowy foreground hills)
float lightDepthField(vec2 uv) {
    // Central soaring pyramid summit + right-midground snowy ridges
    float pyramid = 0.80 - abs(uv.x - 0.515) * 1.38;
    float rightRidge = 0.47 - abs(uv.x - 0.67) * 0.65;
    float leftMistSlope = 0.42 - abs(uv.x - 0.22) * 0.45;
    float horizonY = clamp(max(max(pyramid, rightRidge), leftMistSlope), 0.28, 0.81);

    float mountainMask = smoothstep(horizonY + 0.04, horizonY - 0.035, uv.y);
    float peakDepth = mix(0.42, 0.66, clamp((horizonY - uv.y) / max(0.2, horizonY), 0.0, 1.0));

    // Mid-ground snow ridge & billowing cloud sea
    float ridgeBoost = smoothstep(0.50, 0.30, uv.y) * smoothstep(0.44, 0.62, uv.x) * 0.16;

    // Rolling frosted foreground hills higher on bottom-left & bottom-right
    float hillCurve = 0.15 + 0.095 * cos((uv.x - 0.08) * 3.8) * 0.5 + 0.075 * smoothstep(0.52, 0.82, uv.x);
    float foreHillMask = smoothstep(hillCurve + 0.06, hillCurve - 0.04, uv.y);

    float depth = mix(0.04, peakDepth + ridgeBoost, mountainMask);
    depth = mix(depth, 0.98, foreHillMask * 0.85);
    return clamp(depth, 0.04, 1.0);
}

// 4-step iterative relief parallax mapping for convincing 3D foreground-over-background separation
vec2 parallaxUvDark(vec2 baseUv, vec2 shift) {
    vec2 uv = baseUv;
    for (int i = 0; i < 4; i++) {
        float d = darkDepthField(uv);
        uv = baseUv - shift * (d - 0.42);
    }
    return clamp(uv, vec2(0.002), vec2(0.998));
}

vec2 parallaxUvLight(vec2 baseUv, vec2 shift) {
    vec2 uv = baseUv;
    for (int i = 0; i < 4; i++) {
        float d = lightDepthField(uv);
        uv = baseUv - shift * (d - 0.42);
    }
    return clamp(uv, vec2(0.002), vec2(0.998));
}

void main() {
    float screenAspect = uResolution.x / max(1.0, uResolution.y);
    float t = clamp(uThemeMix, 0.0, 1.0);
    float smoothT = t * t * (3.0 - 2.0 * t);
    float transBell = sin(smoothT * 3.14159265);
    float animScale = 1.0 - uReducedMotion;

    // Gentle scroll choreography + subtle transition elevation breathing
    float scrollZoom = 1.055 + uScroll * 0.065;
    float darkZoom  = scrollZoom + smoothT * 0.045;
    float lightZoom = scrollZoom + (1.0 - smoothT) * 0.055;

    // Slight vertical elevation glide on scroll + subtle vertical handoff during theme transition
    vec2 darkPan  = vec2(0.0, -0.015 + uScroll * 0.022 + smoothT * 0.028);
    vec2 lightPan = vec2(0.0, -0.010 + uScroll * 0.026 - (1.0 - smoothT) * 0.032);

    // Damped mouse + scroll 2.5D parallax shift vector
    vec2 parallaxShift = vec2(
        uPointer.x * 0.026,
        -uPointer.y * 0.016 - uScroll * 0.014
    ) * animScale;

    // --- 1. Sample Dark Monochrome Mountain (with 2.5D relief parallax + live drifting wisps) ---
    vec2 darkBase = coverUv(vUv, screenAspect, uTexAspect.x, darkZoom, darkPan);
    vec2 darkUv = parallaxUvDark(darkBase, parallaxShift);
    vec3 darkCol = texture(uDarkTex, darkUv).rgb;

    // Keep dark mode authentically monochrome & add subtle live atmospheric high-altitude cloud wisps
    float darkLuma = dot(darkCol, vec3(0.299, 0.587, 0.114));
    darkCol = vec3(darkLuma);

    // Whisper-soft horizontal monochrome cloud streaks drifting slowly along the alpine ridgeline
    float wispBand = exp(-pow((darkUv.y - 0.58) / 0.085, 2.0));
    float wispNoise = st_fbm(vec2(darkUv.x * 2.8 - uTime * 0.014 * animScale, darkUv.y * 16.0));
    float wispMask = smoothstep(0.45, 0.82, wispNoise) * wispBand * (1.0 - smoothstep(0.18, 0.55, darkLuma));
    darkCol += vec3(0.055) * wispMask;

    // Subtle dynamic moonlight summit rim breath as pointer glides across the main peak
    float summitSpot = exp(-dot((darkUv - vec2(0.655, 0.61)) * vec2(2.4, 3.8), (darkUv - vec2(0.655, 0.61)) * vec2(2.4, 3.8)));
    darkCol += vec3(0.055) * summitSpot * darkLuma * (0.5 + 0.5 * uPointer.x * animScale);

    // --- 2. Sample Light White Alpine Peak (with 2.5D relief parallax + living sea of clouds) ---
    vec2 lightBase = coverUv(vUv, screenAspect, uTexAspect.y, lightZoom, lightPan);
    vec2 lightUv = parallaxUvLight(lightBase, parallaxShift * 1.15);
    vec3 lightCol = texture(uLightTex, lightUv).rgb;

    // Soft billowing alpine cloud mist drifting smoothly across the mid-valley band around the pyramid base
    float cloudBand = exp(-pow((lightUv.y - 0.30) / 0.145, 2.0));
    float cloudFlow1 = st_fbm(vec2(lightUv.x * 3.1 - uTime * 0.016 * animScale, lightUv.y * 5.2 + 1.4));
    float cloudFlow2 = st_fbm(vec2(lightUv.x * 5.4 - uTime * 0.025 * animScale, lightUv.y * 8.0 + 7.2));
    float cloudVeil = smoothstep(0.36, 0.78, cloudFlow1 * 0.65 + cloudFlow2 * 0.35) * cloudBand;
    // Keep the dramatic dark-rock central peak facets crisp while clouds curl gently across the valley floor
    float peakProtect = 1.0 - exp(-dot((lightUv - vec2(0.515, 0.56)) * vec2(4.2, 3.0), (lightUv - vec2(0.515, 0.56)) * vec2(4.2, 3.0))) * 0.68;
    lightCol = mix(lightCol, vec3(0.958, 0.970, 0.988), cloudVeil * 0.28 * peakProtect);

    // Subtle upper-sky daylight air shimmer tied to pointer
    float skyGlow = smoothstep(0.45, 0.98, lightUv.y) * exp(-pow(lightUv.x - (0.38 - uPointer.x * 0.08 * animScale), 2.0) * 1.6);
    lightCol = mix(lightCol, vec3(0.94, 0.96, 0.99), skyGlow * 0.08);

    // --- 3. Seamless Cinematic Atmospheric Cloud-Mist Transition between Dark & Light Mountains ---
    // Combines organic rising/descending horizon progression with billowing integer-hash cloud noise
    float transNoise = st_fbm(vec2(vUv.x * 3.4 - uTime * 0.02 * animScale, vUv.y * 2.6 + 3.1));
    // Vertical + radial sweep from the mountain crest outward so the transition feels like mountain weather clearing
    float sweepField = (1.0 - vUv.y) * 0.38 + abs(vUv.x - 0.5) * 0.16 + transNoise * 0.46;
    float edgeSoftness = 0.36;
    float mask = smoothstep(sweepField - edgeSoftness, sweepField + edgeSoftness, smoothT * (1.0 + edgeSoftness * 1.45) - edgeSoftness * 0.25);

    vec3 col = mix(darkCol, lightCol, mask);

    // Soft luminous atmospheric mist bloom right along the moving transition boundary (no sudden cut or flash)
    float boundaryGlow = 4.0 * mask * (1.0 - mask) * transBell;
    vec3 transitionMistCol = mix(vec3(0.24, 0.26, 0.30), vec3(0.84, 0.88, 0.94), smoothT);
    col = mix(col, transitionMistCol, boundaryGlow * 0.42);

    // Scrolltide film grain + 1-step triangular dither to keep dark obsidian sky & periwinkle sky banding-free
    float frameSeed = floor(uTime * 12.0 * animScale);
    ivec3 cell = ivec3(ivec2(gl_FragCoord.xy), int(frameSeed));
    float grainAmp = mix(0.016, 0.008, smoothT);
    float grain = (st_rand(cell) - 0.5) * grainAmp;
    float dither = (st_rand(cell + ivec3(17, 31, 7919)) + st_rand(cell + ivec3(53, 11, 104729)) - 1.0) / 255.0;
    col += grain + dither;

    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

function compileShader(gl, type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(shader)
        gl.deleteShader(shader)
        throw new Error(`WebGL2 shader compile error: ${log}`)
    }
    return shader
}

function createProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    const program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        const log = gl.getProgramInfoLog(program)
        gl.deleteProgram(program)
        throw new Error(`WebGL2 program link error: ${log}`)
    }
    return {
        program,
        uDarkTex: gl.getUniformLocation(program, 'uDarkTex'),
        uLightTex: gl.getUniformLocation(program, 'uLightTex'),
        uResolution: gl.getUniformLocation(program, 'uResolution'),
        uTexAspect: gl.getUniformLocation(program, 'uTexAspect'),
        uPointer: gl.getUniformLocation(program, 'uPointer'),
        uScroll: gl.getUniformLocation(program, 'uScroll'),
        uThemeMix: gl.getUniformLocation(program, 'uThemeMix'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uReducedMotion: gl.getUniformLocation(program, 'uReducedMotion'),
    }
}

function createTextureFromImage(gl, image) {
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    return tex
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = src
    })
}

function MountainWebGLCanvas({ isLight, onReady, onContextLost, onFatalError }) {
    const canvasRef = useRef(null)
    const targetIsLightRef = useRef(isLight)
    const onReadyRef = useRef(onReady)
    const onContextLostRef = useRef(onContextLost)
    const onFatalErrorRef = useRef(onFatalError)

    useEffect(() => {
        targetIsLightRef.current = isLight
    }, [isLight])

    useEffect(() => {
        onReadyRef.current = onReady
        onContextLostRef.current = onContextLost
        onFatalErrorRef.current = onFatalError
    }, [onReady, onContextLost, onFatalError])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return undefined

        const gl = canvas.getContext('webgl2', {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: 'high-performance',
        })

        if (!gl) {
            onFatalErrorRef.current?.(new Error('WebGL2 unavailable'))
            return undefined
        }

        const profile = getPerformanceProfile()
        const unsubscribeMotion = subscribeEnvMotion()

        let stopped = false
        let rafId = 0
        let prog = null
        let darkTex = null
        let lightTex = null
        let darkImg = null
        let lightImg = null
        let darkAspect = 16 / 9
        let lightAspect = 16 / 9
        let texturesLoaded = false

        // Persistent smoothly-damped scene values (zero React state per frame)
        let themeMix = targetIsLightRef.current ? 1 : 0
        let ptrX = 0
        let ptrY = 0
        let scrollSmooth = envMotionState.scrollProgress
        let elapsed = 0
        let lastTime = performance.now()

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr)
            const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
            const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
            }
        }

        const initGpuResources = () => {
            prog = createProgram(gl)
            if (darkImg) darkTex = createTextureFromImage(gl, darkImg)
            if (lightImg) lightTex = createTextureFromImage(gl, lightImg)
        }

        const drawFrame = () => {
            if (!prog || !darkTex || !lightTex || gl.isContextLost()) return
            resize()
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.useProgram(prog.program)

            gl.activeTexture(gl.TEXTURE0)
            gl.bindTexture(gl.TEXTURE_2D, darkTex)
            gl.uniform1i(prog.uDarkTex, 0)

            gl.activeTexture(gl.TEXTURE1)
            gl.bindTexture(gl.TEXTURE_2D, lightTex)
            gl.uniform1i(prog.uLightTex, 1)

            gl.uniform2f(prog.uResolution, canvas.width, canvas.height)
            gl.uniform2f(prog.uTexAspect, darkAspect, lightAspect)
            gl.uniform2f(prog.uPointer, ptrX, ptrY)
            gl.uniform1f(prog.uScroll, scrollSmooth)
            gl.uniform1f(prog.uThemeMix, themeMix)
            gl.uniform1f(prog.uTime, elapsed)
            gl.uniform1f(prog.uReducedMotion, envMotionState.reducedMotion ? 1.0 : 0.0)

            gl.drawArrays(gl.TRIANGLES, 0, 3)
        }

        const loop = (now) => {
            rafId = 0
            if (stopped) return
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
            lastTime = now

            if (!document.hidden && texturesLoaded && !gl.isContextLost()) {
                const targetMix = targetIsLightRef.current ? 1 : 0

                if (envMotionState.reducedMotion) {
                    themeMix = targetMix
                    ptrX = 0
                    ptrY = 0
                    scrollSmooth = envMotionState.scrollProgress
                } else {
                    elapsed += dt
                    // Smooth ~1.5s cinematic atmospheric cloud-morph transition
                    const mixEase = 1 - Math.exp(-dt * 2.15)
                    themeMix += (targetMix - themeMix) * mixEase
                    if (Math.abs(themeMix - targetMix) < 0.0005) themeMix = targetMix

                    // Weighted viscous pointer & scroll parallax damping
                    const ptrEase = 1 - Math.exp(-dt * 4.2)
                    ptrX += (envMotionState.pointerX - ptrX) * ptrEase
                    ptrY += (envMotionState.pointerY - ptrY) * ptrEase

                    const scrollEase = 1 - Math.exp(-dt * 6.0)
                    scrollSmooth += (envMotionState.scrollProgress - scrollSmooth) * scrollEase
                }

                drawFrame()
            }

            if (!document.hidden && !stopped) {
                rafId = requestAnimationFrame(loop)
            }
        }

        const startLoop = () => {
            if (!rafId && !stopped && !document.hidden) {
                lastTime = performance.now()
                rafId = requestAnimationFrame(loop)
            }
        }

        const onVisChange = () => {
            if (document.hidden) {
                if (rafId) {
                    cancelAnimationFrame(rafId)
                    rafId = 0
                }
            } else {
                startLoop()
            }
        }

        const onLost = (e) => {
            e.preventDefault()
            onContextLostRef.current?.(true)
        }

        const onRestored = () => {
            try {
                initGpuResources()
                onContextLostRef.current?.(false)
                drawFrame()
                startLoop()
            } catch (err) {
                onFatalErrorRef.current?.(err)
            }
        }

        window.addEventListener('resize', resize, { passive: true })
        document.addEventListener('visibilitychange', onVisChange)
        canvas.addEventListener('webglcontextlost', onLost, false)
        canvas.addEventListener('webglcontextrestored', onRestored, false)

        Promise.all([loadImage(darkMountainUrl), loadImage(lightMountainUrl)])
            .then(([dImg, lImg]) => {
                if (stopped) return
                darkImg = dImg
                lightImg = lImg
                darkAspect = dImg.naturalWidth / Math.max(1, dImg.naturalHeight)
                lightAspect = lImg.naturalWidth / Math.max(1, lImg.naturalHeight)
                initGpuResources()
                texturesLoaded = true
                drawFrame()
                onReadyRef.current?.()
                startLoop()
            })
            .catch((err) => {
                if (!stopped) onFatalErrorRef.current?.(err)
            })

        return () => {
            stopped = true
            if (rafId) cancelAnimationFrame(rafId)
            unsubscribeMotion()
            window.removeEventListener('resize', resize)
            document.removeEventListener('visibilitychange', onVisChange)
            canvas.removeEventListener('webglcontextlost', onLost)
            canvas.removeEventListener('webglcontextrestored', onRestored)
            if (darkTex) gl.deleteTexture(darkTex)
            if (lightTex) gl.deleteTexture(lightTex)
            if (prog?.program) gl.deleteProgram(prog.program)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
        />
    )
}

export default MountainWebGLCanvas

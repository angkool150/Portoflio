import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useTexture } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import acesIdCardImg from '../../Images/aces-id-card.jpg'
import { getPerformanceProfile } from '../Environment3D/webglSupport.js'

extend({ MeshLineGeometry, MeshLineMaterial })

// Card geometry matched to the exact 768x1024 (3:4) aspect ratio of the supplied ACES ID card
const CARD_WIDTH = 1.72
const CARD_HEIGHT = 2.293
const CARD_DEPTH = 0.036
const CARD_RADIUS = 0.088

function createRoundedRectShape(width, height, radius) {
    const x = -width / 2
    const y = -height / 2
    const r = Math.min(radius, width / 2, height / 2)
    const shape = new THREE.Shape()
    shape.moveTo(x + r, y)
    shape.lineTo(x + width - r, y)
    shape.quadraticCurveTo(x + width, y, x + width, y + r)
    shape.lineTo(x + width, y + height - r)
    shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
    shape.lineTo(x + r, y + height)
    shape.quadraticCurveTo(x, y + height, x, y + height - r)
    shape.lineTo(x, y + r)
    shape.quadraticCurveTo(x, y, x + r, y)
    return shape
}

function createNormalizedFaceGeometry(width, height, radius) {
    const shape = createRoundedRectShape(width, height, radius)
    const geo = new THREE.ShapeGeometry(shape, 18)
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i)
        const vy = pos.getY(i)
        uv.setXY(i, (vx + width / 2) / width, (vy + height / 2) / height)
    }
    uv.needsUpdate = true
    return geo
}

// Woven dark charcoal polyester lanyard texture with ACES-orange edge stitching
function createLanyardTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')

    // Deep charcoal woven fabric ground
    ctx.fillStyle = '#151820'
    ctx.fillRect(0, 0, 512, 128)

    // Subtle diagonal twill weave micro-ribs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)'
    ctx.lineWidth = 2
    for (let x = -128; x < 640; x += 10) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + 64, 128)
        ctx.stroke()
    }

    // Crisp ACES orange edge weave piping along top and bottom of the ribbon
    ctx.fillStyle = '#ff6a00'
    ctx.fillRect(0, 8, 512, 7)
    ctx.fillRect(0, 113, 512, 7)

    // Subtle geometric tech chevrons repeating along the center spine
    ctx.strokeStyle = 'rgba(255, 115, 20, 0.32)'
    ctx.lineWidth = 3
    for (let x = 24; x < 512; x += 64) {
        ctx.beginPath()
        ctx.moveTo(x, 48)
        ctx.lineTo(x + 14, 64)
        ctx.lineTo(x, 80)
        ctx.stroke()
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 8
    return tex
}

function CardVisualMesh({ hovered, isLight }) {
    const cardTexture = useTexture(acesIdCardImg, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 16
        tex.needsUpdate = true
    })

    const geometries = useMemo(() => {
        const bodyShape = createRoundedRectShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS)
        const body = new THREE.ExtrudeGeometry(bodyShape, {
            depth: CARD_DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.008,
            bevelSegments: 4,
            curveSegments: 18,
        })
        body.translate(0, 0, -CARD_DEPTH / 2)
        body.computeVertexNormals()

        const cardFace = createNormalizedFaceGeometry(CARD_WIDTH - 0.012, CARD_HEIGHT - 0.012, CARD_RADIUS - 0.006)
        return { body, cardFace }
    }, [])

    useEffect(() => {
        return () => {
            geometries.body.dispose()
            geometries.cardFace.dispose()
        }
    }, [geometries])

    const halfThick = CARD_DEPTH / 2 + 0.009

    return (
        <group>
            {/* Extruded beveled PVC card core (realistic edge thickness & highlights) */}
            <mesh geometry={geometries.body} castShadow receiveShadow>
                <meshPhysicalMaterial
                    color={hovered ? '#ffffff' : '#eef1f5'}
                    roughness={0.3}
                    metalness={0.05}
                    clearcoat={0.75}
                    clearcoatRoughness={0.18}
                    envMapIntensity={isLight ? 0.9 : 1.05}
                />
            </mesh>

            {/* Front Face: Exact supplied ACES ID card image with satin laminated sheen */}
            <mesh geometry={geometries.cardFace} position={[0, 0, halfThick]}>
                <meshPhysicalMaterial
                    map={cardTexture}
                    roughness={0.34}
                    metalness={0.0}
                    clearcoat={0.72}
                    clearcoatRoughness={0.18}
                    reflectivity={0.5}
                    envMapIntensity={isLight ? 0.36 : 0.48}
                />
            </mesh>

            {/* Back Face: Identical ACES ID card image matching the front */}
            <mesh geometry={geometries.cardFace} position={[0, 0, -halfThick]} rotation={[0, Math.PI, 0]}>
                <meshPhysicalMaterial
                    map={cardTexture}
                    roughness={0.34}
                    metalness={0.0}
                    clearcoat={0.72}
                    clearcoatRoughness={0.18}
                    reflectivity={0.5}
                    envMapIntensity={isLight ? 0.36 : 0.48}
                />
            </mesh>

            {/* Top card punch slot recess indicator + metallic lanyard clasp hardware */}
            <group position={[0, CARD_HEIGHT / 2, 0]}>
                {/* Matte dark top card grip collar */}
                <mesh position={[0, 0.01, 0]}>
                    <boxGeometry args={[0.38, 0.11, CARD_DEPTH + 0.042]} />
                    <meshStandardMaterial color="#1f232c" roughness={0.42} metalness={0.35} />
                </mesh>

                {/* Brushed steel clamp jaw */}
                <mesh position={[0, 0.095, 0]}>
                    <boxGeometry args={[0.21, 0.11, 0.082]} />
                    <meshStandardMaterial color="#c4ccd6" roughness={0.22} metalness={0.88} />
                </mesh>

                {/* Swivel barrel & collar */}
                <mesh position={[0, 0.175, 0]}>
                    <cylinderGeometry args={[0.046, 0.056, 0.09, 20]} />
                    <meshStandardMaterial color="#d4dce5" roughness={0.18} metalness={0.92} />
                </mesh>

                {/* Metal D-ring loop connecting card clasp to woven lanyard */}
                <mesh position={[0, 0.255, 0]}>
                    <torusGeometry args={[0.088, 0.018, 12, 28]} />
                    <meshStandardMaterial color="#bcc6d2" roughness={0.2} metalness={0.9} />
                </mesh>

                {/* Dark metal crimp holding woven fabric strap */}
                <mesh position={[0, 0.355, 0]}>
                    <boxGeometry args={[0.21, 0.085, 0.048]} />
                    <meshStandardMaterial color="#252a34" roughness={0.35} metalness={0.75} />
                </mesh>
            </group>
        </group>
    )
}

function PhysicsLanyardBand({ isLight, maxSpeed = 50, minSpeed = 10, onInteractionChange }) {
    const bandRef = useRef()
    const fixedRef = useRef()
    const j1Ref = useRef()
    const j2Ref = useRef()
    const j3Ref = useRef()
    const cardRef = useRef()

    const vec = useMemo(() => new THREE.Vector3(), [])
    const ang = useMemo(() => new THREE.Vector3(), [])
    const rot = useMemo(() => new THREE.Vector3(), [])
    const dir = useMemo(() => new THREE.Vector3(), [])
    const prevDragPos = useRef(new THREE.Vector3())
    const dragVel = useRef(new THREE.Vector3())

    const segmentProps = useMemo(
        () => ({
            type: 'dynamic',
            canSleep: true,
            colliders: false,
            angularDamping: 2.2,
            linearDamping: 2.0,
        }),
        []
    )

    const { width, height } = useThree((state) => state.size)
    const lanyardTexture = useMemo(() => createLanyardTexture(), [])

    useEffect(() => {
        return () => lanyardTexture.dispose()
    }, [lanyardTexture])

    const curve = useMemo(() => {
        const c = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.9, 0),
            new THREE.Vector3(0, 1.7, 0),
            new THREE.Vector3(0, 2.5, 0),
            new THREE.Vector3(0, 3.35, 0),
        ])
        c.curveType = 'chordal'
        return c
    }, [])
    const [dragged, setDragged] = useState(false)
    const [hovered, setHovered] = useState(false)

    // Rope chain from ceiling anchor down to card clasp spherical pivot
    useRopeJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], 0.8])
    useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], 0.8])
    useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], 0.8])
    useSphericalJoint(j3Ref, cardRef, [[0, 0, 0], [0, CARD_HEIGHT / 2 + 0.34, 0]])

    useEffect(() => {
        if (hovered) {
            document.body.style.cursor = dragged ? 'grabbing' : 'grab'
            return () => {
                document.body.style.cursor = 'auto'
            }
        }
        return undefined
    }, [hovered, dragged])

    useEffect(() => {
        if (onInteractionChange) {
            onInteractionChange(Boolean(dragged))
        }
    }, [dragged, onInteractionChange])

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05)

        if (dragged && cardRef.current) {
            vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
            dir.copy(vec).sub(state.camera.position).normalize()
            vec.add(dir.multiplyScalar(state.camera.position.length()))

            ;[cardRef, j1Ref, j2Ref, j3Ref, fixedRef].forEach((ref) => ref.current?.wakeUp())

            const nextX = THREE.MathUtils.clamp(vec.x - dragged.x, -4.4, 4.4)
            const nextY = THREE.MathUtils.clamp(vec.y - dragged.y, -2.6, 2.4)
            const nextZ = THREE.MathUtils.clamp(vec.z - dragged.z, -1.6, 2.0)

            // Track pointer release velocity so letting go preserves natural swinging inertia
            if (dt > 0.0001) {
                dragVel.current.set(
                    THREE.MathUtils.clamp((nextX - prevDragPos.current.x) / dt, -14, 14),
                    THREE.MathUtils.clamp((nextY - prevDragPos.current.y) / dt, -14, 14),
                    THREE.MathUtils.clamp((nextZ - prevDragPos.current.z) / dt, -8, 8)
                )
            }
            prevDragPos.current.set(nextX, nextY, nextZ)

            cardRef.current.setNextKinematicTranslation({ x: nextX, y: nextY, z: nextZ })
        }

        if (fixedRef.current && j1Ref.current && j2Ref.current && j3Ref.current && cardRef.current) {
            // Smoothly damp intermediate joint points to prevent strap jitter during fast drags
            ;[j1Ref, j2Ref].forEach((ref) => {
                if (!ref.current.lerped) {
                    ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
                }
                const clampedDistance = Math.max(
                    0.1,
                    Math.min(1, ref.current.lerped.distanceTo(ref.current.translation()))
                )
                ref.current.lerped.lerp(
                    ref.current.translation(),
                    dt * (minSpeed + clampedDistance * (maxSpeed - minSpeed))
                )
            })

            // Update smooth chordal spline for the woven lanyard strap
            curve.points[0].copy(j3Ref.current.translation())
            curve.points[1].copy(j2Ref.current.lerped)
            curve.points[2].copy(j1Ref.current.lerped)
            curve.points[3].copy(fixedRef.current.translation())

            if (bandRef.current) {
                bandRef.current.geometry.setPoints(curve.getPoints(32))
            }

            // Gently restore front-facing card orientation so after spinning freely it settles facing the viewer
            if (!dragged) {
                ang.copy(cardRef.current.angvel())
                rot.copy(cardRef.current.rotation())
                cardRef.current.setAngvel({
                    x: ang.x,
                    y: ang.y - rot.y * 0.26,
                    z: ang.z,
                })
            }
        }
    })

    const handlePointerOver = (e) => {
        e.stopPropagation()
        setHovered(true)
        // Subtle tactile breeze impulse on hover entry
        if (!dragged && cardRef.current) {
            cardRef.current.wakeUp()
            cardRef.current.applyImpulse({ x: 0.22, y: 0, z: 0.14 }, true)
        }
    }

    const handlePointerDown = (e) => {
        e.stopPropagation()
        if (!cardRef.current) return
        e.target.setPointerCapture(e.pointerId)
        const cardPos = cardRef.current.translation()
        prevDragPos.current.set(cardPos.x, cardPos.y, cardPos.z)
        dragVel.current.set(0, 0, 0)
        setDragged(new THREE.Vector3().copy(e.point).sub(vec.copy(cardPos)))
    }

    const handlePointerUp = (e) => {
        e.stopPropagation()
        if (e.target.hasPointerCapture?.(e.pointerId)) {
            e.target.releasePointerCapture(e.pointerId)
        }
        setDragged(false)
        // Apply captured release inertia after switching back to dynamic on next tick
        const vx = dragVel.current.x * 0.42
        const vy = dragVel.current.y * 0.35
        const vz = dragVel.current.z * 0.25
        requestAnimationFrame(() => {
            if (cardRef.current) {
                cardRef.current.wakeUp()
                cardRef.current.setLinvel({ x: vx, y: vy, z: vz }, true)
            }
        })
    }

    return (
        <>
            {/* Top ceiling suspension chain: fixed anchor sits just above top edge so strap hangs naturally */}
            <group position={[0, 3.35, 0]}>
                <RigidBody ref={fixedRef} {...segmentProps} type="fixed" />
                <RigidBody position={[0.25, -0.78, 0]} ref={j1Ref} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody position={[0.52, -1.56, 0]} ref={j2Ref} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody position={[0.72, -2.32, 0]} ref={j3Ref} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody
                    position={[0.82, -3.72, 0]}
                    ref={cardRef}
                    {...segmentProps}
                    type={dragged ? 'kinematicPosition' : 'dynamic'}
                >
                    <CuboidCollider args={[CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_DEPTH]} />
                    <group
                        onPointerOver={handlePointerOver}
                        onPointerOut={() => setHovered(false)}
                        onPointerDown={handlePointerDown}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                    >
                        <CardVisualMesh hovered={hovered} isLight={isLight} />
                    </group>
                </RigidBody>
            </group>

            {/* Smooth woven lanyard ribbon */}
            <mesh ref={bandRef}>
                <meshLineGeometry />
                <meshLineMaterial
                    color="white"
                    depthTest={false}
                    resolution={[width, height]}
                    useMap
                    map={lanyardTexture}
                    repeat={[-3.4, 1]}
                    lineWidth={0.85}
                />
            </mesh>
        </>
    )
}

// Calm reduced-motion fallback inside WebGL (interactive hover tilt without continuous swinging)
function ReducedMotionBadge({ isLight }) {
    const groupRef = useRef()
    const [hovered, setHovered] = useState(false)

    useFrame((state) => {
        if (!groupRef.current) return
        const targetY = hovered ? state.pointer.x * 0.22 : 0
        const targetX = hovered ? -state.pointer.y * 0.14 : 0
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.12)
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.12)
    })

    return (
        <group>
            {/* Static vertical strap */}
            <mesh position={[0, 2.0, 0]}>
                <boxGeometry args={[0.24, 2.8, 0.015]} />
                <meshStandardMaterial color="#181c24" roughness={0.8} />
            </mesh>
            <group
                ref={groupRef}
                position={[0, -0.32, 0]}
                onPointerOver={() => setHovered(true)}
                onPointerOut={() => setHovered(false)}
            >
                <CardVisualMesh hovered={hovered} isLight={isLight} />
            </group>
        </group>
    )
}

function BadgeCanvas({ isLight, inView, reducedMotion, resetKey, onInteractionChange, onContextLost }) {
    const profile = useMemo(() => getPerformanceProfile(), [])
    const [tabHidden, setTabHidden] = useState(
        typeof document !== 'undefined' ? document.hidden : false
    )
    const cleanupRef = useRef(null)

    useEffect(() => {
        const onVis = () => setTabHidden(document.hidden)
        document.addEventListener('visibilitychange', onVis)
        return () => {
            document.removeEventListener('visibilitychange', onVis)
            if (cleanupRef.current) cleanupRef.current()
        }
    }, [])

    const active = inView && !tabHidden

    return (
        <Canvas
            dpr={[1, profile.maxDpr]}
            frameloop={active ? 'always' : 'never'}
            camera={{ position: [0, 0, 12.2], fov: 26 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
                const canvas = gl.domElement
                const handleLost = (e) => {
                    e.preventDefault()
                    if (onContextLost) onContextLost(true)
                }
                const handleRestored = () => {
                    if (onContextLost) onContextLost(false)
                }
                canvas.addEventListener('webglcontextlost', handleLost, false)
                canvas.addEventListener('webglcontextrestored', handleRestored, false)
                cleanupRef.current = () => {
                    canvas.removeEventListener('webglcontextlost', handleLost, false)
                    canvas.removeEventListener('webglcontextrestored', handleRestored, false)
                }
            }}
            style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
        >
            <ambientLight intensity={isLight ? 0.82 : 0.62} />
            <directionalLight
                position={[4, 6, 8]}
                intensity={isLight ? 1.05 : 0.92}
                color={isLight ? '#fffdf8' : '#e4edff'}
            />
            <directionalLight
                position={[-5, 2, -4]}
                intensity={isLight ? 0.42 : 0.55}
                color={isLight ? '#cce0f5' : '#9ab4dc'}
            />

            {reducedMotion ? (
                <ReducedMotionBadge isLight={isLight} />
            ) : (
                <Physics key={resetKey} interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
                    <PhysicsLanyardBand
                        isLight={isLight}
                        onInteractionChange={onInteractionChange}
                    />
                </Physics>
            )}

            {/* Studio softbox lightformers for realistic laminated PVC & brushed metal reflections */}
            <Environment blur={0.75}>
                <Lightformer
                    intensity={isLight ? 2.4 : 2.0}
                    color={isLight ? '#ffffff' : '#dce8ff'}
                    position={[0, -1, 5]}
                    rotation={[0, 0, Math.PI / 3]}
                    scale={[100, 0.12, 1]}
                />
                <Lightformer
                    intensity={isLight ? 2.8 : 2.6}
                    color="white"
                    position={[-1, -1, 1]}
                    rotation={[0, 0, Math.PI / 3]}
                    scale={[100, 0.12, 1]}
                />
                <Lightformer
                    intensity={isLight ? 2.6 : 2.8}
                    color={isLight ? '#f4f8ff' : '#d6e3ff'}
                    position={[1, 1, 1]}
                    rotation={[0, 0, Math.PI / 3]}
                    scale={[100, 0.12, 1]}
                />
                <Lightformer
                    intensity={isLight ? 7.5 : 8.5}
                    color="white"
                    position={[-10, 0, 14]}
                    rotation={[0, Math.PI / 2, Math.PI / 3]}
                    scale={[100, 10, 1]}
                />
            </Environment>
        </Canvas>
    )
}

export default BadgeCanvas

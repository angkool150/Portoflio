// Shared WebGL capability detection, performance tiering, and single-loop motion inputs.

let cachedWebGLSupport = null

export function canUseWebGL() {
    if (cachedWebGLSupport !== null) return cachedWebGLSupport
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        cachedWebGLSupport = false
        return false
    }

    try {
        const canvas = document.createElement('canvas')
        const gl =
            canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
            canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })

        if (!gl) {
            cachedWebGLSupport = false
            return false
        }

        const loseCtx = gl.getExtension('WEBGL_lose_context')
        if (loseCtx) loseCtx.loseContext()
        cachedWebGLSupport = true
        return true
    } catch {
        cachedWebGLSupport = false
        return false
    }
}

export function getPerformanceProfile() {
    if (typeof window === 'undefined') {
        return {
            isMobile: false,
            isLowPower: false,
            hasHover: true,
            reducedMotion: false,
            maxDpr: 1.5,
        }
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const isMobile = window.innerWidth < 768 || !hasHover
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4
    const memory = typeof navigator !== 'undefined' ? navigator.deviceMemory || 4 : 4
    const isLowPower = isMobile || cores <= 4 || memory <= 4
    const rawDpr = window.devicePixelRatio || 1
    const maxDpr = isLowPower ? Math.min(rawDpr, 1.25) : Math.min(rawDpr, 1.75)

    return {
        isMobile,
        isLowPower,
        hasHover,
        reducedMotion,
        maxDpr,
    }
}

// Single shared mutable motion state read directly inside rAF / useFrame (zero React re-renders).
export const envMotionState = {
    pointerX: 0,
    pointerY: 0,
    scrollProgress: 0,
    reducedMotion: false,
    hasHover: true,
    isHidden: false,
}

let activeSubscribers = 0
let detachListeners = null

export function subscribeEnvMotion() {
    activeSubscribers += 1

    if (!detachListeners && typeof window !== 'undefined') {
        const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const hoverMq = window.matchMedia('(hover: hover) and (pointer: fine)')

        const syncFlags = () => {
            envMotionState.reducedMotion = reducedMq.matches
            envMotionState.hasHover = hoverMq.matches
            if (!hoverMq.matches || reducedMq.matches) {
                envMotionState.pointerX = 0
                envMotionState.pointerY = 0
            }
        }

        const updateScroll = () => {
            const doc = document.documentElement
            const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
            envMotionState.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
        }

        const onPointerMove = (e) => {
            if (!envMotionState.hasHover || envMotionState.reducedMotion) return
            const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
            const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
            envMotionState.pointerX = Math.max(-1, Math.min(1, nx))
            envMotionState.pointerY = Math.max(-1, Math.min(1, ny))
        }

        const onPointerLeave = () => {
            envMotionState.pointerX = 0
            envMotionState.pointerY = 0
        }

        const onVisibilityChange = () => {
            envMotionState.isHidden = document.hidden
        }

        syncFlags()
        updateScroll()
        onVisibilityChange()

        window.addEventListener('scroll', updateScroll, { passive: true })
        window.addEventListener('resize', updateScroll, { passive: true })
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('pointerleave', onPointerLeave, { passive: true })
        document.addEventListener('visibilitychange', onVisibilityChange)
        reducedMq.addEventListener('change', syncFlags)
        hoverMq.addEventListener('change', syncFlags)

        detachListeners = () => {
            window.removeEventListener('scroll', updateScroll)
            window.removeEventListener('resize', updateScroll)
            window.removeEventListener('pointermove', onPointerMove)
            window.removeEventListener('pointerleave', onPointerLeave)
            document.removeEventListener('visibilitychange', onVisibilityChange)
            reducedMq.removeEventListener('change', syncFlags)
            hoverMq.removeEventListener('change', syncFlags)
            detachListeners = null
        }
    }

    return () => {
        activeSubscribers = Math.max(0, activeSubscribers - 1)
        if (activeSubscribers === 0 && detachListeners) {
            detachListeners()
        }
    }
}

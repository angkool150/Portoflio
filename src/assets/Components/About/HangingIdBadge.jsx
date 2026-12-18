import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { FiRotateCcw } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext.jsx'
import ErrorBoundary3D from '../Environment3D/ErrorBoundary3D.jsx'
import { canUseWebGL } from '../Environment3D/webglSupport.js'
import acesIdCardImg from '../../Images/aces-id-card.jpg'

const BadgeCanvas = lazy(() => import('./BadgeCanvas.jsx'))

function StaticIdCardFallback({ isLight }) {
    return (
        <div className="flex flex-col items-center justify-center h-full py-6">
            {/* Subtle CSS lanyard strap */}
            <div className="w-5 h-24 bg-[#181c24] border-x-2 border-[#ff6a00] shadow-md" />
            <div className="w-8 h-3 rounded-sm bg-zinc-400 shadow-sm -mt-0.5 mb-0.5" />
            <div
                className={`w-[220px] sm:w-[250px] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border ${
                    isLight ? 'border-black/15' : 'border-white/25'
                } transition-transform duration-500 hover:rotate-2 hover:scale-[1.02]`}
            >
                <img
                    src={acesIdCardImg}
                    alt="Angkool Tagupa — ACES Media Official ID Card"
                    className="w-full h-full object-cover"
                    loading="lazy"
                />
            </div>
        </div>
    )
}

function HangingIdBadge() {
    const { isLight } = useTheme()
    const containerRef = useRef(null)
    const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
    const [hasActivated, setHasActivated] = useState(() => typeof IntersectionObserver === 'undefined')
    const [isDragging, setIsDragging] = useState(false)
    const [resetKey, setResetKey] = useState(0)
    const [webglOk, setWebglOk] = useState(() => canUseWebGL())
    const [contextLost, setContextLost] = useState(false)
    const [reducedMotion, setReducedMotion] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false
    )

    useEffect(() => {
        if (typeof window === 'undefined') return undefined
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const onChange = () => setReducedMotion(mq.matches)
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [])

    useEffect(() => {
        const el = containerRef.current
        if (!el || typeof IntersectionObserver === 'undefined') {
            return undefined
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting)
                if (entry.isIntersecting) {
                    setHasActivated(true)
                }
            },
            { rootMargin: '240px 0px', threshold: 0.01 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    const show3D = webglOk && !contextLost

    return (
        <div
            ref={containerRef}
            className="w-full max-w-[1300px] mt-16 lg:mt-20 relative z-30"
        >
            {/* Subtle ceiling suspension rail visually anchoring the hanging lanyard */}
            <div
                className={`w-full border-t ${
                    isLight ? 'border-black/15' : 'border-white/20'
                }`}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
                {/* Minimalist interactive badge info column */}
                <div
                    className={`lg:col-span-5 pt-8 lg:pt-0 text-center lg:text-left ${
                        isLight ? 'text-black' : 'text-white'
                    }`}
                >
                    <p
                        className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
                            isLight ? 'text-black/60' : 'text-white/60'
                        }`}
                    >
                        Interactive 3D Pass
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight">
                        ACES Media ID
                    </h2>
                    <p
                        className={`text-sm leading-relaxed mt-3 max-w-md mx-auto lg:mx-0 ${
                            isLight ? 'text-black/80' : 'text-white/80'
                        }`}
                    >
                        {reducedMotion
                            ? 'Official Association of Computing and Engineering Students media pass for A.Y. 2026–2027. Hover over the badge to inspect the 3D card.'
                            : 'Grab, drag, and release the suspended lanyard card to swing and inspect my official ACES Media pass in real-time 3D physics.'}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                        <span
                            className={`text-xs font-medium px-3.5 py-1.5 rounded-full border ${
                                isLight
                                    ? 'border-black/20 bg-black/5 text-black/80'
                                    : 'border-white/20 bg-white/10 text-white/85'
                            }`}
                        >
                            {isDragging ? 'Dragging — Release to swing' : 'Drag & Swing'}
                        </span>

                        {!reducedMotion && show3D && (
                            <button
                                type="button"
                                onClick={() => setResetKey((k) => k + 1)}
                                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full border transition-opacity hover:opacity-80 cursor-pointer ${
                                    isLight
                                        ? 'border-black/25 text-black/80 hover:bg-black/5'
                                        : 'border-white/25 text-white/85 hover:bg-white/10'
                                }`}
                                aria-label="Drop and reset hanging ID badge"
                            >
                                <FiRotateCcw size={13} />
                                Drop Again
                            </button>
                        )}
                    </div>
                </div>

                {/* Open-air transparent hanging 3D badge stage */}
                <div
                    className="lg:col-span-7 relative w-full h-[460px] sm:h-[520px] lg:h-[560px]"
                    style={{ touchAction: isDragging ? 'none' : 'pan-y' }}
                    aria-label="Interactive hanging 3D ACES Media ID card"
                >
                    {/* Subtle ceiling anchor pin aligned directly above the suspended strap */}
                    <div
                        aria-hidden="true"
                        className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-1.5 rounded-full pointer-events-none ${
                            isLight ? 'bg-black/35' : 'bg-white/40'
                        }`}
                    />

                    {show3D && hasActivated ? (
                        <ErrorBoundary3D
                            fallback={<StaticIdCardFallback isLight={isLight} />}
                            onError={() => setWebglOk(false)}
                        >
                            <Suspense fallback={<StaticIdCardFallback isLight={isLight} />}>
                                <BadgeCanvas
                                    isLight={isLight}
                                    inView={inView}
                                    reducedMotion={reducedMotion}
                                    resetKey={resetKey}
                                    onInteractionChange={setIsDragging}
                                    onContextLost={setContextLost}
                                />
                            </Suspense>
                        </ErrorBoundary3D>
                    ) : (
                        <StaticIdCardFallback isLight={isLight} />
                    )}
                </div>
            </div>
        </div>
    )
}

export default HangingIdBadge

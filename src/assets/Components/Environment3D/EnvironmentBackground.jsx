import React, { Suspense, lazy, useState } from 'react'
import { useTheme } from '../context/ThemeContext.jsx'
import ErrorBoundary3D from './ErrorBoundary3D.jsx'
import { canUseWebGL } from './webglSupport.js'
import darkMountainUrl from '../../Images/dark-mountain.jpg'
import lightMountainUrl from '../../Images/light-mountain.jpg'

const MountainWebGLCanvas = lazy(() => import('./MountainWebGLCanvas.jsx'))

function FallbackBackdrop({ isLight }) {
    return (
        <>
            <img
                src={darkMountainUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-out"
                style={{ opacity: isLight ? 0 : 1 }}
            />
            <img
                src={lightMountainUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-out"
                style={{ opacity: isLight ? 1 : 0 }}
            />
        </>
    )
}

function EnvironmentBackground() {
    const { isLight } = useTheme()
    const [webglAvailable, setWebglAvailable] = useState(() => canUseWebGL())
    const [canvasReady, setCanvasReady] = useState(false)
    const [contextLost, setContextLost] = useState(false)

    const showWebGL = webglAvailable && !contextLost

    return (
        <div
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
        >
            {/* Instant-paint & non-WebGL fallback mountain imagery */}
            <div
                className="absolute inset-0 transition-opacity duration-700"
                style={{ opacity: showWebGL && canvasReady ? 0 : 1 }}
            >
                <FallbackBackdrop isLight={isLight} />
            </div>

            {/* Persistent Scrolltide WebGL2 2.5D depth-parallax & cloud-morph mountain canvas */}
            {webglAvailable && (
                <ErrorBoundary3D
                    fallback={<FallbackBackdrop isLight={isLight} />}
                    onError={() => setWebglAvailable(false)}
                >
                    <Suspense fallback={null}>
                        <div
                            className="absolute inset-0 transition-opacity duration-700"
                            style={{ opacity: canvasReady && !contextLost ? 1 : 0 }}
                        >
                            <MountainWebGLCanvas
                                isLight={isLight}
                                onReady={() => setCanvasReady(true)}
                                onContextLost={setContextLost}
                                onFatalError={() => setWebglAvailable(false)}
                            />
                        </div>
                    </Suspense>
                </ErrorBoundary3D>
            )}

            {/* Whisper-subtle readability glazes calibrated for each mountain scene */}
            <div
                className="absolute inset-0 transition-opacity duration-1000"
                style={{
                    opacity: isLight ? 0 : 1,
                    background:
                        'linear-gradient(180deg, rgba(6, 6, 6, 0.14) 0%, rgba(6, 6, 6, 0.08) 42%, rgba(4, 4, 4, 0.24) 72%, rgba(4, 4, 4, 0.42) 100%)',
                }}
            />
            <div
                className="absolute inset-0 transition-opacity duration-1000"
                style={{
                    opacity: isLight ? 1 : 0,
                    background:
                        'radial-gradient(ellipse at 50% 44%, rgba(246, 249, 253, 0.26) 0%, rgba(240, 245, 251, 0.10) 56%, rgba(122, 143, 184, 0.04) 100%)',
                }}
            />
        </div>
    )
}

export default EnvironmentBackground

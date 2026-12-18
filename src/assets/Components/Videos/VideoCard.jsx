import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaFacebook } from 'react-icons/fa'
import { FiExternalLink, FiX } from 'react-icons/fi'

function isFacebookUrl(url = '') {
    return /facebook\.com|fb\.watch/i.test(url)
}

function getYouTubeId(url = '') {
    const match = url.match(
        /(?:youtube\.com\/(?:embed|shorts|live)\/|youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
    )
    return match ? match[1] : null
}

function getEmbedUrl(url = '') {
    if (isFacebookUrl(url)) {
        const reelMatch = url.match(/facebook\.com\/reel\/(\d+)/i)
        const canonicalHref = reelMatch
            ? `https://www.facebook.com/facebook/videos/${reelMatch[1]}/`
            : url
        return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonicalHref)}&show_text=false`
    }
    const ytId = getYouTubeId(url)
    if (ytId && !url.includes('/embed/')) {
        return `https://www.youtube.com/embed/${ytId}`
    }
    return url
}

function getVideoThumbnail(video, useHqFallback = false) {
    if (video?.thumbnail) return video.thumbnail
    const ytId = getYouTubeId(video?.url || '')
    if (ytId) {
        return `https://img.youtube.com/vi/${ytId}/${useHqFallback ? 'hqdefault' : 'maxresdefault'}.jpg`
    }
    return null
}

function VideoCard({ video }) {
    const [isOpen, setIsOpen] = useState(false)
    const [thumbStage, setThumbStage] = useState(0)

    useEffect(() => {
        if (!isOpen) return undefined
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [isOpen])

    if (!video) return null

    const isFacebook = isFacebookUrl(video.url)
    const ytId = getYouTubeId(video.url)
    const thumbnailUrl =
        thumbStage === 0
            ? getVideoThumbnail(video, false)
            : thumbStage === 1 && ytId && !video.thumbnail
              ? getVideoThumbnail(video, true)
              : null
    const embedUrl = getEmbedUrl(video.url)

    return (
        <>
            <button
                type='button'
                onClick={() => setIsOpen(true)}
                className='group glass-card glass-interactive w-full rounded-2xl overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'
            >
                <div className='w-full aspect-video relative overflow-hidden bg-slate-900/60'>
                    {thumbnailUrl ? (
                        <img
                            src={thumbnailUrl}
                            alt={video.title}
                            loading='lazy'
                            onError={() => setThumbStage((s) => s + 1)}
                            className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
                        />
                    ) : (
                        <div className='w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800/80 via-slate-900/90 to-slate-950 text-white/80'>
                            {isFacebook && <FaFacebook size={26} className='text-white/85' />}
                            <span className='text-xs font-medium uppercase tracking-wider'>
                                {isFacebook ? 'Facebook Video' : 'Video Preview'}
                            </span>
                        </div>
                    )}

                    {/* Subtle glass play control */}
                    <div className='absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center'>
                        <span className='glass-overlay w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105'>
                            <svg className='w-6 h-6 text-white ml-0.5' fill='currentColor' viewBox='0 0 20 20'>
                                <path d='M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z' />
                            </svg>
                        </span>
                    </div>

                    {isFacebook && (
                        <span className='glass-overlay absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium'>
                            <FaFacebook size={12} />
                            <span>Reel</span>
                        </span>
                    )}
                </div>

                <div className='p-4'>
                    <h2 className='text-theme-primary font-semibold text-sm sm:text-[15px] truncate'>
                        {video.title}
                    </h2>
                </div>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className='fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4'
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setIsOpen(false)}
                        role='dialog'
                        aria-modal='true'
                        aria-label={video.title}
                    >
                        <motion.div
                            className='glass-modal rounded-3xl overflow-hidden max-w-4xl w-full'
                            initial={{ scale: 0.96, y: 16 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.96, y: 16 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className='relative bg-black' style={{ paddingBottom: '56.25%' }}>
                                <iframe
                                    src={embedUrl}
                                    title={video.title}
                                    frameBorder='0'
                                    allow='autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'
                                    className='absolute inset-0 w-full h-full'
                                    allowFullScreen
                                />
                            </div>
                            <div className='p-4 sm:p-5 flex flex-wrap justify-between items-center gap-3'>
                                <h2 className='text-theme-primary font-semibold text-base sm:text-lg'>{video.title}</h2>
                                <div className='flex items-center gap-2.5'>
                                    {isFacebook && (
                                        <a
                                            href={video.url}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className='btn-glass rounded-full px-3.5 py-1.5 text-xs sm:text-sm'
                                        >
                                            <FaFacebook size={14} />
                                            <span>Watch on Facebook</span>
                                            <FiExternalLink size={13} />
                                        </a>
                                    )}
                                    <button
                                        type='button'
                                        onClick={() => setIsOpen(false)}
                                        aria-label='Close video player'
                                        className='btn-icon-glass w-9 h-9 rounded-xl'
                                    >
                                        <FiX size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default VideoCard

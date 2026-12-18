import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaFacebook } from 'react-icons/fa'
import { FiExternalLink } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext.jsx'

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
    const { isLight } = useTheme()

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
            <motion.div
                className={`${isLight ? 'bg-glass-dark' : 'bg-glass'} w-80 h-60 border-2 border-white rounded-2xl overflow-hidden shadow-lg cursor-pointer flex-shrink-0`}
                whileHover={{ scale: 1.05, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.3 }}
                onClick={() => setIsOpen(true)}
            >
                <div className='w-full h-40 relative overflow-hidden bg-black/45'>
                    {thumbnailUrl ? (
                        <img
                            src={thumbnailUrl}
                            alt={video.title}
                            onError={() => setThumbStage((s) => s + 1)}
                            className='w-full h-full object-cover'
                        />
                    ) : (
                        <div className='w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/10 via-black/40 to-white/5 text-white/80'>
                            {isFacebook && <FaFacebook size={28} className='text-white/85' />}
                            <span className='text-xs font-medium uppercase tracking-wider'>
                                {isFacebook ? 'Facebook Video' : 'Video Preview'}
                            </span>
                        </div>
                    )}
                    <div className='absolute inset-0 bg-black/30 flex items-center justify-center'>
                        <motion.div
                            whileHover={{ scale: 1.2 }}
                            className='w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center'
                        >
                            <svg className='w-8 h-8 text-white ml-1' fill='currentColor' viewBox='0 0 20 20'>
                                <path d='M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z' />
                            </svg>
                        </motion.div>
                    </div>
                </div>
                <div className='p-4 bg-gradient-to-b from-transparent'>
                    <h1 className='text-white font-semibold text-md truncate'>{video.title}</h1>
                </div>
            </motion.div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className='fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4'
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            className='bg-glass border-2 border-white rounded-2xl overflow-hidden max-w-4xl w-full'
                            initial={{ scale: 0.8, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.8, y: 50 }}
                            transition={{ type: 'spring', damping: 25 }}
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
                            <div className='p-5 sm:p-6 flex flex-wrap justify-between items-center gap-3'>
                                <h2 className='text-white font-semibold text-lg sm:text-xl'>{video.title}</h2>
                                <div className='flex items-center gap-3'>
                                    {isFacebook && (
                                        <a
                                            href={video.url}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className='inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/10 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-white hover:text-black transition-all'
                                        >
                                            <FaFacebook size={14} />
                                            <span>Watch on Facebook</span>
                                            <FiExternalLink size={13} />
                                        </a>
                                    )}
                                    <button
                                        type='button'
                                        onClick={() => setIsOpen(false)}
                                        className='text-white hover:text-red-400 transition-colors text-2xl font-bold cursor-pointer'
                                    >
                                        ✕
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

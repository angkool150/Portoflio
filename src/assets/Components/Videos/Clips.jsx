import React from 'react'
import VideoCard from './VideoCard.jsx'
import data from '../../../data/videoClips.json'
import { motion } from 'framer-motion'
import { SkeletonCard, SkeletonText } from '../Skeleton/Skeleton.jsx'

function Clips({ loading = false }) {
    if (loading) {
        return (
            <motion.div
                key="videos-skeleton"
                id='videos'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='w-full min-h-screen px-4 flex flex-col justify-center items-center pt-28 pb-20'
            >
                <span className="sr-only">Loading edited videos...</span>
                <div className='max-w-6xl mx-auto w-full'>
                    <SkeletonText lines={1} widths={['230px']} lineClassName='h-10 md:h-12' className='mx-auto max-w-[230px] pb-4' />
                    <SkeletonText lines={1} widths={['100%']} className='mx-auto mb-10 max-w-xl' />

                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {Array.from({ length: 6 }).map((_, index) => (
                            <SkeletonCard
                                key={index}
                                media
                                mediaClassName='aspect-video h-auto'
                                lines={1}
                                className='w-full'
                            />
                        ))}
                    </div>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.section
            key="videos-content"
            id='videos'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className='w-full min-h-screen px-4 sm:px-6 lg:px-8 pt-28 pb-20'
        >
            <div className='max-w-6xl mx-auto'>
                <div className='text-center mb-12'>
                    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-theme-muted mb-2'>
                        Motion &amp; Reels
                    </p>
                    <h1 className='font-bold text-3xl md:text-5xl text-theme-primary tracking-tight'>
                        Edited Videos
                    </h1>
                    <p className='text-theme-secondary text-sm md:text-base mt-3 max-w-xl mx-auto leading-relaxed'>
                        Carefully edited videos that combine storytelling, smooth transitions, and visual impact.
                    </p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                    {data.videos.map((video) => (
                        <VideoCard key={video.id || video.url} video={video} />
                    ))}
                </div>
            </div>
        </motion.section>
    )
}

export default Clips

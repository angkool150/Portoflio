import React from 'react'
import { motion } from 'framer-motion'
import BigLogo from '../../Images/AngkoolLogo/angkool-wordmark.svg'
import { SkeletonBlock, SkeletonText } from '../Skeleton/Skeleton.jsx'
import { RouteLink } from '../../../router/RouterContext.jsx'

function Home({ isOpen, loading = false, onContactClick }) {

    if (loading) {
        return (
            <motion.div
                key="home-skeleton"
                id='home'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, paddingTop: isOpen ? '220px' : '0px' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='px-6 sm:px-12 md:px-20 lg:px-32 xl:px-85 pt-20 min-h-screen'
            >
                <span className="sr-only">Loading hero content...</span>
                <div className='pt-52 sm:pt-44 md:pt-48'>
                    <SkeletonBlock className='mx-auto h-24 w-full max-w-4xl sm:h-32 md:h-40' rounded="2xl" />
                </div>

                <div className='w-full flex flex-col sm:flex-row gap-4 justify-center items-center mt-10'>
                    <SkeletonBlock className='h-12 w-44' rounded="full" />
                    <SkeletonBlock className='h-12 w-44' rounded="full" />
                </div>

                <div className='flex flex-col items-center px-4'>
                    <SkeletonText
                        lines={3}
                        widths={['100%', '92%', '62%']}
                        className='mt-10 max-w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]'
                    />
                    <SkeletonText
                        lines={1}
                        widths={['78%']}
                        className='mt-8 max-w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]'
                    />
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            key="home-content"
            id='home'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, paddingTop: isOpen ? '220px' : '0px' }}
            transition={{ duration: 0.3 }}
            className='px-6 sm:px-12 md:px-20 lg:px-32 xl:px-85 pt-20 min-h-screen'
        >
            {/* Big Logo */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                className='pt-52 sm:pt-44 md:pt-48'
            >
                <img
                    src={BigLogo}
                    alt="Angkool Works & Effects"
                    className="hero-wordmark-glow w-full h-auto cursor-pointer"
                />
            </motion.div>

            {/* Primary & Secondary Actions */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                className='w-full flex flex-col sm:flex-row gap-3.5 justify-center items-center mt-10'
            >
                <button
                    type='button'
                    onClick={onContactClick}
                    className='btn-primary w-44 h-12 rounded-full text-[15px]'
                >
                    Get in Touch
                </button>

                <RouteLink
                    to='/#about'
                    className='btn-glass w-44 h-12 rounded-full text-[15px]'
                >
                    About
                </RouteLink>
            </motion.div>

            {/* Description */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.42 }}
                className='flex flex-col items-center px-4'
            >
                <p className='text-theme-secondary text-center max-w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[780px] mt-10 text-[14px] sm:text-[16px] leading-relaxed'>
                    I'm a multi-skilled creative editor specializing in video editing, graphic design, and apparel layouts. From cinematic edits to eye-catching pubmats and custom jersey designs, I turn ideas into visually powerful content.
                </p>
                <p className='text-theme-primary mb-28 text-center max-w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[780px] mt-6 text-[14px] sm:text-[16px] font-semibold leading-relaxed'>
                    I don't just design — I create visuals that connect, promote, and stand out.
                </p>
            </motion.div>
        </motion.div>
    )
}

export default Home

import React from 'react'
import { motion } from 'framer-motion'
import CertCard from './CertCards.jsx'
import cert from '../../../data/certificates.json'
import { SkeletonCard, SkeletonText } from '../Skeleton/Skeleton.jsx'

function Certificates({ loading = false }) {
    if (loading) {
        return (
            <motion.div
                key="certificates-skeleton"
                id='certificates'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='w-full min-h-screen overflow-x-hidden pt-28 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center'
            >
                <span className="sr-only">Loading certificates...</span>
                <div className='max-w-6xl mx-auto w-full'>
                    <SkeletonText lines={1} widths={['240px']} lineClassName='h-10 md:h-12' className='mx-auto max-w-[240px] pb-4' />
                    <SkeletonText lines={2} widths={['100%', '68%']} className='mx-auto mb-12 max-w-2xl' />

                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {Array.from({ length: 6 }).map((_, index) => (
                            <SkeletonCard
                                key={index}
                                media
                                mediaClassName='aspect-[4/3] h-auto'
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
            key="certificates-content"
            id='certificates'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className='w-full min-h-screen overflow-x-hidden pt-28 pb-20 px-4 sm:px-6 lg:px-8'
        >
            <div className='max-w-6xl mx-auto w-full'>
                <div className='text-center mb-12'>
                    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-theme-muted mb-2'>
                        Credentials &amp; Training
                    </p>
                    <h1 className='font-bold text-3xl md:text-5xl text-theme-primary tracking-tight'>
                        Certificates
                    </h1>
                    <p className='text-theme-secondary text-sm md:text-base mt-3 max-w-2xl mx-auto leading-relaxed'>
                        Recognized certifications that reflect my skills, training, and commitment to continuous growth in my field.
                    </p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                    {cert.Certificates.map((item, index) => (
                        <CertCard
                            key={index}
                            cert={{
                                image: item.url,
                                title: item.title
                            }}
                            imagePosition='top'
                        />
                    ))}
                </div>
            </div>
        </motion.section>
    )
}

export default Certificates

import React, { useState } from 'react'
import images from '../../../data/pubmats.json';
import ImageCard from '../../Components/Pubmats/ImageCard.jsx'
import ImageModal from '../../Components/Pubmats/ImageModal.jsx'
import './carousel.css'
import { motion } from 'framer-motion';
import { SkeletonBlock, SkeletonText } from '../Skeleton/Skeleton.jsx'

function Pubmats({ loading = false }) {
    const [selectedImage, setSelectedImage] = useState(null)

    if (loading) {
        return (
            <motion.div
                key="pubmats-skeleton"
                id='pubmats'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='w-full py-10 px-4 flex flex-col justify-center items-center'
            >
                <span className="sr-only">Loading publication materials...</span>
                <div className='max-w-6xl mx-auto w-full'>
                    <SkeletonText lines={1} widths={['190px']} lineClassName='h-9 md:h-10' className='mx-auto max-w-[190px] pb-4' />
                    <SkeletonText lines={1} widths={['100%']} className='mx-auto mb-8 max-w-lg' />

                    <div className='space-y-4'>
                        {[0, 1].map((row) => (
                            <div key={row} className='carousel-container overflow-hidden'>
                                <div className='flex gap-4 min-w-max'>
                                    {Array.from({ length: 6 }).map((_, index) => (
                                        <SkeletonBlock key={index} className='h-56 w-56 sm:h-60 sm:w-60' rounded="2xl" />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            key="pubmats-content"
            id='pubmats'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className='w-full py-6 px-4 flex flex-col justify-center items-center'
        >
            <div className='max-w-6xl mx-auto w-full'>
                <div className='text-center mb-8'>
                    <h2 className='font-bold text-2xl md:text-4xl text-theme-primary tracking-tight'>
                        Pubmats
                    </h2>
                    <p className='text-theme-secondary mt-2.5 text-sm md:text-base max-w-xl mx-auto'>
                        Creative publication materials designed to inform, engage, and stand out.
                    </p>
                </div>

                {/* Unobstructed Showcase Carousel (no glass-inside-glass) */}
                <div className='space-y-2'>
                    {/* Top Row - Left to Right */}
                    <div className='carousel-container overflow-x-hidden overflow-y-visible'>
                        <div className='carousel-track carousel-left-to-right'>
                            {images.slice(0, 16).map((img, index) => (
                                <ImageCard key={index} src={img} alt={`Pubmat ${index + 1}`} onClick={() => setSelectedImage(img)} />
                            ))}
                            {images.slice(0, 16).map((img, index) => (
                                <ImageCard key={`duplicate-${index}`} src={img} alt={`Pubmat ${index + 1}`} onClick={() => setSelectedImage(img)} />
                            ))}
                        </div>
                    </div>

                    {/* Bottom Row - Right to Left */}
                    <div className='carousel-container overflow-x-hidden overflow-y-visible'>
                        <div className='carousel-track carousel-right-to-left'>
                            {images.slice(17, 33).map((img, index) => (
                                <ImageCard key={index} src={img} alt={`Pubmat ${index + 18}`} onClick={() => setSelectedImage(img)} />
                            ))}
                            {images.slice(17, 33).map((img, index) => (
                                <ImageCard key={`duplicate-${index}`} src={img} alt={`Pubmat ${index + 18}`} onClick={() => setSelectedImage(img)} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Image Modal */}
                {selectedImage && (
                    <ImageModal
                        src={selectedImage}
                        onClose={() => setSelectedImage(null)}
                    />
                )}
            </div>
        </motion.div>
    )
}

export default Pubmats

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMaximize2, FiX } from 'react-icons/fi'

function CertCards({ cert, imagePosition = '50% 50%' }) {
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isOpen) return undefined
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [isOpen])

    return (
        <>
            <button
                type='button'
                onClick={() => setIsOpen(true)}
                className='group glass-card glass-interactive w-full rounded-2xl overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'
            >
                {/* Unobstructed Certificate Preview */}
                <div className='relative w-full aspect-[4/3] overflow-hidden border-b glass-divider bg-black/15'>
                    <img
                        src={cert.image}
                        alt={cert.title}
                        loading='lazy'
                        className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
                        style={{ objectPosition: imagePosition }}
                    />
                    <span className='glass-overlay absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
                        <FiMaximize2 size={14} />
                    </span>
                </div>

                {/* Supporting Title Bar */}
                <div className='p-4'>
                    <p className='font-semibold text-sm sm:text-[15px] text-theme-primary leading-snug line-clamp-2'>
                        {cert.title}
                    </p>
                </div>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className='fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 sm:p-8'
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setIsOpen(false)}
                        role='dialog'
                        aria-modal='true'
                        aria-label={cert.title}
                    >
                        <button
                            type='button'
                            onClick={() => setIsOpen(false)}
                            aria-label='Close certificate preview'
                            className='glass-overlay fixed top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors z-10 cursor-pointer'
                        >
                            <FiX size={22} />
                        </button>

                        <motion.div
                            className='relative max-w-5xl max-h-[88vh] w-full flex flex-col items-center justify-center gap-3'
                            initial={{ scale: 0.96, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={cert.image}
                                alt={cert.title}
                                className='max-w-full max-h-[80vh] object-contain rounded-2xl border border-white/15 shadow-2xl'
                            />
                            <p className='text-sm font-medium text-white/90 text-center'>
                                {cert.title}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default CertCards

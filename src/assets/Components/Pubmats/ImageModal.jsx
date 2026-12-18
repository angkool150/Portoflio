import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { IoClose } from 'react-icons/io5'

function ImageModal({ src, onClose }) {
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [onClose])

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className='fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-md'
                onClick={onClose}
                role='dialog'
                aria-modal='true'
                aria-label='Image preview'
            >
                {/* Close Button */}
                <button
                    type='button'
                    aria-label='Close image preview'
                    className='glass-overlay absolute top-4 right-4 md:top-6 md:right-6 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                    onClick={onClose}
                >
                    <IoClose size={22} />
                </button>

                {/* Image Container */}
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className='relative max-w-6xl max-h-[88vh] w-full h-full flex items-center justify-center'
                    onClick={(e) => e.stopPropagation()}
                >
                    <img
                        src={src}
                        alt="Full size preview"
                        className='max-w-full max-h-full object-contain rounded-2xl border border-white/15 shadow-2xl'
                    />
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}

export default ImageModal

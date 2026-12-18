import React from 'react'
import { FiMaximize2 } from 'react-icons/fi'

function ImageCard({ src, alt = "Publication material", onClick }) {
    return (
        <button
            type='button'
            onClick={onClick}
            aria-label={`View ${alt} full size`}
            className='group relative w-56 h-56 sm:w-60 sm:h-60 rounded-2xl overflow-hidden border border-[var(--glass-border)] shadow-[var(--glass-shadow-subtle)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-[var(--glass-border-hover)] hover:shadow-[var(--glass-shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'
        >
            <img
                src={src}
                alt={alt}
                loading='lazy'
                className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]'
            />
            <span className='glass-overlay absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
                <FiMaximize2 size={14} />
            </span>
        </button>
    )
}

export default ImageCard

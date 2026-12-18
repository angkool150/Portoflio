import React from 'react'

function SublimationCards({ src, alt = "Sublimation design", onClick }) {
    return (
        <button
            type='button'
            onClick={onClick}
            aria-label={`Inspect ${alt}`}
            className='group relative w-60 h-60 rounded-2xl overflow-hidden border border-[var(--glass-border)] shadow-[var(--glass-shadow-subtle)] cursor-pointer text-left transition-all duration-300 hover:-translate-y-1 hover:border-[var(--glass-border-hover)] hover:shadow-[var(--glass-shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'
        >
            <img
                src={src}
                alt={alt}
                loading='lazy'
                className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]'
            />
            <div className='glass-overlay absolute inset-x-2.5 bottom-2.5 rounded-xl px-3 py-1.5 opacity-95 transition-opacity duration-200'>
                <p className='text-xs font-semibold truncate text-white'>{alt}</p>
            </div>
        </button>
    )
}

export default SublimationCards

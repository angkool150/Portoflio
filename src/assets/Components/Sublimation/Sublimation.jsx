import React, { useEffect, useState } from 'react';
import sublimations from '../../../data/SubliLayouts.json';
import SublimationCards from './SublimationCards.jsx';
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

function Sublimation() {
    const [selected, setSelected] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [zoomed, setZoomed] = useState(false);

    const openModal = (item) => {
        setSelected(item);
        setActiveIndex(0);
        setZoomed(false);
    };

    const prev = () => setActiveIndex((i) => (i - 1 + selected.images.length) % selected.images.length);
    const next = () => setActiveIndex((i) => (i + 1) % selected.images.length);

    useEffect(() => {
        if (!selected) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (zoomed) setZoomed(false);
                else setSelected(null);
            } else if (e.key === 'ArrowLeft') {
                setActiveIndex((i) => (i - 1 + selected.images.length) % selected.images.length);
            } else if (e.key === 'ArrowRight') {
                setActiveIndex((i) => (i + 1) % selected.images.length);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selected, zoomed]);

    return (
        <div id='sublimation' className='max-w-6xl mx-auto w-full px-4 mt-16'>
            <div className='text-center mb-10'>
                <h2 className='text-2xl md:text-4xl font-bold text-theme-primary tracking-tight'>
                    Sublimations
                </h2>
                <p className='text-theme-secondary text-sm md:text-base mt-2.5 max-w-xl mx-auto'>
                    Creative sublimation designs crafted with clean layouts, bold visuals, and attention to detail.
                </p>
            </div>

            <div className='flex flex-wrap justify-center gap-5 sm:gap-6'>
                {sublimations.Sublimations.map((item) => (
                    <SublimationCards
                        key={item.id}
                        src={item.thumbnail}
                        alt={item.title}
                        onClick={() => openModal(item)}
                    />
                ))}
            </div>

            {/* Product View Modal */}
            {selected && !zoomed && (
                <div
                    className='fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6'
                    onClick={() => setSelected(null)}
                    role='dialog'
                    aria-modal='true'
                    aria-label={selected.title}
                >
                    <button
                        type='button'
                        aria-label='Close preview'
                        className='glass-overlay absolute top-5 right-5 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer'
                        onClick={() => setSelected(null)}
                    >
                        <FiX size={22} />
                    </button>

                    <h3 className='text-white text-lg sm:text-xl font-semibold mb-5 text-center'>{selected.title}</h3>

                    <div className='flex flex-col items-center gap-5 max-w-3xl w-full' onClick={(e) => e.stopPropagation()}>
                        {/* Main Image */}
                        <div className='relative flex items-center justify-center w-full'>
                            <button
                                type='button'
                                aria-label='Previous image'
                                onClick={prev}
                                className='glass-overlay absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                            >
                                <FiChevronLeft size={22} />
                            </button>

                            <img
                                src={selected.images[activeIndex]}
                                alt={`${selected.title} ${activeIndex + 1}`}
                                className='w-72 h-72 sm:w-[480px] sm:h-[480px] md:w-[560px] md:h-[560px] object-cover rounded-2xl border border-white/15 shadow-2xl cursor-zoom-in'
                                onClick={() => setZoomed(true)}
                            />

                            <button
                                type='button'
                                aria-label='Next image'
                                onClick={next}
                                className='glass-overlay absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                            >
                                <FiChevronRight size={22} />
                            </button>
                        </div>

                        {/* Thumbnails */}
                        <div className='flex flex-wrap justify-center gap-2.5'>
                            {selected.images.map((img, i) => (
                                <button
                                    key={i}
                                    type='button'
                                    onClick={() => setActiveIndex(i)}
                                    aria-label={`View image ${i + 1}`}
                                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                                        i === activeIndex
                                            ? 'border-white ring-2 ring-white/50 opacity-100'
                                            : 'border-white/20 opacity-55 hover:opacity-90'
                                    }`}
                                >
                                    <img src={img} alt={`Thumbnail ${i + 1}`} className='w-full h-full object-cover' />
                                </button>
                            ))}
                        </div>

                        <p className='text-white/60 text-xs'>Click image to zoom</p>
                    </div>
                </div>
            )}

            {/* Zoomed / Fullscreen View */}
            {zoomed && selected && (
                <div className='fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex items-center justify-center p-4' onClick={() => setZoomed(false)}>
                    <button
                        type='button'
                        aria-label='Exit zoom'
                        className='glass-overlay absolute top-5 right-5 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                        onClick={() => setZoomed(false)}
                    >
                        <FiX size={22} />
                    </button>
                    <button
                        type='button'
                        aria-label='Previous image'
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                        className='glass-overlay absolute left-5 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                    >
                        <FiChevronLeft size={24} />
                    </button>
                    <img
                        src={selected.images[activeIndex]}
                        alt={`${selected.title} zoomed`}
                        className='max-w-full max-h-full object-contain rounded-xl'
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button
                        type='button'
                        aria-label='Next image'
                        onClick={(e) => { e.stopPropagation(); next(); }}
                        className='glass-overlay absolute right-5 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10'
                    >
                        <FiChevronRight size={24} />
                    </button>
                </div>
            )}
        </div>
    );
}

export default Sublimation;

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiChevronLeft, FiChevronRight, FiEye, FiX } from 'react-icons/fi'
import galleryData from '../../../data/personalGallery.json'

const ALL_MOMENTS = galleryData.moments || []

function optimizeCloudinaryUrl(url, width) {
    if (!url || !url.includes('/image/upload/')) return url
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`)
}

function PersonalGallery() {
    const [selectedIndex, setSelectedIndex] = useState(null)
    const [viewAllOpen, setViewAllOpen] = useState(false)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)
    const stripRef = useRef(null)
    const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false })

    const updateScrollButtons = () => {
        const el = stripRef.current
        if (!el) return
        setCanScrollLeft(el.scrollLeft > 4)
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    }

    useEffect(() => {
        updateScrollButtons()
        window.addEventListener('resize', updateScrollButtons, { passive: true })
        return () => window.removeEventListener('resize', updateScrollButtons)
    }, [])

    const scrollStrip = (direction) => {
        const el = stripRef.current
        if (!el) return
        const step = Math.max(el.clientWidth * 0.72, 260)
        el.scrollBy({ left: direction * step, behavior: 'smooth' })
    }

    const activeMoment =
        selectedIndex !== null && ALL_MOMENTS[selectedIndex]
            ? ALL_MOMENTS[selectedIndex]
            : null

    const onMouseDown = (e) => {
        const el = stripRef.current
        if (!el || e.button !== 0) return
        dragState.current = {
            active: true,
            startX: e.pageX - el.offsetLeft,
            scrollLeft: el.scrollLeft,
            moved: false,
        }
    }

    const onMouseMove = (e) => {
        const el = stripRef.current
        if (!dragState.current.active || !el) return
        const x = e.pageX - el.offsetLeft
        const delta = x - dragState.current.startX
        if (Math.abs(delta) > 6) {
            dragState.current.moved = true
        }
        if (dragState.current.moved) {
            e.preventDefault()
            el.scrollLeft = dragState.current.scrollLeft - delta
        }
    }

    const endDrag = () => {
        dragState.current.active = false
    }

    const handleCardClick = (index) => {
        if (dragState.current.moved) {
            dragState.current.moved = false
            return
        }
        setSelectedIndex(index)
    }

    const showPrev = () => {
        setSelectedIndex((prev) =>
            prev === null ? null : (prev - 1 + ALL_MOMENTS.length) % ALL_MOMENTS.length
        )
    }

    const showNext = () => {
        setSelectedIndex((prev) =>
            prev === null ? null : (prev + 1) % ALL_MOMENTS.length
        )
    }

    useEffect(() => {
        if (selectedIndex === null && !viewAllOpen) return undefined

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (selectedIndex !== null) {
                    setSelectedIndex(null)
                } else {
                    setViewAllOpen(false)
                }
            } else if (selectedIndex !== null && e.key === 'ArrowLeft') {
                setSelectedIndex((prev) =>
                    prev === null ? null : (prev - 1 + ALL_MOMENTS.length) % ALL_MOMENTS.length
                )
            } else if (selectedIndex !== null && e.key === 'ArrowRight') {
                setSelectedIndex((prev) =>
                    prev === null ? null : (prev + 1) % ALL_MOMENTS.length
                )
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [selectedIndex, viewAllOpen])

    return (
        <motion.section
            aria-labelledby="personal-gallery-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true }}
            className="w-full max-w-[1300px] mt-14 lg:mt-20 relative z-30"
        >
            <div className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-7">
                {/* Card Header: Eye Icon + Title (with short underline) & VIEW ALL */}
                <div className="flex items-end justify-between gap-4 mb-5">
                    <div className="inline-flex items-center gap-2 pb-2.5 border-b border-[var(--divider-color)]">
                        <FiEye size={15} className="text-theme-secondary shrink-0" aria-hidden="true" />
                        <h2
                            id="personal-gallery-heading"
                            className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-theme-primary"
                        >
                            Personal Gallery &amp; Moments
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => setViewAllOpen(true)}
                        className="text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer pb-1"
                    >
                        View All
                    </button>
                </div>

                {/* Single-Row Horizontal Photo Strip */}
                <div className="relative group/strip">
                    {canScrollLeft && (
                        <button
                            type="button"
                            onClick={() => scrollStrip(-1)}
                            aria-label="Scroll gallery left"
                            className="glass-overlay absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover/strip:opacity-100 focus-visible:opacity-100 hover:bg-white/20 transition-all duration-200 cursor-pointer"
                        >
                            <FiChevronLeft size={20} />
                        </button>
                    )}

                    <div
                        ref={stripRef}
                        onScroll={updateScrollButtons}
                        onMouseDown={onMouseDown}
                        onMouseMove={onMouseMove}
                        onMouseUp={endDrag}
                        onMouseLeave={endDrag}
                        className="no-scrollbar flex items-center gap-3.5 sm:gap-4 overflow-x-auto select-none cursor-grab active:cursor-grabbing"
                    >
                        {ALL_MOMENTS.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleCardClick(index)}
                                aria-label={`View photo ${index + 1}`}
                                className="group relative w-[210px] sm:w-[250px] md:w-[285px] lg:w-[320px] aspect-square shrink-0 rounded-xl sm:rounded-2xl overflow-hidden border border-[var(--glass-border-subtle)] bg-black/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                            >
                                <img
                                    src={optimizeCloudinaryUrl(item.url, 720)}
                                    alt={item.title}
                                    loading="lazy"
                                    decoding="async"
                                    draggable={false}
                                    className="w-full h-full object-cover object-[50%_22%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                />
                            </button>
                        ))}
                    </div>

                    {canScrollRight && (
                        <button
                            type="button"
                            onClick={() => scrollStrip(1)}
                            aria-label="Scroll gallery right"
                            className="glass-overlay absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover/strip:opacity-100 focus-visible:opacity-100 hover:bg-white/20 transition-all duration-200 cursor-pointer"
                        >
                            <FiChevronRight size={20} />
                        </button>
                    )}
                </div>
            </div>

            {/* View All Grid Modal + Single Photo Lightbox via Portal */}
            {typeof document !== 'undefined' &&
                createPortal(
                    <>
                        <AnimatePresence>
                            {viewAllOpen && (
                                <motion.div
                                    key="personal-gallery-all-modal"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setViewAllOpen(false)}
                                    role="dialog"
                                    aria-modal="true"
                                    aria-label="Personal Gallery & Moments"
                                    className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
                                >
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.97, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.97, y: 10 }}
                                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="glass-modal w-full max-w-5xl max-h-[86vh] rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col"
                                    >
                                        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--divider-color)]">
                                            <div className="inline-flex items-center gap-2">
                                                <FiEye size={16} className="text-theme-secondary shrink-0" />
                                                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-theme-primary">
                                                    Personal Gallery &amp; Moments
                                                </h3>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setViewAllOpen(false)}
                                                aria-label="Close gallery"
                                                className="btn-icon-glass w-9 h-9 rounded-xl"
                                            >
                                                <FiX size={18} />
                                            </button>
                                        </div>

                                        <div className="overflow-y-auto mt-5 pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4">
                                            {ALL_MOMENTS.map((item, index) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setSelectedIndex(index)}
                                                    aria-label={`View photo ${index + 1}`}
                                                    className="group relative aspect-square rounded-xl sm:rounded-2xl overflow-hidden border border-[var(--glass-border-subtle)] bg-black/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                                                >
                                                    <img
                                                        src={optimizeCloudinaryUrl(item.url, 600)}
                                                        alt={item.title}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover object-[50%_22%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <AnimatePresence>
                            {activeMoment && (
                                <motion.div
                                    key="personal-gallery-lightbox"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setSelectedIndex(null)}
                                    role="dialog"
                                    aria-modal="true"
                                    aria-label="Photo preview"
                                    className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
                                >
                                    <span className="glass-overlay absolute top-4 left-4 sm:top-6 sm:left-6 px-3.5 py-1.5 rounded-full text-xs font-medium tabular-nums z-10">
                                        {selectedIndex + 1} / {ALL_MOMENTS.length}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedIndex(null)}
                                        aria-label="Close photo preview"
                                        className="glass-overlay absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10"
                                    >
                                        <FiX size={20} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            showPrev()
                                        }}
                                        aria-label="Previous photo"
                                        className="glass-overlay absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10"
                                    >
                                        <FiChevronLeft size={22} />
                                    </button>

                                    <motion.img
                                        key={activeMoment.id}
                                        src={optimizeCloudinaryUrl(activeMoment.url, 1600)}
                                        alt={activeMoment.title}
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-2xl border border-white/15 shadow-2xl"
                                    />

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            showNext()
                                        }}
                                        aria-label="Next photo"
                                        className="glass-overlay absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer z-10"
                                    >
                                        <FiChevronRight size={22} />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>,
                    document.body
                )}
        </motion.section>
    )
}

export default PersonalGallery

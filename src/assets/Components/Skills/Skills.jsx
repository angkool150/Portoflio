import React from 'react'
import Cards from './SkillsCards'
import { SiBlender, SiCanva } from "react-icons/si";
import { FiGlobe } from "react-icons/fi"
import Illustrator from '../../Images/Illustrator-logo.png'
import Capcut from '../../Images/CapCut-Logo-Video-Editing-App-Icon.png'
import Photoshop from '../../Images/Phooshop-logo.png'
import AE from '../../Images/AE-logo.png'
import { motion } from "framer-motion"
import { SkeletonCard, SkeletonText } from '../Skeleton/Skeleton.jsx'

const SKILL_CATEGORIES = [
    {
        id: 'video-motion',
        label: 'Video & Motion',
        subtitle: 'Storytelling, editing & visual effects',
        items: [
            {
                icon: Capcut,
                title: 'CapCut',
                description: 'Montages, short films, advertisements, and documentaries.',
                iconSize: 34,
            },
            {
                icon: AE,
                title: 'After Effects',
                description: 'Motion graphics, visual effects, special effects, and compositing.',
                iconSize: 32,
            },
        ],
    },
    {
        id: 'design-layout',
        label: 'Graphic & Layout',
        subtitle: 'Branding, pubmats & apparel production',
        items: [
            {
                icon: Photoshop,
                title: 'Photoshop',
                description: 'Photo editing and custom layouts for t-shirts, jackets, jerseys, and singlets.',
                iconSize: 32,
            },
            {
                icon: SiCanva,
                icon2: Illustrator,
                title: 'Canva & Illustrator',
                description: 'Publication materials, tarpaulins, vector layouts, and presentations.',
                iconSize: 26,
                icon2Size: 30,
            },
        ],
    },
    {
        id: 'web-3d',
        label: 'Web & 3D',
        subtitle: 'Interactive interfaces & 3D assets',
        items: [
            {
                icon: FiGlobe,
                title: 'Web Development',
                description: 'JavaScript, HTML, CSS, React, and Java.',
                iconSize: 26,
            },
            {
                icon: SiBlender,
                title: 'Blender',
                description: '3D modeling, scene composition, and creative visual assets.',
                iconSize: 26,
            },
        ],
    },
]

function Skills({ loading = false }) {
    if (loading) {
        return (
            <motion.div
                key="skills-skeleton"
                id='skills'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='w-full min-h-screen font-sans pt-28 pb-20 px-4 sm:px-6 flex flex-col justify-center'
            >
                <span className="sr-only">Loading skills cards...</span>
                <div className='flex items-center justify-center flex-col mb-12'>
                    <SkeletonText lines={1} widths={['180px']} lineClassName='h-10 md:h-12' className='max-w-[180px] pb-4' />
                    <SkeletonText lines={2} widths={['100%', '76%']} className='max-w-2xl' />
                </div>

                <div className='w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6'>
                    {Array.from({ length: 3 }).map((_, index) => (
                        <SkeletonCard
                            key={index}
                            media={false}
                            avatar
                            avatarSize="md"
                            lines={3}
                            className='w-full min-h-[260px]'
                        />
                    ))}
                </div>
            </motion.div>
        )
    }

    return (
        <motion.section
            key="skills-content"
            id='skills'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className='w-full min-h-screen font-sans pt-28 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col justify-center'
        >
            <div className='max-w-6xl mx-auto w-full'>
                <div className='flex items-center justify-center flex-col text-center mb-12'>
                    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-theme-muted mb-2'>
                        Toolkit &amp; Capabilities
                    </p>
                    <h1 className='font-bold text-3xl md:text-5xl text-theme-primary tracking-tight'>
                        Skills
                    </h1>
                    <p className='text-theme-secondary text-sm md:text-base mt-4 max-w-2xl leading-relaxed'>
                        The tools I use are just the foundation; how I use them is what brings ideas to life.
                        Each piece of software plays a role in creating clean, impactful, and professional visuals.
                    </p>
                </div>

                {/* Grouped Glass Category Panels */}
                <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                    {SKILL_CATEGORIES.map((category, idx) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: idx * 0.08 }}
                            className='glass-card rounded-3xl p-6 flex flex-col gap-5'
                        >
                            <div className='border-b glass-divider pb-4'>
                                <h2 className='text-lg font-bold text-theme-primary'>{category.label}</h2>
                                <p className='text-xs text-theme-muted mt-1'>{category.subtitle}</p>
                            </div>

                            <div className='flex flex-col gap-3'>
                                {category.items.map((item) => (
                                    <Cards
                                        key={item.title}
                                        icon={item.icon}
                                        icon2={item.icon2}
                                        title={item.title}
                                        description={item.description}
                                        iconSize={item.iconSize}
                                        icon2Size={item.icon2Size}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    )
}

export default Skills

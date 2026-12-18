import React from 'react'
import { motion } from 'framer-motion'
import Card from './InforCard.jsx'
import { MdLocationOn } from "react-icons/md";
import { BsBriefcase } from "react-icons/bs";
import { FaGraduationCap } from "react-icons/fa";
import YourPhoto from '../../Images/Angkool-Pic.png';
import { FaFacebook, FaGithub, FaInstagram, FaTiktok } from "react-icons/fa6";
import { useTheme } from '../context/ThemeContext.jsx'
import { SkeletonAvatar, SkeletonCard, SkeletonText } from '../Skeleton/Skeleton.jsx'
import HangingIdBadge from './HangingIdBadge.jsx'

function About({ loading = false, onContactClick }) {
    const { isLight } = useTheme()

    if (loading) {
        return (
            <motion.div
                key="about-skeleton"
                id='about'
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className='text-white w-full flex flex-col items-center justify-center min-h-screen py-20 px-6 sm:px-12 relative overflow-hidden'
            >
                <span className="sr-only">Loading profile section...</span>

                <SkeletonAvatar size="portrait" shape="rounded" className='block lg:hidden mb-8 border-2 border-white' />

                <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center w-full max-w-[1300px] gap-10 lg:gap-20 relative z-0'>
                    <div className='w-full lg:w-auto'>
                        <SkeletonText lines={2} widths={['78%', '68%']} lineClassName='h-12 sm:h-14 md:h-16 lg:h-20' className='max-w-xl' />
                        <div className='mt-8 space-y-3'>
                            <SkeletonText lines={2} widths={['56%', '48%']} />
                            <SkeletonText lines={1} widths={['50%']} />
                        </div>
                    </div>

                    <div className='hidden lg:block'>
                        <SkeletonAvatar size="hero" shape="rounded" />
                    </div>

                    <div className='w-full lg:w-96 relative z-30'>
                        <SkeletonText lines={7} widths={['100%', '96%', '92%', '78%', '64%', '42%', '36%']} />
                    </div>
                </div>

                <div className='flex flex-col sm:flex-row justify-between w-full max-w-[1300px] gap-6 mt-16 relative z-30'>
                    <div className='flex flex-col gap-4 w-full sm:w-auto'>
                        <SkeletonCard media={false} avatar avatarSize="sm" lines={2} compact className='w-full sm:w-[280px] md:w-[300px] lg:w-[320px] h-[70px] p-3' />
                        <SkeletonCard media={false} avatar avatarSize="sm" lines={2} compact className='w-full sm:w-[280px] md:w-[300px] lg:w-[320px] h-[70px] p-3' />
                    </div>
                    <div className='flex flex-col gap-4 w-full sm:w-auto'>
                        <SkeletonCard media={false} avatar avatarSize="sm" lines={2} compact className='w-full sm:w-[280px] md:w-[300px] lg:w-[320px] h-[70px] p-3' />
                        <SkeletonCard media={false} avatar avatarSize="sm" lines={2} compact className='w-full sm:w-[280px] md:w-[300px] lg:w-[320px] h-[70px] p-3' />
                    </div>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            key="about-content"
            id='about'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className='text-white w-full flex flex-col items-center justify-center min-h-screen py-20 px-6 sm:px-12  relative overflow-hidden'
        >

            {/* Preserved original About layout wrapped cleanly so centered photo/circle stay exact */}
            <div className='w-full flex flex-col items-center justify-center min-h-screen relative'>
                {/* Mobile & MD Photo - visible only below lg */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className='block lg:hidden mb-8'
                >
                <motion.img
                    src={YourPhoto}
                    alt="Angkool"
                    className='w-[200px] h-[280px] object-cover object-top rounded-lg border-2 border-white cursor-pointer'
                    initial={{ filter: 'drop-shadow(0 0 0px rgba(255,255,255,0))' }}
                    whileHover={{
                        scale: 1.05,
                        filter: 'drop-shadow(0 0 25px rgba(255,255,255,0.8))'
                    }}
                    transition={{ duration: 0.3 }}
                />
            </motion.div>

            {/* Row: Name + Description */}
            <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center w-full max-w-[1300px] gap-10 lg:gap-20 relative z-0'>

                {/* Left: Name + Socials */}
                <motion.div
                    initial={{ x: -100, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className='w-full lg:w-auto'
                >
                    <motion.div
                        className='flex flex-col gap-0 cursor-pointer'
                        initial={{ filter: 'drop-shadow(0 0 0px rgba(255,255,255,0))' }}
                        whileHover={{
                            filter: isLight ? 'drop-shadow(0 0 0px rgba(255,255,255,0))' : 'drop-shadow(0 0 20px rgba(255,255,255,0.7))'
                        }}
                        transition={{ duration: 0.3 }}
                    >
                        <h1 className={`text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-bold leading-[0.9] ${isLight ? 'text-black' : 'text-white'}`}>ANGKOOL</h1>
                        <h1 className={`text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-bold leading-[0.9] ml-10 sm:ml-20 lg:ml-30 ${isLight ? 'text-black' : 'text-white'}`}>TAGUPA</h1>
                    </motion.div>

                    <div className={`mt-6 lg:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-x-8 ${isLight ? 'text-black' : 'text-white'}`}>
                        <a href="https://www.facebook.com/jannedenzelle.tagupa" target="_blank" rel="noopener noreferrer" className='flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer'>
                            <FaFacebook size={20} className='shrink-0' />
                            <p className='text-sm'>Angkool Denzelle Tagupa</p>
                        </a>
                        <a href="https://www.instagram.com/ice_kooled/" target="_blank" rel="noopener noreferrer" className='flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer'>
                            <FaInstagram size={20} className='shrink-0' />
                            <p className='text-sm'>@Ice_Kooled</p>
                        </a>
                        <a href="https://www.tiktok.com/@angkool_150" target="_blank" rel="noopener noreferrer" className='flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer'>
                            <FaTiktok size={20} className='shrink-0' />
                            <p className='text-sm'>Angkool Works and Effects</p>
                        </a>
                        <a href="https://github.com/angkool150" target="_blank" rel="noopener noreferrer" className='flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer'>
                            <FaGithub size={20} className='shrink-0' />
                            <p className='text-sm'>angkool150</p>
                        </a>
                    </div>
                </motion.div>

                {/* Right: Description + Roles */}
                <motion.div
                    initial={{ x: 100, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className={`w-full lg:w-96 relative z-30 ${isLight ? 'text-black' : 'text-white'}`}
                >
                    <p className='text-sm leading-relaxed'>
                        I'm a passionate all-around editor with experience in video editing, layout design, and custom apparel such as t-shirts, jerseys, and jackets. I focus on delivering high-quality visuals that are both creative and effective.
                    </p>
                    <br />
                    <p className='text-sm leading-relaxed'>
                        I continuously improve my skills and adapt to new creative challenges, delivering every project with dedication, creativity, and quality.
                    </p>

                    <div className='flex flex-col pt-6'>
                        <p className='font-semibold'>Videoeditor</p>
                        <p className='font-semibold'>Layout Artist</p>
                        <p className='font-semibold'>3D Artist</p>
                    </div>

                    <button
                        type='button'
                        onClick={onContactClick}
                        className={`${isLight ? 'bg-black text-white' : 'bg-white text-black'} mt-8 w-fit rounded-3xl border-2 border-white px-6 py-3 text-sm font-semibold transition-transform duration-300 hover:scale-105`}
                    >
                        Get in Touch
                    </button>
                </motion.div>
            </div>

            {/* Circle outline - Large screens only */}
            <div className='absolute top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden lg:block'>
                <div className={`w-[380px] h-[380px] rounded-full  ${isLight ? 'border-black border-4' : 'border-white border-2'}`} />
            </div>

            {/* Photo - Large screens only */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 hidden lg:block'
            >
                <motion.img
                    src={YourPhoto}
                    alt="Angkool"
                    className='w-[420px] h-[600px] object-cover object-top cursor-pointer'
                    initial={{ filter: 'drop-shadow(0 0 0px rgba(255,255,255,0))' }}
                    whileHover={{
                        scale: 1.05,
                        filter: 'drop-shadow(0 0 30px rgba(255,255,255,0.8))'
                    }}
                    transition={{ duration: 0.3 }}
                />
            </motion.div>

            {/* Bottom: Info Cards */}
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className='flex flex-col sm:flex-row justify-between w-full max-w-[1300px] gap-6 mt-16 relative z-30'
            >
                <div className='flex flex-col gap-4 w-full sm:w-auto'>
                    <Card icon={<MdLocationOn size={24} className='text-white' />} label="Location" value="Montevista Davao de Oro" />
                    <Card icon={<BsBriefcase size={24} className='text-white' />} label="Experience" value="3+ Years" />
                </div>
                <div className='flex flex-col gap-4 w-full sm:w-auto'>
                    <Card icon={<FaGraduationCap size={24} className='text-white' />} label="Education" value="BS Information Technology" />
                    <Card icon={<FaGraduationCap size={24} className='text-white' />} label="NC II" value="Computer System Servicing" />
                </div>
            </motion.div>
            </div>

            {/* Interactive Hanging 3D ACES ID Badge */}
            <HangingIdBadge />

        </motion.div>
    )
}

export default About

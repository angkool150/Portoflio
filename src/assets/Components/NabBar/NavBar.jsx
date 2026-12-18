import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WhiteLogo from '../../Images/AngkoolLogo/Logo-White.svg'
import BlackLogo from '../../Images/AngkoolLogo/Logo-Black.svg'
import Logo from './logo.jsx'
import { FiSun, FiMoon, FiMenu, FiX } from "react-icons/fi"
import { useTheme } from '../context/ThemeContext.jsx'
import { RouteLink, useRouter } from '../../../router/RouterContext.jsx'

const NAV_ITEMS = [
    { id: 'home', label: 'Home', to: '/' },
    { id: 'about', label: 'About', to: '/#about' },
    { id: 'skills', label: 'Skills', to: '/skills' },
    { id: 'designs', label: 'Designs', to: '/designs' },
    { id: 'videos', label: 'Videos', to: '/videos' },
    { id: 'projects', label: 'Projects', to: '/projects' },
    { id: 'certificates', label: 'Certificates', to: '/certificates' },
]

function NavBar({ isOpen, setIsOpen }) {
    const { isLight, toggleTheme } = useTheme()
    const { pathname, hash } = useRouter()
    const [homeSection, setHomeSection] = useState(() => (hash === '#about' ? 'about' : 'home'))

    useEffect(() => {
        if (pathname !== '/') return undefined

        const updateActiveSection = () => {
            const aboutEl = document.getElementById('about')
            if (!aboutEl) {
                setHomeSection(hash === '#about' ? 'about' : 'home')
                return
            }
            const rect = aboutEl.getBoundingClientRect()
            setHomeSection(rect.top <= window.innerHeight * 0.42 ? 'about' : 'home')
        }

        updateActiveSection()
        window.addEventListener('scroll', updateActiveSection, { passive: true })
        window.addEventListener('resize', updateActiveSection, { passive: true })
        return () => {
            window.removeEventListener('scroll', updateActiveSection)
            window.removeEventListener('resize', updateActiveSection)
        }
    }, [pathname, hash])

    const isItemActive = (item) => {
        if (pathname === '/') {
            return item.id === homeSection
        }
        if (item.id === 'projects') {
            return pathname === '/projects' || pathname.startsWith('/projects/')
        }
        return pathname === item.to
    }

    const handleNavClick = (item, closeMobile = false) => {
        if (item.id === 'home' || item.id === 'about') {
            setHomeSection(item.id)
        }
        if (closeMobile) {
            setIsOpen(false)
        }
    }

    return (
        <motion.nav
            aria-label="Primary navigation"
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className='fixed top-0 left-0 w-screen h-16 border-b border-white flex items-center justify-between z-50'
            style={{
                backgroundColor: isLight ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                boxShadow: '0 4px 20px rgba(255, 255, 255, 0.35)',
                transition: 'background-color 0.3s ease'
            }}
        >
            <RouteLink
                to='/'
                onClick={() => handleNavClick(NAV_ITEMS[0], true)}
                className='ml-5 cursor-pointer'
                aria-label="Go to Home"
            >
                <Logo src={isLight ? BlackLogo : WhiteLogo} alt="Logo" size={40} isLight={isLight} />
            </RouteLink>

            {/* Desktop Menu */}
            <div className='hidden md:flex gap-5 lg:gap-6 items-center font-medium text-white text-[15px] lg:text-[16px] mr-5'>
                {NAV_ITEMS.map((item) => {
                    const active = isItemActive(item)
                    return (
                        <RouteLink
                            key={item.id}
                            to={item.to}
                            onClick={() => handleNavClick(item)}
                            aria-current={active ? 'page' : undefined}
                            className={`relative py-1 cursor-pointer transition-colors ${
                                active ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
                            }`}
                        >
                            {item.label}
                            {active && (
                                <motion.span
                                    layoutId="desktop-nav-active"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                                />
                            )}
                        </RouteLink>
                    )
                })}

                {/* Desktop Theme Toggle */}
                <button
                    type='button'
                    onClick={toggleTheme}
                    aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                    className='border-white border-2 w-10 h-10 flex items-center justify-center rounded-full text-white hover:bg-white hover:text-black transition-colors cursor-pointer'
                >
                    {isLight ? <FiMoon size={20} /> : <FiSun size={20} />}
                </button>
            </div>

            {/* Mobile Menu Button & Theme Toggle */}
            <div className='md:hidden flex items-center gap-3 mr-5'>

                {/* Mobile Theme Toggle */}
                <button
                    type='button'
                    onClick={toggleTheme}
                    aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                    className='border-white border-2 w-10 h-10 flex items-center justify-center rounded-full text-white hover:bg-white hover:text-black transition-colors cursor-pointer'
                >
                    {isLight ? <FiMoon size={20} /> : <FiSun size={20} />}
                </button>

                <button
                    type='button'
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={isOpen}
                    className='text-white cursor-pointer'
                >
                    {isOpen ? <FiX size={28} /> : <FiMenu size={28} />}
                </button>
            </div>

            {/* Mobile Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className='fixed top-16 left-0 w-full border-b border-white md:hidden overflow-hidden z-40'
                        style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.85)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)'
                        }}
                    >
                        <div className='flex flex-col gap-2 p-5 font-medium text-white text-[16px]'>
                            {NAV_ITEMS.map((item) => {
                                const active = isItemActive(item)
                                return (
                                    <RouteLink
                                        key={item.id}
                                        to={item.to}
                                        onClick={() => handleNavClick(item, true)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`px-3 py-2 rounded-xl cursor-pointer transition-all ${
                                            active
                                                ? 'bg-white/20 border border-white/50 text-white font-semibold shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                                                : 'text-white/80 hover:text-white hover:bg-white/10'
                                        }`}
                                    >
                                        {item.label}
                                    </RouteLink>
                                )
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    )
}

export default NavBar

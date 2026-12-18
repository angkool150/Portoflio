import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import MarkLogo from '../../Images/AngkoolLogo/angkool-mark.svg'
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
        <motion.header
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-3 inset-x-3 sm:inset-x-6 z-50 pointer-events-none"
        >
            <nav
                aria-label="Primary navigation"
                className="glass-nav pointer-events-auto mx-auto max-w-6xl h-14 sm:h-15 rounded-2xl px-4 sm:px-5 flex items-center justify-between"
            >
                <RouteLink
                    to='/'
                    onClick={() => handleNavClick(NAV_ITEMS[0], true)}
                    className='flex items-center cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2'
                    aria-label="Go to Home"
                >
                    <Logo src={MarkLogo} alt="Angkool Logo" size={28} invert={!isLight} />
                </RouteLink>

                {/* Desktop Menu */}
                <div className='hidden md:flex items-center gap-1 lg:gap-1.5 text-[14px] lg:text-[15px] font-medium'>
                    {NAV_ITEMS.map((item) => {
                        const active = isItemActive(item)
                        return (
                            <RouteLink
                                key={item.id}
                                to={item.to}
                                onClick={() => handleNavClick(item)}
                                aria-current={active ? 'page' : undefined}
                                className={`relative px-3.5 py-1.5 rounded-xl cursor-pointer transition-colors duration-200 ${active
                                        ? 'text-theme-primary font-semibold'
                                        : 'text-theme-secondary hover:text-theme-primary'
                                    }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="desktop-nav-active"
                                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                                        className={`absolute inset-0 rounded-xl -z-10 ${isLight
                                                ? 'bg-slate-900/[0.08] border border-slate-900/[0.10]'
                                                : 'bg-white/[0.12] border border-white/[0.14]'
                                            }`}
                                    />
                                )}
                                {item.label}
                            </RouteLink>
                        )
                    })}

                    <div className="w-px h-5 mx-2 bg-[var(--divider-color)]" aria-hidden="true" />

                    {/* Desktop Theme Toggle */}
                    <button
                        type='button'
                        onClick={toggleTheme}
                        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                        className='btn-icon-glass w-9 h-9 rounded-xl'
                    >
                        {isLight ? <FiMoon size={17} /> : <FiSun size={17} />}
                    </button>
                </div>

                {/* Mobile Menu Button & Theme Toggle */}
                <div className='md:hidden flex items-center gap-2'>
                    <button
                        type='button'
                        onClick={toggleTheme}
                        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                        className='btn-icon-glass w-9 h-9 rounded-xl'
                    >
                        {isLight ? <FiMoon size={17} /> : <FiSun size={17} />}
                    </button>

                    <button
                        type='button'
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isOpen}
                        className='btn-icon-glass w-9 h-9 rounded-xl'
                    >
                        {isOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className='glass-modal pointer-events-auto mx-auto max-w-6xl mt-2 rounded-2xl md:hidden overflow-hidden'
                    >
                        <div className='flex flex-col gap-1 p-3 font-medium text-[15px]'>
                            {NAV_ITEMS.map((item) => {
                                const active = isItemActive(item)
                                return (
                                    <RouteLink
                                        key={item.id}
                                        to={item.to}
                                        onClick={() => handleNavClick(item, true)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors duration-150 ${active
                                                ? isLight
                                                    ? 'bg-slate-900/[0.08] border border-slate-900/[0.10] text-theme-primary font-semibold'
                                                    : 'bg-white/[0.12] border border-white/[0.15] text-theme-primary font-semibold'
                                                : 'text-theme-secondary hover:text-theme-primary hover:bg-[var(--glass-bg-nested)]'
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
        </motion.header>
    )
}

export default NavBar

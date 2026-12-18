import React from 'react'
import { motion } from 'framer-motion'
import { FaGithub, FaFacebook, FaTiktok, FaEnvelope, FaHeart } from 'react-icons/fa'
import { RouteLink } from '../../../router/RouterContext.jsx'
import { GITHUB_PROFILE_URL } from '../../../config/githubConfig.js'

const QUICK_LINKS = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/#about' },
    { label: 'Skills', to: '/skills' },
    { label: 'Designs', to: '/designs' },
    { label: 'Videos', to: '/videos' },
    { label: 'Projects', to: '/projects' },
    { label: 'Certificates', to: '/certificates' },
    { label: 'Contact', isContact: true },
]

function Footer({ onContactClick }) {
    const currentYear = new Date().getFullYear()

    const socialLinks = [
        { icon: FaGithub, url: GITHUB_PROFILE_URL, label: 'GitHub' },
        { icon: FaFacebook, url: 'https://www.facebook.com/jannedenzelle.tagupa', label: 'Facebook' },
        { icon: FaTiktok, url: 'https://www.tiktok.com/@angkool_150', label: 'TikTok' },
        { icon: FaEnvelope, label: 'Email', isContact: true }
    ]

    return (
        <footer className='glass-subtle w-full border-x-0 border-b-0 py-10 px-4 sm:px-6 md:py-12'>
            <div className='max-w-6xl mx-auto'>
                {/* Main Footer Content */}
                <div className='grid grid-cols-1 md:grid-cols-3 gap-8 mb-8'>
                    {/* About Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4 }}
                        className='text-center md:text-left'
                    >
                        <h3 className='text-lg md:text-xl font-bold mb-2.5 text-theme-primary'>
                            Portfolio
                        </h3>
                        <p className='text-sm text-theme-secondary leading-relaxed max-w-xs mx-auto md:mx-0'>
                            Creating impactful visuals and bringing ideas to life through design and development.
                        </p>
                    </motion.div>

                    {/* Quick Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.06 }}
                        className='text-center'
                    >
                        <h3 className='text-lg md:text-xl font-bold mb-2.5 text-theme-primary'>
                            Quick Links
                        </h3>
                        <ul className='grid grid-cols-2 gap-x-6 gap-y-2 max-w-[260px] mx-auto'>
                            {QUICK_LINKS.map((link) => (
                                <li key={link.label}>
                                    {link.isContact ? (
                                        <button
                                            type='button'
                                            onClick={onContactClick}
                                            className='text-sm text-theme-secondary hover:text-theme-primary transition-colors duration-200 cursor-pointer'
                                        >
                                            {link.label}
                                        </button>
                                    ) : (
                                        <RouteLink
                                            to={link.to}
                                            className='text-sm text-theme-secondary hover:text-theme-primary transition-colors duration-200'
                                        >
                                            {link.label}
                                        </RouteLink>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Social Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.12 }}
                        className='text-center md:text-right'
                    >
                        <h3 className='text-lg md:text-xl font-bold mb-3 text-theme-primary'>
                            Connect
                        </h3>
                        <div className='flex justify-center md:justify-end gap-2.5'>
                            {socialLinks.map((social) => {
                                const commonProps = {
                                    'aria-label': social.label,
                                    className: 'btn-icon-glass w-10 h-10 rounded-xl',
                                }

                                return social.isContact ? (
                                    <button key={social.label} type='button' onClick={onContactClick} {...commonProps}>
                                        <social.icon size={17} />
                                    </button>
                                ) : (
                                    <a key={social.label} href={social.url} target='_blank' rel='noopener noreferrer' {...commonProps}>
                                        <social.icon size={17} />
                                    </a>
                                )
                            })}
                        </div>
                    </motion.div>
                </div>

                {/* Divider */}
                <div className='w-full border-t glass-divider mb-6' />

                {/* Copyright */}
                <div className='text-center text-xs sm:text-sm text-theme-muted'>
                    <p className='flex items-center justify-center gap-1.5 flex-wrap'>
                        <span>© {currentYear} Portfolio. Made with</span>
                        <FaHeart className='text-rose-500 inline' size={13} aria-hidden="true" />
                        <span>All rights reserved.</span>
                    </p>
                </div>
            </div>
        </footer>
    )
}

export default Footer

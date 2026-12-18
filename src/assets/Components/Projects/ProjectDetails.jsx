import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaGithub, FaStar, FaCodeBranch, FaCheckCircle, FaLayerGroup, FaExclamationTriangle, FaTools } from 'react-icons/fa'
import { FiArrowLeft, FiExternalLink, FiMaximize2, FiX, FiClock } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext.jsx'
import { RouteLink } from '../../../router/RouterContext.jsx'
import { getProjectBySlug } from '../../../data/projects.js'
import { fetchGitHubReposMap } from '../../../services/githubService.js'
import { GITHUB_USERNAME } from '../../../config/githubConfig.js'

function ProjectDetails({ slug }) {
    const { isLight } = useTheme()
    const project = getProjectBySlug(slug)
    const [liveRepo, setLiveRepo] = useState(null)
    const [lightboxItem, setLightboxItem] = useState(null)
    const [failedImages, setFailedImages] = useState({})

    useEffect(() => {
        if (!project) return undefined
        const controller = new AbortController()

        fetchGitHubReposMap(GITHUB_USERNAME, { signal: controller.signal })
            .then((map) => {
                const match = map[project.repoName.toLowerCase()]
                if (match) setLiveRepo(match)
            })
            .catch(() => {
                // Keep static metadata cleanly when GitHub REST API is unavailable
            })

        return () => controller.abort()
    }, [project])

    useEffect(() => {
        if (project?.name) {
            document.title = `${project.name} | Angkool Tagupa Portfolio`
        }
        return () => {
            document.title = 'Janne Denzelle Tagupa Portfolio'
        }
    }, [project])

    useEffect(() => {
        if (!lightboxItem) return undefined
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setLightboxItem(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [lightboxItem])

    const glassCardClass = `${
        isLight ? 'bg-glass-dark' : 'bg-glass'
    } border-2 border-white/80 rounded-2xl text-white`

    if (!project) {
        return (
            <section className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${glassCardClass} max-w-lg w-full p-8 text-center`}
                >
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">Project Not Found</h1>
                    <p className="mt-3 text-sm sm:text-base text-white/80">
                        The project you are looking for does not exist or may have been moved.
                    </p>
                    <RouteLink
                        to="/projects"
                        className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/15 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-black transition-all"
                    >
                        <FiArrowLeft size={16} />
                        <span>Back to Projects</span>
                    </RouteLink>
                </motion.div>
            </section>
        )
    }

    const visiblePreviews = (project.previews || []).filter((item) => !failedImages[item.src])
    const updatedLabel = liveRepo?.updatedAt
        ? new Date(liveRepo.updatedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null

    return (
        <motion.section
            key={project.slug}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8"
        >
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Back to Projects Navigation */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <RouteLink
                        to="/projects"
                        className={`inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-[1.03] ${
                            isLight ? 'bg-glass-dark' : 'bg-glass hover:shadow-[0_0_18px_rgba(255,255,255,0.45)]'
                        }`}
                    >
                        <FiArrowLeft size={16} />
                        <span>Back to Projects</span>
                    </RouteLink>

                    {updatedLabel && (
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border border-white/40 px-3.5 py-1.5 text-xs font-medium text-white/90 ${
                                isLight ? 'bg-glass-dark' : 'bg-glass'
                            }`}
                        >
                            <FiClock size={13} />
                            <span>Updated {updatedLabel}</span>
                        </span>
                    )}
                </div>

                {/* 1. Project Header */}
                <motion.header
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className={`${glassCardClass} p-6 sm:p-8 lg:p-10`}
                >
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                        <span className="rounded-full border border-white/60 bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                            {project.category}
                        </span>
                        {liveRepo?.language && (
                            <span className="rounded-full border border-white/35 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                                {liveRepo.language}
                            </span>
                        )}
                        {liveRepo?.stars > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/35 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                                <FaStar size={12} />
                                {liveRepo.stars}
                            </span>
                        )}
                        {liveRepo?.forks > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/35 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                                <FaCodeBranch size={12} />
                                {liveRepo.forks}
                            </span>
                        )}
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                        {project.name}
                    </h1>

                    <p className="mt-4 text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 max-w-3xl">
                        {project.shortDescription}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 rounded-full border-2 border-white bg-white px-6 py-2.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-105 hover:shadow-[0_0_22px_rgba(255,255,255,0.6)]"
                        >
                            <FaGithub size={18} />
                            <span>GitHub Repository</span>
                        </a>

                        {project.liveUrl && (
                            <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2.5 rounded-full border-2 border-white bg-white/10 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-white hover:text-black"
                            >
                                <FiExternalLink size={16} />
                                <span>Visit Website</span>
                            </a>
                        )}
                    </div>
                </motion.header>

                {/* 2. Overview & 3. The Challenge */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className={`${glassCardClass} p-6 sm:p-8`}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/10">
                                <FaLayerGroup size={18} />
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold">Overview</h2>
                        </div>
                        <p className="text-sm sm:text-base leading-relaxed text-white/85">
                            {project.overview}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.14 }}
                        className={`${glassCardClass} p-6 sm:p-8`}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/10">
                                <FaExclamationTriangle size={18} />
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold">The Challenge</h2>
                        </div>
                        <p className="text-sm sm:text-base leading-relaxed text-white/85">
                            {project.challenge}
                        </p>
                    </motion.div>
                </div>

                {/* 4. Key Features */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.18 }}
                    className={`${glassCardClass} p-6 sm:p-8`}
                >
                    <div className="flex items-center gap-3 mb-5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/10">
                            <FaCheckCircle size={18} />
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold">Key Features</h2>
                    </div>

                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {project.features.map((feature, idx) => (
                            <li
                                key={idx}
                                className="flex items-start gap-3 rounded-xl border border-white/25 bg-white/5 p-4 text-sm sm:text-[15px] leading-relaxed text-white/90"
                            >
                                <FaCheckCircle size={15} className="shrink-0 mt-1 text-white/90" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* 5. Technologies Used */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.22 }}
                    className={`${glassCardClass} p-6 sm:p-8`}
                >
                    <div className="flex items-center gap-3 mb-5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/10">
                            <FaTools size={17} />
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold">Technologies Used</h2>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        {project.technologies.map((tech) => (
                            <span
                                key={tech}
                                className="rounded-full border border-white/50 bg-white/12 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/25"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* 6. Project Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.26 }}
                    className={`${glassCardClass} p-6 sm:p-8`}
                >
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                        <h2 className="text-xl sm:text-2xl font-bold">Project Preview</h2>
                        {visiblePreviews.length > 0 && (
                            <span className="text-xs text-white/70">
                                Click any screenshot to inspect full size
                            </span>
                        )}
                    </div>

                    {visiblePreviews.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {visiblePreviews.map((item) => (
                                <button
                                    key={item.src}
                                    type="button"
                                    onClick={() => setLightboxItem(item)}
                                    className="group relative overflow-hidden rounded-xl border border-white/40 bg-black/30 text-left transition-all hover:border-white hover:shadow-[0_0_24px_rgba(255,255,255,0.3)] cursor-pointer"
                                >
                                    <div className="aspect-video w-full overflow-hidden">
                                        <img
                                            src={item.src}
                                            alt={item.caption}
                                            loading="lazy"
                                            onError={() =>
                                                setFailedImages((prev) => ({ ...prev, [item.src]: true }))
                                            }
                                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-black/45">
                                        <span className="text-xs sm:text-sm font-medium text-white/90 truncate">
                                            {item.caption}
                                        </span>
                                        <FiMaximize2 size={14} className="shrink-0 text-white/75 group-hover:text-white" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-white/25 bg-white/5 p-6 text-center">
                            <p className="text-sm sm:text-base text-white/80">
                                This project runs as a source-level / local environment application. Inspect the full source code, setup steps, and implementation directly on GitHub.
                            </p>
                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/10 px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white hover:text-black transition-all"
                            >
                                <FaGithub size={16} />
                                <span>Explore Source on GitHub</span>
                            </a>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Fullscreen Screenshot Lightbox */}
            <AnimatePresence>
                {lightboxItem && (
                    <motion.div
                        className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightboxItem(null)}
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxItem(null)}
                            aria-label="Close preview"
                            className="fixed top-4 right-4 w-12 h-12 bg-glass border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors shadow-lg z-10 cursor-pointer"
                        >
                            <FiX size={24} />
                        </button>
                        <motion.div
                            className="relative max-w-6xl max-h-[85vh] w-full flex flex-col items-center justify-center gap-3"
                            initial={{ scale: 0.9, y: 24 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 24 }}
                            transition={{ type: 'spring', damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={lightboxItem.src}
                                alt={lightboxItem.caption}
                                className="max-w-full max-h-[78vh] object-contain rounded-2xl border-2 border-white shadow-2xl"
                            />
                            <p className="text-sm font-medium text-white/90 text-center">
                                {lightboxItem.caption}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.section>
    )
}

export default ProjectDetails

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaGithub, FaStar, FaCodeBranch, FaCheckCircle, FaLayerGroup, FaExclamationTriangle, FaTools } from 'react-icons/fa'
import { FiArrowLeft, FiExternalLink, FiMaximize2, FiX, FiClock } from 'react-icons/fi'
import { RouteLink } from '../../../router/RouterContext.jsx'
import { getProjectBySlug } from '../../../data/projects.js'
import { fetchGitHubReposMap } from '../../../services/githubService.js'
import { GITHUB_USERNAME } from '../../../config/githubConfig.js'

function ProjectDetails({ slug }) {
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

    if (!project) {
        return (
            <section className="w-full min-h-screen pt-28 pb-20 px-4 sm:px-6 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-3xl max-w-lg w-full p-8 text-center"
                >
                    <h1 className="text-2xl sm:text-3xl font-bold text-theme-primary">Project Not Found</h1>
                    <p className="mt-3 text-sm sm:text-base text-theme-secondary">
                        The project you are looking for does not exist or may have been moved.
                    </p>
                    <RouteLink
                        to="/projects"
                        className="btn-primary mt-6 rounded-full px-6 py-2.5 text-sm"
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
                        className="btn-glass rounded-full px-4 py-2 text-sm"
                    >
                        <FiArrowLeft size={15} />
                        <span>Back to Projects</span>
                    </RouteLink>

                    {updatedLabel && (
                        <span className="glass-subtle inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-theme-secondary">
                            <FiClock size={13} />
                            <span>Updated {updatedLabel}</span>
                        </span>
                    )}
                </div>

                {/* 1. Project Header */}
                <motion.header
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10"
                >
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className="glass-nested rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-theme-primary">
                            {project.category}
                        </span>
                        {liveRepo?.language && (
                            <span className="glass-nested rounded-full px-3 py-1 text-xs font-medium text-theme-secondary">
                                {liveRepo.language}
                            </span>
                        )}
                        {liveRepo?.stars > 0 && (
                            <span className="glass-nested inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-theme-secondary">
                                <FaStar size={11} />
                                {liveRepo.stars}
                            </span>
                        )}
                        {liveRepo?.forks > 0 && (
                            <span className="glass-nested inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-theme-secondary">
                                <FaCodeBranch size={11} />
                                {liveRepo.forks}
                            </span>
                        )}
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-theme-primary leading-tight">
                        {project.name}
                    </h1>

                    <p className="mt-4 text-sm sm:text-base lg:text-lg leading-relaxed text-theme-secondary max-w-3xl">
                        {project.shortDescription}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary rounded-full px-6 py-2.5 text-sm"
                        >
                            <FaGithub size={17} />
                            <span>GitHub Repository</span>
                        </a>

                        {project.liveUrl && (
                            <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-glass rounded-full px-6 py-2.5 text-sm"
                            >
                                <FiExternalLink size={15} />
                                <span>Visit Website</span>
                            </a>
                        )}
                    </div>
                </motion.header>

                {/* 2. Overview & 3. The Challenge */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.06 }}
                        className="glass-card rounded-3xl p-6 sm:p-8"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <span className="glass-nested flex h-10 w-10 items-center justify-center rounded-xl text-theme-primary">
                                <FaLayerGroup size={17} />
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold text-theme-primary">Overview</h2>
                        </div>
                        <p className="text-sm sm:text-base leading-relaxed text-theme-secondary">
                            {project.overview}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        className="glass-card rounded-3xl p-6 sm:p-8"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <span className="glass-nested flex h-10 w-10 items-center justify-center rounded-xl text-theme-primary">
                                <FaExclamationTriangle size={17} />
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold text-theme-primary">The Challenge</h2>
                        </div>
                        <p className="text-sm sm:text-base leading-relaxed text-theme-secondary">
                            {project.challenge}
                        </p>
                    </motion.div>
                </div>

                {/* 4. Key Features */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.14 }}
                    className="glass-card rounded-3xl p-6 sm:p-8"
                >
                    <div className="flex items-center gap-3 mb-5">
                        <span className="glass-nested flex h-10 w-10 items-center justify-center rounded-xl text-theme-primary">
                            <FaCheckCircle size={17} />
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold text-theme-primary">Key Features</h2>
                    </div>

                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {project.features.map((feature, idx) => (
                            <li
                                key={idx}
                                className="glass-nested flex items-start gap-3 rounded-2xl p-4 text-sm sm:text-[15px] leading-relaxed text-theme-secondary"
                            >
                                <FaCheckCircle size={14} className="shrink-0 mt-1 text-theme-primary" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* 5. Technologies Used */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.18 }}
                    className="glass-card rounded-3xl p-6 sm:p-8"
                >
                    <div className="flex items-center gap-3 mb-5">
                        <span className="glass-nested flex h-10 w-10 items-center justify-center rounded-xl text-theme-primary">
                            <FaTools size={16} />
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold text-theme-primary">Technologies Used</h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                            <span
                                key={tech}
                                className="glass-nested glass-nested-interactive rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium text-theme-primary"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* 6. Project Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.22 }}
                    className="glass-card rounded-3xl p-6 sm:p-8"
                >
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                        <h2 className="text-xl sm:text-2xl font-bold text-theme-primary">Project Preview</h2>
                        {visiblePreviews.length > 0 && (
                            <span className="text-xs text-theme-muted">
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
                                    className="group glass-nested glass-nested-interactive relative overflow-hidden rounded-2xl text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                                >
                                    <div className="aspect-video w-full overflow-hidden">
                                        <img
                                            src={item.src}
                                            alt={item.caption}
                                            loading="lazy"
                                            onError={() =>
                                                setFailedImages((prev) => ({ ...prev, [item.src]: true }))
                                            }
                                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-4 py-3 border-t glass-divider">
                                        <span className="text-xs sm:text-sm font-medium text-theme-primary truncate">
                                            {item.caption}
                                        </span>
                                        <FiMaximize2 size={14} className="shrink-0 text-theme-muted group-hover:text-theme-primary transition-colors" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-nested rounded-2xl p-6 text-center">
                            <p className="text-sm sm:text-base text-theme-secondary">
                                This project runs as a source-level / local environment application. Inspect the full source code, setup steps, and implementation directly on GitHub.
                            </p>
                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary mt-4 rounded-full px-5 py-2 text-xs sm:text-sm"
                            >
                                <FaGithub size={15} />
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
                        className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setLightboxItem(null)}
                        role="dialog"
                        aria-modal="true"
                        aria-label={lightboxItem.caption}
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxItem(null)}
                            aria-label="Close preview"
                            className="glass-overlay fixed top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors z-10 cursor-pointer"
                        >
                            <FiX size={22} />
                        </button>
                        <motion.div
                            className="relative max-w-6xl max-h-[85vh] w-full flex flex-col items-center justify-center gap-3"
                            initial={{ scale: 0.96, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={lightboxItem.src}
                                alt={lightboxItem.caption}
                                className="max-w-full max-h-[78vh] object-contain rounded-2xl border border-white/15 shadow-2xl"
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

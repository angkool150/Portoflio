import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { FaGithub, FaStar, FaCode, FaGamepad, FaGlobe, FaTerminal } from 'react-icons/fa'
import { FiArrowUpRight, FiExternalLink } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext.jsx'
import { RouteLink } from '../../../router/RouterContext.jsx'

function CategoryIcon({ category }) {
    if (category === 'Game Development') return <FaGamepad size={26} className="text-theme-primary" />
    if (category === 'Software') return <FaTerminal size={24} className="text-theme-primary" />
    return <FaGlobe size={24} className="text-theme-primary" />
}

function ProjectCard({ project, liveRepo, index = 0 }) {
    const { isLight } = useTheme()
    const [imgFailed, setImgFailed] = useState(false)

    const hasThumb = Boolean(project.thumbnail && !imgFailed)
    const stars = liveRepo?.stars ?? 0
    const primaryLanguage = liveRepo?.language || project.technologies?.[0] || ''
    const detailPath = `/projects/${project.slug}`

    return (
        <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
            className="group glass-card glass-interactive relative flex flex-col rounded-2xl overflow-hidden"
        >
            {/* Primary clickable area navigates to Project Details */}
            <RouteLink
                to={detailPath}
                className="flex flex-col flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                aria-label={`View ${project.name} project details`}
            >
                {/* Thumbnail or clean technical preview header */}
                <div className={`relative h-48 w-full overflow-hidden border-b glass-divider ${isLight ? 'bg-slate-200/60' : 'bg-black/35'}`}>
                    {hasThumb ? (
                        <img
                            src={project.thumbnail}
                            alt={`${project.name} preview`}
                            loading="lazy"
                            onError={() => setImgFailed(true)}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                    ) : (
                        <div className={`relative flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center ${
                            isLight
                                ? 'bg-gradient-to-br from-slate-200/70 via-white/60 to-slate-300/60'
                                : 'bg-gradient-to-br from-white/[0.06] via-black/30 to-white/[0.03]'
                        }`}>
                            <div
                                className="pointer-events-none absolute inset-0 opacity-20"
                                style={{
                                    backgroundImage: isLight
                                        ? 'radial-gradient(rgba(15,23,42,0.35) 1px, transparent 1px)'
                                        : 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
                                    backgroundSize: '18px 18px',
                                }}
                            />
                            <div className="glass-nested relative z-10 flex h-13 w-13 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-0.5">
                                <CategoryIcon category={project.category} />
                            </div>
                            <div className="relative z-10 flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-theme-muted">
                                <FaCode size={12} />
                                <span>{primaryLanguage || project.category}</span>
                            </div>
                        </div>
                    )}

                    {/* Top overlay badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="glass-overlay rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide">
                            {project.category}
                        </span>

                        {stars > 0 && (
                            <span className="glass-overlay inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                                <FaStar size={11} />
                                {stars}
                            </span>
                        )}
                    </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold leading-snug text-theme-primary">
                            {project.name}
                        </h3>
                        <FiArrowUpRight
                            size={18}
                            className="shrink-0 mt-1 text-theme-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-theme-primary"
                        />
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-theme-secondary line-clamp-3">
                        {project.shortDescription}
                    </p>

                    {/* Technologies */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                            <span
                                key={tech}
                                className="glass-nested rounded-full px-2.5 py-0.5 text-[11px] font-medium text-theme-secondary"
                            >
                                {tech}
                            </span>
                        ))}
                        {project.technologies.length > 4 && (
                            <span className="glass-nested rounded-full px-2.5 py-0.5 text-[11px] font-medium text-theme-muted">
                                +{project.technologies.length - 4}
                            </span>
                        )}
                    </div>
                </div>
            </RouteLink>

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between gap-2 border-t glass-divider px-5 py-3 bg-[var(--glass-bg-nested)]">
                <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-theme-primary hover:opacity-75 transition-opacity"
                >
                    <FaGithub size={15} />
                    <span>GitHub</span>
                </a>

                <div className="flex items-center gap-2.5">
                    {project.liveUrl && (
                        <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-theme-secondary hover:text-theme-primary transition-colors"
                            aria-label={`Visit live website for ${project.name}`}
                        >
                            <FiExternalLink size={13} />
                            <span>Live</span>
                        </a>
                    )}
                    <RouteLink
                        to={detailPath}
                        className="btn-primary rounded-full px-3.5 py-1 text-xs"
                    >
                        <span>Details</span>
                        <FiArrowUpRight size={13} />
                    </RouteLink>
                </div>
            </div>
        </motion.article>
    )
}

export default ProjectCard

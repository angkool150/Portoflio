import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { FaGithub, FaStar, FaCode, FaGamepad, FaGlobe, FaTerminal } from 'react-icons/fa'
import { FiArrowUpRight, FiExternalLink } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext.jsx'
import { RouteLink } from '../../../router/RouterContext.jsx'

function CategoryIcon({ category }) {
    if (category === 'Game Development') return <FaGamepad size={28} className="text-white/85" />
    if (category === 'Software') return <FaTerminal size={26} className="text-white/85" />
    return <FaGlobe size={26} className="text-white/85" />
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
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
            whileHover={{
                y: -6,
                boxShadow: isLight
                    ? '0 20px 45px -12px rgba(0, 0, 0, 0.5)'
                    : '0 0 28px rgba(255, 255, 255, 0.45), 0 0 54px rgba(255, 255, 255, 0.18)',
            }}
            className={`group relative flex flex-col rounded-2xl border-2 border-white/80 overflow-hidden text-white transition-all duration-300 ${
                isLight ? 'bg-glass-dark' : 'bg-glass'
            }`}
        >
            {/* Primary clickable area navigates to dynamic Project Details page in the same tab */}
            <RouteLink
                to={detailPath}
                className="flex flex-col flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                aria-label={`View ${project.name} project details`}
            >
                {/* Thumbnail or frosted technical preview header */}
                <div className="relative h-48 w-full overflow-hidden border-b border-white/25 bg-black/35">
                    {hasThumb ? (
                        <img
                            src={project.thumbnail}
                            alt={`${project.name} preview`}
                            loading="lazy"
                            onError={() => setImgFailed(true)}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center bg-gradient-to-br from-white/10 via-black/30 to-white/5">
                            <div
                                className="pointer-events-none absolute inset-0 opacity-20"
                                style={{
                                    backgroundImage:
                                        'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
                                    backgroundSize: '18px 18px',
                                }}
                            />
                            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/50 bg-white/10 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                                <CategoryIcon category={project.category} />
                            </div>
                            <div className="relative z-10 flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-white/75">
                                <FaCode size={12} />
                                <span>{primaryLanguage || project.category}</span>
                            </div>
                        </div>
                    )}

                    {/* Top overlay badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/50 bg-black/65 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
                            {project.category}
                        </span>

                        {stars > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                                <FaStar size={11} className="text-white" />
                                {stars}
                            </span>
                        )}
                    </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg sm:text-xl font-bold leading-snug text-white group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.65)] transition-all">
                            {project.name}
                        </h3>
                        <FiArrowUpRight
                            size={20}
                            className="shrink-0 mt-1 text-white/75 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                        />
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-white/85 line-clamp-3">
                        {project.shortDescription}
                    </p>

                    {/* Technologies */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                            <span
                                key={tech}
                                className="rounded-full border border-white/35 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/95"
                            >
                                {tech}
                            </span>
                        ))}
                        {project.technologies.length > 4 && (
                            <span className="rounded-full border border-white/25 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white/75">
                                +{project.technologies.length - 4}
                            </span>
                        )}
                    </div>
                </div>
            </RouteLink>

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between gap-2 border-t border-white/20 px-5 py-3 bg-black/15">
                <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white/90 hover:text-white transition-colors"
                >
                    <FaGithub size={15} />
                    <span>GitHub Repo</span>
                </a>

                <div className="flex items-center gap-3">
                    {project.liveUrl && (
                        <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white transition-colors"
                            aria-label={`Visit live website for ${project.name}`}
                        >
                            <FiExternalLink size={13} />
                            <span>Live</span>
                        </a>
                    )}
                    <RouteLink
                        to={detailPath}
                        className="inline-flex items-center gap-1 rounded-full border border-white/50 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white hover:text-black transition-all"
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

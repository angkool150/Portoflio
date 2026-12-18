import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext.jsx'
import { SkeletonCard, SkeletonText } from '../Skeleton/Skeleton.jsx'
import { FEATURED_PROJECTS } from '../../../data/projects.js'
import { fetchGitHubReposMap } from '../../../services/githubService.js'
import { GITHUB_USERNAME } from '../../../config/githubConfig.js'
import ProjectCard from './ProjectCard.jsx'
import GitHubContributions from './GitHubContributions.jsx'

function Projects({ loading = false }) {
    const { isLight } = useTheme()
    const [reposMap, setReposMap] = useState({})

    useEffect(() => {
        const controller = new AbortController()
        fetchGitHubReposMap(GITHUB_USERNAME, { signal: controller.signal })
            .then((map) => setReposMap(map || {}))
            .catch(() => {
                // Featured project cards render cleanly even if GitHub REST API is rate-limited
            })
        return () => controller.abort()
    }, [])

    if (loading) {
        return (
            <motion.div
                key="projects-skeleton"
                id="projects"
                aria-busy="true"
                aria-live="polite"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full min-h-screen font-sans pt-28 pb-20 px-4 sm:px-6 lg:px-8"
            >
                <span className="sr-only">Loading projects showcase...</span>
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col items-center mb-12">
                        <SkeletonText lines={1} widths={['220px']} lineClassName="h-10 md:h-12" className="max-w-[220px] pb-4" />
                        <SkeletonText lines={2} widths={['100%', '72%']} className="max-w-2xl" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <SkeletonCard key={idx} media mediaClassName="h-44" lines={3} className="w-full" />
                        ))}
                    </div>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            key="projects-content"
            id="projects"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="w-full min-h-screen font-sans pt-28 pb-20 px-4 sm:px-6 lg:px-8"
        >
            <div className="max-w-7xl mx-auto">
                {/* Page Header */}
                <div className={`flex flex-col items-center text-center mb-12 ${isLight ? 'text-black' : 'text-white'}`}>
                    <motion.h1
                        className={`font-bold text-3xl md:text-5xl lg:text-[50px] font-sans cursor-pointer pb-4 ${
                            isLight ? 'text-black' : 'text-white'
                        }`}
                        initial={{ textShadow: '0 0 0px rgba(255,255,255,0)' }}
                        whileHover={{
                            scale: 1.08,
                            textShadow: isLight
                                ? '0 0 0px rgba(255,255,255,0)'
                                : '0 0 20px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.6)',
                        }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                        Projects
                    </motion.h1>
                    <p className="text-sm md:text-base max-w-2xl leading-relaxed">
                        Pinned featured repositories from my GitHub—click any card to inspect the full case study.
                    </p>
                </div>

                {/* Featured Projects Section */}
                <section aria-labelledby="featured-projects-heading" className="mb-16">
                    <div className={`mb-8 ${isLight ? 'text-black' : 'text-white'}`}>
                        <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${isLight ? 'text-black/65' : 'text-white/65'}`}>
                            Pinned on GitHub
                        </p>
                        <h2 id="featured-projects-heading" className="text-2xl sm:text-3xl font-bold mt-1">
                            Featured Projects
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {FEATURED_PROJECTS.map((project, index) => (
                            <ProjectCard
                                key={project.slug}
                                project={project}
                                liveRepo={reposMap[project.repoName.toLowerCase()]}
                                index={index}
                            />
                        ))}
                    </div>
                </section>

                {/* GitHub Contributions Section */}
                <GitHubContributions username={GITHUB_USERNAME} />
            </div>
        </motion.div>
    )
}

export default Projects

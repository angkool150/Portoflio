import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FaGithub, FaFire, FaTrophy } from 'react-icons/fa'
import { FiCalendar, FiExternalLink, FiGitCommit, FiRefreshCw } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi2'
import { useTheme } from '../context/ThemeContext.jsx'
import { SkeletonBlock } from '../Skeleton/Skeleton.jsx'
import { GITHUB_PROFILE_URL, GITHUB_USERNAME } from '../../../config/githubConfig.js'
import {
    buildContributionView,
    fetchGitHubContributions,
    formatContributionDate,
} from '../../../services/githubService.js'

const CELL_SIZE = 13
const CELL_GAP = 4
const COLUMN_PITCH = CELL_SIZE + CELL_GAP

const LEVEL_CLASSES = [
    'bg-white/[0.06] border border-white/15',
    'bg-white/25 border border-white/30',
    'bg-white/50 border border-white/45',
    'bg-white/75 border border-white/70',
    'bg-white border border-white shadow-[0_0_8px_rgba(255,255,255,0.65)]',
]

function StatCard({ label, value, unit, icon, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay }}
            whileHover={{ y: -3, borderColor: 'rgba(255,255,255,0.75)' }}
            className="rounded-xl border border-white/35 bg-white/[0.07] p-4 sm:p-5 backdrop-blur-md transition-all duration-300"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
                    {label}
                </span>
                <span className="text-white/70">{icon}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
                    {value.toLocaleString()}
                </span>
                <span className="text-xs sm:text-sm font-medium text-white/70">{unit}</span>
            </div>
        </motion.div>
    )
}

function GitHubContributions({ username = GITHUB_USERNAME }) {
    const { isLight } = useTheme()
    const [payload, setPayload] = useState(null)
    const [selectedYear, setSelectedYear] = useState('last')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [tooltip, setTooltip] = useState(null)
    const scrollAreaRef = useRef(null)

    const loadData = useCallback(
        async (forceRefresh = false, signal) => {
            setLoading(true)
            setError('')
            try {
                const data = await fetchGitHubContributions(username, { forceRefresh, signal })
                setPayload(data)
            } catch (err) {
                if (err?.name === 'AbortError') return
                setError(err?.message || 'Unable to load GitHub contribution activity right now.')
            } finally {
                setLoading(false)
            }
        },
        [username]
    )

    useEffect(() => {
        const controller = new AbortController()
        loadData(false, controller.signal)
        return () => controller.abort()
    }, [loadData])

    const availableYears = useMemo(() => payload?.years || [], [payload])

    const view = useMemo(() => {
        if (!payload?.contributions) return null
        return buildContributionView(payload.contributions, selectedYear)
    }, [payload, selectedYear])

    const handleCellHover = (event, day) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setTooltip({
            day,
            x: rect.left + rect.width / 2,
            y: rect.top - 10,
        })
    }

    const clearTooltip = () => setTooltip(null)

    useEffect(() => {
        if (!tooltip) return undefined
        const dismiss = () => setTooltip(null)
        window.addEventListener('scroll', dismiss, { passive: true })
        return () => window.removeEventListener('scroll', dismiss)
    }, [tooltip])

    const totalLabel = selectedYear === 'last' ? 'Past Year Total' : `${selectedYear} Total`

    return (
        <motion.section
            aria-labelledby="github-contributions-heading"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.5 }}
            className={`w-full rounded-2xl border-2 border-white/80 p-5 sm:p-7 lg:p-8 text-white ${
                isLight ? 'bg-glass-dark' : 'bg-glass'
            }`}
        >
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/20">
                <div className="flex items-start sm:items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-white/80 bg-black/45 shadow-[0_0_16px_rgba(255,255,255,0.2)]">
                        <FaGithub size={24} className="text-white" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2
                                id="github-contributions-heading"
                                className="text-base sm:text-lg font-bold tracking-[0.08em] uppercase text-white"
                            >
                                GitHub Contributions
                            </h2>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/95">
                                <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                                @{username}
                            </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-white/75">
                            Code activity, commit history &amp; open-source project contributions
                        </p>
                    </div>
                </div>

                <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/60 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_18px_rgba(255,255,255,0.45)]"
                >
                    <span>View GitHub Profile</span>
                    <FiExternalLink size={15} />
                </a>
            </div>

            {/* Loading State */}
            {loading && !view && (
                <div className="mt-6 space-y-6" aria-busy="true" role="status">
                    <span className="sr-only">Loading GitHub contribution activity...</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <SkeletonBlock key={i} className="h-24 w-full" rounded="xl" />
                        ))}
                    </div>
                    <div className="flex gap-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <SkeletonBlock key={i} className="h-8 w-20" rounded="lg" />
                        ))}
                    </div>
                    <SkeletonBlock className="h-44 w-full" rounded="xl" />
                </div>
            )}

            {/* Error State (only when no real cached data exists) */}
            {!loading && error && !view && (
                <div className="mt-6 rounded-xl border border-white/35 bg-black/25 p-6 text-center">
                    <p className="text-sm sm:text-base font-medium text-white">{error}</p>
                    <p className="mt-1.5 text-xs sm:text-sm text-white/70">
                        Live contribution counts are fetched directly from GitHub without fabricated placeholders.
                    </p>
                    <button
                        type="button"
                        onClick={() => loadData(true)}
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/10 px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white hover:text-black transition-all cursor-pointer"
                    >
                        <FiRefreshCw size={14} />
                        <span>Retry</span>
                    </button>
                </div>
            )}

            {/* Loaded Data View */}
            {view && (
                <div className="mt-6 space-y-6">
                    {/* 4 Glassmorphic Statistics Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                        <StatCard
                            label={totalLabel}
                            value={view.stats.totalContributions}
                            unit={view.stats.totalContributions === 1 ? 'contribution' : 'contributions'}
                            icon={<FiCalendar size={17} />}
                            delay={0}
                        />
                        <StatCard
                            label="Current Streak"
                            value={view.stats.currentStreak}
                            unit={view.stats.currentStreak === 1 ? 'day' : 'days'}
                            icon={<FaFire size={16} />}
                            delay={0.05}
                        />
                        <StatCard
                            label="Longest Streak"
                            value={view.stats.longestStreak}
                            unit={view.stats.longestStreak === 1 ? 'day' : 'days'}
                            icon={<FaTrophy size={16} />}
                            delay={0.1}
                        />
                        <StatCard
                            label="Active Days"
                            value={view.stats.activeDays}
                            unit={view.stats.activeDays === 1 ? 'day' : 'days'}
                            icon={<FiGitCommit size={18} />}
                            delay={0.15}
                        />
                    </div>

                    {/* Year Selector Pills */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Contribution year selector">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={selectedYear === 'last'}
                                onClick={() => setSelectedYear('last')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                                    selectedYear === 'last'
                                        ? 'bg-white text-black shadow-[0_0_16px_rgba(255,255,255,0.55)]'
                                        : 'border border-white/30 bg-white/10 text-white/85 hover:bg-white/20 hover:text-white'
                                }`}
                            >
                                Last Year
                            </button>

                            {availableYears.map((year) => {
                                const active = selectedYear === String(year)
                                return (
                                    <button
                                        key={year}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => setSelectedYear(String(year))}
                                        className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer tabular-nums ${
                                            active
                                                ? 'bg-white text-black shadow-[0_0_16px_rgba(255,255,255,0.55)]'
                                                : 'border border-white/30 bg-white/10 text-white/85 hover:bg-white/20 hover:text-white'
                                        }`}
                                    >
                                        {year}
                                    </button>
                                )
                            })}
                        </div>

                        {payload?.stale && (
                            <button
                                type="button"
                                onClick={() => loadData(true)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85 hover:bg-white/20 transition-colors cursor-pointer"
                            >
                                <FiRefreshCw size={12} />
                                <span>Showing cached snapshot • Refresh</span>
                            </button>
                        )}
                    </div>

                    {/* Contribution Heatmap Grid */}
                    <div
                        ref={scrollAreaRef}
                        onScroll={clearTooltip}
                        className="w-full overflow-x-auto rounded-xl border border-white/25 bg-black/25 p-4 sm:p-5"
                    >
                        <div className="inline-flex flex-col min-w-max">
                            {/* Month Labels Row */}
                            <div className="relative h-5 mb-1.5 ml-9">
                                {view.monthLabels.map((m) => (
                                    <span
                                        key={`${m.label}-${m.weekIndex}`}
                                        className="absolute top-0 text-[11px] font-medium text-white/70 select-none"
                                        style={{ left: `${m.weekIndex * COLUMN_PITCH}px` }}
                                    >
                                        {m.label}
                                    </span>
                                ))}
                            </div>

                            {/* Day Labels + Heatmap Columns */}
                            <div className="flex items-start">
                                {/* Days of week column */}
                                <div
                                    className="mr-2 grid w-7 shrink-0 text-[11px] font-medium text-white/65 select-none"
                                    style={{
                                        gridTemplateRows: `repeat(7, ${CELL_SIZE}px)`,
                                        rowGap: `${CELL_GAP}px`,
                                    }}
                                >
                                    <span />
                                    <span className="leading-[13px]">Mon</span>
                                    <span />
                                    <span className="leading-[13px]">Wed</span>
                                    <span />
                                    <span className="leading-[13px]">Fri</span>
                                    <span />
                                </div>

                                {/* Weeks columns */}
                                <div className="flex" style={{ gap: `${CELL_GAP}px` }}>
                                    {view.weeks.map((week, weekIdx) => (
                                        <div
                                            key={weekIdx}
                                            className="grid"
                                            style={{
                                                gridTemplateRows: `repeat(7, ${CELL_SIZE}px)`,
                                                rowGap: `${CELL_GAP}px`,
                                            }}
                                        >
                                            {week.map((day, dayIdx) => {
                                                if (!day) {
                                                    return (
                                                        <span
                                                            key={`empty-${weekIdx}-${dayIdx}`}
                                                            style={{ width: CELL_SIZE, height: CELL_SIZE }}
                                                            aria-hidden="true"
                                                        />
                                                    )
                                                }

                                                const countText =
                                                    day.count === 0
                                                        ? 'No contributions'
                                                        : day.count === 1
                                                          ? '1 contribution'
                                                          : `${day.count} contributions`

                                                return (
                                                    <button
                                                        key={day.date}
                                                        type="button"
                                                        onMouseEnter={(e) => handleCellHover(e, day)}
                                                        onMouseLeave={clearTooltip}
                                                        onFocus={(e) => handleCellHover(e, day)}
                                                        onBlur={clearTooltip}
                                                        aria-label={`${countText} on ${formatContributionDate(day.date)}`}
                                                        style={{ width: CELL_SIZE, height: CELL_SIZE }}
                                                        className={`rounded-[3px] transition-transform duration-150 hover:scale-125 focus:scale-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer ${
                                                            LEVEL_CLASSES[day.level] || LEVEL_CLASSES[0]
                                                        }`}
                                                    />
                                                )
                                            })}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Status & Intensity Legend */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 text-xs text-white/75">
                        <div className="inline-flex items-center gap-2">
                            <HiOutlineSparkles size={15} className="shrink-0 text-white/80" />
                            <span>Showing real-time commits, pull requests &amp; repositories</span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 self-end sm:self-auto">
                            <span className="mr-1 text-white/70">Less</span>
                            {LEVEL_CLASSES.map((cls, level) => (
                                <span
                                    key={level}
                                    aria-hidden="true"
                                    style={{ width: 12, height: 12 }}
                                    className={`inline-block rounded-[3px] ${cls}`}
                                />
                            ))}
                            <span className="ml-1 text-white/70">More</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Viewport-safe Floating Glass Tooltip */}
            {tooltip && (
                <div
                    role="tooltip"
                    className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-lg border border-white/60 bg-black/90 px-3 py-1.5 text-xs text-white shadow-[0_6px_24px_rgba(0,0,0,0.6)] backdrop-blur-md whitespace-nowrap"
                    style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
                >
                    <span className="font-semibold">
                        {tooltip.day.count === 0
                            ? 'No contributions'
                            : tooltip.day.count === 1
                              ? '1 contribution'
                              : `${tooltip.day.count} contributions`}
                    </span>
                    <span className="text-white/70"> on {formatContributionDate(tooltip.day.date)}</span>
                </div>
            )}
        </motion.section>
    )
}

export default GitHubContributions

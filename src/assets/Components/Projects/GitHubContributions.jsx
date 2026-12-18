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

const DARK_LEVEL_CLASSES = [
    'bg-white/[0.06] border border-white/10',
    'bg-white/25 border border-white/20',
    'bg-white/45 border border-white/35',
    'bg-white/70 border border-white/55',
    'bg-white border border-white/90',
]

const LIGHT_LEVEL_CLASSES = [
    'bg-slate-900/[0.06] border border-slate-900/10',
    'bg-slate-900/20 border border-slate-900/15',
    'bg-slate-900/45 border border-slate-900/25',
    'bg-slate-900/70 border border-slate-900/45',
    'bg-slate-900 border border-slate-900',
]

function StatCard({ label, value, unit, icon, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay }}
            className="glass-nested glass-nested-interactive rounded-2xl p-4 sm:p-5"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-theme-muted">
                    {label}
                </span>
                <span className="text-theme-muted">{icon}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-theme-primary tabular-nums">
                    {value.toLocaleString()}
                </span>
                <span className="text-xs sm:text-sm font-medium text-theme-muted">{unit}</span>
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

    const levelClasses = isLight ? LIGHT_LEVEL_CLASSES : DARK_LEVEL_CLASSES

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
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.45 }}
            className="glass-card w-full rounded-3xl p-5 sm:p-7 lg:p-8"
        >
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b glass-divider">
                <div className="flex items-start sm:items-center gap-3.5">
                    <div className="glass-nested flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-theme-primary">
                        <FaGithub size={22} />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2
                                id="github-contributions-heading"
                                className="text-base sm:text-lg font-bold tracking-[0.06em] uppercase text-theme-primary"
                            >
                                GitHub Contributions
                            </h2>
                            <span className="glass-nested inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-theme-secondary">
                                <span className={`h-1.5 w-1.5 rounded-full ${isLight ? 'bg-slate-900' : 'bg-white'}`} />
                                @{username}
                            </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-theme-secondary">
                            Code activity, commit history &amp; open-source project contributions
                        </p>
                    </div>
                </div>

                <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass w-fit rounded-xl px-4 py-2 text-xs sm:text-sm"
                >
                    <span>View GitHub Profile</span>
                    <FiExternalLink size={14} />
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

            {/* Error State */}
            {!loading && error && !view && (
                <div className="glass-nested mt-6 rounded-2xl p-6 text-center">
                    <p className="text-sm sm:text-base font-medium text-theme-primary">{error}</p>
                    <p className="mt-1.5 text-xs sm:text-sm text-theme-muted">
                        Live contribution counts are fetched directly from GitHub without fabricated placeholders.
                    </p>
                    <button
                        type="button"
                        onClick={() => loadData(true)}
                        className="btn-primary mt-4 rounded-full px-5 py-2 text-xs sm:text-sm"
                    >
                        <FiRefreshCw size={14} />
                        <span>Retry</span>
                    </button>
                </div>
            )}

            {/* Loaded Data View */}
            {view && (
                <div className="mt-6 space-y-6">
                    {/* 4 Nested Statistics Tiles (no double blur) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                        <StatCard
                            label={totalLabel}
                            value={view.stats.totalContributions}
                            unit={view.stats.totalContributions === 1 ? 'contribution' : 'contributions'}
                            icon={<FiCalendar size={16} />}
                            delay={0}
                        />
                        <StatCard
                            label="Current Streak"
                            value={view.stats.currentStreak}
                            unit={view.stats.currentStreak === 1 ? 'day' : 'days'}
                            icon={<FaFire size={15} />}
                            delay={0.04}
                        />
                        <StatCard
                            label="Longest Streak"
                            value={view.stats.longestStreak}
                            unit={view.stats.longestStreak === 1 ? 'day' : 'days'}
                            icon={<FaTrophy size={15} />}
                            delay={0.08}
                        />
                        <StatCard
                            label="Active Days"
                            value={view.stats.activeDays}
                            unit={view.stats.activeDays === 1 ? 'day' : 'days'}
                            icon={<FiGitCommit size={17} />}
                            delay={0.12}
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
                                className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer ${
                                    selectedYear === 'last'
                                        ? 'btn-primary'
                                        : 'glass-nested glass-nested-interactive text-theme-secondary'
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
                                        className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer tabular-nums ${
                                            active
                                                ? 'btn-primary'
                                                : 'glass-nested glass-nested-interactive text-theme-secondary'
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
                                className="glass-nested glass-nested-interactive inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-theme-secondary cursor-pointer"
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
                        className="glass-nested w-full overflow-x-auto rounded-2xl p-4 sm:p-5"
                    >
                        <div className="inline-flex flex-col min-w-max">
                            {/* Month Labels Row */}
                            <div className="relative h-5 mb-1.5 ml-9">
                                {view.monthLabels.map((m) => (
                                    <span
                                        key={`${m.label}-${m.weekIndex}`}
                                        className="absolute top-0 text-[11px] font-medium text-theme-muted select-none"
                                        style={{ left: `${m.weekIndex * COLUMN_PITCH}px` }}
                                    >
                                        {m.label}
                                    </span>
                                ))}
                            </div>

                            {/* Day Labels + Heatmap Columns */}
                            <div className="flex items-start">
                                <div
                                    className="mr-2 grid w-7 shrink-0 text-[11px] font-medium text-theme-muted select-none"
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
                                                        className={`rounded-[3px] transition-transform duration-150 hover:scale-125 focus:scale-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] cursor-pointer ${
                                                            levelClasses[day.level] || levelClasses[0]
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
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 text-xs text-theme-muted">
                        <div className="inline-flex items-center gap-2">
                            <HiOutlineSparkles size={15} className="shrink-0" />
                            <span>Showing real-time commits, pull requests &amp; repositories</span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 self-end sm:self-auto">
                            <span className="mr-1">Less</span>
                            {levelClasses.map((cls, level) => (
                                <span
                                    key={level}
                                    aria-hidden="true"
                                    style={{ width: 12, height: 12 }}
                                    className={`inline-block rounded-[3px] ${cls}`}
                                />
                            ))}
                            <span className="ml-1">More</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Viewport-safe Floating Glass Tooltip */}
            {tooltip && (
                <div
                    role="tooltip"
                    className="glass-modal pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-xl px-3 py-1.5 text-xs whitespace-nowrap"
                    style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
                >
                    <span className="font-semibold text-theme-primary">
                        {tooltip.day.count === 0
                            ? 'No contributions'
                            : tooltip.day.count === 1
                              ? '1 contribution'
                              : `${tooltip.day.count} contributions`}
                    </span>
                    <span className="text-theme-muted"> on {formatContributionDate(tooltip.day.date)}</span>
                </div>
            )}
        </motion.section>
    )
}

export default GitHubContributions

import { GITHUB_PROXY_BASE, GITHUB_USERNAME } from '../config/githubConfig.js'

const CONTRIB_CACHE_TTL_MS = 15 * 60 * 1000
const REPOS_CACHE_TTL_MS = 30 * 60 * 1000
const STALE_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function readCache(key) {
    if (typeof window === 'undefined') return null
    try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return null
        return JSON.parse(raw)
    } catch {
        return null
    }
}

function writeCache(key, data) {
    if (typeof window === 'undefined') return
    try {
        window.localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }))
    } catch {
        // Ignore storage quota errors
    }
}

async function fetchJsonSafe(url, signal) {
    const response = await fetch(url, {
        signal,
        headers: { Accept: 'application/json' },
    })

    const contentType = response.headers.get('content-type') || ''
    if (!response.ok || !contentType.includes('application/json')) {
        const err = new Error(`Request failed (${response.status})`)
        err.status = response.status
        throw err
    }

    return response.json()
}

function extractAvailableYears(total = {}, contributions = []) {
    const yearSet = new Set()
    Object.keys(total || {}).forEach((y) => {
        const num = Number(y)
        if (Number.isInteger(num) && num >= 2008) yearSet.add(num)
    })
    contributions.forEach((entry) => {
        const year = Number(String(entry.date || '').slice(0, 4))
        if (Number.isInteger(year) && year >= 2008) yearSet.add(year)
    })
    return Array.from(yearSet).sort((a, b) => b - a)
}

function normalizeContributionsPayload(raw, username, sourceLabel) {
    const contributions = Array.isArray(raw?.contributions)
        ? raw.contributions
              .filter((d) => d && typeof d.date === 'string')
              .map((d) => ({
                  date: d.date,
                  count: Number(d.count) || 0,
                  level: Math.max(0, Math.min(4, Number(d.level) || 0)),
              }))
              .sort((a, b) => a.date.localeCompare(b.date))
        : []

    const total = raw?.total && typeof raw.total === 'object' ? raw.total : {}
    const years = extractAvailableYears(total, contributions)

    return {
        username: raw?.username || username,
        total,
        contributions,
        years,
        source: raw?.source || sourceLabel,
        fetchedAt: raw?.fetchedAt || new Date().toISOString(),
    }
}

export async function fetchGitHubContributions(username = GITHUB_USERNAME, { forceRefresh = false, signal } = {}) {
    const normalizedUser = username.trim()
    const cacheKey = `gh_contributions_v1_${normalizedUser.toLowerCase()}`
    const cached = readCache(cacheKey)

    if (!forceRefresh && cached?.data && Date.now() - cached.savedAt < CONTRIB_CACHE_TTL_MS) {
        return { ...cached.data, fromCache: true, stale: false }
    }

    const proxyUrl = `${GITHUB_PROXY_BASE}/contributions?username=${encodeURIComponent(normalizedUser)}`
    const publicFallbackUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(normalizedUser)}`

    let lastError = null

    for (const [url, source] of [
        [proxyUrl, 'server-proxy'],
        [publicFallbackUrl, 'github-public-contributions'],
    ]) {
        try {
            const raw = await fetchJsonSafe(url, signal)
            if (!Array.isArray(raw?.contributions)) {
                throw new Error('Malformed contributions response')
            }
            const normalized = normalizeContributionsPayload(raw, normalizedUser, source)
            writeCache(cacheKey, normalized)
            return { ...normalized, fromCache: false, stale: Boolean(raw?.stale) }
        } catch (err) {
            if (err?.name === 'AbortError') throw err
            lastError = err
        }
    }

    // Serve stale real cached data if available (never fabricate counts)
    if (cached?.data && Date.now() - cached.savedAt < STALE_CACHE_MAX_AGE_MS) {
        return { ...cached.data, fromCache: true, stale: true }
    }

    const rateLimited = lastError?.status === 429 || lastError?.status === 403
    throw new Error(
        rateLimited
            ? 'GitHub API rate limit reached. Please try again shortly.'
            : 'Unable to retrieve GitHub contribution data right now.'
    )
}

export async function fetchGitHubReposMap(username = GITHUB_USERNAME, { signal } = {}) {
    const normalizedUser = username.trim()
    const cacheKey = `gh_repos_v1_${normalizedUser.toLowerCase()}`
    const cached = readCache(cacheKey)

    if (cached?.data && Date.now() - cached.savedAt < REPOS_CACHE_TTL_MS) {
        return cached.data
    }

    const toRepoMap = (reposList) => {
        const map = {}
        for (const repo of reposList || []) {
            if (!repo?.name) continue
            map[repo.name.toLowerCase()] = {
                name: repo.name,
                description: repo.description || '',
                htmlUrl: repo.htmlUrl || repo.html_url || '',
                homepage: repo.homepage || '',
                language: repo.language || '',
                stars: Number(repo.stargazersCount ?? repo.stargazers_count ?? 0),
                forks: Number(repo.forksCount ?? repo.forks_count ?? 0),
                updatedAt: repo.updatedAt || repo.updated_at || '',
            }
        }
        return map
    }

    const endpoints = [
        `${GITHUB_PROXY_BASE}/repos?username=${encodeURIComponent(normalizedUser)}`,
        `https://api.github.com/users/${encodeURIComponent(normalizedUser)}/repos?sort=updated&per_page=100`,
    ]

    for (const url of endpoints) {
        try {
            const payload = await fetchJsonSafe(url, signal)
            const list = Array.isArray(payload) ? payload : payload?.repos
            if (!Array.isArray(list)) continue
            const map = toRepoMap(list)
            writeCache(cacheKey, map)
            return map
        } catch (err) {
            if (err?.name === 'AbortError') throw err
        }
    }

    if (cached?.data) return cached.data
    return {}
}

function toIsoDateUTC(dateObj) {
    const y = dateObj.getUTCFullYear()
    const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0')
    const d = String(dateObj.getUTCDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

function parseIsoDateUTC(iso) {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, d))
}

function addDaysUTC(dateObj, days) {
    const copy = new Date(dateObj.getTime())
    copy.setUTCDate(copy.getUTCDate() + days)
    return copy
}

export function formatContributionDate(isoDate) {
    if (!isoDate) return ''
    const d = parseIsoDateUTC(isoDate)
    return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    })
}

export function buildContributionView(contributions = [], selectedYear = 'last') {
    const byDate = new Map()
    for (const item of contributions) {
        if (item?.date) {
            byDate.set(item.date, {
                date: item.date,
                count: Number(item.count) || 0,
                level: Math.max(0, Math.min(4, Number(item.level) || 0)),
            })
        }
    }

    const now = new Date()
    const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))

    // Clamp reference "today" if local system clock is ahead of the dataset's latest year
    const latestDatasetDate = contributions.length > 0 ? parseIsoDateUTC(contributions[contributions.length - 1].date) : todayUTC
    const effectiveEnd = todayUTC.getTime() <= latestDatasetDate.getTime() ? todayUTC : latestDatasetDate

    let startDate
    let endDate

    if (selectedYear === 'last') {
        endDate = effectiveEnd
        startDate = addDaysUTC(endDate, -364)
    } else {
        const numericYear = Number(selectedYear)
        startDate = new Date(Date.UTC(numericYear, 0, 1))
        endDate = new Date(Date.UTC(numericYear, 11, 31))
    }

    const rangeDays = []
    for (let cursor = new Date(startDate.getTime()); cursor.getTime() <= endDate.getTime(); cursor = addDaysUTC(cursor, 1)) {
        const iso = toIsoDateUTC(cursor)
        const existing = byDate.get(iso)
        rangeDays.push(
            existing || {
                date: iso,
                count: 0,
                level: 0,
            }
        )
    }

    // Build exact Sunday..Saturday week columns (7 rows per column)
    const weeks = []
    const startWeekday = startDate.getUTCDay()
    let currentWeek = new Array(startWeekday).fill(null)

    for (const day of rangeDays) {
        currentWeek.push(day)
        if (currentWeek.length === 7) {
            weeks.push(currentWeek)
            currentWeek = []
        }
    }
    if (currentWeek.length > 0) {
        while (currentWeek.length < 7) currentWeek.push(null)
        weeks.push(currentWeek)
    }

    // Compute month labels aligned to week columns without overlapping adjacent labels
    const monthLabels = []
    let prevMonth = -1
    let lastLabelWeek = -4

    weeks.forEach((week, weekIndex) => {
        const firstRealDay = week.find(Boolean)
        if (!firstRealDay) return
        const d = parseIsoDateUTC(firstRealDay.date)
        const month = d.getUTCMonth()

        if (month !== prevMonth) {
            if (weekIndex - lastLabelWeek >= 3 || weekIndex === 0) {
                monthLabels.push({
                    label: MONTH_NAMES[month],
                    weekIndex,
                })
                lastLabelWeek = weekIndex
            }
            prevMonth = month
        }
    })

    // Compute accurate statistics for the selected range
    let totalContributions = 0
    let activeDays = 0
    let longestStreak = 0
    let runningStreak = 0

    for (const day of rangeDays) {
        totalContributions += day.count
        if (day.count > 0) {
            activeDays += 1
            runningStreak += 1
            if (runningStreak > longestStreak) longestStreak = runningStreak
        } else {
            runningStreak = 0
        }
    }

    // Current streak: for 'last' or current year, evaluate up to effectiveEnd (allowing today = 0 if yesterday > 0);
    // for completed historical years, evaluate the active streak ending at the last day of that year.
    const isCurrentOrRolling =
        selectedYear === 'last' || Number(selectedYear) === effectiveEnd.getUTCFullYear()

    let streakAnchorIndex = rangeDays.length - 1
    if (isCurrentOrRolling) {
        const todayIso = toIsoDateUTC(effectiveEnd)
        const foundIndex = rangeDays.findIndex((d) => d.date === todayIso)
        if (foundIndex !== -1) {
            streakAnchorIndex = foundIndex
        }
    }

    let currentStreak = 0
    if (streakAnchorIndex >= 0 && rangeDays[streakAnchorIndex]) {
        let idx = streakAnchorIndex
        if (isCurrentOrRolling && rangeDays[idx].count === 0 && idx > 0 && rangeDays[idx - 1].count > 0) {
            idx -= 1
        }
        while (idx >= 0 && rangeDays[idx].count > 0) {
            currentStreak += 1
            idx -= 1
        }
    }

    return {
        weeks,
        monthLabels,
        stats: {
            totalContributions,
            currentStreak,
            longestStreak,
            activeDays,
        },
        dateRange: {
            start: toIsoDateUTC(startDate),
            end: toIsoDateUTC(endDate),
        },
    }
}

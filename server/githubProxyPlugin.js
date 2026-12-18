/* global process */
const USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/
const CACHE_TTL_MS = 15 * 60 * 1000
const memoryCache = new Map()

const LEVEL_MAP = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
}

async function fetchContributionsViaGraphQL(username, token) {
    const yearsQuery = `
      query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionYears
          }
        }
      }
    `

    const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Portfolio-GitHub-Proxy',
    }

    const yearsRes = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: yearsQuery, variables: { login: username } }),
    })

    if (!yearsRes.ok) {
        const err = new Error(`GitHub GraphQL error (${yearsRes.status})`)
        err.status = yearsRes.status
        throw err
    }

    const yearsJson = await yearsRes.json()
    if (yearsJson.errors?.length || !yearsJson.data?.user) {
        throw new Error(yearsJson.errors?.[0]?.message || 'GitHub user not found')
    }

    const years = yearsJson.data.user.contributionsCollection.contributionYears || []
    const yearQuery = `
      query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
        }
      }
    `

    const total = {}
    const contributions = []

    const results = await Promise.all(
        years.map(async (year) => {
            const res = await fetch('https://api.github.com/graphql', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    query: yearQuery,
                    variables: {
                        login: username,
                        from: `${year}-01-01T00:00:00Z`,
                        to: `${year}-12-31T23:59:59Z`,
                    },
                }),
            })
            if (!res.ok) return null
            const data = await res.json()
            return {
                year,
                calendar: data?.data?.user?.contributionsCollection?.contributionCalendar,
            }
        })
    )

    for (const item of results) {
        if (!item?.calendar) continue
        total[String(item.year)] = item.calendar.totalContributions || 0
        for (const week of item.calendar.weeks || []) {
            for (const day of week.contributionDays || []) {
                contributions.push({
                    date: day.date,
                    count: day.contributionCount || 0,
                    level: LEVEL_MAP[day.contributionLevel] ?? 0,
                })
            }
        }
    }

    contributions.sort((a, b) => a.date.localeCompare(b.date))

    return {
        username,
        source: 'github-graphql',
        fetchedAt: new Date().toISOString(),
        total,
        contributions,
    }
}

async function fetchContributionsPublic(username) {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`, {
        headers: { 'User-Agent': 'Portfolio-GitHub-Proxy' },
    })

    if (!res.ok) {
        const err = new Error(`Contributions API error (${res.status})`)
        err.status = res.status
        throw err
    }

    const data = await res.json()
    return {
        username,
        source: 'github-public-contributions',
        fetchedAt: new Date().toISOString(),
        total: data.total || {},
        contributions: Array.isArray(data.contributions) ? data.contributions : [],
    }
}

async function fetchPublicRepos(username, token) {
    const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Portfolio-GitHub-Proxy',
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const res = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
        { headers }
    )
    if (!res.ok) {
        const err = new Error(`GitHub Repos API error (${res.status})`)
        err.status = res.status
        throw err
    }

    const repos = await res.json()
    return {
        username,
        fetchedAt: new Date().toISOString(),
        repos: Array.isArray(repos)
            ? repos.map((repo) => ({
                  name: repo.name,
                  fullName: repo.full_name,
                  description: repo.description,
                  htmlUrl: repo.html_url,
                  homepage: repo.homepage,
                  language: repo.language,
                  stargazersCount: repo.stargazers_count,
                  forksCount: repo.forks_count,
                  updatedAt: repo.updated_at,
                  defaultBranch: repo.default_branch,
                  topics: repo.topics || [],
              }))
            : [],
    }
}

function sendJson(res, statusCode, payload, cacheSeconds = 300) {
    res.statusCode = statusCode
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', `public, max-age=${cacheSeconds}`)
    res.end(JSON.stringify(payload))
}

function createMiddleware(getToken) {
    return async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/github/')) {
            return next()
        }

        const parsed = new URL(req.url, 'http://localhost')
        const endpoint = parsed.pathname.replace(/^\/api\/github\//, '')
        const username = (parsed.searchParams.get('username') || 'angkool150').trim()

        if (!USERNAME_PATTERN.test(username)) {
            return sendJson(res, 400, { error: 'Invalid GitHub username' }, 0)
        }

        const cacheKey = `${endpoint}:${username.toLowerCase()}`
        const cached = memoryCache.get(cacheKey)
        if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
            return sendJson(res, 200, { ...cached.data, cached: true }, 300)
        }

        const token = getToken()

        try {
            let payload
            if (endpoint === 'contributions') {
                payload = token
                    ? await fetchContributionsViaGraphQL(username, token)
                    : await fetchContributionsPublic(username)
            } else if (endpoint === 'repos') {
                payload = await fetchPublicRepos(username, token)
            } else {
                return sendJson(res, 404, { error: 'Unknown GitHub proxy endpoint' }, 0)
            }

            memoryCache.set(cacheKey, { timestamp: Date.now(), data: payload })
            return sendJson(res, 200, payload, 300)
        } catch (error) {
            if (cached?.data) {
                return sendJson(res, 200, { ...cached.data, cached: true, stale: true }, 60)
            }
            const status = error?.status === 429 || error?.status === 403 ? 429 : 502
            return sendJson(
                res,
                status,
                { error: error?.message || 'Unable to load GitHub data right now' },
                0
            )
        }
    }
}

export function githubProxyPlugin(serverToken = '') {
    const getToken = () => serverToken || process.env.GITHUB_TOKEN || ''
    const middleware = createMiddleware(getToken)

    return {
        name: 'portfolio-github-proxy',
        configureServer(server) {
            server.middlewares.use(middleware)
        },
        configurePreviewServer(server) {
            server.middlewares.use(middleware)
        },
    }
}

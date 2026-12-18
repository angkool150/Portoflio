export const GITHUB_USERNAME = (import.meta.env.VITE_GITHUB_USERNAME || 'angkool150').trim()
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`
export const GITHUB_PROXY_BASE = (import.meta.env.VITE_GITHUB_API_PROXY || '/api/github').replace(/\/+$/, '')

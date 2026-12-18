import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const RouterContext = createContext(null)

function normalizePath(pathname) {
    if (!pathname || pathname === '/') return '/'
    const trimmed = pathname.replace(/\/+$/, '')
    return trimmed || '/'
}

function getLocationState() {
    if (typeof window === 'undefined') {
        return { pathname: '/', hash: '' }
    }
    return {
        pathname: normalizePath(window.location.pathname),
        hash: window.location.hash || '',
    }
}

function scrollToSection(sectionId, behavior = 'smooth') {
    if (typeof window === 'undefined') return false
    if (!sectionId || sectionId === 'home') {
        window.scrollTo({ top: 0, behavior })
        return true
    }
    const el = document.getElementById(sectionId)
    if (!el) return false
    el.scrollIntoView({ behavior, block: 'start' })
    return true
}

export function RouterProvider({ children }) {
    const [location, setLocation] = useState(getLocationState)
    const [pendingSection, setPendingSection] = useState(() => {
        if (typeof window === 'undefined') return null
        const hash = window.location.hash.replace(/^#/, '')
        return hash || null
    })

    useEffect(() => {
        const handlePopState = () => {
            const next = getLocationState()
            setLocation(next)
            const targetHash = next.hash.replace(/^#/, '')
            if (next.pathname === '/' && targetHash) {
                setPendingSection(targetHash)
            } else {
                setPendingSection(null)
                window.scrollTo({ top: 0, behavior: 'auto' })
            }
        }

        window.addEventListener('popstate', handlePopState)
        return () => window.removeEventListener('popstate', handlePopState)
    }, [])

    // Execute deferred scroll after navigating to '/' with a target section (e.g. About)
    useEffect(() => {
        if (location.pathname !== '/' || !pendingSection) return undefined

        let attempts = 0
        let rafId = 0

        const tryScroll = () => {
            attempts += 1
            if (scrollToSection(pendingSection, 'smooth') || attempts >= 65) {
                setPendingSection(null)
                return
            }
            rafId = requestAnimationFrame(tryScroll)
        }

        rafId = requestAnimationFrame(tryScroll)
        return () => cancelAnimationFrame(rafId)
    }, [location.pathname, pendingSection])

    const navigate = useCallback((to, options = {}) => {
        if (typeof window === 'undefined') return
        const { replace = false } = options

        const [rawPath, rawHash = ''] = String(to).split('#')
        const nextPath = normalizePath(rawPath || '/')
        const nextHash = rawHash ? `#${rawHash}` : ''
        const nextUrl = `${nextPath}${nextHash}`
        const currentPath = normalizePath(window.location.pathname)
        const currentHash = window.location.hash || ''

        if (currentPath !== nextPath || currentHash !== nextHash) {
            if (replace) {
                window.history.replaceState({}, '', nextUrl)
            } else {
                window.history.pushState({}, '', nextUrl)
            }
        }

        setLocation({ pathname: nextPath, hash: nextHash })

        if (nextPath === '/') {
            if (rawHash) {
                if (currentPath === '/') {
                    if (!scrollToSection(rawHash, 'smooth')) {
                        setPendingSection(rawHash)
                    }
                } else {
                    setPendingSection(rawHash)
                }
            } else {
                setPendingSection(null)
                window.scrollTo({ top: 0, behavior: currentPath === '/' ? 'smooth' : 'auto' })
            }
        } else {
            setPendingSection(null)
            window.scrollTo({ top: 0, behavior: 'auto' })
        }
    }, [])

    const value = useMemo(
        () => ({
            pathname: location.pathname,
            hash: location.hash,
            navigate,
        }),
        [location.pathname, location.hash, navigate]
    )

    return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRouter() {
    const context = useContext(RouterContext)
    if (!context) {
        throw new Error('useRouter must be used inside a RouterProvider')
    }
    return context
}

export function RouteLink({ to, onClick, target, rel, children, ...rest }) {
    const { navigate } = useRouter()

    const handleClick = (event) => {
        if (onClick) onClick(event)
        if (
            event.defaultPrevented ||
            target === '_blank' ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return
        }
        event.preventDefault()
        navigate(to)
    }

    const computedRel = target === '_blank' ? rel || 'noopener noreferrer' : rel

    return (
        <a href={to} target={target} rel={computedRel} onClick={handleClick} {...rest}>
            {children}
        </a>
    )
}

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import NavBar from './assets/Components/NabBar/NavBar.jsx'
import Home from './assets/Components/Home/Home.jsx'
import About from './assets/Components/About/About.jsx'
import Skills from './assets/Components/Skills/Skills.jsx'
import Footer from './assets/Components/Footer/Footer'
import Designs from './assets/Components/Designs/Designs.jsx'
import Clips from './assets/Components/Videos/Clips.jsx'
import Projects from './assets/Components/Projects/Projects.jsx'
import ProjectDetails from './assets/Components/Projects/ProjectDetails.jsx'
import Certificates from './assets/Components/Certificates/Certificates.jsx'
import ContactModal from './assets/Components/Contact/ContactModal.jsx'
import EnvironmentBackground from './assets/Components/Environment3D/EnvironmentBackground.jsx'
import { useRouter } from './router/RouterContext.jsx'

const CONTENT_LOAD_DELAY = 1400

function resolveRoute(pathname) {
  if (pathname === '/' || pathname === '/home' || pathname === '/about') {
    return { key: 'landing', type: 'landing' }
  }
  if (pathname === '/skills') {
    return { key: 'skills', type: 'skills' }
  }
  if (pathname === '/designs') {
    return { key: 'designs', type: 'designs' }
  }
  if (pathname === '/videos') {
    return { key: 'videos', type: 'videos' }
  }
  if (pathname === '/projects') {
    return { key: 'projects', type: 'projects' }
  }
  if (pathname.startsWith('/projects/')) {
    const slug = decodeURIComponent(pathname.slice('/projects/'.length).split('/')[0] || '')
    return { key: `project-${slug}`, type: 'project-details', slug }
  }
  if (pathname === '/certificates') {
    return { key: 'certificates', type: 'certificates' }
  }
  return { key: 'landing', type: 'landing' }
}

function App() {
  const { pathname } = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [contentLoading, setContentLoading] = useState(() => pathname === '/')

  useEffect(() => {
    if (!contentLoading) return undefined
    const timer = setTimeout(() => {
      setContentLoading(false)
    }, CONTENT_LOAD_DELAY)

    return () => clearTimeout(timer)
  }, [contentLoading])

  const route = resolveRoute(pathname)

  const renderPage = () => {
    switch (route.type) {
      case 'skills':
        return <Skills loading={false} />
      case 'designs':
        return <Designs loading={false} />
      case 'videos':
        return <Clips loading={false} />
      case 'projects':
        return <Projects loading={false} />
      case 'project-details':
        return <ProjectDetails slug={route.slug} />
      case 'certificates':
        return <Certificates loading={false} />
      case 'landing':
      default:
        return (
          <>
            <Home isOpen={isOpen} loading={contentLoading} onContactClick={() => setContactOpen(true)} />
            <About loading={contentLoading} onContactClick={() => setContactOpen(true)} />
          </>
        )
    }
  }

  return (
    <div className='relative min-h-screen flex flex-col'>
      {/* Persistent WebGL2 Monochrome Dark Mountain & Ethereal Light Alpine Mountain Background */}
      <EnvironmentBackground />

      <div className='relative z-10 flex flex-col flex-1'>
        <NavBar isOpen={isOpen} setIsOpen={setIsOpen} />
        <main className='flex-1' aria-busy={contentLoading && route.type === 'landing'} aria-live='polite'>
          <span className='sr-only'>
            {contentLoading && route.type === 'landing' ? 'Loading portfolio sections...' : 'Portfolio page loaded.'}
          </span>
          <AnimatePresence mode='wait'>
            <motion.div
              key={route.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer onContactClick={() => setContactOpen(true)} />
      </div>
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  )
}

export default App

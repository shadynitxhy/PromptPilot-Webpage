import { useEffect, useRef, useCallback } from 'react'
import { useLenis } from './hooks/useLenis'
import { useAISignalNetwork } from './hooks/useAISignalNetwork'
import { NavigationProvider } from './contexts/NavigationContext'
import Navbar from './components/Navbar'
import HeroScene from './components/HeroScene'
import RefinementJourney from './components/RefinementJourney'
import RefinementPlayground from './components/RefinementPlayground'
import EndingScene from './components/EndingScene'
import AISignalNetwork from './components/AISignalNetwork'
import CinematicLoader from './components/CinematicLoader'
import CustomCursor from './components/CustomCursor'
import AmbientBackground from './components/AmbientBackground'
import PrecisionPanel from './components/PrecisionPanel'

function App() {
  useLenis()
  const { setRefining, setScrollVelocity } = useAISignalNetwork()
  const lastScrollY = useRef(0)
  const lastTime = useRef(Date.now())

  useEffect(() => {
    document.fonts.ready.then(() => {
      document.body.classList.add('fonts-loaded')
    })
  }, [])

  const handleScroll = useCallback(() => {
    const now = Date.now()
    const currentY = window.scrollY
    const dt = (now - lastTime.current) / 1000
    if (dt > 0) {
      setScrollVelocity(Math.min(Math.abs(currentY - lastScrollY.current) / dt / 1000, 1))
    }
    lastScrollY.current = currentY
    lastTime.current = now
  }, [setScrollVelocity])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return (
    <NavigationProvider>
      <CinematicLoader />
      <AmbientBackground />
      <CustomCursor />
      <AISignalNetwork />
      <div className="relative bg-matte-900 min-h-screen z-10">
        <div className="grain-overlay" aria-hidden="true" />
        <Navbar />
        <main className="relative">
          <HeroScene />
          <RefinementJourney onRefiningChange={setRefining} />
          <RefinementPlayground onRefiningChange={setRefining} />
          <EndingScene />
        </main>
      </div>
      <PrecisionPanel />
    </NavigationProvider>
  )
}

export default App

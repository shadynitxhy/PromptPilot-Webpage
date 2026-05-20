import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'

interface NavigationContextType {
  scrollToPlayground: () => void
  precisionPanelOpen: boolean
  openPrecisionPanel: () => void
  closePrecisionPanel: () => void
}

const NavigationContext = createContext<NavigationContextType | null>(null)

function smoothScrollTo(targetY: number, duration: number) {
  const startY = window.scrollY
  const diff = targetY - startY
  let startTime: number | null = null

  function ease(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  function step(timestamp: number) {
    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime
    const progress = Math.min(elapsed / duration, 1)
    const easedProgress = ease(progress)

    window.scrollTo(0, startY + diff * easedProgress)

    if (progress < 1) {
      requestAnimationFrame(step)
    }
  }

  requestAnimationFrame(step)
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [precisionPanelOpen, setPrecisionPanelOpen] = useState(false)
  const scrollLockRef = useRef(false)

  const scrollToPlayground = useCallback(() => {
    if (scrollLockRef.current) return
    scrollLockRef.current = true

    const el = document.getElementById('refinement-playground')
    if (el) {
      const targetY = el.getBoundingClientRect().top + window.scrollY - 80
      smoothScrollTo(targetY, 2200)

      setTimeout(() => {
        scrollLockRef.current = false
      }, 2500)
    } else {
      scrollLockRef.current = false
    }
  }, [])

  const openPrecisionPanel = useCallback(() => {
    setPrecisionPanelOpen(true)
  }, [])

  const closePrecisionPanel = useCallback(() => {
    setPrecisionPanelOpen(false)
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && precisionPanelOpen) {
        setPrecisionPanelOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [precisionPanelOpen])

  return (
    <NavigationContext.Provider value={{
      scrollToPlayground,
      precisionPanelOpen,
      openPrecisionPanel,
      closePrecisionPanel,
    }}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useNavigation() {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useNavigation must be used within NavigationProvider')
  return ctx
}

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useNavigation } from '../contexts/NavigationContext'

const GITHUB_REPO = 'https://github.com/shadynitxhy/PromptPilot'

export default function Navbar() {
  const { scrollToPlayground, openPrecisionPanel } = useNavigation()
  const [activateGlow, setActivateGlow] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const activateRef = useRef<HTMLButtonElement>(null)

  const handleActivate = useCallback(() => {
    setActivateGlow(true)
    setTimeout(() => setActivateGlow(false), 600)
    setTimeout(() => {
      window.open(GITHUB_REPO, '_blank', 'noopener,noreferrer')
    }, 150)
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-6 md:px-12 py-5 sm:py-6 animate-nav-enter">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400" strokeWidth={1.5} />
          <span className="text-xs sm:text-sm font-medium tracking-ultra-wide text-white/80 uppercase">
            PromptPilot
          </span>
        </div>

        <div className="hidden md:flex items-center gap-10">
          <button
            onClick={scrollToPlayground}
            className="text-xs font-light tracking-widest text-white/40 uppercase hover:text-white/70 transition-colors duration-500"
          >
            Thought Flow
          </button>
          <button
            onClick={openPrecisionPanel}
            className="text-xs font-light tracking-widest text-white/40 uppercase hover:text-white/70 transition-colors duration-500"
          >
            Precision
          </button>
        </div>

        <motion.button
          ref={activateRef}
          onClick={handleActivate}
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => {
            setIsPressed(false)
            setActivateGlow(false)
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="relative px-4 sm:px-5 py-2 text-xs font-medium tracking-widest uppercase border border-white/10 text-white/60 hover:text-white hover:border-gold-400/40 hover:bg-gold-400/5 transition-all duration-500 overflow-hidden"
          style={{
            transform: isPressed ? 'scale(0.97)' : undefined,
            transition: 'transform 0.15s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.5s ease, background 0.5s ease, color 0.5s ease',
          }}
        >
          <span className="relative z-10">Activate</span>
          <AnimatePresence>
            {activateGlow && (
              <motion.div
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(circle at 50% 50%, rgba(201, 169, 110, 0.2) 0%, transparent 60%)',
                }}
              />
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center justify-center gap-8 mt-4">
        <button
          onClick={scrollToPlayground}
          className="text-[10px] font-light tracking-widest text-white/30 uppercase hover:text-white/60 transition-colors duration-500"
        >
          Thought Flow
        </button>
        <button
          onClick={openPrecisionPanel}
          className="text-[10px] font-light tracking-widest text-white/30 uppercase hover:text-white/60 transition-colors duration-500"
        >
          Precision
        </button>
      </div>
    </nav>
  )
}

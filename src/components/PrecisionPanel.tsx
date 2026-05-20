import { useRef, useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Layers, GitBranch, Sparkles, Target, Zap } from 'lucide-react'
import { useNavigation } from '../contexts/NavigationContext'

const features = [
  {
    icon: Layers,
    title: 'Semantic Refinement',
    description: 'Restructures raw input into coherent, professional language while preserving original intent.',
  },
  {
    icon: GitBranch,
    title: 'Intent Structuring',
    description: 'Maps vague concepts into clear specifications with logical hierarchy and actionable detail.',
  },
  {
    icon: Sparkles,
    title: 'Context Awareness',
    description: 'Maintains semantic coherence across iterations, understanding domain-specific requirements.',
  },
  {
    icon: Target,
    title: 'Precision Formatting',
    description: 'Applies consistent structure, optimal length, and professional tone to every output.',
  },
  {
    icon: Zap,
    title: 'Intelligent Expansion',
    description: 'Enriches minimal prompts with relevant specifications without adding unnecessary complexity.',
  },
]

export default function PrecisionPanel() {
  const { precisionPanelOpen, closePrecisionPanel } = useNavigation()
  const panelRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (precisionPanelOpen) {
      setMounted(true)
      document.body.style.overflow = 'hidden'
    } else {
      const timer = setTimeout(() => setMounted(false), 400)
      document.body.style.overflow = ''
      return () => clearTimeout(timer)
    }
  }, [precisionPanelOpen])

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closePrecisionPanel()
    }
  }, [closePrecisionPanel])

  if (!mounted) return null

  return (
    <AnimatePresence>
      {precisionPanelOpen && (
        <>
          {/* Backdrop — flex centered, full viewport */}
          <motion.div
            className="fixed inset-0 z-[9000] flex items-center justify-center"
            style={{
              background: 'rgba(4, 4, 4, 0.7)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleBackdropClick}
          >
            {/* Panel — perfectly centered card */}
            <motion.div
              ref={panelRef}
              className="relative w-[calc(100%-32px)] sm:w-[calc(100%-48px)] max-w-xl mx-auto"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
              role="dialog"
              aria-modal="true"
              aria-label="Precision Features"
            >
              <div
                className="relative rounded-xl border border-white/5 overflow-hidden"
                style={{
                  background: 'linear-gradient(180deg, rgba(18, 18, 18, 0.98) 0%, rgba(12, 12, 12, 0.99) 100%)',
                  boxShadow: '0 32px 96px rgba(0, 0, 0, 0.6), 0 0 48px rgba(201, 169, 110, 0.04)',
                }}
              >
                {/* Close button */}
                <button
                  onClick={closePrecisionPanel}
                  className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full hover:bg-white/5 transition-colors duration-300"
                  aria-label="Close panel"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} style={{ color: 'rgba(255, 255, 255, 0.3)' }} />
                </button>

                {/* Header */}
                <div className="px-5 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(201, 169, 110, 0.1)' }}
                    >
                      <Sparkles className="w-3 h-3" strokeWidth={1.5} style={{ color: 'rgba(201, 169, 110, 0.6)' }} />
                    </div>
                    <span
                      className="text-[10px] tracking-ultra-wide uppercase"
                      style={{ color: 'rgba(201, 169, 110, 0.5)' }}
                    >
                      Intelligence Layer
                    </span>
                  </div>
                  <h2
                    className="text-lg sm:text-xl md:text-2xl font-light tracking-tight"
                    style={{ color: 'rgba(255, 255, 255, 0.88)' }}
                  >
                    Precision Engine
                  </h2>
                  <p
                    className="mt-2 text-xs sm:text-sm font-light leading-relaxed"
                    style={{ color: 'rgba(255, 255, 255, 0.3)' }}
                  >
                    Five core capabilities that transform raw thought into refined communication.
                  </p>
                </div>

                {/* Divider */}
                <div className="mx-5 sm:mx-8 h-px" style={{ background: 'rgba(255, 255, 255, 0.04)' }} />

                {/* Features */}
                <div className="px-5 py-4 sm:px-8 sm:py-6">
                  <div className="flex flex-col gap-4 sm:gap-5">
                    {features.map((feature, i) => (
                      <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.12 + i * 0.06 }}
                        className="flex items-start gap-3 sm:gap-4"
                      >
                        <div
                          className="mt-0.5 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: 'rgba(201, 169, 110, 0.06)' }}
                        >
                          <feature.icon
                            className="w-3.5 h-3.5"
                            strokeWidth={1.5}
                            style={{ color: 'rgba(201, 169, 110, 0.4)' }}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3
                            className="text-xs sm:text-sm font-medium tracking-wide"
                            style={{ color: 'rgba(255, 255, 255, 0.7)' }}
                          >
                            {feature.title}
                          </h3>
                          <p
                            className="mt-1 text-[11px] sm:text-xs font-light leading-relaxed"
                            style={{ color: 'rgba(255, 255, 255, 0.25)' }}
                          >
                            {feature.description}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Bottom accent line */}
                <div
                  className="h-px w-full"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(201, 169, 110, 0.15) 50%, transparent 100%)',
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

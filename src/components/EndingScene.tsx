import { useRef, useCallback, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useScroll, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import SystemStatus from './SystemStatus'

const GITHUB_REPO = 'https://github.com/shadynitxhy/PromptPilot'

export default function EndingScene() {
  const sectionRef = useRef<HTMLElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothMouseX = useSpring(mouseX, { stiffness: 60, damping: 25, mass: 0.8 })
  const smoothMouseY = useSpring(mouseY, { stiffness: 60, damping: 25, mass: 0.8 })
  const [activateGlow, setActivateGlow] = useState(false)

  const glowX = useTransform(smoothMouseX, [-1, 1], [-15, 15])
  const glowY = useTransform(smoothMouseY, [-1, 1], [-10, 10])

  const handleActivate = useCallback(() => {
    setActivateGlow(true)
    setTimeout(() => setActivateGlow(false), 600)
    setTimeout(() => {
      window.open(GITHUB_REPO, '_blank', 'noopener,noreferrer')
    }, 150)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.35], [0, 1])
  const contentShift = useTransform(scrollYProgress, [0, 0.35], [35, 0])
  const glowEntryOpacity = useTransform(scrollYProgress, [0, 0.25], [0, 1])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    mouseX.set(x)
    mouseY.set(y)
  }, [mouseX, mouseY])

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
  }, [mouseX, mouseY])

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-5 sm:px-6 md:px-8 bg-matte-900"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ opacity: sectionOpacity }}
      >
        {/* === SYSTEM STATUS === */}
        <SystemStatus state="idle" position="top-left" />

        {/* === SIGNAL PATHWAY RESIDUE === */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 10,90 Q 50,10 90,90"
            fill="none"
            stroke="rgba(201, 169, 110, 0.08)"
            strokeWidth="0.06"
            strokeLinecap="round"
          />
          <circle cx="50" cy="50" r="0.1" fill="rgba(201, 169, 110, 0.1)" />
        </svg>

        {/* === REACTIVE AMBIENT GLOW === */}
        <motion.div
          className="absolute bottom-0 left-1/2 pointer-events-none"
          style={{
            x: glowX,
            y: glowY,
            translateX: '-50%',
            opacity: glowEntryOpacity,
          }}
        >
          <div
            className="w-[350px] h-[250px] sm:w-[500px] sm:h-[350px] rounded-full animate-refined-glow"
            style={{
              background: 'radial-gradient(circle, rgba(201, 169, 110, 0.12) 0%, transparent 60%)',
            }}
          />
        </motion.div>

        {/* === FLOATING PARTICLES === */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute rounded-full animate-particle-float"
              style={{
                left: `${15 + i * 22}%`,
                top: `${20 + i * 18}%`,
                width: '1px',
                height: '1px',
                background: 'rgba(201, 169, 110, 0.15)',
                animationDelay: `${i * 2}s`,
                animationDuration: `${18 + i * 3}s`,
              }}
            />
          ))}
        </div>

        <motion.div
          className="relative z-10 text-center max-w-2xl mx-auto px-4"
          style={{ y: contentShift }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-6 sm:gap-8"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-gold-400/50" strokeWidth={1} />

            <h2 className="text-2xl sm:text-3xl md:text-5xl font-light tracking-tight text-white/85">
              Activate PromptPilot
            </h2>

            <p className="text-xs sm:text-sm font-light text-white/25 max-w-xs sm:max-w-sm leading-relaxed">
              Restructure raw thought into refined communication.
            </p>

            <motion.button
              onClick={handleActivate}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-2 sm:mt-4 group relative flex items-center gap-3 px-6 sm:px-8 py-3.5 sm:py-4 bg-white/[0.03] border border-white/10 hover:border-gold-400/30 hover:bg-gold-400/5 transition-all duration-700 overflow-hidden"
            >
              <span className="text-xs sm:text-sm font-medium tracking-widest uppercase text-white/70 group-hover:text-white/90 transition-colors duration-500 relative z-10">
                Activate Precision
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/40 group-hover:text-gold-400/80 transition-colors duration-500 relative z-10" strokeWidth={1.5} />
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
          </motion.div>
        </motion.div>

        <motion.footer
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.8 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute bottom-6 sm:bottom-8 left-0 right-0 px-5 sm:px-6"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="text-[9px] sm:text-[10px] tracking-ultra-wide uppercase text-white/20">
              PromptPilot
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-widest text-white/15">
              2026
            </span>
          </div>
        </motion.footer>
      </motion.div>
    </section>
  )
}

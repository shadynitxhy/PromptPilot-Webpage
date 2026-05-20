import { useRef, useCallback } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import SystemStatus from './SystemStatus'

const springConfig = { stiffness: 60, damping: 25, mass: 0.8 }

const stagger = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 2.2,
      delay: 0.4 + i * 0.25,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const subtitleStagger = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 2,
      delay: 1.2,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

const scrollStagger = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.4,
      delay: 2.2,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

export default function HeroScene() {
  const containerRef = useRef<HTMLElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothMouseX = useSpring(mouseX, springConfig)
  const smoothMouseY = useSpring(mouseY, springConfig)
  const cursorVelocityMotion = useMotionValue(0)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const heroFade = useTransform(scrollYProgress, [0, 0.45], [1, 0])
  const heroShift = useTransform(scrollYProgress, [0, 0.45], [0, -40])
  const glowFade = useTransform(scrollYProgress, [0, 0.55], [1, 0])

  const glowX = useTransform(smoothMouseX, [-1, 1], [-20, 22])
  const glowY = useTransform(smoothMouseY, [-1, 1], [-16, 14])

  let lastMouseX = 0
  let lastMouseY = 0

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    const dx = Math.abs(e.clientX - lastMouseX)
    const dy = Math.abs(e.clientY - lastMouseY)
    const vel = Math.min(Math.sqrt(dx * dx + dy * dy) / rect.width, 1)
    cursorVelocityMotion.set(vel)
    lastMouseX = e.clientX
    lastMouseY = e.clientY
    mouseX.set(x)
    mouseY.set(y)
  }, [mouseX, mouseY, cursorVelocityMotion])

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
    cursorVelocityMotion.set(0)
  }, [mouseX, mouseY, cursorVelocityMotion])

  const particles = [
    { x: 14, y: 22, size: 1.5, speed: 24, delay: 0 },
    { x: 78, y: 28, size: 1, speed: 28, delay: 4 },
    { x: 42, y: 74, size: 1.5, speed: 26, delay: 7 },
    { x: 85, y: 58, size: 1, speed: 30, delay: 3 },
    { x: 20, y: 80, size: 1, speed: 22, delay: 6 },
  ]

  const cursorVelocity = cursorVelocityMotion.get()
  const geoOpacity = 0.3 + Math.min(0.25, cursorVelocity * 0.5)
  const headingGlowSpread = 90 + cursorVelocity * 50
  const headingGlowIntensity = 0.18 + cursorVelocity * 0.25

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-5 sm:px-6 md:px-8 bg-matte-900"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* === SYSTEM STATUS === */}
      <motion.div style={{ opacity: heroFade }}>
        <SystemStatus state="idle" position="top-right" />
      </motion.div>

      {/* === ATMOSPHERIC HAZE === */}
      <div
        className="absolute inset-0 pointer-events-none z-[0]"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,10,10,0.3) 0%, transparent 25%, transparent 75%, rgba(10,10,10,0.4) 100%)',
        }}
        aria-hidden="true"
      />

      {/* === ASYMMETRICAL AMBIENT GLOW === */}
      <motion.div
        className="absolute pointer-events-none z-[1]"
        style={{
          left: '48%',
          top: '42%',
          x: glowX,
          y: glowY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: glowFade,
        }}
      >
        <div
          className="w-[500px] h-[400px] sm:w-[700px] sm:h-[550px] md:w-[900px] md:h-[700px] animate-glow-breathe"
          style={{
            background:
              'radial-gradient(ellipse at 30% 35%, rgba(201, 169, 110, 0.18) 0%, rgba(201, 169, 110, 0.06) 30%, transparent 65%)',
          }}
        />
        <div
          className="absolute inset-0 w-[600px] h-[500px] sm:w-[850px] sm:h-[700px] md:w-[1100px] md:h-[900px] -translate-x-[10%] -translate-y-[12%] animate-glow-breathe"
          style={{
            background:
              'radial-gradient(ellipse at 60% 55%, rgba(201, 169, 110, 0.04) 0%, transparent 55%)',
            animationDelay: '-14s',
          }}
        />
      </motion.div>

      {/* === GEOMETRIC PATHS === */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d="M 5,95 L 95,5"
          fill="none"
          stroke="rgba(201, 169, 110, 0.07)"
          strokeWidth="0.06"
          strokeLinecap="round"
          style={{ opacity: geoOpacity, transition: 'opacity 0.8s ease-out' }}
        />
        <motion.path
          d="M 20,80 L 50,20 L 80,80 Z"
          fill="none"
          stroke="rgba(201, 169, 110, 0.08)"
          strokeWidth="0.07"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: geoOpacity, transition: 'opacity 0.8s ease-out' }}
        />
        <circle cx="50" cy="20" r="0.12" fill="rgba(201, 169, 110, 0.08)" />
        <circle cx="20" cy="80" r="0.12" fill="rgba(201, 169, 110, 0.08)" />
        <circle cx="80" cy="80" r="0.12" fill="rgba(201, 169, 110, 0.08)" />
      </svg>

      {/* === FLOATING PARTICLES === */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-[2]"
        style={{ opacity: heroFade }}
        aria-hidden="true"
      >
        {particles.map((p, i) => {
          const px = (p.x / 100 - 0.5) * 2
          const py = (p.y / 100 - 0.5) * 2
          const dist = Math.sqrt((smoothMouseX.get() - px) ** 2 + (smoothMouseY.get() - py) ** 2)
          const proximity = Math.max(0, 1 - dist * 1.5)
          const wakeBoost = proximity * 0.3 + cursorVelocity * 0.12
          const particleOpacity = Math.min(0.55, 0.15 + wakeBoost)

          return (
            <div
              key={i}
              className="absolute rounded-full animate-particle-float"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                background: `rgba(201, 169, 110, ${particleOpacity})`,
                boxShadow: `0 0 ${p.size * 5}px rgba(201, 169, 110, ${particleOpacity})`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.speed}s`,
                transition: 'background 0.6s ease-out, box-shadow 0.6s ease-out',
              }}
            />
          )
        })}
      </motion.div>

      {/* === VIGNETTE === */}
      <div
        className="absolute inset-0 pointer-events-none z-[3]"
        style={{
          background:
            'radial-gradient(ellipse 50% 45% at 50% 50%, transparent 0%, rgba(10, 10, 10, 0.4) 50%, rgba(10, 10, 10, 0.85) 100%)',
        }}
        aria-hidden="true"
      />

      {/* === TYPOGRAPHY === */}
      <motion.div
        className="relative z-[4] text-center px-2"
        style={{ opacity: heroFade, y: heroShift }}
      >
        <motion.h1
          className="text-[clamp(2.5rem,10vw,8rem)] sm:text-[clamp(3rem,12vw,10rem)] font-light tracking-tight leading-[0.88]"
          style={{
            color: 'rgba(255, 255, 255, 0.92)',
            textShadow: `0 0 ${headingGlowSpread}px rgba(201, 169, 110, ${headingGlowIntensity})`,
            transition: 'text-shadow 0.6s ease-out',
          }}
          initial="hidden"
          animate="visible"
          variants={stagger}
          custom={0}
        >
          <span className="block animate-float-slow">
            PROMPT
          </span>
          <span
            className="block"
            style={{
              marginTop: '-0.02em',
              color: '#c9a96e',
              textShadow: `0 0 ${60 + cursorVelocity * 40}px rgba(201, 169, 110, ${0.22 + cursorVelocity * 0.25})`,
              transition: 'text-shadow 0.6s ease-out',
            }}
          >
            <span className="block animate-float-slow-reverse">
              PILOT
            </span>
          </span>
        </motion.h1>

        <motion.p
          className="mt-10 sm:mt-14 md:mt-20 text-xs sm:text-sm md:text-[0.95rem] font-light max-w-xs sm:max-w-sm md:max-w-md mx-auto leading-relaxed tracking-wide text-balance px-4"
          style={{ color: 'rgba(255, 255, 255, 0.3)' }}
          initial="hidden"
          animate="visible"
          variants={subtitleStagger}
        >
          An intelligence layer that restructures raw thought into refined communication.
        </motion.p>
      </motion.div>

      {/* === SCROLL INDICATOR === */}
      <motion.div
        className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-[4]"
        initial="hidden"
        animate="visible"
        variants={scrollStagger}
        style={{ opacity: heroFade }}
      >
        <span className="text-[9px] sm:text-[10px] tracking-ultra-wide uppercase" style={{ color: 'rgba(255, 255, 255, 0.18)' }}>
          Explore
        </span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
        >
          <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1} style={{ color: 'rgba(255, 255, 255, 0.08)' }} />
        </motion.div>
      </motion.div>
    </section>
  )
}

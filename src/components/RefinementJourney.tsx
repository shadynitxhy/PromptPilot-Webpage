import { useRef, useState, useMemo, useCallback, useEffect } from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring, useMotionValueEvent, MotionValue } from 'framer-motion'
import MemoryTrail, { useMemoryTrail, MemoryEcho } from './MemoryTrail'
import SystemStatus from './SystemStatus'

const stages = [
  {
    label: 'Raw Input',
    text: '"make portfolio website"',
    pace: 0.7,
    tone: {
      glow: 'radial-gradient(circle at 45% 45%, rgba(201, 169, 110, 0.18) 0%, transparent 60%)',
      geo: 'rgba(201, 169, 110, 0.12)',
      label: 'rgba(201, 169, 110, 0.6)',
      text: 'rgba(255, 255, 255, 0.92)',
      scan: 'rgba(201, 169, 110, 0.7)',
      particle: 0.2,
      weight: 300,
    },
  },
  {
    label: 'Intent Structuring',
    text: 'Create a portfolio website with modern design',
    pace: 1.0,
    tone: {
      glow: 'radial-gradient(circle at 45% 45%, rgba(201, 169, 110, 0.18) 0%, transparent 60%)',
      geo: 'rgba(201, 169, 110, 0.12)',
      label: 'rgba(201, 169, 110, 0.6)',
      text: 'rgba(255, 255, 255, 0.92)',
      scan: 'rgba(201, 169, 110, 0.7)',
      particle: 0.15,
      weight: 300,
    },
  },
  {
    label: 'Semantic Expansion',
    text: 'Create a modern, responsive personal portfolio with clean typography and subtle animations',
    pace: 1.5,
    tone: {
      glow: 'radial-gradient(circle at 45% 45%, rgba(201, 169, 110, 0.18) 0%, transparent 60%)',
      geo: 'rgba(201, 169, 110, 0.12)',
      label: 'rgba(201, 169, 110, 0.6)',
      text: 'rgba(255, 255, 255, 0.92)',
      scan: 'rgba(201, 169, 110, 0.7)',
      particle: 0.12,
      weight: 300,
    },
  },
  {
    label: 'Precision Alignment',
    text: 'Create a modern, responsive personal portfolio website with clean typography, subtle animations, and contact form integration. Include sections: Hero with name and tagline, About, Projects grid with hover effects, Skills, and Contact. Use a minimal color palette with accent colors. Optimize for performance and accessibility.',
    pace: 2.2,
    tone: {
      glow: 'radial-gradient(circle at 45% 45%, rgba(201, 169, 110, 0.18) 0%, transparent 60%)',
      geo: 'rgba(201, 169, 110, 0.12)',
      label: 'rgba(201, 169, 110, 0.6)',
      text: 'rgba(255, 255, 255, 0.92)',
      scan: 'rgba(201, 169, 110, 0.7)',
      particle: 0,
      weight: 300,
    },
  },
]

const totalWeight = stages.reduce((sum, s) => sum + s.pace, 0)
const stageBoundaries = stages.reduce((acc, stage, i) => {
  const start = i === 0 ? 0 : acc[i - 1].end
  acc.push({ start, end: start + stage.pace / totalWeight })
  return acc
}, [] as { start: number; end: number }[])

function getStageFromScroll(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress))
  for (let i = 0; i < stageBoundaries.length; i++) {
    if (clamped >= stageBoundaries[i].start && clamped < stageBoundaries[i].end) {
      const stageRange = stageBoundaries[i].end - stageBoundaries[i].start
      const stageProgress = stageRange > 0 ? (clamped - stageBoundaries[i].start) / stageRange : 0
      return { index: i, progress: Math.min(1, Math.max(0, stageProgress)) }
    }
  }
  return { index: stages.length - 1, progress: 1 }
}

const SEMANTIC_WORDS = new Set([
  'modern', 'responsive', 'portfolio', 'clean', 'typography',
  'subtle', 'animations', 'performance', 'accessibility',
  'integration', 'minimal', 'precision', 'clarity',
  'structure', 'intelligence', 'contact', 'sections',
  'optimize', 'palette', 'accent', 'grid', 'hover',
  'effects', 'skills', 'hero', 'tagline', 'about',
  'projects', 'form', 'personal', 'website', 'design',
])

interface WordToken {
  id: string
  text: string
  x: number
  y: number
  opacity: number
  scale: number
  blur: number
  isAssembling: boolean
  isScanned: boolean
  isSemantic: boolean
  isNearScanline: boolean
  delay: number
}

function tokenize(text: string, scanProgress: number, isFinal: boolean): WordToken[] {
  const words = text.split(/(\s+)/).filter(Boolean)

  return words.map((word, wi) => {
    if (word.trim() === '') return null

    const wordIndexInText = words.slice(0, wi).filter(w => w.trim()).length
    const totalWords = words.filter(w => w.trim()).length
    const wordProgress = totalWords > 1 ? wordIndexInText / (totalWords - 1) : 0

    const revealStart = Math.max(0, wordProgress - 0.10)
    const revealEnd = Math.min(1, wordProgress + 0.10)
    const visibility = scanProgress < revealStart
      ? 0
      : scanProgress > revealEnd
        ? 1
        : (scanProgress - revealStart) / (revealEnd - revealStart)

    const isScanned = visibility >= 1
    const isNearScanline = scanProgress > wordProgress - 0.08 && scanProgress < wordProgress + 0.08
    const isSemantic = SEMANTIC_WORDS.has(word.toLowerCase().replace(/[.,":;()]/g, ''))

    let opacity = visibility
    let blur = (1 - visibility) * 1.2
    let scale = 0.97 + visibility * 0.03
    let y = (1 - visibility) * -6

    if (isScanned) {
      if (isFinal) {
        opacity = 1
        blur = 0
        scale = 1
        y = 0
      } else if (isNearScanline) {
        opacity = Math.min(1, visibility + 0.06)
        blur = Math.max(0, 0.2)
        scale = 1.005
      } else if (isSemantic) {
        opacity = 0.96
        blur = 0
        scale = 1.002
      } else {
        opacity = 0.88
        blur = 0.15
        scale = 1
      }
    }

    return {
      id: `jword-${wi}-${word.length}`,
      text: word,
      x: 0,
      y,
      opacity,
      scale,
      blur,
      isAssembling: !isScanned,
      isScanned,
      isSemantic,
      isNearScanline,
      delay: 0,
    }
  }).filter(Boolean) as WordToken[]
}

function JourneyThoughtText({ text, scanProgress, isFinal }: {
  text: string
  scanProgress: number
  isFinal: boolean
}) {
  const tokens = tokenize(text, scanProgress, isFinal)

  return (
    <p
      className="text-[clamp(1.2rem,3vw,2rem)] font-light leading-relaxed tracking-tight relative"
      style={{
        color: 'rgba(255, 255, 255, 0.92)',
        fontWeight: 300,
      }}
    >
      {tokens.map((token) => (
        <motion.span
          key={token.id}
          className="inline-block mr-[0.25em]"
          initial={token.isAssembling ? {
            opacity: token.opacity,
            y: token.y,
            filter: `blur(${token.blur}px)`,
            scale: token.scale,
          } : undefined}
          animate={{
            opacity: token.opacity,
            y: token.y,
            filter: `blur(${token.blur}px)`,
            scale: token.scale,
          }}
          transition={{
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={token.isScanned && !token.isAssembling ? {
            animation: isFinal ? undefined : token.isSemantic ? 'glow-breathe 6s ease-in-out infinite' : undefined,
          } : undefined}
        >
          {token.text}
        </motion.span>
      ))}
    </p>
  )
}

function AmbientParticles({ count, tone, mouseX, mouseY, cursorVelocity }: {
  count: number
  tone: { particle: number }
  mouseX: number
  mouseY: number
  cursorVelocity: number
}) {
  const particles = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 10 + (i * 37) % 80,
      y: 10 + (i * 53) % 80,
      size: i % 3 === 0 ? 2 : 1,
      speed: 15 + (i % 4) * 5,
      delay: (i * 1.7) % 10,
    })), [count])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {particles.map((p) => {
        const px = (p.x / 100 - 0.5) * 2
        const py = (p.y / 100 - 0.5) * 2
        const dist = Math.sqrt((mouseX - px) ** 2 + (mouseY - py) ** 2)
        const proximity = Math.max(0, 1 - dist * 1.5)
        const wakeBoost = proximity * 0.4 + cursorVelocity * 0.18
        const particleOpacity = Math.min(1, tone.particle + wakeBoost)

        return (
          <div
            key={p.id}
            className="absolute rounded-full animate-particle-float"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: `rgba(201, 169, 110, ${particleOpacity})`,
              boxShadow: particleOpacity > 0.05 ? `0 0 ${p.size * 6}px rgba(201, 169, 110, ${particleOpacity * 0.5})` : 'none',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.speed}s`,
              transform: `translate(${mouseX * p.size * 2}px, ${mouseY * p.size * 2}px)`,
              transition: 'transform 0.8s ease-out, background 0.6s ease-out',
            }}
          />
        )
      })}
    </div>
  )
}

interface RefinementJourneyProps {
  onRefiningChange?: (isRefining: boolean) => void
}

export default function RefinementJourney({ onRefiningChange }: RefinementJourneyProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [activeStage, setActiveStage] = useState(0)
  const [scanProgress, setScanProgress] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [glowPulse, setGlowPulse] = useState(0)
  const [echoes, setEchoes] = useState<MemoryEcho[]>([])
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothMouseX = useSpring(mouseX, { stiffness: 60, damping: 25, mass: 0.8 })
  const smoothMouseY = useSpring(mouseY, { stiffness: 60, damping: 25, mass: 0.8 })
  const scrollVelocityMotion = useMotionValue(0)
  const cursorVelocityMotion = useMotionValue(0)

  const { addEcho, updateEchoes, getEchoes } = useMemoryTrail()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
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

  let lastProgress = 0
  let lastTime = Date.now()
  let rafId: number | null = null
  let lastMouseX = 0
  let lastMouseY = 0

  useEffect(() => {
    let lastUpdate = Date.now()
    const updateLoop = () => {
      const now = Date.now()
      const delta = now - lastUpdate
      lastUpdate = now
      updateEchoes(delta)
      setEchoes([...getEchoes()])
      rafId = requestAnimationFrame(updateLoop)
    }
    rafId = requestAnimationFrame(updateLoop)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [updateEchoes, getEchoes])

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const now = Date.now()
    const dt = (now - lastTime) / 1000
    if (dt > 0) {
      const vel = Math.min(Math.abs(latest - lastProgress) / dt * 2, 1)
      scrollVelocityMotion.set(vel)
    }
    lastProgress = latest
    lastTime = now

    const { index, progress } = getStageFromScroll(latest)

    if (index !== activeStage) {
      addEcho(stages[activeStage].text)
      setActiveStage(index)
      setIsTransitioning(true)
      setScanProgress(0)
      onRefiningChange?.(true)
    }

    setScanProgress(progress)

    if (isTransitioning && progress > 0.5) {
      setIsTransitioning(false)
      onRefiningChange?.(false)
    }

    if (progress > 0.92 && progress < 0.97) {
      setGlowPulse(1)
    } else if (progress > 0.97) {
      setGlowPulse(0)
    }
  })

  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const progressValue = useTransform(scrollYProgress, [0, 1], [0, 100])
  const cardDepth = useTransform(scrollYProgress, [0, 1], [0, 8])
  const cardRotateX = useTransform(scrollYProgress, [0, 1], [2, 0])
  const glowIntensity = useTransform(scrollYProgress, [0, 1], [0.8, 1.2])

  const sectionOpacity = useTransform(
    scrollYProgress,
    [0, 0.08],
    [0, 1],
  )
  const contentShift = useTransform(
    scrollYProgress,
    [0, 0.08],
    [30, 0],
  )

  const currentTone = stages[activeStage].tone
  const isFinalStable = activeStage === stages.length - 1 && scanProgress > 0.95
  const cursorVelocity = cursorVelocityMotion.get()
  const geoBaseOpacity = 0.45
  const geoCursorBoost = Math.min(0.35, cursorVelocity * 0.6)
  const geoOpacity = geoBaseOpacity + geoCursorBoost

  return (
    <section
      ref={sectionRef}
      className="relative bg-matte-900"
      style={{ height: '1600vh' }}
      aria-label="Refinement Journey"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden bg-matte-900"
        style={{ opacity: sectionOpacity, y: contentShift }}
      >
        <SystemStatus
          state={isTransitioning ? 'refining' : activeStage === stages.length - 1 && scanProgress > 0.9 ? 'complete' : 'idle'}
          position="bottom-left"
        />

        {/* === MEMORY TRAILS === */}
        <MemoryTrail
          echoes={echoes}
          mouseX={smoothMouseX.get()}
          mouseY={smoothMouseY.get()}
          scrollVelocity={scrollVelocityMotion.get()}
          isRefining={isTransitioning}
        />

        {/* === ATMOSPHERIC GLOW === */}
        <motion.div
          className="absolute top-1/2 left-1/2 pointer-events-none"
          style={{
            x: useTransform(smoothMouseX, [-1, 1], [-20, 20]),
            y: useTransform(smoothMouseY, [-1, 1], [-15, 15]),
            translateX: '-50%',
            translateY: '-50%',
            width: useTransform(glowIntensity, [0.8, 1.2], [700, 800]),
            height: useTransform(glowIntensity, [0.8, 1.2], [700, 800]),
            scale: useTransform(scrollVelocityMotion, [0, 1], [1, 1.08]),
          }}
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background: currentTone.glow,
              transition: 'background 1.2s ease-in-out',
              animation: glowPulse > 0.5 ? 'glow-pulse 1.2s ease-out' : 'glow-breathe 28s ease-in-out infinite',
            }}
          />
        </motion.div>

        {/* === GEOMETRIC PATHS === */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1="5" y1="95" x2="95" y2="5"
            stroke={currentTone.geo}
            strokeWidth="0.05"
            strokeLinecap="round"
            style={{ opacity: geoOpacity, transition: 'opacity 0.8s ease-out' }}
          />
          {activeStage >= 2 && (
            <>
              <line x1="50" y1="10" x2="50" y2="90" stroke={currentTone.geo} strokeWidth="0.03" strokeLinecap="round" style={{ opacity: geoOpacity, transition: 'opacity 0.8s ease-out' }} />
              <line x1="10" y1="50" x2="90" y2="50" stroke={currentTone.geo} strokeWidth="0.03" strokeLinecap="round" style={{ opacity: geoOpacity, transition: 'opacity 0.8s ease-out' }} />
            </>
          )}
        </svg>

        {/* === AMBIENT PARTICLES === */}
        <AmbientParticles
          count={isMobile ? 0 : activeStage < 3 ? 4 : 0}
          tone={currentTone}
          mouseX={smoothMouseX.get()}
          mouseY={smoothMouseY.get()}
          cursorVelocity={cursorVelocity}
        />

        {/* === CARD with depth === */}
        <motion.div
          className="relative z-10 max-w-3xl mx-auto w-full px-5 sm:px-6"
          style={{ perspective: '1200px' }}
        >
          <motion.div
            className="relative"
            style={{
              rotateX: cardRotateX,
              z: cardDepth,
            }}
          >
            {/* Stage label */}
            <motion.p
              key={activeStage}
              className="text-[10px] tracking-ultra-wide uppercase mb-8 sm:mb-12"
              style={{
                color: currentTone.label,
                textShadow: `0 0 ${24 + cursorVelocity * 40}px rgba(201, 169, 110, ${0.18 + cursorVelocity * 0.3})`,
                transition: 'text-shadow 0.6s ease-out',
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {stages[activeStage].label}
            </motion.p>

            {/* Text container — smooth stage transition with breathing */}
            <div className="relative min-h-[clamp(80px, 12vh, 180px)]">
              <motion.div
                key={activeStage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  animation: isFinalStable ? undefined : 'glow-breathe 8s ease-in-out infinite',
                }}
              >
                <JourneyThoughtText
                  text={stages[activeStage].text}
                  scanProgress={scanProgress}
                  isFinal={activeStage === stages.length - 1 && scanProgress > 0.9}
                />
              </motion.div>

              {/* Scan line with glow residue */}
              <div
                className="absolute left-0 right-0 pointer-events-none"
                style={{
                  top: `${scanProgress * 100}%`,
                  transform: 'translateY(-50%)',
                }}
              >
                {/* Intelligence field — subtle luminance zone ahead of scan */}
                <div
                  className="w-full absolute -top-6"
                  style={{
                    height: '24px',
                    background: `linear-gradient(to bottom, transparent 0%, rgba(201, 169, 110, ${0.12 + cursorVelocity * 0.1}) 50%, transparent 100%)`,
                    transition: 'background 0.4s ease-out',
                  }}
                />
                {/* Main scan line */}
                <div
                  className="w-full"
                  style={{
                    height: '1px',
                    background: `linear-gradient(90deg, transparent 0%, ${currentTone.scan} 15%, ${currentTone.scan} 85%, transparent 100%)`,
                    boxShadow: `0 0 ${10 + cursorVelocity * 8}px ${1.5 + cursorVelocity * 2}px ${currentTone.scan}, 0 0 ${20 + cursorVelocity * 14}px ${3 + cursorVelocity * 3}px ${currentTone.scan.replace(/[\d.]+\)$/, '0.15)')}`,
                    transition: 'box-shadow 0.4s ease-out',
                  }}
                />
                {/* Glow residue trail */}
                {scanProgress > 0.05 && (
                  <div
                    className="w-full absolute -top-8"
                    style={{
                      height: '32px',
                      background: `linear-gradient(to bottom, transparent 0%, ${currentTone.scan.replace(/[\d.]+\)$/, '0.06)')} 50%, transparent 100%)`,
                      opacity: Math.max(0, 1 - (1 - scanProgress) * 2),
                    }}
                  />
                )}
              </div>
            </div>

            {/* Progress track */}
            <div className="mt-10 sm:mt-16 flex items-center gap-3 sm:gap-4">
              <div className="flex-1 h-px bg-white/5 relative overflow-hidden">
                <motion.div
                  className="absolute top-0 left-0 h-full"
                  style={{
                    width: progressWidth,
                    background: `linear-gradient(90deg, ${stages[0].tone.geo}, ${stages[3].tone.geo})`,
                  }}
                />
              </div>
              <span className="text-[10px] tracking-widest tabular-nums" style={{ color: 'rgba(255,255,255,0.15)' }}>
                <ProgressText value={progressValue} />
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

function ProgressText({ value }: { value: MotionValue<number> }) {
  const [display, setDisplay] = useState('0%')
  useEffect(() => {
    return value.on('change', (v) => setDisplay(`${Math.round(v)}%`))
  }, [value])
  return <span>{display}</span>
}

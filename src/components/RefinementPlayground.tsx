import { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { motion, AnimatePresence, LayoutGroup, useScroll, useTransform, useSpring } from 'framer-motion'
import { ArrowRight, Check, Copy } from 'lucide-react'
import MemoryTrail, { useMemoryTrail, MemoryEcho } from './MemoryTrail'
import SystemStatus from './SystemStatus'

const refinementSequences: Record<string, { stages: string[] }> = {
  default: {
    stages: [
      'make portfolio website',
      'Create a portfolio website with modern design',
      'Create a modern, responsive personal portfolio with clean typography and subtle animations',
      'Create a modern, responsive personal portfolio website with clean typography, subtle animations, and contact form integration. Include sections: Hero with name and tagline, About, Projects grid with hover effects, Skills, and Contact. Use a minimal color palette with accent colors. Optimize for performance and accessibility.',
    ],
  },
}

function getRefinementSequence(input: string) {
  const lower = input.toLowerCase().trim()
  if (lower.includes('portfolio') || lower.includes('website')) {
    return refinementSequences.default.stages
  }

  const words = input.split(' ').filter(Boolean)
  if (words.length <= 3) {
    return [
      input,
      `${input.charAt(0).toUpperCase() + input.slice(1)} with professional quality`,
      `Create a polished, professional implementation of ${input.toLowerCase()} with attention to detail, clean structure, and refined aesthetics. Ensure responsive design, optimal performance, and intuitive user experience throughout.`,
    ]
  }

  return [
    input,
    input.charAt(0).toUpperCase() + input.slice(1),
    `Refined: ${input.charAt(0).toUpperCase() + input.slice(1)}. Structured with clear intent, professional language, and actionable specifications. Optimized for clarity and precision.`,
  ]
}

interface WordToken {
  id: string
  text: string
  x: number
  y: number
  opacity: number
  scale: number
  blur: number
  isDissolving: boolean
  isAssembling: boolean
  delay: number
}

function tokenize(text: string, prevTokens: WordToken[], scanProgress: number, isTransitioning: boolean, isComplete: boolean): WordToken[] {
  const words = text.split(/(\s+)/).filter(Boolean)
  const prevWordTexts = new Set(prevTokens.filter(t => !t.isDissolving).map(t => t.text.toLowerCase()))

  return words.map((word, wi) => {
    if (word.trim() === '') return null

    const normalizedWord = word.toLowerCase().replace(/[.,]/g, '')
    const existed = prevWordTexts.has(normalizedWord)
    const wordIndexInText = words.slice(0, wi).filter(w => w.trim()).length
    const totalWords = words.filter(w => w.trim()).length
    const wordProgress = wordIndexInText / Math.max(1, totalWords - 1)

    if (isTransitioning && !existed) {
      return {
        id: `word-${Date.now()}-${wi}`,
        text: word,
        x: (Math.random() - 0.5) * 40,
        y: -20 - Math.random() * 30,
        opacity: 0,
        scale: 0.9,
        blur: 3,
        isDissolving: false,
        isAssembling: true,
        delay: wordProgress * 0.4,
      }
    }

    if (isComplete) {
      return {
        id: `word-${Date.now()}-${wi}`,
        text: word,
        x: 0,
        y: 0,
        opacity: 1,
        scale: 1,
        blur: 0,
        isDissolving: false,
        isAssembling: false,
        delay: 0,
      }
    }

    const revealStart = Math.max(0, wordProgress - 0.15)
    const revealEnd = Math.min(1, wordProgress + 0.15)
    const visibility = scanProgress < revealStart
      ? 0
      : scanProgress > revealEnd
        ? 1
        : (scanProgress - revealStart) / (revealEnd - revealStart)

    return {
      id: `word-${Date.now()}-${wi}`,
      text: word,
      x: 0,
      y: (1 - visibility) * -8,
      opacity: visibility,
      scale: 0.95 + visibility * 0.05,
      blur: (1 - visibility) * 2,
      isDissolving: false,
      isAssembling: !existed && visibility < 1,
      delay: 0,
    }
  }).filter(Boolean) as WordToken[]
}

function ThoughtFlowText({ text, scanProgress, isTransitioning, isComplete, prevText }: {
  text: string
  scanProgress: number
  isTransitioning: boolean
  isComplete: boolean
  prevText: string
}) {
  const [tokens, setTokens] = useState<WordToken[]>([])
  const prevTokensRef = useRef<WordToken[]>([])

  useEffect(() => {
    const newTokens = tokenize(text, prevTokensRef.current, scanProgress, isTransitioning, isComplete)
    setTokens(newTokens)
    prevTokensRef.current = newTokens
  }, [text, scanProgress, isTransitioning, isComplete])

  const prevWords = useMemo(() => {
    const prevSet = new Set(prevText.split(' ').filter(w => w.trim()).map(w => w.toLowerCase().replace(/[.,]/g, '')))
    const currSet = new Set(text.split(' ').filter(w => w.trim()).map(w => w.toLowerCase().replace(/[.,]/g, '')))
    return [...prevSet].filter(w => !currSet.has(w))
  }, [prevText, text])

  return (
    <div className="relative">
      {/* Dissolving words from previous stage */}
      <AnimatePresence>
        {isTransitioning && prevWords.map((word, wi) => (
          <motion.span
            key={`dissolve-${prevText}-${wi}`}
            className="absolute font-light tracking-tight pointer-events-none"
            style={{
              left: `${10 + wi * 8}%`,
              top: `${5 + (wi % 3) * 8}%`,
              fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)',
              color: 'rgba(201, 169, 110, 0.35)',
            }}
            initial={{ opacity: 0.5, y: 0, filter: 'blur(0px)' }}
            animate={{
              opacity: 0,
              y: -30 - wi * 5,
              x: (wi % 2 === 0 ? 1 : -1) * (8 + wi * 2),
              filter: 'blur(4px)',
              scale: 0.9,
            }}
            transition={{
              duration: 0.8,
              delay: wi * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        ))}
      </AnimatePresence>

      {/* Active word tokens */}
      <p className="text-[clamp(1.1rem,2.5vw,1.5rem)] font-light leading-relaxed tracking-tight relative" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
        <LayoutGroup>
          {tokens.map((token) => (
            <motion.span
              key={token.id}
              className="inline-block mr-[0.25em]"
              layout
              initial={token.isAssembling ? {
                opacity: 0,
                y: token.y,
                x: token.x,
                filter: `blur(${token.blur}px)`,
                scale: token.scale,
              } : undefined}
              animate={{
                opacity: token.opacity,
                y: token.y,
                x: token.x,
                filter: `blur(${token.blur}px)`,
                scale: token.scale,
              }}
              transition={{
                duration: token.isAssembling ? 0.6 : 0.4,
                delay: token.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                color: isComplete
                  ? 'rgba(255, 255, 255, 0.9)'
                  : token.opacity > 0.5
                    ? 'rgba(255, 255, 255, 0.85)'
                    : 'rgba(255, 255, 255, 0.5)',
                textShadow: isComplete && token.opacity > 0.5
                  ? '0 0 20px rgba(201, 169, 110, 0.06)'
                  : 'none',
              }}
            >
              {token.text}
            </motion.span>
          ))}
        </LayoutGroup>
      </p>
    </div>
  )
}

function MagneticButton({ onClick, disabled, isRefining }: {
  onClick: () => void
  disabled: boolean
  isRefining: boolean
}) {
  const btnRef = useRef<HTMLButtonElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [sweepActive, setSweepActive] = useState(false)

  const magX = useSpring(0, { stiffness: 120, damping: 18, mass: 0.6 })
  const magY = useSpring(0, { stiffness: 120, damping: 18, mass: 0.6 })
  const depthZ = useSpring(0, { stiffness: 100, damping: 16, mass: 0.5 })
  const glowIntensity = useSpring(0, { stiffness: 80, damping: 14, mass: 0.7 })

  const scale = useTransform(depthZ, (d) => (disabled ? 1 : 1 + d * 0.008))
  const shadowY = useTransform(depthZ, (d) => 4 + d * 2)
  const shadowBlur = useTransform(glowIntensity, (g) => 16 + g * 20)
  const shadowSpread = useTransform(glowIntensity, (g) => 8 + g * 12)
  const shadowAlpha = useTransform(glowIntensity, (g) => (disabled ? 0 : 0.04 + g * 0.1))

  const boxShadow = useTransform(
    [shadowY, shadowBlur, shadowSpread, shadowAlpha],
    ([sy, sb, ss, sa]) => `0 ${sy}px ${sb}px ${ss}px rgba(201, 169, 110, ${sa})`
  )

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / rect.width
    const dy = (e.clientY - cy) / rect.height
    magX.set(dx * 6)
    magY.set(dy * 4)
  }, [magX, magY])

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true)
    setSweepActive(true)
    depthZ.set(1)
    glowIntensity.set(1)
  }, [depthZ, glowIntensity])

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false)
    magX.set(0)
    magY.set(0)
    depthZ.set(0)
    glowIntensity.set(0)
  }, [magX, magY, depthZ, glowIntensity])

  const handleMouseDown = useCallback(() => {
    depthZ.set(-1)
    glowIntensity.set(0.6)
  }, [depthZ, glowIntensity])

  const handleMouseUp = useCallback(() => {
    depthZ.set(isHovered ? 1 : 0)
    glowIntensity.set(isHovered ? 1 : 0)
  }, [isHovered, depthZ, glowIntensity])

  const glow = glowIntensity.get()
  const borderAlpha = disabled ? 0.03 : isRefining ? 0.3 : 0.1 + glow * 0.15
  const bgAlpha = disabled ? 0.01 : isRefining ? 0.05 : 0.02 + glow * 0.02
  const textAlpha = disabled ? 0.3 : isRefining ? 0.7 : 0.7 + glow * 0.25
  const iconAlpha = disabled ? 0.3 : isRefining ? 0.6 : 0.3 + glow * 0.35

  return (
    <motion.button
      ref={btnRef}
      onClick={!disabled ? onClick : undefined}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      data-cursor="button"
      className="group relative flex items-center gap-3 px-8 py-4 rounded-lg border overflow-hidden disabled:opacity-30 disabled:pointer-events-none"
      style={{
        x: magX,
        y: magY,
        scale,
        boxShadow,
        borderColor: isRefining ? 'rgba(201, 169, 110, 0.3)' : `rgba(255, 255, 255, ${borderAlpha})`,
        background: isRefining ? 'rgba(201, 169, 110, 0.05)' : `rgba(255, 255, 255, ${bgAlpha})`,
        willChange: 'transform, box-shadow',
      }}
    >
      {/* Light sweep shimmer */}
      {sweepActive && (
        <motion.div
          initial={{ x: '-100%', opacity: 0 }}
          animate={{ x: '200%', opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => setSweepActive(false)}
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(201, 169, 110, 0.06) 40%, rgba(201, 169, 110, 0.1) 50%, rgba(201, 169, 110, 0.06) 60%, transparent 100%)',
            width: '60%',
          }}
        />
      )}

      {/* Ambient glow layer */}
      <motion.div
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          opacity: glowIntensity,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(201, 169, 110, 0.08) 0%, transparent 70%)',
        }}
      />

      <span
        className="text-sm font-medium tracking-widest uppercase relative z-10"
        style={{ color: `rgba(255, 255, 255, ${textAlpha})` }}
      >
        {isRefining ? 'Structuring Thought' : 'Refine Thought'}
      </span>
      <ArrowRight
        className="w-4 h-4 relative z-10"
        strokeWidth={1.5}
        style={{ color: `rgba(255, 255, 255, ${iconAlpha})` }}
      />
    </motion.button>
  )
}

interface RefinementPlaygroundProps {
  onRefiningChange?: (isRefining: boolean) => void
}

export default function RefinementPlayground({ onRefiningChange }: RefinementPlaygroundProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isRefining, setIsRefining] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [activeStage, setActiveStage] = useState(0)
  const [scanProgress, setScanProgress] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [prevStage, setPrevStage] = useState(0)
  const [copied, setCopied] = useState(false)
  const [glowPulse, setGlowPulse] = useState(0)
  const [echoes, setEchoes] = useState<MemoryEcho[]>([])
  const [displayedText, setDisplayedText] = useState('')

  const { addEcho, updateEchoes, getEchoes } = useMemoryTrail()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.08, 0.85, 1], [0, 1, 1, 0])
  const contentShift = useTransform(scrollYProgress, [0, 0.08, 0.85, 1], [40, 0, 0, -25])

  const stages = input ? getRefinementSequence(input) : []
  const currentText = stages[activeStage] || ''
  const prevText = stages[prevStage] || ''

  useEffect(() => {
    if (activeStage === 0 && !isTransitioning && !isRefining) {
      setDisplayedText(input)
    } else if (currentText) {
      setDisplayedText(currentText)
    }
  }, [currentText, activeStage, isTransitioning, isRefining, input])

  useEffect(() => {
    let rafId: number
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
    return () => cancelAnimationFrame(rafId)
  }, [updateEchoes, getEchoes])

  const handleRefine = useCallback(() => {
    if (!input.trim() || isRefining) return

    setIsRefining(true)
    setIsComplete(false)
    setActiveStage(0)
    setScanProgress(0)
    setIsTransitioning(false)
    setGlowPulse(0)
    setDisplayedText(input)
    onRefiningChange?.(true)

    const totalStages = stages.length
    let stageIndex = 0

    const advanceStage = () => {
      if (stageIndex >= totalStages - 1) {
        setIsRefining(false)
        setIsComplete(true)
        setGlowPulse(1)
        setTimeout(() => setGlowPulse(0), 1500)
        onRefiningChange?.(false)
        return
      }

      setPrevStage(stageIndex)
      addEcho(stages[stageIndex])
      setIsTransitioning(true)
      setScanProgress(0)

      const scanDuration = 800 + stages[stageIndex + 1].length * 8
      const scanSteps = 40
      let scanStep = 0

      const scanInterval = setInterval(() => {
        scanStep++
        const progress = scanStep / scanSteps
        setScanProgress(progress)

        if (scanStep >= scanSteps) {
          clearInterval(scanInterval)
          stageIndex++
          setActiveStage(stageIndex)
          setIsTransitioning(false)

          setTimeout(advanceStage, 400)
        }
      }, scanDuration / scanSteps)
    }

    setTimeout(advanceStage, 600)
  }, [input, isRefining, stages, addEcho, onRefiningChange])

  const handleCopy = useCallback(() => {
    if (currentText) {
      navigator.clipboard.writeText(currentText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [currentText])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
    if (isComplete) {
      setIsComplete(false)
      setActiveStage(0)
      setScanProgress(0)
      setDisplayedText(e.target.value)
    }
  }

  return (
    <section
      ref={sectionRef}
      id="refinement-playground"
      className="relative min-h-screen flex items-center justify-center overflow-hidden px-5 sm:px-6 md:px-8 py-20 sm:py-28 md:py-32 bg-matte-900"
    >
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{ opacity: sectionOpacity }}
      >
        {/* === SYSTEM STATUS === */}
        <SystemStatus
          state={isRefining ? 'refining' : isComplete ? 'complete' : 'idle'}
          position="bottom-right"
        />

        {/* === MEMORY TRAILS === */}
        <MemoryTrail
          echoes={echoes}
          mouseX={isFocused ? 0.5 : 0}
          mouseY={isFocused ? 0.5 : 0}
          scrollVelocity={isRefining ? 0.3 : 0}
          isRefining={isRefining}
        />

        {/* === AMBIENT GLOW — responds to focus and refinement === */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{
            background: isRefining
              ? 'radial-gradient(circle, rgba(201, 169, 110, 0.25) 0%, rgba(201, 169, 110, 0.1) 30%, transparent 60%)'
              : isFocused
                ? 'radial-gradient(circle, rgba(201, 169, 110, 0.15) 0%, transparent 60%)'
                : 'radial-gradient(circle, rgba(201, 169, 110, 0.1) 0%, transparent 60%)',
            transition: 'background 1s ease-in-out',
            animation: glowPulse > 0.5 ? 'glow-pulse 1.2s ease-out' : 'glow-breathe 28s ease-in-out infinite',
            scale: isRefining ? 1.1 : isFocused ? 1.05 : 1,
          }}
          aria-hidden="true"
        />

        {/* === GEOMETRIC PATHS — activate during refinement === */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1="5" y1="95" x2="95" y2="5"
            stroke={`rgba(201, 169, 110, ${isRefining ? 0.15 : 0.06})`}
            strokeWidth="0.05"
            strokeLinecap="round"
            style={{ transition: 'stroke 0.8s ease-in-out' }}
          />
          {isRefining && (
            <>
              <line x1="50" y1="10" x2="50" y2="90" stroke="rgba(201, 169, 110, 0.1)" strokeWidth="0.04" strokeLinecap="round" />
              <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(201, 169, 110, 0.1)" strokeWidth="0.04" strokeLinecap="round" />
            </>
          )}
        </svg>

        {/* === CONTENT === */}
        <motion.div
          className="relative z-10 max-w-2xl mx-auto w-full px-4 sm:px-0"
          style={{ y: contentShift }}
        >
        {/* Label */}
        <motion.p
          className="text-[10px] tracking-ultra-wide uppercase mb-8 sm:mb-12 text-center"
          style={{ color: 'rgba(201, 169, 110, 0.4)' }}
        >
          Thought Flow Engine
        </motion.p>

        {/* Input Area */}
        <div className="relative mb-6 sm:mb-8">
          <motion.div
            className="absolute inset-0 rounded-lg"
            style={{
              background: isFocused
                ? 'linear-gradient(135deg, rgba(201, 169, 110, 0.08) 0%, rgba(201, 169, 110, 0.02) 100%)'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)',
              transition: 'background 0.6s ease-in-out',
            }}
          />
          <div className="absolute inset-0 rounded-lg border border-white/5" style={{
            borderColor: isFocused ? 'rgba(201, 169, 110, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            transition: 'border-color 0.6s ease-in-out',
          }} />

          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Enter raw thought..."
            className="relative w-full bg-transparent px-4 sm:px-6 py-4 sm:py-5 text-[clamp(0.95rem,2.5vw,1.2rem)] font-light tracking-tight text-white/80 placeholder-white/20 outline-none rounded-lg"
            disabled={isRefining}
          />
        </div>

        {/* Refine Button */}
        <div className="flex justify-center mb-10 sm:mb-16">
          <MagneticButton
            onClick={handleRefine}
            disabled={!input.trim() || isRefining}
            isRefining={isRefining}
          />
        </div>

        {/* Output Area */}
        <AnimatePresence mode="wait">
          {(isRefining || isComplete) && displayedText && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              {/* Stage indicator */}
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: isComplete ? 'rgba(201, 169, 110, 0.6)' : 'rgba(201, 169, 110, 0.3)',
                    transition: 'background 0.4s ease-in-out',
                  }}
                />
                <span
                  className="text-[10px] tracking-ultra-wide uppercase"
                  style={{
                    color: isComplete ? 'rgba(201, 169, 110, 0.5)' : 'rgba(201, 169, 110, 0.3)',
                  }}
                >
                  {isComplete ? 'Output Stabilized' : `Phase ${activeStage + 1} / ${stages.length}`}
                </span>
              </div>

              {/* Thought Flow text container */}
              <div className="relative min-h-[80px] overflow-hidden pb-4">
                <ThoughtFlowText
                  text={displayedText}
                  scanProgress={scanProgress}
                  isTransitioning={isTransitioning}
                  isComplete={isComplete}
                  prevText={prevText}
                />

                {/* Scan line */}
                {isRefining && (
                  <div
                    className="absolute left-0 right-0 pointer-events-none"
                    style={{
                      top: `${scanProgress * 100}%`,
                      transform: 'translateY(-50%)',
                    }}
                  >
                    <div
                      className="w-full"
                      style={{
                        height: '1px',
                        background: 'linear-gradient(90deg, transparent 0%, rgba(201, 169, 110, 0.7) 10%, rgba(201, 169, 110, 0.7) 90%, transparent 100%)',
                        boxShadow: '0 0 12px 2px rgba(201, 169, 110, 0.4), 0 0 24px 4px rgba(201, 169, 110, 0.2)',
                      }}
                    />
                    {/* Scan residue trail */}
                    {scanProgress > 0.1 && (
                      <div
                        className="absolute left-0 right-0 -top-6"
                        style={{
                          height: '24px',
                          background: 'linear-gradient(to bottom, transparent 0%, rgba(201, 169, 110, 0.08) 50%, transparent 100%)',
                        }}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Copy button — appears on completion */}
              {isComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="flex justify-end mt-4"
                >
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2 rounded border border-white/5 hover:border-gold-400/20 transition-all duration-500"
                    style={{ background: 'rgba(255, 255, 255, 0.02)' }}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" strokeWidth={1.5} style={{ color: 'rgba(201, 169, 110, 0.6)' }} />
                        <span className="text-[10px] tracking-widest uppercase" style={{ color: 'rgba(201, 169, 110, 0.5)' }}>
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} style={{ color: 'rgba(255, 255, 255, 0.3)' }} />
                        <span className="text-[10px] tracking-widest uppercase" style={{ color: 'rgba(255, 255, 255, 0.25)' }}>
                          Copy
                        </span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  )
}

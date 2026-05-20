import { useRef, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'

export interface MemoryEcho {
  id: string
  text: string
  depth: number
  x: number
  y: number
  opacity: number
  blur: number
  driftX: number
  driftY: number
  age: number
  maxAge: number
}

interface MemoryTrailProps {
  echoes: MemoryEcho[]
  mouseX: number
  mouseY: number
  scrollVelocity: number
  isRefining: boolean
}

function MemoryEchoFragment({
  echo,
  mouseX,
  mouseY,
  scrollVelocity,
}: {
  echo: MemoryEcho
  mouseX: number
  mouseY: number
  scrollVelocity: number
}) {
  const echoRef = useRef<HTMLSpanElement>(null)

  const cursorDistortion = useMemo(() => {
    const dx = mouseX - echo.x
    const dy = mouseY - echo.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const influence = Math.max(0, 1 - distance / 0.6)
    return {
      x: dx * influence * 8 * echo.depth,
      y: dy * influence * 5 * echo.depth,
    }
  }, [mouseX, mouseY, echo])

  const velocityStretch = scrollVelocity * 12 * echo.depth

  return (
    <motion.span
      ref={echoRef}
      className="absolute pointer-events-none whitespace-nowrap font-light tracking-tight"
      style={{
        left: `${echo.x * 100}%`,
        top: `${echo.y * 100}%`,
        fontSize: `${1 + echo.depth * 0.3}rem`,
        color: 'rgba(201, 169, 110, 1)',
        opacity: echo.opacity,
        filter: `blur(${echo.blur}px)`,
        transform: `translate3d(${cursorDistortion.x + velocityStretch}px, ${cursorDistortion.y}px, 0)`,
        transition: 'opacity 1.2s ease-out, filter 1.2s ease-out',
        willChange: 'transform, opacity',
      }}
    >
      {echo.text}
    </motion.span>
  )
}

function ConnectionLine({
  from,
  to,
  opacity,
  scrollVelocity,
}: {
  from: { x: number; y: number }
  to: { x: number; y: number }
  opacity: number
  scrollVelocity: number
}) {
  const stretch = scrollVelocity * 0.15

  return (
    <line
      x1={from.x * 100}
      y1={from.y * 100}
      x2={to.x * 100 + stretch}
      y2={to.y * 100}
      stroke="rgba(201, 169, 110, 0.04)"
      strokeWidth="0.03"
      strokeLinecap="round"
      opacity={opacity}
      style={{ transition: 'opacity 1.5s ease-out' }}
    />
  )
}

export default function MemoryTrail({
  echoes,
  mouseX,
  mouseY,
  scrollVelocity,
  isRefining,
}: MemoryTrailProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const maxVisible = 5
  const visibleEchoes = echoes.slice(-maxVisible)

  const connectionPairs = useMemo(() => {
    if (visibleEchoes.length < 2) return []
    const pairs = []
    for (let i = 0; i < visibleEchoes.length - 1; i++) {
      const sharedOpacity = Math.min(visibleEchoes[i].opacity, visibleEchoes[i + 1].opacity)
      if (sharedOpacity > 0.02) {
        pairs.push({
          from: { x: visibleEchoes[i].x, y: visibleEchoes[i].y },
          to: { x: visibleEchoes[i + 1].x, y: visibleEchoes[i + 1].y },
          opacity: sharedOpacity * 1.5,
        })
      }
    }
    return pairs
  }, [visibleEchoes])

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
      style={{ opacity: isRefining ? 1 : 0.8, transition: 'opacity 1.5s ease-out' }}
    >
      {/* Atmospheric connection lines */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {connectionPairs.map((pair, i) => (
          <ConnectionLine
            key={`conn-${i}`}
            from={pair.from}
            to={pair.to}
            opacity={pair.opacity}
            scrollVelocity={scrollVelocity}
          />
        ))}
        {/* Signal network routing lines */}
        {isRefining && (
          <>
            <line x1="10" y1="90" x2="90" y2="10" stroke="rgba(201, 169, 110, 0.06)" strokeWidth="0.03" strokeLinecap="round" />
            <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(201, 169, 110, 0.04)" strokeWidth="0.02" strokeLinecap="round" />
            <line x1="5" y1="50" x2="95" y2="50" stroke="rgba(201, 169, 110, 0.04)" strokeWidth="0.02" strokeLinecap="round" />
          </>
        )}
      </svg>

      {/* Memory echo fragments */}
      {visibleEchoes.map((echo) => (
        <MemoryEchoFragment
          key={echo.id}
          echo={echo}
          mouseX={mouseX}
          mouseY={mouseY}
          scrollVelocity={scrollVelocity}
        />
      ))}
    </div>
  )
}

export function useMemoryTrail() {
  const echoesRef = useRef<MemoryEcho[]>([])
  const idCounter = useRef(0)

  const addEcho = useCallback((text: string) => {
    const depth = 0.3 + Math.random() * 0.5
    const newEcho: MemoryEcho = {
      id: `echo-${idCounter.current++}`,
      text,
      depth,
      x: 0.15 + Math.random() * 0.7,
      y: 0.2 + Math.random() * 0.6,
      opacity: 0.12 + Math.random() * 0.08,
      blur: 0.5 + Math.random() * 1,
      driftX: (Math.random() - 0.5) * 0.02,
      driftY: -0.005 - Math.random() * 0.015,
      age: 0,
      maxAge: 8000 + Math.random() * 7000,
    }

    echoesRef.current = [...echoesRef.current, newEcho].slice(-8)
  }, [])

  const updateEchoes = useCallback((deltaTime: number) => {
    echoesRef.current = echoesRef.current
      .map((echo) => ({
        ...echo,
        age: echo.age + deltaTime,
        x: echo.x + echo.driftX * (deltaTime / 1000),
        y: echo.y + echo.driftY * (deltaTime / 1000),
        opacity: Math.max(0, echo.opacity * (1 - deltaTime / echo.maxAge)),
        blur: echo.blur + deltaTime * 0.0002,
      }))
      .filter((echo) => echo.opacity > 0.005 && echo.age < echo.maxAge)
  }, [])

  const getEchoes = useCallback(() => echoesRef.current, [])

  return { addEcho, updateEchoes, getEchoes }
}

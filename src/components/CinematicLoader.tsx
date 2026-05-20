import { useState, useEffect } from 'react'

const messages = [
  'Initializing Precision Layer',
  'Context Mapping',
  'Semantic Alignment',
  'Structuring Intent',
  'Activating Intelligence Core',
]

export default function CinematicLoader() {
  const [phase, setPhase] = useState<'visible' | 'fade' | 'gone'>('visible')
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMsgIndex(i => (i + 1) % messages.length)
    }, 800)

    const t1 = window.setTimeout(() => setPhase('fade'), 2200)
    const t2 = window.setTimeout(() => setPhase('gone'), 2800)

    return () => {
      clearInterval(msgInterval)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#080808',
        opacity: phase === 'fade' ? 0 : 1,
        pointerEvents: phase === 'fade' ? 'none' : 'auto',
        transition: 'opacity 0.6s ease-out',
        overflow: 'hidden',
      }}
    >
      {/* Grain overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.03,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '256px 256px',
        }}
      />

      {/* Ambient haze */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 50%, rgba(201, 169, 110, 0.03) 0%, transparent 70%)',
          animation: 'glow-breathe 4s ease-in-out infinite',
        }}
      />

        {/* === GEOMETRIC LINE SYSTEM === */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Diagonal from bottom-left toward center */}
        <line
          x1="0" y1="100" x2="50" y2="50"
          stroke="rgba(201, 169, 110, 0.25)"
          strokeWidth="0.06"
          strokeLinecap="round"
          style={{ animation: 'loaderLinePulse 3s ease-in-out infinite' }}
        />
        {/* Diagonal from top-right toward center */}
        <line
          x1="100" y1="0" x2="50" y2="50"
          stroke="rgba(201, 169, 110, 0.25)"
          strokeWidth="0.06"
          strokeLinecap="round"
          style={{ animation: 'loaderLinePulse 3s ease-in-out infinite 1.5s' }}
        />
        {/* Corner bracket — top-left */}
        <line x1="2" y1="8" x2="2" y2="2" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        <line x1="2" y1="2" x2="8" y2="2" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        {/* Corner bracket — top-right */}
        <line x1="98" y1="8" x2="98" y2="2" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        <line x1="98" y1="2" x2="92" y2="2" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        {/* Corner bracket — bottom-left */}
        <line x1="2" y1="92" x2="2" y2="98" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        <line x1="2" y1="98" x2="8" y2="98" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        {/* Corner bracket — bottom-right */}
        <line x1="98" y1="92" x2="98" y2="98" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
        <line x1="98" y1="98" x2="92" y2="98" stroke="rgba(201, 169, 110, 0.2)" strokeWidth="0.05" strokeLinecap="round" />
      </svg>

      {/* Center content */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: 'rgba(201, 169, 110, 0.5)',
              animation: 'glow-pulse 2s ease-in-out infinite',
            }}
          />
          <span
            style={{
              fontSize: 10,
              letterSpacing: '0.35em',
              textTransform: 'uppercase',
              fontWeight: 300,
              fontFamily: '"SF Mono", "Fira Code", "JetBrains Mono", monospace',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            PromptPilot
          </span>
        </div>

        {/* Dynamic status text */}
        <span
          key={msgIndex}
          style={{
            fontSize: 9,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            fontWeight: 300,
            fontFamily: '"SF Mono", "Fira Code", "JetBrains Mono", monospace',
            color: 'rgba(201, 169, 110, 0.35)',
            animation: 'loaderTextFade 0.8s ease-out',
          }}
        >
          {messages[msgIndex]}
        </span>

        {/* Thin horizontal pulse */}
        <div style={{ width: 80, height: 1, background: 'rgba(201, 169, 110, 0.2)', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: '40%',
              background: 'rgba(201, 169, 110, 0.5)',
              borderRadius: 1,
              animation: 'loaderPulseSlide 1.5s ease-in-out infinite',
            }}
          />
        </div>
      </div>
    </div>
  )
}

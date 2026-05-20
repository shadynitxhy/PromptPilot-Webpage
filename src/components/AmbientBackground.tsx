import { useRef, useState, useEffect } from 'react'

export default function AmbientBackground() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const particles = isMobile
    ? [
        { x: 12, y: 25, delay: 0 },
        { x: 78, y: 18, delay: 3 },
        { x: 45, y: 72, delay: 7 },
      ]
    : [
        { x: 12, y: 25, delay: 0 },
        { x: 78, y: 18, delay: 3 },
        { x: 45, y: 72, delay: 7 },
        { x: 88, y: 55, delay: 2 },
        { x: 18, y: 82, delay: 5 },
        { x: 62, y: 35, delay: 9 },
      ]

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* === ATMOSPHERIC GRADIENT DRIFTS — CSS only, no JS loops === */}
      <div
        className="absolute rounded-full"
        style={{
          left: '35%',
          top: '35%',
          width: 700,
          height: 700,
          transform: 'translate(-50%, -50%)',
          opacity: 0.5,
          background: 'radial-gradient(circle, rgba(201, 169, 110, 0.4) 0%, rgba(180, 155, 100, 0.15) 40%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'driftOne 35s ease-in-out infinite',
          willChange: 'transform',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          left: '65%',
          top: '55%',
          width: 550,
          height: 550,
          transform: 'translate(-50%, -50%)',
          opacity: 0.4,
          background: 'radial-gradient(circle, rgba(201, 169, 110, 0.4) 0%, rgba(180, 155, 100, 0.15) 40%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'driftTwo 40s ease-in-out infinite',
          willChange: 'transform',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          left: '20%',
          top: '65%',
          width: 500,
          height: 500,
          transform: 'translate(-50%, -50%)',
          opacity: 0.35,
          background: 'radial-gradient(circle, rgba(201, 169, 110, 0.4) 0%, rgba(180, 155, 100, 0.15) 40%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'driftThree 30s ease-in-out infinite',
          willChange: 'transform',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          left: '75%',
          top: '25%',
          width: 450,
          height: 450,
          transform: 'translate(-50%, -50%)',
          opacity: 0.3,
          background: 'radial-gradient(circle, rgba(201, 169, 110, 0.4) 0%, rgba(180, 155, 100, 0.15) 40%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'driftFour 38s ease-in-out infinite',
          willChange: 'transform',
        }}
      />

      {/* === CENTRAL CINEMATIC BREATH === */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%',
          top: '45%',
          transform: 'translate(-50%, -50%)',
          width: 900,
          height: 900,
          opacity: 0.35,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(201, 169, 110, 0.2) 0%, rgba(180, 155, 100, 0.08) 35%, transparent 65%)',
          filter: 'blur(80px)',
          animation: 'ambientBreath 18s ease-in-out infinite',
          willChange: 'opacity',
        }}
      />

      {/* === DUST PARTICLES — CSS only, no JS loops === */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: 1,
            height: 1,
            background: 'rgba(201, 169, 110, 0.8)',
            boxShadow: '0 0 6px rgba(201, 169, 110, 0.3)',
            animation: `dustFloat${i % 3} ${24 + i * 2}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  )
}

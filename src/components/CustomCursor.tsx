import { useEffect, useRef, useState } from 'react'
import { motion, useSpring } from 'framer-motion'

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isClicking, setIsClicking] = useState(false)

  const springX = useSpring(0, { stiffness: 400, damping: 40, mass: 0.5 })
  const springY = useSpring(0, { stiffness: 400, damping: 40, mass: 0.5 })
  const ringSize = useSpring(32, { stiffness: 200, damping: 20, mass: 0.4 })
  const ringOpacity = useSpring(0.25, { stiffness: 200, damping: 20, mass: 0.4 })

  useEffect(() => {
    const interactiveSelectors = 'a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])'

    const handleMouseMove = (e: MouseEvent) => {
      springX.set(e.clientX)
      springY.set(e.clientY)
      if (!isVisible) setIsVisible(true)
    }

    const handleMouseDown = () => setIsClicking(true)
    const handleMouseUp = () => setIsClicking(false)
    const handleWindowEnter = () => setIsVisible(true)
    const handleWindowLeave = () => setIsVisible(false)

    const handlePointerOver = (e: Event) => {
      const target = e.target as HTMLElement
      if (target.matches(interactiveSelectors) || target.closest(interactiveSelectors) || target.closest('[data-cursor]')) {
        setIsHovering(true)
        ringSize.set(52)
        ringOpacity.set(0.45)
      }
    }

    const handlePointerOut = (e: Event) => {
      const target = e.target as HTMLElement
      if (target.matches(interactiveSelectors) || target.closest(interactiveSelectors) || target.closest('[data-cursor]')) {
        setIsHovering(false)
        ringSize.set(32)
        ringOpacity.set(0.25)
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseenter', handleWindowEnter)
    window.addEventListener('mouseleave', handleWindowLeave)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('mouseover', handlePointerOver, { passive: true })
    document.addEventListener('mouseout', handlePointerOut, { passive: true })

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseenter', handleWindowEnter)
      window.removeEventListener('mouseleave', handleWindowLeave)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('mouseover', handlePointerOver)
      document.removeEventListener('mouseout', handlePointerOut)
    }
  }, [springX, springY, isVisible, ringSize, ringOpacity])

  return (
    <motion.div
      ref={cursorRef}
      className="fixed top-0 left-0 pointer-events-none"
      style={{
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
        zIndex: 99999,
        opacity: isVisible ? 1 : 0,
        transition: 'opacity 0.2s ease-out',
      }}
      aria-hidden="true"
    >
      {/* Outer ring */}
      <motion.div
        style={{
          width: ringSize,
          height: ringSize,
          borderRadius: '50%',
          border: '1px solid rgba(201, 169, 110, 0.25)',
          opacity: ringOpacity,
        }}
      />
      {/* Inner dot */}
      <motion.div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          translateX: '-50%',
          translateY: '-50%',
          width: isClicking ? 3 : 4,
          height: isClicking ? 3 : 4,
          borderRadius: '50%',
          background: 'rgba(201, 169, 110, 0.7)',
          transition: 'width 0.15s ease-out, height 0.15s ease-out',
        }}
      />
      {/* Hover glow */}
      {isHovering && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            translateX: '-50%',
            translateY: '-50%',
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(201, 169, 110, 0.08) 0%, transparent 70%)',
          }}
        />
      )}
    </motion.div>
  )
}

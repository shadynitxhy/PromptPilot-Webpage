import { useRef, useEffect } from 'react'
import { useAISignalNetwork, SignalNode, SignalPath, SignalPulse } from '../hooks/useAISignalNetwork'

function SignalNodeVisual({ node }: { node: SignalNode }) {
  const finalOpacity = node.opacity
  const finalRadius = node.radius

  return (
    <>
      <circle
        cx={node.x * 100}
        cy={node.y * 100}
        r={finalRadius * 0.1}
        fill={`rgba(201, 169, 110, ${finalOpacity * 0.5})`}
        style={{ transition: 'opacity 0.8s ease-out' }}
      />
      {node.activationLevel > 0.1 && (
        <circle
          cx={node.x * 100}
          cy={node.y * 100}
          r={finalRadius * 0.25}
          fill={`rgba(201, 169, 110, ${node.activationLevel * 0.12})`}
          style={{ transition: 'opacity 1.2s ease-out' }}
        />
      )}
    </>
  )
}

function SignalPathVisual({ path, nodes }: { path: SignalPath; nodes: SignalNode[] }) {
  const fromNode = nodes.find((n) => n.id === path.fromNode)
  const toNode = nodes.find((n) => n.id === path.toNode)

  if (!fromNode || !toNode) return null

  return (
    <line
      x1={fromNode.x * 100}
      y1={fromNode.y * 100}
      x2={toNode.x * 100}
      y2={toNode.y * 100}
      stroke={`rgba(201, 169, 110, ${path.opacity})`}
      strokeWidth="0.03"
      strokeLinecap="round"
      style={{ transition: 'opacity 1s ease-out' }}
    />
  )
}

function SignalPulseVisual({ pulse, path, nodes }: { pulse: SignalPulse; path: SignalPath; nodes: SignalNode[] }) {
  const fromNode = nodes.find((n) => n.id === path.fromNode)
  const toNode = nodes.find((n) => n.id === path.toNode)

  if (!fromNode || !toNode) return null

  const x = fromNode.x + (toNode.x - fromNode.x) * pulse.progress
  const y = fromNode.y + (toNode.y - fromNode.y) * pulse.progress

  return (
    <circle
      cx={x * 100}
      cy={y * 100}
      r={pulse.size * 0.08}
      fill={`rgba(201, 169, 110, ${pulse.opacity})`}
    />
  )
}

export default function AISignalNetwork() {
  const { displayState, updateNetwork } = useAISignalNetwork()
  const rafIdRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(Date.now())
  const frameCountRef = useRef(0)

  useEffect(() => {
    const loop = () => {
      const now = Date.now()
      const delta = now - lastTimeRef.current
      lastTimeRef.current = now
      frameCountRef.current++

      // Throttle to ~15fps (every 4th frame) — ambient background, not interactive
      if (frameCountRef.current % 4 === 0) {
        updateNetwork(delta)
      }
      rafIdRef.current = requestAnimationFrame(loop)
    }
    rafIdRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafIdRef.current)
  }, [updateNetwork])

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {displayState.paths.map((path) => (
          <SignalPathVisual
            key={path.id}
            path={path}
            nodes={displayState.nodes}
          />
        ))}

        {displayState.pulses.map((pulse) => {
          const path = displayState.paths.find((p) => p.id === pulse.pathId)
          if (!path) return null
          return (
            <SignalPulseVisual
              key={pulse.id}
              pulse={pulse}
              path={path}
              nodes={displayState.nodes}
            />
          )
        })}

        {displayState.nodes.map((node) => (
          <SignalNodeVisual
            key={node.id}
            node={node}
          />
        ))}
      </svg>

      <div className="absolute inset-0" style={{ opacity: displayState.globalActivation * 0.12 }}>
        <div
          className="w-full h-full"
          style={{
            background: 'radial-gradient(ellipse at 50% 50%, rgba(201, 169, 110, 0.08) 0%, transparent 60%)',
          }}
        />
      </div>
    </div>
  )
}

export { useAISignalNetwork }

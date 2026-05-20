import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface StatusMessage {
  id: string
  text: string
  category: 'system' | 'refinement' | 'precision' | 'signal'
}

const idleMessages: StatusMessage[] = [
  { id: 'idle-1', text: 'Semantic Layer Active', category: 'system' },
  { id: 'idle-2', text: 'Context Alignment Stable', category: 'system' },
  { id: 'idle-3', text: 'Signal Stable', category: 'signal' },
  { id: 'idle-4', text: 'Thought Stream Synced', category: 'system' },
  { id: 'idle-5', text: 'Precision Layer Online', category: 'precision' },
  { id: 'idle-6', text: 'Intent Ready', category: 'system' },
]

const refiningMessages: StatusMessage[] = [
  { id: 'ref-1', text: 'Thought Stream Detected', category: 'refinement' },
  { id: 'ref-2', text: 'Context Mapping', category: 'refinement' },
  { id: 'ref-3', text: 'Semantic Drift Reducing', category: 'precision' },
  { id: 'ref-4', text: 'Clarity Increasing', category: 'refinement' },
  { id: 'ref-5', text: 'Intent Structuring', category: 'refinement' },
  { id: 'ref-6', text: 'Signal Noise Filtering', category: 'signal' },
  { id: 'ref-7', text: 'Language Restructuring', category: 'refinement' },
  { id: 'ref-8', text: 'Precision Alignment Active', category: 'precision' },
]

const completeMessages: StatusMessage[] = [
  { id: 'done-1', text: 'Output Stabilized', category: 'refinement' },
  { id: 'done-2', text: 'Signal Clarity Achieved', category: 'signal' },
  { id: 'done-3', text: 'Precision: 98.4%', category: 'precision' },
  { id: 'done-4', text: 'Context Drift: Minimal', category: 'signal' },
  { id: 'done-5', text: 'Semantic Coherence: Optimal', category: 'precision' },
  { id: 'done-6', text: 'Intent Refined', category: 'refinement' },
  { id: 'done-7', text: 'Clarity Achieved', category: 'refinement' },
]

function getStatusPool(state: 'idle' | 'refining' | 'complete'): StatusMessage[] {
  switch (state) {
    case 'refining': return refiningMessages
    case 'complete': return completeMessages
    default: return idleMessages
  }
}

interface SystemStatusProps {
  state: 'idle' | 'refining' | 'complete'
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export default function SystemStatus({ state, position = 'bottom-right' }: SystemStatusProps) {
  const [currentMessage, setCurrentMessage] = useState<StatusMessage | null>(null)
  const [metadata, setMetadata] = useState<string>('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const messageIndexRef = useRef(0)

  const cycleMessage = useCallback(() => {
    const pool = getStatusPool(state)
    const msg = pool[messageIndexRef.current % pool.length]
    messageIndexRef.current++
    setCurrentMessage(msg)

    const metadataPool = [
      'Signal Path: Direct',
      'Entropy: Low',
      'Vector Space: Aligned',
      'Context Window: Clear',
      'Drift: Minimal',
      'Coherence: Stable',
    ]
    setMetadata(metadataPool[Math.floor(Math.random() * metadataPool.length)])
  }, [state])

  useEffect(() => {
    messageIndexRef.current = 0
    cycleMessage()

    if (intervalRef.current) clearInterval(intervalRef.current)

    const interval = state === 'refining' ? 2500 : state === 'complete' ? 4000 : 6000
    intervalRef.current = setInterval(cycleMessage, interval)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [state, cycleMessage])

  const positionClasses = {
    'top-left': 'top-8 left-8',
    'top-right': 'top-8 right-8',
    'bottom-left': 'bottom-8 left-8',
    'bottom-right': 'bottom-8 right-8',
  }

  return (
    <div className={`absolute ${positionClasses[position]} pointer-events-none z-20 flex flex-col gap-1`}>
      <AnimatePresence mode="wait">
        {currentMessage && (
          <motion.div
            key={currentMessage.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2"
          >
            <div
              className="w-1 h-1 rounded-full"
              style={{
                background: state === 'refining'
                  ? 'rgba(201, 169, 110, 0.5)'
                  : state === 'complete'
                    ? 'rgba(201, 169, 110, 0.4)'
                    : 'rgba(201, 169, 110, 0.25)',
                animation: state === 'refining' ? 'glow-pulse 2s ease-in-out infinite' : 'none',
              }}
            />
            <span
              className="text-[9px] tracking-widest uppercase font-light"
              style={{ color: 'rgba(255, 255, 255, 0.2)' }}
            >
              {currentMessage.text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {metadata && (
        <motion.div
          key={metadata}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="ml-3"
        >
          <span
            className="text-[8px] tracking-wider font-light"
            style={{ color: 'rgba(255, 255, 255, 0.1)' }}
          >
            {metadata}
          </span>
        </motion.div>
      )}
    </div>
  )
}

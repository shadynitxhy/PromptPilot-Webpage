import { useEffect, useCallback, useState } from 'react'

export interface SignalNode {
  id: string
  x: number
  y: number
  depth: number
  radius: number
  opacity: number
  pulsePhase: number
  pulseSpeed: number
  isActive: boolean
  activationLevel: number
  driftX: number
  driftY: number
  sectionAffinity: string
}

export interface SignalPath {
  id: string
  fromNode: string
  toNode: string
  opacity: number
  isActive: boolean
  pulseProgress: number
  pulseSpeed: number
  depth: number
}

export interface SignalPulse {
  id: string
  pathId: string
  progress: number
  speed: number
  opacity: number
  size: number
}

interface AISignalNetworkState {
  nodes: SignalNode[]
  paths: SignalPath[]
  pulses: SignalPulse[]
  globalActivation: number
  scrollVelocity: number
  cursorX: number
  cursorY: number
  isRefining: boolean
}

const SECTION_POSITIONS: Record<string, { y: number; height: number }> = {
  hero: { y: 0, height: 1 },
  journey: { y: 1, height: 6 },
  playground: { y: 7, height: 1 },
  ending: { y: 8, height: 1 },
}

function generateInitialNetwork(): { nodes: SignalNode[]; paths: SignalPath[] } {
  const nodes: SignalNode[] = []
  const paths: SignalPath[] = []
  let nodeId = 0

  const sections = Object.entries(SECTION_POSITIONS)

  sections.forEach(([sectionKey, { y, height }]) => {
    const nodeCount = sectionKey === 'journey' ? 5 : sectionKey === 'hero' ? 3 : 2

    for (let i = 0; i < nodeCount; i++) {
      const sectionY = y + (i + 1) / (nodeCount + 1) * height
      nodes.push({
        id: `node-${nodeId++}`,
        x: 0.1 + Math.random() * 0.8,
        y: sectionY / 9,
        depth: 0.2 + Math.random() * 0.6,
        radius: 1 + Math.random() * 2,
        opacity: 0.08 + Math.random() * 0.08,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.3 + Math.random() * 0.4,
        isActive: false,
        activationLevel: 0,
        driftX: (Math.random() - 0.5) * 0.001,
        driftY: (Math.random() - 0.5) * 0.0005,
        sectionAffinity: sectionKey,
      })
    }
  })

  for (let i = 0; i < nodes.length - 1; i++) {
    const distance = Math.abs(nodes[i].y - nodes[i + 1].y)
    if (distance < 0.3 || nodes[i].sectionAffinity === nodes[i + 1].sectionAffinity) {
      paths.push({
        id: `path-${i}`,
        fromNode: nodes[i].id,
        toNode: nodes[i + 1].id,
        opacity: 0.04 + Math.random() * 0.04,
        isActive: false,
        pulseProgress: Math.random(),
        pulseSpeed: 0.05 + Math.random() * 0.1,
        depth: Math.min(nodes[i].depth, nodes[i + 1].depth),
      })
    }
  }

  const crossConnections = 3
  for (let i = 0; i < crossConnections; i++) {
    const fromIdx = Math.floor(Math.random() * nodes.length)
    let toIdx = Math.floor(Math.random() * nodes.length)
    while (toIdx === fromIdx) {
      toIdx = Math.floor(Math.random() * nodes.length)
    }
    paths.push({
      id: `path-cross-${i}`,
      fromNode: nodes[fromIdx].id,
      toNode: nodes[toIdx].id,
      opacity: 0.03,
      isActive: false,
      pulseProgress: Math.random(),
      pulseSpeed: 0.03 + Math.random() * 0.05,
      depth: 0.3,
    })
  }

  return { nodes, paths }
}

const singletonState: AISignalNetworkState = {
  nodes: [],
  paths: [],
  pulses: [],
  globalActivation: 0,
  scrollVelocity: 0,
  cursorX: 0.5,
  cursorY: 0.5,
  isRefining: false,
}

let initialized = false
const listeners: Set<() => void> = new Set()

function notifyListeners() {
  listeners.forEach((fn) => fn())
}

export function useAISignalNetwork() {
  const [displayState, setDisplayState] = useState<{
    nodes: SignalNode[]
    paths: SignalPath[]
    pulses: SignalPulse[]
    globalActivation: number
  }>({ nodes: [], paths: [], pulses: [], globalActivation: 0 })

  useEffect(() => {
    if (!initialized) {
      const { nodes, paths } = generateInitialNetwork()
      singletonState.nodes = nodes
      singletonState.paths = paths
      initialized = true
    }

    const updateFn = () => {
      setDisplayState({
        nodes: [...singletonState.nodes],
        paths: [...singletonState.paths],
        pulses: [...singletonState.pulses],
        globalActivation: singletonState.globalActivation,
      })
    }

    listeners.add(updateFn)
    updateFn()

    return () => {
      listeners.delete(updateFn)
    }
  }, [])

  const updateNetwork = useCallback((deltaTime: number) => {
    const state = singletonState
    const time = Date.now() / 1000

    state.nodes = state.nodes.map((node) => {
      const targetActivation = state.isRefining
        ? node.sectionAffinity === 'journey' || node.sectionAffinity === 'playground'
          ? 0.6 + node.depth * 0.3
          : 0.15
        : 0

      const newActivation = node.activationLevel + (targetActivation - node.activationLevel) * 0.02
      const pulse = Math.sin(time * node.pulseSpeed + node.pulsePhase) * 0.5 + 0.5
      const baseOpacity = node.opacity + newActivation * 0.04

      return {
        ...node,
        x: node.x + node.driftX * (deltaTime / 1000),
        y: node.y + node.driftY * (deltaTime / 1000),
        activationLevel: newActivation,
        opacity: baseOpacity + pulse * 0.01 * (1 - newActivation),
      }
    })

    state.paths = state.paths.map((path) => {
      const fromNode = state.nodes.find((n) => n.id === path.fromNode)
      const toNode = state.nodes.find((n) => n.id === path.toNode)
      const avgActivation = fromNode && toNode
        ? (fromNode.activationLevel + toNode.activationLevel) / 2
        : 0

      const newProgress = (path.pulseProgress + path.pulseSpeed * (deltaTime / 1000) * (1 + state.scrollVelocity * 2)) % 1

      return {
        ...path,
        opacity: path.opacity + avgActivation * 0.08,
        isActive: avgActivation > 0.1,
        pulseProgress: newProgress,
      }
    })

    if (state.isRefining && Math.random() < 0.02 * (deltaTime / 16)) {
      const activePaths = state.paths.filter((p) => p.isActive || Math.random() < 0.3)
      if (activePaths.length > 0) {
        const chosenPath = activePaths[Math.floor(Math.random() * activePaths.length)]
        state.pulses.push({
          id: `pulse-${Date.now()}-${Math.random()}`,
          pathId: chosenPath.id,
          progress: 0,
          speed: chosenPath.pulseSpeed * (0.8 + Math.random() * 0.4),
          opacity: 0.3 + Math.random() * 0.15,
          size: 1 + Math.random() * 1.5,
        })
      }
    }

    state.pulses = state.pulses
      .map((pulse) => ({
        ...pulse,
        progress: pulse.progress + pulse.speed * (deltaTime / 1000) * (1 + state.scrollVelocity),
      }))
      .filter((pulse) => pulse.progress < 1)

    state.globalActivation = state.globalActivation + ((state.isRefining ? 0.5 : 0) - state.globalActivation) * 0.01

    notifyListeners()
  }, [])

  const setRefining = useCallback((isRefining: boolean) => {
    if (singletonState.isRefining === isRefining) return
    singletonState.isRefining = isRefining
    notifyListeners()
  }, [])

  const setScrollVelocity = useCallback((velocity: number) => {
    singletonState.scrollVelocity = velocity
  }, [])

  const setCursor = useCallback((x: number, y: number) => {
    singletonState.cursorX = x
    singletonState.cursorY = y
  }, [])

  return {
    displayState,
    updateNetwork,
    setRefining,
    setScrollVelocity,
    setCursor,
  }
}

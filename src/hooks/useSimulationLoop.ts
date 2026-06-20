import { useRef, useCallback, useEffect } from 'react'
import { useSimulationStore } from '@/store/simulationStore'

export function useSimulationLoop() {
  const frameRef = useRef<number>(0)
  const lastTickRef = useRef<number>(0)
  const isRunning = useSimulationStore((s) => s.isRunning)
  const speed = useSimulationStore((s) => s.speed)
  const step = useSimulationStore((s) => s.step)
  const saveToStorage = useSimulationStore((s) => s.saveToStorage)

  const tickInterval = useCallback(() => {
    return 1000 / (30 * speed)
  }, [speed])

  useEffect(() => {
    if (!isRunning) {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      return
    }

    let saveCounter = 0

    const loop = (timestamp: number) => {
      const elapsed = timestamp - lastTickRef.current
      if (elapsed >= tickInterval()) {
        lastTickRef.current = timestamp
        step()
        saveCounter++
        if (saveCounter >= 300) {
          saveToStorage()
          saveCounter = 0
        }
      }
      frameRef.current = requestAnimationFrame(loop)
    }

    lastTickRef.current = performance.now()
    frameRef.current = requestAnimationFrame(loop)

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [isRunning, speed, step, tickInterval, saveToStorage])
}

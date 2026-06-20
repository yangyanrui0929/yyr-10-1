import { useSimulationStore } from '@/store/simulationStore'
import { Play, Pause, RotateCcw, Camera, FastForward } from 'lucide-react'
import { SimSpeed } from '@/types'
import { cn } from '@/lib/utils'

const SPEEDS: { value: SimSpeed; label: string }[] = [
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 4, label: '4x' },
]

export default function SimControls() {
  const isRunning = useSimulationStore((s) => s.isRunning)
  const setRunning = useSimulationStore((s) => s.setRunning)
  const speed = useSimulationStore((s) => s.speed)
  const setSpeed = useSimulationStore((s) => s.setSpeed)
  const reset = useSimulationStore((s) => s.reset)
  const saveSnapshot = useSimulationStore((s) => s.saveSnapshot)
  const tick = useSimulationStore((s) => s.tick)
  const cells = useSimulationStore((s) => s.cells)

  return (
    <div className="flex items-center gap-3 rounded-lg border border-dish-border bg-dish-surface/80 px-4 py-2 backdrop-blur-sm">
      <button
        onClick={() => setRunning(!isRunning)}
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200',
          isRunning
            ? 'bg-bio-green/20 text-bio-green shadow-[0_0_12px_rgba(0,229,160,0.3)]'
            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-bio-green'
        )}
      >
        {isRunning ? <Pause size={16} /> : <Play size={16} />}
      </button>

      <div className="flex gap-0.5 rounded-md bg-black/30 p-0.5">
        {SPEEDS.map((s) => (
          <button
            key={s.value}
            onClick={() => setSpeed(s.value)}
            className={cn(
              'rounded px-2 py-0.5 text-[10px] font-mono transition-all',
              speed === s.value
                ? 'bg-bio-green/20 text-bio-green'
                : 'text-gray-500 hover:text-gray-300'
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mx-2 h-4 w-px bg-dish-border" />

      <button
        onClick={() => saveSnapshot()}
        title="保存快照"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-all hover:bg-white/5 hover:text-bio-blue"
      >
        <Camera size={14} />
      </button>

      <button
        onClick={reset}
        title="重置"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-all hover:bg-white/5 hover:text-bio-pink"
      >
        <RotateCcw size={14} />
      </button>

      <div className="mx-2 h-4 w-px bg-dish-border" />

      <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500">
        <span>T:<span className="text-gray-300">{tick}</span></span>
        <span>C:<span className="text-gray-300">{cells.length}</span></span>
      </div>
    </div>
  )
}

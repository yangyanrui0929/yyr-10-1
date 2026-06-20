import { useSimulationStore } from '@/store/simulationStore'
import { ToolType, CellType, CELL_CONFIGS } from '@/types'
import {
  Paintbrush,
  Skull,
  Shield,
  Crosshair,
  Eraser,
  Circle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const TOOLS: { id: ToolType; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'brush_nutrient', label: '营养区', icon: <Paintbrush size={18} />, color: 'text-bio-green' },
  { id: 'brush_toxin', label: '毒素区', icon: <Skull size={18} />, color: 'text-bio-amber' },
  { id: 'brush_membrane', label: '隔离膜', icon: <Shield size={18} />, color: 'text-bio-blue' },
  { id: 'place_cell', label: '投放细胞', icon: <Crosshair size={18} />, color: 'text-bio-pink' },
  { id: 'eraser', label: '橡皮擦', icon: <Eraser size={18} />, color: 'text-gray-400' },
]

const CELL_TYPES: { id: CellType; label: string; color: string }[] = [
  { id: 'normal', label: '普通', color: CELL_CONFIGS.normal.color },
  { id: 'fast', label: '快速', color: CELL_CONFIGS.fast.color },
  { id: 'giant', label: '巨型', color: CELL_CONFIGS.giant.color },
  { id: 'resistant', label: '抗性', color: CELL_CONFIGS.resistant.color },
  { id: 'predator', label: '捕食', color: CELL_CONFIGS.predator.color },
  { id: 'symbiont', label: '共生', color: CELL_CONFIGS.symbiont.color },
]

export default function Toolbar() {
  const activeTool = useSimulationStore((s) => s.activeTool)
  const setActiveTool = useSimulationStore((s) => s.setActiveTool)
  const brushSize = useSimulationStore((s) => s.brushSize)
  const setBrushSize = useSimulationStore((s) => s.setBrushSize)
  const selectedCellType = useSimulationStore((s) => s.selectedCellType)
  const setSelectedCellType = useSimulationStore((s) => s.setSelectedCellType)
  const objectives = useSimulationStore((s) => s.objectives)

  const unlockedTypes: CellType[] = ['normal', 'fast']
  for (const obj of objectives) {
    if (obj.completed) {
      for (const ct of obj.unlockedCellTypes) {
        if (!unlockedTypes.includes(ct)) unlockedTypes.push(ct)
      }
    }
  }

  return (
    <div className="flex h-full w-14 flex-col items-center gap-1 bg-dish-surface/80 py-3 backdrop-blur-sm">
      <div className="mb-2 text-[10px] font-mono text-gray-500 tracking-wider">工具</div>
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          title={tool.label}
          onClick={() => setActiveTool(tool.id)}
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-200',
            activeTool === tool.id
              ? `bg-white/10 ${tool.color} shadow-[0_0_8px_rgba(0,229,160,0.3)]`
              : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
          )}
        >
          {tool.icon}
        </button>
      ))}

      {activeTool !== 'place_cell' && activeTool !== 'eraser' && (
        <div className="mt-3 flex flex-col items-center gap-1">
          <div className="text-[9px] font-mono text-gray-500">大小</div>
          <input
            type="range"
            min={10}
            max={120}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="h-20 appearance-none bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-bio-green"
            style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
          />
          <div className="text-[10px] font-mono text-gray-400">{brushSize}</div>
        </div>
      )}

      {activeTool === 'place_cell' && (
        <div className="mt-3 flex flex-col items-center gap-1">
          <div className="text-[9px] font-mono text-gray-500 mb-1">细胞</div>
          {CELL_TYPES.map((ct) => {
            const unlocked = unlockedTypes.includes(ct.id)
            return (
              <button
                key={ct.id}
                title={ct.label + (unlocked ? '' : ' (未解锁)')}
                disabled={!unlocked}
                onClick={() => unlocked && setSelectedCellType(ct.id)}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full transition-all',
                  selectedCellType === ct.id && unlocked
                    ? 'ring-1 ring-offset-1 ring-offset-dish-surface'
                    : '',
                  unlocked
                    ? 'hover:scale-110 opacity-80 hover:opacity-100'
                    : 'opacity-20 cursor-not-allowed'
                )}
                style={{
                  backgroundColor: unlocked ? ct.color + '30' : 'transparent',
                  borderColor: ct.color,
                  outlineColor: ct.color,
                }}
              >
                <Circle
                  size={12}
                  fill={unlocked ? ct.color : '#333'}
                  stroke={unlocked ? ct.color : '#333'}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

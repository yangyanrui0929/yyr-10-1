import { useSimulationStore } from '@/store/simulationStore'
import { Check, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ObjectivePanel() {
  const objectives = useSimulationStore((s) => s.objectives)

  const completed = objectives.filter((o) => o.completed)
  const pending = objectives.filter((o) => !o.completed)

  return (
    <div className="flex flex-col gap-2">
      {pending.length > 0 && (
        <div>
          <div className="mb-1.5 text-[9px] font-mono text-gray-500 tracking-wider">
            进行中
          </div>
          {pending.map((obj) => (
            <div
              key={obj.id}
              className="mb-1.5 rounded-md border border-dish-border bg-black/20 px-2.5 py-2"
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 h-3 w-3 rounded-full border border-gray-600" />
                <div>
                  <div className="text-[11px] text-gray-300">{obj.description}</div>
                  {obj.unlockedCellTypes.length > 0 && (
                    <div className="mt-0.5 text-[9px] text-bio-green/60">
                      解锁: {obj.unlockedCellTypes.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div className="mt-2 border-t border-dish-border pt-2">
          <div className="mb-1.5 text-[9px] font-mono text-gray-500 tracking-wider">
            已完成 ({completed.length})
          </div>
          {completed.map((obj) => (
            <div
              key={obj.id}
              className="mb-1 rounded-md border border-bio-green/20 bg-bio-green/5 px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2">
                <Check size={10} className="text-bio-green flex-shrink-0" />
                <span className="text-[10px] text-bio-green/80 line-through">
                  {obj.description}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

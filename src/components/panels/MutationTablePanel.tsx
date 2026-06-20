import { useSimulationStore } from '@/store/simulationStore'

export function MutationTablePanel() {
  const mutations = useSimulationStore((s) => s.mutations)
  const tick = useSimulationStore((s) => s.tick)

  const observed = mutations.filter((m) => m.occurrenceCount > 0)
  const unobserved = mutations.filter((m) => m.occurrenceCount === 0)

  return (
    <div className="flex flex-col gap-2">
      {observed.length === 0 && (
        <div className="flex flex-col items-center py-6 text-gray-600">
          <div className="text-xs font-mono">尚未观测到突变</div>
          <div className="text-[10px] mt-1">调节环境参数触发突变</div>
        </div>
      )}

      {observed.map((m) => (
        <div
          key={m.id}
          className="rounded-md border border-bio-purple/20 bg-bio-purple/5 p-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold text-bio-purple">
              {m.name}
            </span>
            <span className="text-[10px] font-mono text-gray-400">
              ×{m.occurrenceCount}
            </span>
          </div>
          <div className="mt-0.5 text-[10px] text-gray-400">{m.description}</div>
          <div className="mt-0.5 text-[9px] text-gray-600">
            触发: {m.triggerCondition}
          </div>
        </div>
      ))}

      {unobserved.length > 0 && (
        <div className="mt-2 border-t border-dish-border pt-2">
          <div className="mb-1 text-[9px] font-mono text-gray-600">
            未发现 ({unobserved.length})
          </div>
          {unobserved.map((m) => (
            <div
              key={m.id}
              className="rounded px-2 py-1 text-[10px] text-gray-600"
            >
              <span className="font-mono">???</span> {m.triggerCondition}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

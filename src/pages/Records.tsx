import { useSimulationStore } from '@/store/simulationStore'
import { Link } from 'react-router-dom'
import { ArrowLeft, Camera, AlertTriangle, Clock } from 'lucide-react'
import { FailureType } from '@/types'

const FAILURE_LABELS: Record<FailureType, { label: string; color: string }> = {
  extinction: { label: '种群灭绝', color: 'text-bio-amber' },
  overgrowth: { label: '恶性增殖', color: 'text-bio-pink' },
  toxin_overflow: { label: '毒素溢出', color: 'text-bio-amber' },
  membrane_breach: { label: '隔离膜破裂', color: 'text-bio-blue' },
}

export default function Records() {
  const snapshots = useSimulationStore((s) => s.snapshots)
  const failures = useSimulationStore((s) => s.failures)
  const mutations = useSimulationStore((s) => s.mutations)
  const objectives = useSimulationStore((s) => s.objectives)
  const restoreSnapshot = useSimulationStore((s) => s.restoreSnapshot)

  const observedMutations = mutations.filter((m) => m.occurrenceCount > 0)
  const completedObjectives = objectives.filter((o) => o.completed)

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-dish-bg font-sans text-white">
      <header className="flex h-10 items-center justify-between border-b border-dish-border bg-dish-surface/60 px-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-gray-400 transition-all hover:bg-white/5 hover:text-bio-green"
          >
            <ArrowLeft size={12} />
            返回实验台
          </Link>
          <span className="text-sm font-mono font-semibold tracking-wide text-bio-blue">
            实验记录
          </span>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500">
          <span>快照 <span className="text-gray-300">{snapshots.length}</span></span>
          <span>突变 <span className="text-bio-purple">{observedMutations.length}</span></span>
          <span>目标 <span className="text-bio-green">{completedObjectives.length}/{objectives.length}</span></span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-5xl space-y-8">
          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-mono text-gray-400">
              <Camera size={14} className="text-bio-blue" />
              显微记录
            </div>
            {snapshots.length === 0 ? (
              <div className="rounded-lg border border-dish-border bg-dish-surface/40 p-8 text-center text-sm text-gray-600">
                尚未保存任何快照
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {snapshots.map((snap) => (
                  <button
                    key={snap.id}
                    onClick={() => restoreSnapshot(snap.id)}
                    className="group rounded-lg border border-dish-border bg-dish-surface/60 p-3 text-left transition-all hover:border-bio-blue/40 hover:bg-dish-surface/80"
                  >
                    <div className="mb-2 flex h-20 items-center justify-center rounded bg-black/30 text-2xl">
                      🧫
                    </div>
                    <div className="text-[11px] text-gray-300 group-hover:text-bio-blue">
                      {snap.label}
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-gray-600">
                      <Clock size={8} />
                      {new Date(snap.timestamp).toLocaleString('zh-CN')}
                    </div>
                    <div className="text-[9px] text-gray-600">
                      T:{snap.tick} | C:{snap.cells.length}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-mono text-gray-400">
              <AlertTriangle size={14} className="text-bio-amber" />
              失败样本
            </div>
            {failures.length === 0 ? (
              <div className="rounded-lg border border-dish-border bg-dish-surface/40 p-8 text-center text-sm text-gray-600">
                暂无失败记录
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {failures.map((f) => {
                  const info = FAILURE_LABELS[f.failureType]
                  return (
                    <div
                      key={f.id}
                      className="rounded-lg border border-bio-amber/20 bg-bio-amber/5 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono font-semibold ${info.color}`}>
                          {info.label}
                        </span>
                        <span className="text-[9px] text-gray-600">
                          {new Date(f.timestamp).toLocaleString('zh-CN')}
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] text-gray-400">
                        {f.description}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-mono text-gray-400">
              突变总览
            </div>
            <div className="rounded-lg border border-dish-border bg-dish-surface/40 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="border-b border-dish-border text-gray-500">
                    <th className="px-3 py-2 text-left font-mono">突变</th>
                    <th className="px-3 py-2 text-left font-mono">描述</th>
                    <th className="px-3 py-2 text-left font-mono">触发条件</th>
                    <th className="px-3 py-2 text-right font-mono">次数</th>
                  </tr>
                </thead>
                <tbody>
                  {mutations.map((m) => (
                    <tr
                      key={m.id}
                      className="border-b border-dish-border/50"
                    >
                      <td className="px-3 py-1.5 font-mono">
                        <span className={m.occurrenceCount > 0 ? 'text-bio-purple' : 'text-gray-600'}>
                          {m.occurrenceCount > 0 ? m.name : '???'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-gray-400">
                        {m.occurrenceCount > 0 ? m.description : '-'}
                      </td>
                      <td className="px-3 py-1.5 text-gray-500">
                        {m.triggerCondition}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono">
                        <span className={m.occurrenceCount > 0 ? 'text-bio-purple' : 'text-gray-600'}>
                          {m.occurrenceCount}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

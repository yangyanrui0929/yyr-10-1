import { useSimulationStore } from '@/store/simulationStore'
import { CELL_CONFIGS } from '@/types'

export function LineagePanel() {
  const lineages = useSimulationStore((s) => s.lineages)
  const cells = useSimulationStore((s) => s.cells)

  const activeCellIds = new Set(cells.map((c) => c.id))

  const roots = lineages.filter((l) => l.parentId === null)
  const childrenMap = new Map<string, typeof lineages>()
  for (const ln of lineages) {
    if (ln.parentId) {
      const arr = childrenMap.get(ln.parentId) || []
      arr.push(ln)
      childrenMap.set(ln.parentId, arr)
    }
  }

  function renderNode(node: typeof lineages[0], depth: number): React.ReactNode {
    const isActive = activeCellIds.has(node.cellId)
    const children = childrenMap.get(node.cellId) || []
    const cfg = CELL_CONFIGS[node.cellType]

    return (
      <div key={node.id} className="ml-2">
        <div
          className="flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] transition-all"
          style={{
            opacity: isActive ? 1 : 0.3,
            backgroundColor: isActive ? node.color + '10' : 'transparent',
          }}
        >
          <div
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: node.color,
              boxShadow: node.mutationType
                ? `0 0 4px ${node.color}`
                : 'none',
            }}
          />
          <span className="font-mono text-gray-300">
            {cfg.description.slice(0, 4)}
          </span>
          <span className="text-gray-600">G{node.generation}</span>
          {node.mutationType && (
            <span className="text-bio-amber">★</span>
          )}
          {!isActive && node.deathTime && (
            <span className="text-gray-600">✕</span>
          )}
        </div>
        {children.length > 0 && (
          <div className="border-l border-dish-border ml-1.5">
            {children.map((c) => renderNode(c, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (lineages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-gray-600">
        <div className="text-xs font-mono">暂无谱系数据</div>
        <div className="text-[10px] mt-1">投放细胞后开始追踪</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5">
      {roots.map((r) => renderNode(r, 0))}
    </div>
  )
}

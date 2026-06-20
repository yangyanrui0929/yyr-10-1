import { useSimulationStore } from '@/store/simulationStore'
import { cn } from '@/lib/utils'
import { GitBranch, Dna, Target, ChevronRight } from 'lucide-react'
import { LineagePanel } from './panels/LineagePanel'
import { MutationTablePanel } from './panels/MutationTablePanel'
import { ObjectivePanel } from './panels/ObjectivePanel'

const TABS = [
  { id: 'objectives' as const, label: '目标', icon: <Target size={12} /> },
  { id: 'lineage' as const, label: '谱系', icon: <GitBranch size={12} /> },
  { id: 'mutations' as const, label: '突变', icon: <Dna size={12} /> },
]

export default function RightPanel() {
  const activeTab = useSimulationStore((s) => s.activeTab)
  const setActiveTab = useSimulationStore((s) => s.setActiveTab)
  const rightPanelOpen = useSimulationStore((s) => s.rightPanelOpen)
  const setRightPanelOpen = useSimulationStore((s) => s.setRightPanelOpen)

  if (!rightPanelOpen) {
    return (
      <button
        onClick={() => setRightPanelOpen(true)}
        className="flex h-8 w-6 items-center justify-center rounded-l border border-r-0 border-dish-border bg-dish-surface/80 text-gray-500 backdrop-blur-sm hover:text-bio-green"
      >
        <ChevronRight size={14} />
      </button>
    )
  }

  return (
    <div className="flex h-full w-64 flex-col rounded-lg border border-dish-border bg-dish-surface/80 backdrop-blur-sm">
      <div className="flex border-b border-dish-border">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1 py-2 text-[10px] font-mono transition-all',
              activeTab === tab.id
                ? 'text-bio-green border-b border-bio-green bg-bio-green/5'
                : 'text-gray-500 hover:text-gray-300'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
        <button
          onClick={() => setRightPanelOpen(false)}
          className="px-1 text-gray-600 hover:text-gray-300"
        >
          <ChevronRight size={12} className="rotate-180" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'lineage' && <LineagePanel />}
        {activeTab === 'mutations' && <MutationTablePanel />}
        {activeTab === 'objectives' && <ObjectivePanel />}
      </div>
    </div>
  )
}

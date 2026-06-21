import PetriDish from '@/components/PetriDish'
import Toolbar from '@/components/Toolbar'
import EnvironmentPanel from '@/components/EnvironmentPanel'
import SimControls from '@/components/SimControls'
import RightPanel from '@/components/RightPanel'
import { useSimulationLoop } from '@/hooks/useSimulationLoop'
import { useSimulationStore } from '@/store/simulationStore'
import { Link } from 'react-router-dom'
import { FlaskConical, BookOpen } from 'lucide-react'
import { useEffect } from 'react'

export default function Lab() {
  useSimulationLoop()
  const loadFromStorage = useSimulationStore((s) => s.loadFromStorage)
  const saveToStorage = useSimulationStore((s) => s.saveToStorage)

  useEffect(() => {
    loadFromStorage()
    const handleBeforeUnload = () => {
      saveToStorage()
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    const saveInterval = setInterval(() => {
      saveToStorage()
    }, 30000)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      clearInterval(saveInterval)
      saveToStorage()
    }
  }, [loadFromStorage, saveToStorage])

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-dish-bg font-sans text-white">
      <header className="flex h-10 items-center justify-between border-b border-dish-border bg-dish-surface/60 px-4 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <FlaskConical size={16} className="text-bio-green" />
          <span className="text-sm font-mono font-semibold tracking-wide text-bio-green">
            细胞庭院
          </span>
          <span className="text-[10px] font-mono text-gray-600">Cell Courtyard</span>
        </div>
        <Link
          to="/records"
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-gray-400 transition-all hover:bg-white/5 hover:text-bio-blue"
        >
          <BookOpen size={12} />
          实验记录
        </Link>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Toolbar />

        <div className="flex flex-1 flex-col">
          <div className="flex flex-1 overflow-hidden">
            <div className="flex flex-1 flex-col p-2 gap-2">
              <PetriDish />
              <div className="flex items-center gap-2">
                <SimControls />
                <EnvironmentPanel />
              </div>
            </div>
            <RightPanel />
          </div>
        </div>
      </div>
    </div>
  )
}

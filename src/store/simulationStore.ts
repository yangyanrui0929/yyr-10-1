import { create } from 'zustand'
import {
  CellData,
  ZoneData,
  EnvironmentData,
  MutationRecord,
  SnapshotData,
  ObjectiveData,
  FailureSampleData,
  LineageNodeData,
  ToolType,
  SimSpeed,
  CellType,
  INITIAL_MUTATIONS,
  INITIAL_OBJECTIVES,
  FailureType,
} from '@/types'
import { simulateTick, createCell, createZone } from '@/engine/simulation'

interface SimulationStore {
  cells: CellData[]
  zones: ZoneData[]
  environment: EnvironmentData
  mutations: MutationRecord[]
  snapshots: SnapshotData[]
  objectives: ObjectiveData[]
  failures: FailureSampleData[]
  lineages: LineageNodeData[]
  tick: number
  isRunning: boolean
  speed: SimSpeed
  activeTool: ToolType
  brushSize: number
  selectedCellType: CellType
  canvasWidth: number
  canvasHeight: number
  predatorKills: number
  activeTab: 'lineage' | 'mutations' | 'objectives'
  rightPanelOpen: boolean

  setRunning: (v: boolean) => void
  setSpeed: (v: SimSpeed) => void
  setActiveTool: (v: ToolType) => void
  setBrushSize: (v: number) => void
  setSelectedCellType: (v: CellType) => void
  setCanvasSize: (w: number, h: number) => void
  setActiveTab: (v: 'lineage' | 'mutations' | 'objectives') => void
  setRightPanelOpen: (v: boolean) => void
  setEnvironment: (env: Partial<EnvironmentData>) => void

  step: () => void
  reset: () => void
  addZone: (zoneType: ZoneData['zoneType'], x: number, y: number, w: number, h: number) => void
  removeZoneAt: (x: number, y: number) => void
  placeCell: (type: CellType, x: number, y: number) => void
  saveSnapshot: (label?: string) => void
  restoreSnapshot: (id: string) => void
  loadFromStorage: () => void
  saveToStorage: () => void
}

const DEFAULT_ENV: EnvironmentData = {
  temperature: 37,
  ph: 7.0,
  nutrientLevel: 50,
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  cells: [],
  zones: [],
  environment: { ...DEFAULT_ENV },
  mutations: INITIAL_MUTATIONS.map((m) => ({ ...m })),
  snapshots: [],
  objectives: INITIAL_OBJECTIVES.map((o) => ({ ...o })),
  failures: [],
  lineages: [],
  tick: 0,
  isRunning: false,
  speed: 1,
  activeTool: 'brush_nutrient',
  brushSize: 40,
  selectedCellType: 'normal',
  canvasWidth: 800,
  canvasHeight: 600,
  predatorKills: 0,
  activeTab: 'objectives',
  rightPanelOpen: true,

  setRunning: (v) => set({ isRunning: v }),
  setSpeed: (v) => set({ speed: v }),
  setActiveTool: (v) => set({ activeTool: v }),
  setBrushSize: (v) => set({ brushSize: v }),
  setSelectedCellType: (v) => set({ selectedCellType: v }),
  setCanvasSize: (w, h) => set({ canvasWidth: w, canvasHeight: h }),
  setActiveTab: (v) => set({ activeTab: v }),
  setRightPanelOpen: (v) => set({ rightPanelOpen: v }),
  setEnvironment: (env) =>
    set((s) => ({ environment: { ...s.environment, ...env } })),

  step: () => {
    const s = get()
    const result = simulateTick(
      s.cells,
      s.zones,
      s.environment,
      s.mutations,
      s.canvasWidth,
      s.canvasHeight
    )

    const updatedMutations = s.mutations.map((m) => {
      const newMut = result.newMutations.find((nm) => nm.id === m.id)
      if (newMut) {
        return {
          ...m,
          occurrenceCount: m.occurrenceCount + newMut.occurrenceCount,
          firstSeenAt: m.firstSeenAt || newMut.firstSeenAt,
        }
      }
      return m
    })

    const updatedLineages = [
      ...s.lineages.map((ln) => {
        if (result.deadCells.includes(ln.cellId) && !ln.deathTime) {
          return { ...ln, deathTime: s.tick }
        }
        return ln
      }),
      ...result.newLineages,
    ]

    let newPredatorKills = s.predatorKills + result.predatorKills
    let updatedObjectives = s.objectives

    const cellCounts: Record<CellType, number> = {
      normal: 0, giant: 0, fast: 0, resistant: 0, predator: 0, symbiont: 0,
    }
    let cellsInToxin = 0
    for (const c of result.cells) {
      cellCounts[c.type]++
      for (const z of s.zones) {
        if (z.zoneType === 'toxin' && c.x >= z.x && c.x <= z.x + z.width && c.y >= z.y && c.y <= z.y + z.height) {
          cellsInToxin++
        }
      }
    }

    const totalCells = result.cells.length
    const mutTypes = updatedMutations.filter((m) => m.occurrenceCount > 0).length
    const maxGen = result.cells.reduce((max, c) => Math.max(max, c.generation), 1)

    updatedObjectives = s.objectives.map((obj) => {
      if (obj.completed) return obj
      let met = false
      switch (obj.id) {
        case 'obj_first_division': met = maxGen >= 2; break
        case 'obj_population_20': met = totalCells >= 20; break
        case 'obj_population_50': met = totalCells >= 50; break
        case 'obj_giant_3': met = cellCounts.giant >= 3; break
        case 'obj_survive_toxin': met = cellsInToxin >= 5; break
        case 'obj_mutation_3': met = mutTypes >= 3; break
        case 'obj_predator_feast': met = newPredatorKills >= 5; break
        case 'obj_symbiont_cluster': met = cellCounts.symbiont >= 10; break
      }
      return met ? { ...obj, completed: true } : obj
    })

    let newFailures = s.failures
    if (totalCells === 0 && s.tick > 10) {
      const failSample: FailureSampleData = {
        id: `fail_${Date.now()}`,
        timestamp: Date.now(),
        failureType: 'extinction',
        snapshot: {
          id: `snap_fail_${Date.now()}`,
          timestamp: Date.now(),
          thumbnail: '',
          cells: [],
          zones: s.zones,
          environment: s.environment,
          objectiveId: null,
          label: '种群灭绝',
          tick: s.tick,
        },
        description: `Tick ${s.tick}: 所有细胞死亡`,
      }
      newFailures = [...s.failures, failSample]
      set({
        cells: result.cells,
        mutations: updatedMutations,
        lineages: updatedLineages,
        objectives: updatedObjectives,
        predatorKills: newPredatorKills,
        failures: newFailures,
        tick: s.tick + 1,
        isRunning: false,
      })
      return
    }

    if (totalCells >= 150) {
      const failSample: FailureSampleData = {
        id: `fail_${Date.now()}`,
        timestamp: Date.now(),
        failureType: 'overgrowth',
        snapshot: {
          id: `snap_fail_${Date.now()}`,
          timestamp: Date.now(),
          thumbnail: '',
          cells: result.cells.slice(0, 50),
          zones: s.zones,
          environment: s.environment,
          objectiveId: null,
          label: '恶性增殖',
          tick: s.tick,
        },
        description: `Tick ${s.tick}: 细胞数 ${totalCells}，恶性增殖`,
      }
      newFailures = [...s.failures, failSample]
    }

    set({
      cells: result.cells,
      mutations: updatedMutations,
      lineages: updatedLineages,
      objectives: updatedObjectives,
      predatorKills: newPredatorKills,
      failures: newFailures,
      tick: s.tick + 1,
    })
  },

  reset: () =>
    set({
      cells: [],
      zones: [],
      environment: { ...DEFAULT_ENV },
      mutations: INITIAL_MUTATIONS.map((m) => ({ ...m })),
      lineages: [],
      tick: 0,
      isRunning: false,
      predatorKills: 0,
    }),

  addZone: (zoneType, x, y, w, h) => {
    const zone = createZone(zoneType, x, y, w, h)
    set((s) => ({ zones: [...s.zones, zone] }))
  },

  removeZoneAt: (x, y) => {
    set((s) => ({
      zones: s.zones.filter(
        (z) => !(x >= z.x && x <= z.x + z.width && y >= z.y && y <= z.y + z.height)
      ),
    }))
  },

  placeCell: (type, x, y) => {
    const cell = createCell(type, x, y)
    set((s) => ({
      cells: [...s.cells, cell],
      lineages: [
        ...s.lineages,
        {
          id: `ln_${cell.id}`,
          cellId: cell.id,
          parentId: null,
          generation: 1,
          mutationType: null,
          birthTime: s.tick,
          deathTime: null,
          cellType: type,
          color: cell.color,
        },
      ],
    }))
  },

  saveSnapshot: (label) => {
    const s = get()
    const snap: SnapshotData = {
      id: `snap_${Date.now()}`,
      timestamp: Date.now(),
      thumbnail: '',
      cells: [...s.cells],
      zones: [...s.zones],
      environment: { ...s.environment },
      objectiveId: null,
      label: label || `快照 #${s.snapshots.length + 1}`,
      tick: s.tick,
    }
    set((s) => ({ snapshots: [...s.snapshots, snap] }))
  },

  restoreSnapshot: (id) => {
    const s = get()
    const snap = s.snapshots.find((sn) => sn.id === id)
    if (!snap) return
    set({
      cells: snap.cells,
      zones: snap.zones,
      environment: snap.environment,
      tick: snap.tick,
      isRunning: false,
    })
  },

  loadFromStorage: () => {
    try {
      const data = localStorage.getItem('cell_courtyard_state')
      if (data) {
        const parsed = JSON.parse(data)
        set({
          snapshots: parsed.snapshots || [],
          objectives: parsed.objectives || INITIAL_OBJECTIVES.map((o) => ({ ...o })),
          failures: parsed.failures || [],
          mutations: parsed.mutations || INITIAL_MUTATIONS.map((m) => ({ ...m })),
        })
      }
    } catch {
      // ignore
    }
  },

  saveToStorage: () => {
    const s = get()
    try {
      const data = {
        snapshots: s.snapshots,
        objectives: s.objectives,
        failures: s.failures,
        mutations: s.mutations,
      }
      localStorage.setItem('cell_courtyard_state', JSON.stringify(data))
    } catch {
      // ignore
    }
  },
}))

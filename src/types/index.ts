export type CellType = 'normal' | 'giant' | 'fast' | 'resistant' | 'predator' | 'symbiont'

export type ZoneType = 'nutrient' | 'toxin' | 'membrane'

export type FailureType = 'extinction' | 'overgrowth' | 'toxin_overflow' | 'membrane_breach'

export type ToolType = 'brush_nutrient' | 'brush_toxin' | 'brush_membrane' | 'place_cell' | 'eraser'

export type SimSpeed = 1 | 2 | 4

export interface CellData {
  id: string
  type: CellType
  x: number
  y: number
  radius: number
  energy: number
  maxEnergy: number
  age: number
  maxAge: number
  parentId: string | null
  generation: number
  mutationId: string | null
  vx: number
  vy: number
  color: string
}

export interface ZoneData {
  id: string
  zoneType: ZoneType
  x: number
  y: number
  width: number
  height: number
  intensity: number
}

export interface EnvironmentData {
  temperature: number
  ph: number
  nutrientLevel: number
}

export interface MutationRecord {
  id: string
  name: string
  description: string
  triggerCondition: string
  occurrenceCount: number
  firstSeenAt: number
}

export interface SnapshotData {
  id: string
  timestamp: number
  thumbnail: string
  cells: CellData[]
  zones: ZoneData[]
  environment: EnvironmentData
  objectiveId: string | null
  label: string
  tick: number
}

export interface ObjectiveData {
  id: string
  description: string
  completed: boolean
  condition: string
  unlockedCellTypes: CellType[]
}

export interface FailureSampleData {
  id: string
  timestamp: number
  failureType: FailureType
  snapshot: SnapshotData
  description: string
}

export interface LineageNodeData {
  id: string
  cellId: string
  parentId: string | null
  generation: number
  mutationType: string | null
  birthTime: number
  deathTime: number | null
  cellType: CellType
  color: string
}

export const CELL_CONFIGS: Record<CellType, {
  color: string
  baseRadius: number
  baseSpeed: number
  baseEnergy: number
  baseMaxAge: number
  metabolismRate: number
  splitThreshold: number
  description: string
}> = {
  normal: {
    color: '#00e5a0',
    baseRadius: 5,
    baseSpeed: 1.0,
    baseEnergy: 50,
    baseMaxAge: 2000,
    metabolismRate: 0.3,
    splitThreshold: 90,
    description: '基础细胞，中等速度与代谢',
  },
  giant: {
    color: '#a855f7',
    baseRadius: 10,
    baseSpeed: 0.4,
    baseEnergy: 100,
    baseMaxAge: 3000,
    metabolismRate: 0.2,
    splitThreshold: 160,
    description: '体积大，移动慢，能量高',
  },
  fast: {
    color: '#4dc9f6',
    baseRadius: 4,
    baseSpeed: 2.0,
    baseEnergy: 40,
    baseMaxAge: 1200,
    metabolismRate: 0.5,
    splitThreshold: 70,
    description: '移动快，代谢高',
  },
  resistant: {
    color: '#f5a623',
    baseRadius: 6,
    baseSpeed: 0.7,
    baseEnergy: 60,
    baseMaxAge: 2500,
    metabolismRate: 0.15,
    splitThreshold: 100,
    description: '抗毒素，代谢低',
  },
  predator: {
    color: '#ff3366',
    baseRadius: 7,
    baseSpeed: 1.3,
    baseEnergy: 70,
    baseMaxAge: 1800,
    metabolismRate: 0.4,
    splitThreshold: 120,
    description: '可吞噬其他细胞获取能量',
  },
  symbiont: {
    color: '#ff8a80',
    baseRadius: 5,
    baseSpeed: 0.9,
    baseEnergy: 45,
    baseMaxAge: 2200,
    metabolismRate: 0.25,
    splitThreshold: 80,
    description: '靠近其他细胞时双方获能量加成',
  },
}

export const INITIAL_MUTATIONS: MutationRecord[] = [
  {
    id: 'mut_size_up',
    name: '巨型化',
    description: '细胞体积增大50%',
    triggerCondition: '高温 + 营养过剩',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
  {
    id: 'mut_speed_up',
    name: '超速化',
    description: '细胞移动速度翻倍',
    triggerCondition: '酸性环境 + 低养分',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
  {
    id: 'mut_toxin_resist',
    name: '毒素抗性',
    description: '获得毒素抗性',
    triggerCondition: '在毒素区存活超过200 tick',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
  {
    id: 'mut_predator',
    name: '捕食本能',
    description: '获得吞噬其他细胞的能力',
    triggerCondition: '极端饥饿状态',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
  {
    id: 'mut_symbiosis',
    name: '共生倾向',
    description: '靠近同类时双方获能量加成',
    triggerCondition: '高密度区域 + 中性pH',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
  {
    id: 'mut_color_shift',
    name: '色素变异',
    description: '细胞颜色随机偏移',
    triggerCondition: '温度剧烈变化',
    occurrenceCount: 0,
    firstSeenAt: 0,
  },
]

export const INITIAL_OBJECTIVES: ObjectiveData[] = [
  {
    id: 'obj_first_division',
    description: '首次分裂：观察一个细胞完成分裂',
    completed: false,
    condition: 'any_cell_generation >= 2',
    unlockedCellTypes: [],
  },
  {
    id: 'obj_population_20',
    description: '种群繁荣：同时拥有20个活细胞',
    completed: false,
    condition: 'cell_count >= 20',
    unlockedCellTypes: ['fast'],
  },
  {
    id: 'obj_population_50',
    description: '生态爆发：同时拥有50个活细胞',
    completed: false,
    condition: 'cell_count >= 50',
    unlockedCellTypes: ['giant'],
  },
  {
    id: 'obj_giant_3',
    description: '巨型培育：培育出3个巨型细胞',
    completed: false,
    condition: 'giant_count >= 3',
    unlockedCellTypes: ['resistant'],
  },
  {
    id: 'obj_survive_toxin',
    description: '毒素幸存：在毒素区有5个存活细胞',
    completed: false,
    condition: 'cells_in_toxin >= 5',
    unlockedCellTypes: ['predator'],
  },
  {
    id: 'obj_mutation_3',
    description: '突变猎人：观察到3种不同突变',
    completed: false,
    condition: 'mutation_types >= 3',
    unlockedCellTypes: ['symbiont'],
  },
  {
    id: 'obj_predator_feast',
    description: '捕食盛宴：捕食者吞噬5个细胞',
    completed: false,
    condition: 'predator_kills >= 5',
    unlockedCellTypes: [],
  },
  {
    id: 'obj_symbiont_cluster',
    description: '共生网络：10个共生细胞同时存活',
    completed: false,
    condition: 'symbiont_count >= 10',
    unlockedCellTypes: [],
  },
]

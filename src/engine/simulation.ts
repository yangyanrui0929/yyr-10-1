import {
  CellData,
  ZoneData,
  EnvironmentData,
  MutationRecord,
  LineageNodeData,
  CellType,
  CELL_CONFIGS,
  INITIAL_MUTATIONS,
} from '@/types'

let idCounter = 0
function genId(): string {
  return `c_${Date.now()}_${idCounter++}`
}

function zoneId(): string {
  return `z_${Date.now()}_${idCounter++}`
}

export function createCell(
  type: CellType,
  x: number,
  y: number,
  parentId: string | null = null,
  generation: number = 1
): CellData {
  const cfg = CELL_CONFIGS[type]
  const angle = Math.random() * Math.PI * 2
  return {
    id: genId(),
    type,
    x,
    y,
    radius: cfg.baseRadius + (Math.random() - 0.5) * 2,
    energy: cfg.baseEnergy,
    maxEnergy: cfg.baseEnergy * 2,
    age: 0,
    maxAge: cfg.baseMaxAge + Math.floor((Math.random() - 0.5) * 400),
    parentId,
    generation,
    mutationId: null,
    vx: Math.cos(angle) * cfg.baseSpeed * 0.5,
    vy: Math.sin(angle) * cfg.baseSpeed * 0.5,
    color: cfg.color,
  }
}

export function createZone(
  zoneType: ZoneData['zoneType'],
  x: number,
  y: number,
  width: number,
  height: number
): ZoneData {
  return {
    id: zoneId(),
    zoneType,
    x,
    y,
    width,
    height,
    intensity: zoneType === 'membrane' ? 1.0 : 0.7,
  }
}

function isPointInZone(px: number, py: number, zone: ZoneData): boolean {
  return (
    px >= zone.x &&
    px <= zone.x + zone.width &&
    py >= zone.y &&
    py <= zone.y + zone.height
  )
}

function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function shiftColor(base: string, amount: number): string {
  const hex = base.replace('#', '')
  const r = clamp(parseInt(hex.slice(0, 2), 16) + amount, 0, 255)
  const g = clamp(parseInt(hex.slice(2, 4), 16) + amount, 0, 255)
  const b = clamp(parseInt(hex.slice(4, 6), 16) + amount, 0, 255)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export interface SimulationResult {
  cells: CellData[]
  newCells: CellData[]
  deadCells: string[]
  newMutations: MutationRecord[]
  newLineages: LineageNodeData[]
  predatorKills: number
}

function pointNearMembraneEdge(
  px: number,
  py: number,
  zone: ZoneData,
  thickness: number
): { side: 'left' | 'right' | 'top' | 'bottom' | null; dist: number } {
  const leftDist = Math.abs(px - zone.x)
  const rightDist = Math.abs(px - (zone.x + zone.width))
  const topDist = Math.abs(py - zone.y)
  const bottomDist = Math.abs(py - (zone.y + zone.height))
  const inX = px >= zone.x - thickness && px <= zone.x + zone.width + thickness
  const inY = py >= zone.y - thickness && py <= zone.y + zone.height + thickness
  if (!inX || !inY) return { side: null, dist: Infinity }
  const minDist = Math.min(leftDist, rightDist, topDist, bottomDist)
  if (minDist > thickness) return { side: null, dist: minDist }
  if (minDist === leftDist) return { side: 'left', dist: leftDist }
  if (minDist === rightDist) return { side: 'right', dist: rightDist }
  if (minDist === topDist) return { side: 'top', dist: topDist }
  return { side: 'bottom', dist: bottomDist }
}

export function simulateTick(
  cells: CellData[],
  zones: ZoneData[],
  environment: EnvironmentData,
  mutations: MutationRecord[],
  canvasW: number,
  canvasH: number
): SimulationResult {
  const newCells: CellData[] = []
  const deadCells: string[] = []
  const newMutations: MutationRecord[] = []
  const newLineages: LineageNodeData[] = []
  let predatorKills = 0

  const tempFactor = (environment.temperature - 37) / 50
  const phFactor = Math.abs(environment.ph - 7.0) / 7.0
  const nutrientFactor = environment.nutrientLevel / 100

  const membraneZones = zones.filter((z) => z.zoneType === 'membrane')

  const updatedCells = cells.map((cell) => {
    const cfg = CELL_CONFIGS[cell.type]
    let { x, y, vx, vy, energy, age, radius } = cell

    let inNutrient = false
    let inToxin = false

    const prevX = x
    const prevY = y

    for (const zone of zones) {
      if (zone.zoneType === 'membrane') continue
      if (!isPointInZone(x, y, zone)) continue
      if (zone.zoneType === 'nutrient') {
        inNutrient = true
        const gain = zone.intensity * nutrientFactor * 2.5
        energy += gain
        const dx = zone.x + zone.width / 2 - x
        const dy = zone.y + zone.height / 2 - y
        const d = Math.sqrt(dx * dx + dy * dy) || 1
        vx += (dx / d) * 0.05
        vy += (dy / d) * 0.05
      } else if (zone.zoneType === 'toxin') {
        inToxin = true
        if (cell.type === 'resistant') {
          energy -= 0.1 * zone.intensity
        } else {
          energy -= 1.2 * zone.intensity * (1 + phFactor)
        }
        const dx = x - (zone.x + zone.width / 2)
        const dy = y - (zone.y + zone.height / 2)
        const d = Math.sqrt(dx * dx + dy * dy) || 1
        vx += (dx / d) * 0.08
        vy += (dy / d) * 0.08
      }
    }

    if (cell.type === 'symbiont') {
      for (const other of cells) {
        if (other.id === cell.id) continue
        const d = distance(x, y, other.x, other.y)
        if (d < 30) {
          energy += 0.3
        }
      }
    }

    if (cell.type === 'predator') {
      let closest: CellData | null = null
      let closestDist = Infinity
      for (const other of cells) {
        if (other.id === cell.id || other.type === 'predator') continue
        const d = distance(x, y, other.x, other.y)
        if (d < closestDist) {
          closestDist = d
          closest = other
        }
      }
      if (closest && closestDist < 80) {
        const dx = closest.x - x
        const dy = closest.y - y
        const d = closestDist || 1
        vx += (dx / d) * 0.15
        vy += (dy / d) * 0.15
        if (closestDist < radius + closest.radius) {
          energy += closest.energy * 0.6
          deadCells.push(closest.id)
          predatorKills++
        }
      }
    }

    const baseMetabolism = cfg.metabolismRate
    const tempMetabolism = 1 + tempFactor * 0.3
    energy -= baseMetabolism * tempMetabolism

    energy = clamp(energy, 0, cell.maxEnergy)

    const speedMult = cell.type === 'fast' ? 1.8 : 1.0
    const noise = () => (Math.random() - 0.5) * 0.3
    vx += noise()
    vy += noise()

    const speed = Math.sqrt(vx * vx + vy * vy)
    const maxSpeed = cfg.baseSpeed * speedMult * 1.5
    if (speed > maxSpeed) {
      vx = (vx / speed) * maxSpeed
      vy = (vy / speed) * maxSpeed
    }

    const nextX = x + vx * speedMult
    const nextY = y + vy * speedMult

    let blockedX = false
    let blockedY = false
    for (const mem of membraneZones) {
      const left = mem.x
      const right = mem.x + mem.width
      const top = mem.y
      const bottom = mem.y + mem.height
      const cx = (left + right) / 2
      const cy = (top + bottom) / 2

      const crossingLeftRight =
        (prevX < left && nextX >= left - radius) && nextY >= top - radius && nextY <= bottom + radius
      const crossingRightLeft =
        (prevX > right && nextX <= right + radius) && nextY >= top - radius && nextY <= bottom + radius
      const crossingTopBottom =
        (prevY < top && nextY >= top - radius) && nextX >= left - radius && nextX <= right + radius
      const crossingBottomTop =
        (prevY > bottom && nextY <= bottom + radius) && nextX >= left - radius && nextX <= right + radius

      if (crossingLeftRight) {
        vx = -Math.abs(vx) * 0.6
        blockedX = true
      } else if (crossingRightLeft) {
        vx = Math.abs(vx) * 0.6
        blockedX = true
      }
      if (crossingTopBottom) {
        vy = -Math.abs(vy) * 0.6
        blockedY = true
      } else if (crossingBottomTop) {
        vy = Math.abs(vy) * 0.6
        blockedY = true
      }

      if (!blockedX && !blockedY) {
        const wasInside = prevX >= left - radius && prevX <= right + radius &&
                          prevY >= top - radius && prevY <= bottom + radius
        const willBeInside = nextX >= left - radius && nextX <= right + radius &&
                             nextY >= top - radius && nextY <= bottom + radius
        if (!wasInside && willBeInside) {
          const dx = nextX - cx
          const dy = nextY - cy
          if (Math.abs(dx) / mem.width > Math.abs(dy) / mem.height) {
            vx = dx > 0 ? Math.abs(vx) * 0.5 : -Math.abs(vx) * 0.5
            blockedX = true
          } else {
            vy = dy > 0 ? Math.abs(vy) * 0.5 : -Math.abs(vy) * 0.5
            blockedY = true
          }
        }
      }
    }

    if (!blockedX) x += vx * speedMult
    if (!blockedY) y += vy * speedMult

    const margin = radius
    if (x < margin) { x = margin; vx = Math.abs(vx) * 0.8 }
    if (x > canvasW - margin) { x = canvasW - margin; vx = -Math.abs(vx) * 0.8 }
    if (y < margin) { y = margin; vy = Math.abs(vy) * 0.8 }
    if (y > canvasH - margin) { y = canvasH - margin; vy = -Math.abs(vy) * 0.8 }

    age++

    if (energy <= 0 || age >= cell.maxAge) {
      deadCells.push(cell.id)
      return { ...cell, x, y, vx, vy, energy: 0, age, radius }
    }

    let mutated = false
    let mutId: string | null = cell.mutationId
    if (energy > cfg.splitThreshold * 0.8 && Math.random() < 0.008) {
      const mutIdx = Math.floor(Math.random() * INITIAL_MUTATIONS.length)
      const mutTemplate = INITIAL_MUTATIONS[mutIdx]
      mutId = mutTemplate.id
      mutated = true

      radius = clamp(radius * (1 + (Math.random() - 0.5) * 0.4), 3, 15)
      const colorShift = Math.floor((Math.random() - 0.5) * 60)
      const newColor = shiftColor(cell.color, colorShift)
      const mutRecord: MutationRecord = {
        ...mutTemplate,
        occurrenceCount: 1,
        firstSeenAt: age,
      }
      newMutations.push(mutRecord)

      return {
        ...cell,
        x,
        y,
        vx,
        vy,
        energy,
        age,
        radius,
        mutationId: mutId,
        color: newColor,
      }
    }

    if (energy >= cfg.splitThreshold && age > 100 && cells.length + newCells.length < 200) {
      energy *= 0.5
      const angle = Math.random() * Math.PI * 2
      const offset = radius * 2
      const childX = clamp(x + Math.cos(angle) * offset, radius, canvasW - radius)
      const childY = clamp(y + Math.sin(angle) * offset, radius, canvasH - radius)

      const child = createCell(cell.type, childX, childY, cell.id, cell.generation + 1)
      child.energy = energy * 0.4
      child.color = mutated ? cell.color : child.color
      child.mutationId = mutId
      child.radius = radius * (0.9 + Math.random() * 0.2)
      newCells.push(child)

      newLineages.push({
        id: `ln_${child.id}`,
        cellId: child.id,
        parentId: cell.id,
        generation: child.generation,
        mutationType: mutId,
        birthTime: age,
        deathTime: null,
        cellType: cell.type,
        color: cell.color,
      })
    }

    return { ...cell, x, y, vx, vy, energy, age, radius }
  })

  const filtered = updatedCells.filter(
    (c) => !deadCells.includes(c.id)
  )

  const allCells = [...filtered, ...newCells]
  for (let i = 0; i < allCells.length; i++) {
    for (let j = i + 1; j < allCells.length; j++) {
      const a = allCells[i]
      const b = allCells[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const minDist = a.radius + b.radius
      const distSq = dx * dx + dy * dy
      if (distSq < minDist * minDist && distSq > 0.0001) {
        const dist = Math.sqrt(distSq)
        const overlap = minDist - dist
        const nx = dx / dist
        const ny = dy / dist
        const pushA = overlap * 0.5
        allCells[i] = {
          ...a,
          x: a.x - nx * pushA,
          y: a.y - ny * pushA,
          vx: a.vx - nx * 0.1,
          vy: a.vy - ny * 0.1,
        }
        allCells[j] = {
          ...b,
          x: b.x + nx * pushA,
          y: b.y + ny * pushA,
          vx: b.vx + nx * 0.1,
          vy: b.vy + ny * 0.1,
        }
      }
    }
  }

  const uniqueDead = [...new Set(deadCells)]

  return {
    cells: allCells,
    newCells,
    deadCells: uniqueDead,
    newMutations,
    newLineages,
    predatorKills,
  }
}

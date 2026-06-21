import { useRef, useEffect, useCallback } from 'react'
import { useSimulationStore } from '@/store/simulationStore'
import { ZoneData, CELL_CONFIGS, ToolType } from '@/types'

const ZONE_COLORS: Record<ZoneData['zoneType'], { fill: string; border: string }> = {
  nutrient: { fill: 'rgba(0, 229, 160, 0.12)', border: 'rgba(0, 229, 160, 0.4)' },
  toxin: { fill: 'rgba(245, 166, 35, 0.12)', border: 'rgba(245, 166, 35, 0.4)' },
  membrane: { fill: 'rgba(77, 201, 246, 0.08)', border: 'rgba(77, 201, 246, 0.5)' },
}

export default function PetriDish() {
  const innerCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isDrawingRef = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)

  const cells = useSimulationStore((s) => s.cells)
  const zones = useSimulationStore((s) => s.zones)
  const activeTool = useSimulationStore((s) => s.activeTool)
  const brushSize = useSimulationStore((s) => s.brushSize)
  const selectedCellType = useSimulationStore((s) => s.selectedCellType)
  const isRunning = useSimulationStore((s) => s.isRunning)
  const tick = useSimulationStore((s) => s.tick)
  const addZone = useSimulationStore((s) => s.addZone)
  const removeZoneAt = useSimulationStore((s) => s.removeZoneAt)
  const placeCell = useSimulationStore((s) => s.placeCell)
  const setCanvasSize = useSimulationStore((s) => s.setCanvasSize)
  const setCanvasRef = useSimulationStore((s) => s.setCanvasRef)

  const getZoneType = useCallback((): ZoneData['zoneType'] => {
    if (activeTool === 'brush_nutrient') return 'nutrient'
    if (activeTool === 'brush_toxin') return 'toxin'
    return 'membrane'
  }, [activeTool])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setCanvasSize(Math.floor(width), Math.floor(height))
      }
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [setCanvasSize])

  useEffect(() => {
    setCanvasRef(innerCanvasRef.current)
    return () => setCanvasRef(null)
  }, [setCanvasRef])

  useEffect(() => {
    const canvas = innerCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    ctx.fillStyle = '#060b14'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.3)'
    ctx.lineWidth = 1
    const gridSize = 40
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }

    for (const zone of zones) {
      const colors = ZONE_COLORS[zone.zoneType]
      ctx.fillStyle = colors.fill
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height)

      if (zone.zoneType === 'membrane') {
        ctx.setLineDash([6, 4])
        ctx.strokeStyle = colors.border
        ctx.lineWidth = 2
        ctx.strokeRect(zone.x, zone.y, zone.width, zone.height)
        ctx.setLineDash([])
      } else {
        ctx.strokeStyle = colors.border
        ctx.lineWidth = 1
        ctx.strokeRect(zone.x, zone.y, zone.width, zone.height)
      }

      if (zone.zoneType === 'nutrient') {
        const gradient = ctx.createRadialGradient(
          zone.x + zone.width / 2, zone.y + zone.height / 2, 0,
          zone.x + zone.width / 2, zone.y + zone.height / 2, Math.max(zone.width, zone.height) / 2
        )
        gradient.addColorStop(0, 'rgba(0, 229, 160, 0.15)')
        gradient.addColorStop(1, 'rgba(0, 229, 160, 0.0)')
        ctx.fillStyle = gradient
        ctx.fillRect(zone.x, zone.y, zone.width, zone.height)
      }
    }

    for (const cell of cells) {
      const cfg = CELL_CONFIGS[cell.type]
      const r = Math.max(cell.radius, 2)

      const gradient = ctx.createRadialGradient(cell.x, cell.y, 0, cell.x, cell.y, r * 2)
      gradient.addColorStop(0, cell.color + '40')
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(cell.x, cell.y, r * 2, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = cell.color
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.arc(cell.x, cell.y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1

      ctx.strokeStyle = cell.color
      ctx.lineWidth = 0.5
      ctx.globalAlpha = 0.4
      ctx.beginPath()
      ctx.arc(cell.x, cell.y, r + 1, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1

      if (cell.mutationId) {
        const pulseR = r + 3 + Math.sin(tick * 0.1) * 2
        ctx.strokeStyle = cell.color
        ctx.lineWidth = 0.5
        ctx.globalAlpha = 0.3 + Math.sin(tick * 0.15) * 0.2
        ctx.beginPath()
        ctx.arc(cell.x, cell.y, pulseR, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      if (cell.type === 'predator') {
        const angle = Math.atan2(cell.vy, cell.vx)
        ctx.strokeStyle = cell.color
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.3
        ctx.beginPath()
        ctx.moveTo(cell.x, cell.y)
        ctx.lineTo(
          cell.x + Math.cos(angle) * r * 3,
          cell.y + Math.sin(angle) * r * 3
        )
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    }

    if (isRunning) {
      ctx.fillStyle = 'rgba(0, 229, 160, 0.6)'
      ctx.font = '10px JetBrains Mono'
      ctx.fillText(`T:${tick}`, 8, 16)
    }
  }, [cells, zones, tick, isRunning])

  const getCanvasPos = useCallback((e: React.MouseEvent) => {
    const canvas = innerCanvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }, [])

  const handleDraw = useCallback(
    (x: number, y: number) => {
      if (activeTool === 'place_cell') {
        placeCell(selectedCellType, x, y)
      } else if (activeTool === 'eraser') {
        removeZoneAt(x, y)
      } else {
        const zt = getZoneType()
        const half = brushSize / 2
        addZone(zt, x - half, y - half, brushSize, brushSize)
      }
    },
    [activeTool, brushSize, selectedCellType, getZoneType, addZone, placeCell, removeZoneAt]
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const pos = getCanvasPos(e)
      isDrawingRef.current = true
      lastPosRef.current = pos
      handleDraw(pos.x, pos.y)
    },
    [getCanvasPos, handleDraw]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawingRef.current) return
      const pos = getCanvasPos(e)
      if (activeTool !== 'place_cell') {
        handleDraw(pos.x, pos.y)
      }
      lastPosRef.current = pos
    },
    [getCanvasPos, handleDraw, activeTool]
  )

  const handleMouseUp = useCallback(() => {
    isDrawingRef.current = false
    lastPosRef.current = null
  }, [])

  const getCursor = (): string => {
    if (activeTool === 'place_cell') return 'crosshair'
    if (activeTool === 'eraser') return 'pointer'
    return 'none'
  }

  return (
    <div ref={containerRef} className="relative flex-1 overflow-hidden rounded-lg border border-dish-border bg-[#060b14]">
      <canvas
        ref={innerCanvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ cursor: getCursor() }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  )
}

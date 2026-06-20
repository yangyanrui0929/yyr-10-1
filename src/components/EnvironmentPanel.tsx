import { useSimulationStore } from '@/store/simulationStore'
import { Thermometer, Droplets, FlaskConical } from 'lucide-react'

export default function EnvironmentPanel() {
  const environment = useSimulationStore((s) => s.environment)
  const setEnvironment = useSimulationStore((s) => s.setEnvironment)

  const sliders = [
    {
      key: 'temperature' as const,
      label: '温度',
      icon: <Thermometer size={14} />,
      min: 0,
      max: 100,
      step: 1,
      unit: '°C',
      color: environment.temperature > 60 ? '#ff3366' : environment.temperature < 20 ? '#4dc9f6' : '#00e5a0',
    },
    {
      key: 'ph' as const,
      label: 'pH',
      icon: <Droplets size={14} />,
      min: 0,
      max: 14,
      step: 0.1,
      unit: '',
      color: environment.ph < 5 ? '#ff3366' : environment.ph > 9 ? '#4dc9f6' : '#00e5a0',
    },
    {
      key: 'nutrientLevel' as const,
      label: '养分',
      icon: <FlaskConical size={14} />,
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
      color: '#00e5a0',
    },
  ]

  return (
    <div className="rounded-lg border border-dish-border bg-dish-surface/80 p-3 backdrop-blur-sm">
      <div className="mb-3 text-xs font-mono text-gray-400 tracking-wider">环境参数</div>
      <div className="flex flex-col gap-4">
        {sliders.map((s) => (
          <div key={s.key}>
            <div className="mb-1 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                {s.icon}
                <span>{s.label}</span>
              </div>
              <span
                className="text-xs font-mono font-semibold"
                style={{ color: s.color }}
              >
                {s.key === 'ph'
                  ? environment[s.key].toFixed(1)
                  : Math.round(environment[s.key])}
                {s.unit}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={environment[s.key]}
              onChange={(e) =>
                setEnvironment({ [s.key]: Number(e.target.value) })
              }
              className="w-full appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-gray-700 [&::-webkit-slider-thumb]:mt-[-3px] [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full"
              style={
                {
                  '--thumb-color': s.color,
                } as React.CSSProperties
              }
            />
          </div>
        ))}
      </div>
    </div>
  )
}

import type { WheelSection } from '../types/section'
import { useWheelCanvas } from '../hooks/useWheelCanvas'
import { getWheelLabel, WHEEL_SIZE } from '../utils/wheelCanvas'

type WheelProps = {
  sections: WheelSection[]
  rotation: number
}

export const Wheel = ({ sections, rotation }: WheelProps) => {
  const canvasRef = useWheelCanvas(sections, rotation)

  return (
    <canvas
      ref={canvasRef}
      className="wheel"
      width={WHEEL_SIZE}
      height={WHEEL_SIZE}
      role="img"
      aria-label={getWheelLabel(sections)}
    />
  )
}

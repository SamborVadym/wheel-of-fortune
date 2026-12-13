import { useEffect, useRef } from 'react'
import type { WheelSection } from '../types/section'
import { drawWheel, prepareCanvas } from '../utils/wheelCanvas'

/** Returns a ref for the <canvas> and redraws the wheel whenever the sections or rotation change. */
export const useWheelCanvas = (sections: WheelSection[], rotation: number) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    prepareCanvas(canvas, ctx, window.devicePixelRatio || 1)
    drawWheel(ctx, sections, rotation)
  }, [sections, rotation])

  return canvasRef
}

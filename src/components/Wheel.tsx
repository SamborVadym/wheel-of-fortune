import { useEffect, useRef } from 'react'
import type { WheelSection } from '../types'
import { getSegmentAngle } from '../lib/wheelMath'

const SIZE = 400
const PADDING = 4
const POINTER_WIDTH = 24
const POINTER_LENGTH = 36

type WheelProps = {
  sections: WheelSection[]
  rotation: number
}

const truncateToWidth = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string => {
  if (ctx.measureText(text).width <= maxWidth) return text
  let end = text.length
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) end -= 1
  return `${text.slice(0, end)}…`
}

const drawPointer = (ctx: CanvasRenderingContext2D, center: number) => {
  ctx.fillStyle = '#dc2626'
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(SIZE, center - POINTER_WIDTH / 2)
  ctx.lineTo(SIZE, center + POINTER_WIDTH / 2)
  ctx.lineTo(SIZE - POINTER_LENGTH, center)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

const drawWheel = (ctx: CanvasRenderingContext2D, sections: WheelSection[], rotation: number) => {
  const center = SIZE / 2
  const radius = center - PADDING
  const segmentAngle = getSegmentAngle(sections.length)
  const textRadius = radius * 0.85
  const maxTextWidth = radius * 0.6
  const fontSize = sections.length > 12 ? 13 : 16

  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffffff'

  sections.forEach((section, index) => {
    const start = index * segmentAngle + rotation

    ctx.beginPath()
    ctx.moveTo(center, center)
    ctx.arc(center, center, radius, start, start + segmentAngle)
    ctx.closePath()
    ctx.fillStyle = `hsl(${(360 / sections.length) * index}, 70%, 45%)`
    ctx.fill()
    ctx.stroke()

    ctx.save()
    ctx.translate(center, center)
    ctx.rotate(start + segmentAngle / 2)
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`
    ctx.fillText(truncateToWidth(ctx, section.name, maxTextWidth), textRadius, 0)
    ctx.restore()
  })

  drawPointer(ctx, center)
}

export const Wheel = ({ sections, rotation }: WheelProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    // Draw at device resolution so the wheel stays sharp on Retina screens.
    const dpr = window.devicePixelRatio || 1
    if (canvas.width !== SIZE * dpr) {
      canvas.width = SIZE * dpr
      canvas.height = SIZE * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawWheel(ctx, sections, rotation)
  }, [sections, rotation])

  return (
    <canvas
      ref={canvasRef}
      className="wheel"
      width={SIZE}
      height={SIZE}
      role="img"
      aria-label={`Wheel with ${sections.length} sections: ${sections.map((section) => section.name).join(', ')}`}
    />
  )
}

import type { WheelSection } from '../types/section'
import { getSegmentAngle } from './wheelMath'

export const WHEEL_SIZE = 400

const PADDING = 4
const POINTER_WIDTH = 24
const POINTER_LENGTH = 36
const BORDER_COLOR = '#ffffff'
const POINTER_COLOR = '#dc2626'
const LABEL_COLOR = '#ffffff'

/** Evenly spread hues, so neighbours never share a colour. */
export const getSectionColor = (index: number, sectionCount: number): string =>
  `hsl(${(360 / sectionCount) * index}, 70%, 45%)`

/** Smaller labels when the segments get narrow. */
export const getLabelFontSize = (sectionCount: number): number => (sectionCount > 12 ? 13 : 16)

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** Splits text into the characters a person sees, so an emoji like 👍🏽 or 🇺🇦 stays whole. */
export const splitGraphemes = (text: string): string[] =>
  Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment)

/** Shortens `text` with an ellipsis until it fits into `maxWidth`, never cutting a character in half. */
export const truncateToWidth = (
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  maxWidth: number,
): string => {
  if (ctx.measureText(text).width <= maxWidth) return text
  const characters = splitGraphemes(text)
  let end = characters.length
  const withEllipsis = (count: number): string => `${characters.slice(0, count).join('')}…`
  while (end > 1 && ctx.measureText(withEllipsis(end)).width > maxWidth) end -= 1
  return withEllipsis(end)
}

/**
 * Sizes the canvas buffer for the screen's pixel ratio, so the wheel stays sharp on Retina.
 * The buffer size is rounded because a canvas can only have whole pixels. Without rounding,
 * a fractional ratio (browser zoom 110%, some Android phones) never matches the stored width,
 * so the buffer would be reallocated on every animation frame.
 */
export const prepareCanvas = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  pixelRatio: number,
): void => {
  const bufferSize = Math.round(WHEEL_SIZE * pixelRatio)
  if (canvas.width !== bufferSize) {
    canvas.width = bufferSize
    canvas.height = bufferSize
  }
  const scale = bufferSize / WHEEL_SIZE
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
}

const drawSegment = (
  ctx: CanvasRenderingContext2D,
  section: WheelSection,
  index: number,
  sectionCount: number,
  rotation: number,
): void => {
  const center = WHEEL_SIZE / 2
  const radius = center - PADDING
  const segmentAngle = getSegmentAngle(sectionCount)
  const start = index * segmentAngle + rotation

  ctx.beginPath()
  ctx.moveTo(center, center)
  ctx.arc(center, center, radius, start, start + segmentAngle)
  ctx.closePath()
  ctx.fillStyle = getSectionColor(index, sectionCount)
  ctx.fill()
  ctx.stroke()

  ctx.save()
  ctx.translate(center, center)
  ctx.rotate(start + segmentAngle / 2)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = LABEL_COLOR
  ctx.font = `600 ${getLabelFontSize(sectionCount)}px system-ui, sans-serif`
  ctx.fillText(truncateToWidth(ctx, section.name, radius * 0.6), radius * 0.85, 0)
  ctx.restore()
}

/** The pointer sits at 3 o'clock (angle 0), matching getSegmentIndexAtPointer. */
const drawPointer = (ctx: CanvasRenderingContext2D): void => {
  const center = WHEEL_SIZE / 2
  ctx.fillStyle = POINTER_COLOR
  ctx.strokeStyle = BORDER_COLOR
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(WHEEL_SIZE, center - POINTER_WIDTH / 2)
  ctx.lineTo(WHEEL_SIZE, center + POINTER_WIDTH / 2)
  ctx.lineTo(WHEEL_SIZE - POINTER_LENGTH, center)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

/** Draws the whole wheel: segments with labels, then the pointer on top. */
export const drawWheel = (ctx: CanvasRenderingContext2D, sections: WheelSection[], rotation: number): void => {
  ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE)
  ctx.lineWidth = 2
  ctx.strokeStyle = BORDER_COLOR
  sections.forEach((section, index) => drawSegment(ctx, section, index, sections.length, rotation))
  drawPointer(ctx)
}

/** Text for screen readers, since a canvas has none of its own. */
export const getWheelLabel = (sections: WheelSection[]): string =>
  `Wheel with ${sections.length} sections: ${sections.map((section) => section.name).join(', ')}`

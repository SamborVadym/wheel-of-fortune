export const FULL_TURN = 2 * Math.PI

/** Brings any angle into the range [0, 2π). */
export const normalizeAngle = (angle: number): number =>
  ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN

export const getSegmentAngle = (segmentCount: number): number => FULL_TURN / segmentCount

/**
 * Index of the segment under the pointer. The pointer sits at angle 0
 * (3 o'clock), and segment `i` is drawn from `i * segmentAngle + rotation`.
 */
export const getSegmentIndexAtPointer = (rotation: number, segmentCount: number): number => {
  const pointerOffset = normalizeAngle(-rotation)
  return Math.floor(pointerOffset / getSegmentAngle(segmentCount)) % segmentCount
}

/** Fast start, slow stop. `progress` is in [0, 1]. */
export const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3

type SpinTargetOptions = {
  currentRotation: number
  segmentCount: number
  winnerIndex: number
  /** Where inside the winning segment the pointer stops, 0..1. Kept away from the edges. */
  offsetInSegment: number
  extraTurns: number
}

/** Final rotation that leaves the pointer inside `winnerIndex`, always moving forward. */
export const getSpinTarget = ({
  currentRotation,
  segmentCount,
  winnerIndex,
  offsetInSegment,
  extraTurns,
}: SpinTargetOptions): number => {
  const segmentAngle = getSegmentAngle(segmentCount)
  const safeOffset = 0.1 + offsetInSegment * 0.8
  const wantedRotation = -(winnerIndex + safeOffset) * segmentAngle
  const delta = normalizeAngle(wantedRotation - currentRotation)
  return currentRotation + extraTurns * FULL_TURN + delta
}

/** Uniform random integer in [0, max). Uses the crypto RNG when it is available. */
export const randomIndex = (max: number): number => {
  if (globalThis.crypto?.getRandomValues) {
    const buffer = new Uint32Array(1)
    globalThis.crypto.getRandomValues(buffer)
    return Math.floor((buffer[0]! / 2 ** 32) * max)
  }
  return Math.floor(Math.random() * max)
}

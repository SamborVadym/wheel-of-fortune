import type { WheelSection } from './section'

export type SpinTargetOptions = {
  currentRotation: number
  segmentCount: number
  winnerIndex: number
  /** Where inside the winning segment the pointer stops, 0..1. Kept away from the edges. */
  offsetInSegment: number
  extraTurns: number
}

export type SpinFinishHandler = (winner: WheelSection) => void

export type UseSpinResult = {
  rotation: number
  spinning: boolean
  spin: (sections: WheelSection[]) => void
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { WheelSection } from '../types'
import { easeOutCubic, getSegmentIndexAtPointer, getSpinTarget, randomIndex } from '../utils/wheelMath'

export const SPIN_DURATION_MS = 5000
const EXTRA_TURNS = 5

type UseSpinResult = {
  rotation: number
  spinning: boolean
  spin: (sections: WheelSection[]) => void
}

/**
 * Animates the wheel by time, not by frame, so it spins the same on 60 Hz and 120 Hz screens.
 * The winner is picked at random first and the wheel is steered onto it.
 */
export const useSpin = (onFinish: (winner: WheelSection) => void): UseSpinResult => {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const rotationRef = useRef(0)
  const frameRef = useRef<number | null>(null)
  const onFinishRef = useRef(onFinish)

  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  const spin = useCallback((sections: WheelSection[]) => {
    if (frameRef.current !== null || sections.length === 0) return

    // Snapshot the list: editing is locked while spinning, but the result must not depend on it.
    const snapshot = [...sections]
    const startRotation = rotationRef.current
    const targetRotation = getSpinTarget({
      currentRotation: startRotation,
      segmentCount: snapshot.length,
      winnerIndex: randomIndex(snapshot.length),
      offsetInSegment: Math.random(),
      extraTurns: EXTRA_TURNS,
    })
    const startTime = performance.now()
    setSpinning(true)

    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / SPIN_DURATION_MS, 1)
      const nextRotation = startRotation + (targetRotation - startRotation) * easeOutCubic(progress)
      rotationRef.current = nextRotation
      setRotation(nextRotation)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
        return
      }

      frameRef.current = null
      setSpinning(false)
      const winner = snapshot[getSegmentIndexAtPointer(nextRotation, snapshot.length)]
      if (winner) onFinishRef.current(winner)
    }

    frameRef.current = requestAnimationFrame(animate)
  }, [])

  return { rotation, spinning, spin }
}

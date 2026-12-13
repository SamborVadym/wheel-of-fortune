import type { ScreenHeadingRef } from '../types/screen'
import type { WheelSection, Winner } from '../types/section'
import { ShareButtons } from './ShareButtons'
import { Wheel } from './Wheel'

type WheelScreenProps = {
  headingRef?: ScreenHeadingRef
  sections: WheelSection[]
  rotation: number
  spinning: boolean
  winner: Winner
  onSpin: () => void
  onOpenSettings: () => void
}

export const WheelScreen = ({
  headingRef,
  sections,
  rotation,
  spinning,
  winner,
  onSpin,
  onOpenSettings,
}: WheelScreenProps) => {
  const showResult = winner !== null && !spinning

  return (
    <main className="screen wheel-screen" aria-labelledby="wheel-title">
      <h2 id="wheel-title" className="visually-hidden" ref={headingRef} tabIndex={-1}>
        Spin the wheel
      </h2>

      <button type="button" className="secondary-button" onClick={onOpenSettings} disabled={spinning}>
        ⚙ Switch to settings
      </button>

      <Wheel sections={sections} rotation={rotation} />

      {/* aria-disabled, not disabled: a disabled button loses keyboard focus mid-spin. */}
      <button type="button" className="primary-button" onClick={onSpin} aria-disabled={spinning}>
        {spinning ? 'Spinning…' : 'Spin the wheel!'}
      </button>

      <p className="result" aria-live="polite">
        {showResult && (
          <>
            You got: <strong>{winner.name}</strong> 🎉
          </>
        )}
      </p>

      {showResult && <ShareButtons result={winner.name} />}
    </main>
  )
}

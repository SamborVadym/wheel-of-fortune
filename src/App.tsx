import { useCallback, useState } from 'react'
import type { WheelSection } from './types'
import { AddSectionForm } from './components/AddSectionForm'
import { SectionList } from './components/SectionList'
import { ShareButtons } from './components/ShareButtons'
import { Wheel } from './components/Wheel'
import { useSections } from './hooks/useSections'
import { useSpin } from './hooks/useSpin'
import { getSpinHint } from './utils/sections'
import './App.css'

export const App = () => {
  const { sections, addSection, removeSection } = useSections()
  const [winner, setWinner] = useState<WheelSection | null>(null)
  const { rotation, spinning, spin } = useSpin(useCallback((picked: WheelSection) => setWinner(picked), []))
  const spinHint = getSpinHint(sections.length)
  const spinAllowed = spinHint === null

  const handleRemove = (id: string) => {
    removeSection(id)
    setWinner((current) => (current?.id === id ? null : current))
  }

  const startSpin = () => {
    if (!spinAllowed) return
    setWinner(null)
    spin(sections)
  }

  return (
    <div className="app">
      <h1>Wheel of Fortune</h1>
      <div className="layout">
        <main className="wheel-column">
          <AddSectionForm sections={sections} disabled={spinning} onAdd={addSection} />

          {sections.length > 0 && <Wheel sections={sections} rotation={rotation} />}

          <button type="button" className="spin-button" onClick={startSpin} disabled={spinning || !spinAllowed}>
            {spinning ? 'Spinning…' : 'Spin the wheel!'}
          </button>

          {spinHint && (
            <p className="hint" role="status">
              {spinHint}
            </p>
          )}

          <p className="result" aria-live="polite">
            {winner && !spinning ? (
              <>
                You got: <strong>{winner.name}</strong> 🎉
              </>
            ) : null}
          </p>

          {winner && !spinning && <ShareButtons result={winner.name} />}
        </main>

        <SectionList sections={sections} disabled={spinning} onRemove={handleRemove} />
      </div>
    </div>
  )
}

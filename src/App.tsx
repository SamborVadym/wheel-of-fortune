import { useCallback, useEffect, useState } from 'react'
import type { WheelSection } from './types'
import { AddSectionForm } from './components/AddSectionForm'
import { SectionList } from './components/SectionList'
import { ShareButtons } from './components/ShareButtons'
import { Wheel } from './components/Wheel'
import { useSpin } from './hooks/useSpin'
import { canSpin, createSection, DEFAULT_SECTIONS, MIN_SECTIONS } from './lib/sections'
import { loadSections, saveSections } from './lib/storage'
import './App.css'

export const App = () => {
  const [sections, setSections] = useState<WheelSection[]>(() => loadSections(DEFAULT_SECTIONS))
  const [winner, setWinner] = useState<WheelSection | null>(null)
  const { rotation, spinning, spin } = useSpin(useCallback((picked: WheelSection) => setWinner(picked), []))
  const spinAllowed = canSpin(sections)

  useEffect(() => {
    saveSections(sections)
  }, [sections])

  const addSection = (name: string) => {
    setSections((current) => [...current, createSection(name)])
  }

  const removeSection = (id: string) => {
    setSections((current) => current.filter((section) => section.id !== id))
    setWinner((current) => (current?.id === id ? null : current))
  }

  const startSpin = () => {
    if (!spinAllowed) return
    setWinner(null)
    spin(sections)
  }

  const missing = MIN_SECTIONS - sections.length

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

          {!spinAllowed && (
            <p className="hint" role="status">
              Add {missing} more {missing === 1 ? 'section' : 'sections'} to spin (at least {MIN_SECTIONS} needed).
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

        <SectionList sections={sections} disabled={spinning} onRemove={removeSection} />
      </div>
    </div>
  )
}

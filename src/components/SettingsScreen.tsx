import type { WheelSection } from '../types'
import { MIN_SECTIONS } from '../utils/sections'
import { AddSectionForm } from './AddSectionForm'
import { SectionList } from './SectionList'

type SettingsScreenProps = {
  sections: WheelSection[]
  canContinue: boolean
  onAdd: (name: string) => void
  onRemove: (id: string) => void
  onContinue: () => void
}

export const SettingsScreen = ({ sections, canContinue, onAdd, onRemove, onContinue }: SettingsScreenProps) => (
  <main className="screen settings-screen" aria-labelledby="settings-title">
    <h2 id="settings-title">Set up your wheel</h2>
    <p id="settings-hint" className="muted">
      Add at least {MIN_SECTIONS} sections to go to the wheel.
    </p>

    <AddSectionForm sections={sections} disabled={false} onAdd={onAdd} />
    <SectionList sections={sections} disabled={false} onRemove={onRemove} />

    <button
      type="button"
      className="primary-button"
      onClick={onContinue}
      disabled={!canContinue}
      aria-describedby="settings-hint"
    >
      Go to the wheel →
    </button>
  </main>
)

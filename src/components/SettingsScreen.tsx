import type { WheelSection } from '../types'
import { AddSectionForm } from './AddSectionForm'
import { SectionList } from './SectionList'

type SettingsScreenProps = {
  sections: WheelSection[]
  hint: string | null
  onAdd: (name: string) => void
  onRemove: (id: string) => void
  onContinue: () => void
}

export const SettingsScreen = ({ sections, hint, onAdd, onRemove, onContinue }: SettingsScreenProps) => (
  <main className="screen settings-screen" aria-labelledby="settings-title">
    <h2 id="settings-title">Set up your wheel</h2>
    <p className="muted">Add the options you want on the wheel.</p>

    <AddSectionForm sections={sections} disabled={false} onAdd={onAdd} />
    <SectionList sections={sections} disabled={false} onRemove={onRemove} />

    {hint && (
      <p className="hint" role="status">
        {hint}
      </p>
    )}

    <button type="button" className="primary-button" onClick={onContinue} disabled={hint !== null}>
      Go to the wheel →
    </button>
  </main>
)

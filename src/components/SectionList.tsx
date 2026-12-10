import type { WheelSection } from '../types'

type SectionListProps = {
  sections: WheelSection[]
  disabled: boolean
  onRemove: (id: string) => void
}

export const SectionList = ({ sections, disabled, onRemove }: SectionListProps) => (
  <section className="section-list" aria-labelledby="section-list-title">
    <h2 id="section-list-title">Sections ({sections.length})</h2>
    {sections.length === 0 ? (
      <p className="empty-state">Please set up sections for your wheel.</p>
    ) : (
      <ul>
        {sections.map((section) => (
          <li key={section.id}>
            <span className="section-name" title={section.name}>
              {section.name}
            </span>
            <button
              type="button"
              className="remove-button"
              onClick={() => onRemove(section.id)}
              disabled={disabled}
              aria-label={`Remove ${section.name}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    )}
  </section>
)

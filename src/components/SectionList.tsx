import type { RemoveSectionHandler, WheelSection } from '../types/section'

type SectionListProps = {
  sections: WheelSection[]
  disabled: boolean
  onRemove: RemoveSectionHandler
}

export const SectionList = ({ sections, disabled, onRemove }: SectionListProps) => {
  if (sections.length === 0) {
    return (
      <section className="section-list" aria-label="Sections">
        <p className="empty-state">Please set up sections for your wheel.</p>
      </section>
    )
  }

  return (
    <section className="section-list" aria-labelledby="section-list-title">
      <h2 id="section-list-title">Sections ({sections.length})</h2>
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
    </section>
  )
}

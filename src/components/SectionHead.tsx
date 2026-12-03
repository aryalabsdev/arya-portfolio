interface SectionHeadProps {
  index: string
  label: string
  note?: string
}

/** Technical section header used across the lab layout. */
export function SectionHead({ index, label, note }: SectionHeadProps) {
  return (
    <div className="lab-section__head">
      <span className="lab-section__index">[ {index} ]</span>
      <span className="lab-section__label">{label}</span>
      {note ? <span className="lab-section__note">{note}</span> : null}
    </div>
  )
}

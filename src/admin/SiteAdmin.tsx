import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import {
  isRecord,
  safeExternalUrl,
  type SiteContent,
} from '../lib/types'

interface SiteAdminProps {
  content: SiteContent
  onSaved: () => void
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

function cloneContent(content: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(content)) as SiteContent
}

function setPath<T>(source: T, path: Array<string | number>, value: unknown): T {
  if (path.length === 0) return value as T
  const [head, ...rest] = path

  if (Array.isArray(source)) {
    const next = source.slice()
    next[head as number] = setPath(next[head as number], rest, value)
    return next as unknown as T
  }

  const record = source as Record<string, unknown>
  return { ...record, [head as string]: setPath(record[head as string], rest, value) } as T
}

function cleanValue(value: unknown): unknown {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) {
    return value
      .map(cleanValue)
      .filter((item) => item !== '' && item !== null && item !== undefined)
  }
  if (isRecord(value)) {
    const next: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value)) next[key] = cleanValue(entry)
    return next
  }
  return value
}

function Lines({
  value,
  onChange,
  rows = 4,
}: {
  value: string[]
  onChange: (next: string[]) => void
  rows?: number
}) {
  return (
    <textarea
      className="ainput"
      rows={rows}
      value={value.join('\n')}
      onChange={(event) => onChange(event.target.value.split('\n'))}
    />
  )
}

function padNumber(value: number) {
  return String(value).padStart(2, '0')
}

export function SiteAdmin({ content, onSaved }: SiteAdminProps) {
  const [draft, setDraft] = useState<SiteContent>(() => cloneContent(content))
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [raw, setRaw] = useState('')
  const [rawNote, setRawNote] = useState('')

  useEffect(() => {
    setDraft(cloneContent(content))
    setDirty(false)
  }, [content])

  const update = (path: Array<string | number>, value: unknown) => {
    setDraft((current) => setPath(current, path, value))
    setDirty(true)
    setMessage('')
  }

  const updateGroup = (
    section: 'capabilities' | 'skills',
    index: number,
    field: 'number' | 'title' | 'items',
    value: string | string[],
  ) => {
    update([section, 'groups', index, field], value)
  }

  const addGroup = (section: 'capabilities' | 'skills') => {
    const groups = draft[section].groups
    update([section, 'groups'], [
      ...groups,
      { number: padNumber(groups.length + 1), title: 'New group', items: [''] },
    ])
  }

  const removeGroup = (section: 'capabilities' | 'skills', index: number) => {
    const groups = draft[section].groups.filter((_, groupIndex) => groupIndex !== index)
    update(
      [section, 'groups'],
      groups.map((group, groupIndex) => ({ ...group, number: padNumber(groupIndex + 1) })),
    )
  }

  const addPrinciple = () => {
    const principles = draft.philosophy.principles
    update(['philosophy', 'principles'], [
      ...principles,
      {
        number: padNumber(principles.length + 1),
        title: 'New principle',
        text: '',
      },
    ])
  }

  const removePrinciple = (index: number) => {
    const principles = draft.philosophy.principles.filter(
      (_, principleIndex) => principleIndex !== index,
    )
    update(
      ['philosophy', 'principles'],
      principles.map((principle, principleIndex) => ({
        ...principle,
        number: padNumber(principleIndex + 1),
      })),
    )
  }

  const applyRaw = () => {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!isRecord(parsed)) throw new Error('The top level must be a JSON object.')
      setDraft(parsed as unknown as SiteContent)
      setDirty(true)
      setRawNote('Applied. Review the form and save.')
    } catch (parseError) {
      setRawNote(parseError instanceof Error ? parseError.message : 'Invalid JSON.')
    }
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || saving) return

    setError('')
    setMessage('')

    if (!draft.name.trim()) {
      setError('The site name cannot be empty.')
      return
    }
    if (!EMAIL_PATTERN.test(draft.links.email.trim())) {
      setError('The contact email is not valid.')
      return
    }
    if (!safeExternalUrl(draft.links.github)) {
      setError('The GitHub link must start with http:// or https://')
      return
    }
    if (!safeExternalUrl(draft.links.linkedin)) {
      setError('The LinkedIn link must start with http:// or https://')
      return
    }

    setSaving(true)
    try {
      const cleaned = cleanValue(draft) as SiteContent
      const { error: saveError } = await supabase
        .from('site_content')
        .upsert({ id: 'main', content: cleaned }, { onConflict: 'id' })

      if (saveError) throw new Error(saveError.message)

      setDraft(cleaned)
      setDirty(false)
      setMessage('Saved. The public site will show this after a refresh.')
      onSaved()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save the content.')
    } finally {
      setSaving(false)
    }
  }

  const renderGroups = (section: 'capabilities' | 'skills') => {
    const groups = draft[section].groups

    return (
      <>
        <label className="afield afield--wide">
          <span>SECTION NOTE</span>
          <textarea
            className="ainput"
            rows={2}
            value={draft[section].note}
            onChange={(event) => update([section, 'note'], event.target.value)}
          />
        </label>

        {groups.map((group, index) => (
          <div className="admin-subcard" key={`${section}-${index}`}>
            <div className="admin-subcard__head">
              <strong>{padNumber(index + 1)}</strong>
              <button
                type="button"
                className="admin-small admin-small--danger"
                onClick={() => removeGroup(section, index)}
              >
                REMOVE
              </button>
            </div>

            <div className="admin-grid">
              <label className="afield">
                <span>NUMBER</span>
                <input
                  className="ainput"
                  value={group.number}
                  onChange={(event) => updateGroup(section, index, 'number', event.target.value)}
                />
              </label>

              <label className="afield">
                <span>TITLE</span>
                <input
                  className="ainput"
                  value={group.title}
                  onChange={(event) => updateGroup(section, index, 'title', event.target.value)}
                />
              </label>

              <label className="afield afield--wide">
                <span>ITEMS <i>ONE PER LINE</i></span>
                <Lines
                  value={group.items}
                  rows={5}
                  onChange={(next) => updateGroup(section, index, 'items', next)}
                />
              </label>
            </div>
          </div>
        ))}

        <button type="button" className="admin-small" onClick={() => addGroup(section)}>
          ＋ ADD GROUP
        </button>
      </>
    )
  }

  return (
    <form className="admin-editor" onSubmit={save}>
      <div className="admin-heading">
        <p className="admin-kicker">SITE CONTENT</p>
        <h1>Words &amp; structure.</h1>
        <p className="admin-lede">
          Edit the copy shown across the homepage. Use one item per line for lists. Nothing is
          published until you press save.
        </p>
      </div>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Identity &amp; hero</h2>
          <span>01</span>
        </div>
        <div className="admin-grid">
          <label className="afield">
            <span>NAME</span>
            <input
              className="ainput"
              value={draft.name}
              onChange={(event) => update(['name'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>SHORT MARK <i>HUD</i></span>
            <input
              className="ainput"
              value={draft.shortName}
              onChange={(event) => update(['shortName'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>HERO INDEX LABEL</span>
            <input
              className="ainput"
              value={draft.hero.index}
              onChange={(event) => update(['hero', 'index'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>HERO SUPPORT LINE</span>
            <textarea
              className="ainput"
              rows={2}
              value={draft.hero.support}
              onChange={(event) => update(['hero', 'support'], event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>About</h2>
          <span>02</span>
        </div>
        <div className="admin-grid">
          <label className="afield">
            <span>TITLE LINE 1</span>
            <input
              className="ainput"
              value={draft.about.titleTop}
              onChange={(event) => update(['about', 'titleTop'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>TITLE LINE 2</span>
            <input
              className="ainput"
              value={draft.about.titleBottom}
              onChange={(event) => update(['about', 'titleBottom'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>LEAD SENTENCE</span>
            <textarea
              className="ainput"
              rows={2}
              value={draft.about.lead}
              onChange={(event) => update(['about', 'lead'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>PARAGRAPHS <i>ONE PER LINE</i></span>
            <Lines
              value={draft.about.paragraphs}
              rows={5}
              onChange={(next) => update(['about', 'paragraphs'], next)}
            />
          </label>
          <label className="afield">
            <span>FROM</span>
            <input
              className="ainput"
              value={draft.about.profile.from}
              onChange={(event) => update(['about', 'profile', 'from'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>AGE</span>
            <input
              className="ainput"
              value={draft.about.profile.age}
              onChange={(event) => update(['about', 'profile', 'age'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>EDUCATION</span>
            <input
              className="ainput"
              value={draft.about.profile.education}
              onChange={(event) => update(['about', 'profile', 'education'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>LANGUAGES</span>
            <input
              className="ainput"
              value={draft.about.profile.languages}
              onChange={(event) => update(['about', 'profile', 'languages'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>AREAS OF PRACTICE <i>ONE PER LINE</i></span>
            <Lines
              value={draft.about.interests}
              rows={5}
              onChange={(next) => update(['about', 'interests'], next)}
            />
          </label>
          <label className="afield afield--wide">
            <span>CURRENTLY EXPLORING <i>ONE PER LINE</i></span>
            <Lines
              value={draft.about.now}
              rows={4}
              onChange={(next) => update(['about', 'now'], next)}
            />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Capabilities</h2>
          <span>02 / 03</span>
        </div>
        {renderGroups('capabilities')}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Skills &amp; tools</h2>
          <span>03</span>
        </div>
        {renderGroups('skills')}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Philosophy</h2>
          <span>05</span>
        </div>
        <div className="admin-grid">
          <label className="afield">
            <span>TITLE LINE 1</span>
            <input
              className="ainput"
              value={draft.philosophy.titleTop}
              onChange={(event) => update(['philosophy', 'titleTop'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>TITLE LINE 2</span>
            <input
              className="ainput"
              value={draft.philosophy.titleBottom}
              onChange={(event) => update(['philosophy', 'titleBottom'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>PARAGRAPHS <i>ONE PER LINE</i></span>
            <Lines
              value={draft.philosophy.paragraphs}
              rows={4}
              onChange={(next) => update(['philosophy', 'paragraphs'], next)}
            />
          </label>
        </div>

        <div className="admin-gallery-head">
          <h3>Principles</h3>
          <button type="button" className="admin-small" onClick={addPrinciple}>
            ＋ ADD PRINCIPLE
          </button>
        </div>

        {draft.philosophy.principles.map((principle, index) => (
          <div className="admin-subcard" key={`principle-${index}`}>
            <div className="admin-subcard__head">
              <strong>{padNumber(index + 1)}</strong>
              <button
                type="button"
                className="admin-small admin-small--danger"
                onClick={() => removePrinciple(index)}
              >
                REMOVE
              </button>
            </div>
            <div className="admin-grid">
              <label className="afield">
                <span>NUMBER</span>
                <input
                  className="ainput"
                  value={principle.number}
                  onChange={(event) =>
                    update(['philosophy', 'principles', index, 'number'], event.target.value)
                  }
                />
              </label>
              <label className="afield">
                <span>TITLE</span>
                <input
                  className="ainput"
                  value={principle.title}
                  onChange={(event) =>
                    update(['philosophy', 'principles', index, 'title'], event.target.value)
                  }
                />
              </label>
              <label className="afield afield--wide">
                <span>TEXT</span>
                <textarea
                  className="ainput"
                  rows={2}
                  value={principle.text}
                  onChange={(event) =>
                    update(['philosophy', 'principles', index, 'text'], event.target.value)
                  }
                />
              </label>
            </div>
          </div>
        ))}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Contact</h2>
          <span>06</span>
        </div>
        <div className="admin-grid">
          <label className="afield">
            <span>TITLE LINE 1</span>
            <input
              className="ainput"
              value={draft.contact.titleTop}
              onChange={(event) => update(['contact', 'titleTop'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>TITLE LINE 2</span>
            <input
              className="ainput"
              value={draft.contact.titleBottom}
              onChange={(event) => update(['contact', 'titleBottom'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>CONTACT TEXT</span>
            <textarea
              className="ainput"
              rows={2}
              value={draft.contact.text}
              onChange={(event) => update(['contact', 'text'], event.target.value)}
            />
          </label>
          <label className="afield afield--wide">
            <span>EMAIL</span>
            <input
              className="ainput"
              type="email"
              value={draft.links.email}
              onChange={(event) => update(['links', 'email'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>GITHUB URL</span>
            <input
              className="ainput"
              type="url"
              value={draft.links.github}
              onChange={(event) => update(['links', 'github'], event.target.value)}
            />
          </label>
          <label className="afield">
            <span>LINKEDIN URL</span>
            <input
              className="ainput"
              type="url"
              value={draft.links.linkedin}
              onChange={(event) => update(['links', 'linkedin'], event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Advanced JSON</h2>
          <span>OPTIONAL</span>
        </div>
        <p className="admin-copy">
          For fields not exposed above. Load the current object, edit it, then apply and save.
        </p>
        <div className="admin-raw">
          <button
            type="button"
            className="admin-small"
            onClick={() => {
              setRaw(JSON.stringify(draft, null, 2))
              setRawNote('')
            }}
          >
            LOAD CURRENT JSON
          </button>
          <button type="button" className="admin-small" onClick={applyRaw} disabled={!raw.trim()}>
            APPLY JSON
          </button>
          <textarea
            className="ainput admin-raw__area"
            rows={10}
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            spellCheck={false}
          />
          <p className={`admin-status${rawNote && !rawNote.startsWith('Applied') ? ' is-error' : ''}`}>
            {rawNote}
          </p>
        </div>
      </section>

      <div className="admin-savebar">
        <p className={`admin-status${error ? ' is-error' : ''}`} role="status" aria-live="polite">
          {error || message || (dirty ? 'Unsaved changes.' : '')}
        </p>
        <div className="admin-savebar__actions">
          <button
            type="button"
            className="admin-small"
            onClick={() => {
              setDraft(cloneContent(content))
              setDirty(false)
              setError('')
              setMessage('Reverted to the last saved version.')
            }}
          >
            RESET
          </button>
          <button type="submit" className="admin-button" disabled={saving || !dirty}>
            {saving ? 'SAVING…' : 'SAVE CONTENT'}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </form>
  )
}

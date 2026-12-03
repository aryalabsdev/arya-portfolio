import { useState, type ChangeEvent, type FormEvent } from 'react'
import { statusText } from '../content/projects'
import { PROJECT_STATUSES, slugify } from '../lib/types'
import type { ProjectRow } from '../lib/types'
import { supabase } from '../lib/supabase'
import {
  formToPayload,
  rowToForm,
  type ProjectFormState,
} from './projectForm'

interface ProjectEditorProps {
  row: ProjectRow | null
  defaultOrder: number
  onSaved: () => void
  onCancel: () => void
}

const RASTER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export function ProjectEditor({ row, defaultOrder, onSaved, onCancel }: ProjectEditorProps) {
  const [form, setForm] = useState<ProjectFormState>(() => rowToForm(row, defaultOrder))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState('')

  const update = <K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const setGalleryImage = (index: number, patch: Partial<ProjectFormState['gallery'][number]>) => {
    setForm((current) => ({
      ...current,
      gallery: current.gallery.map((image, imageIndex) =>
        imageIndex === index ? { ...image, ...patch } : image,
      ),
    }))
  }

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    setForm((current) => {
      const next = [...current.gallery]
      const target = index + direction
      if (target < 0 || target >= next.length) return current
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...current, gallery: next }
    })
  }

  const removeGalleryImage = (index: number) => {
    setForm((current) => ({
      ...current,
      gallery: current.gallery.filter((_, imageIndex) => imageIndex !== index),
    }))
  }

  const uploadImage = async (file: File, prefix: string): Promise<string> => {
    if (!supabase) throw new Error('Supabase is not configured.')
    if (!RASTER_TYPES.includes(file.type)) {
      throw new Error('Use a JPEG, PNG, WebP, AVIF or GIF image.')
    }
    if (file.size > 5 * 1024 * 1024) throw new Error('Images must be smaller than 5 MB.')

    const folder = (form.slug || form.title || 'project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project'
    const cleanName =
      file.name
        .toLowerCase()
        .replace(/[^a-z0-9.]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'image'
    const path = `${folder}/${prefix}-${Date.now()}-${cleanName}`

    const { error: uploadError } = await supabase.storage
      .from('project-media')
      .upload(path, file, { contentType: file.type, upsert: false })

    if (uploadError) throw new Error(uploadError.message)

    const { data } = supabase.storage.from('project-media').getPublicUrl(path)
    if (!data.publicUrl) throw new Error('Could not create a public image URL.')
    return data.publicUrl
  }

  const onThumbnail = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploading('thumbnail')
    setError('')
    try {
      const url = await uploadImage(file, 'cover')
      update('thumbnailUrl', url)
    } catch (uploadError) {
      setError(messageOf(uploadError))
    } finally {
      setUploading('')
    }
  }

  const onGallery = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return

    setUploading('gallery')
    setError('')
    try {
      const urls: string[] = []
      for (const file of files) {
        urls.push(await uploadImage(file, 'gallery'))
      }
      setForm((current) => ({
        ...current,
        gallery: [
          ...current.gallery,
          ...urls.map((src) => ({ src, alt: '', caption: '' })),
        ],
      }))
    } catch (uploadError) {
      setError(messageOf(uploadError))
    } finally {
      setUploading('')
    }
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || saving) return

    setSaving(true)
    setError('')

    try {
      const payload = formToPayload(form)
      if (row) {
        const { error: saveError } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', row.id)
        if (saveError) throw new Error(saveError.message)
      } else {
        const { error: saveError } = await supabase.from('projects').insert(payload)
        if (saveError) throw new Error(saveError.message)
      }
      onSaved()
    } catch (saveError) {
      setError(messageOf(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-editor" onSubmit={save}>
      <div className="admin-heading admin-heading--row">
        <div>
          <p className="admin-kicker">PROJECTS / {row ? 'EDIT' : 'NEW'}</p>
          <h1>{row ? form.title || 'Untitled project' : 'New project.'}</h1>
        </div>
        <button type="button" className="admin-small" onClick={onCancel}>
          ← BACK TO LIST
        </button>
      </div>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Basics</h2>
          <span>PUBLIC LABELS</span>
        </div>

        <div className="admin-grid">
          <label className="afield afield--wide">
            <span>TITLE</span>
            <input
              className="ainput"
              required
              value={form.title}
              onChange={(event) =>
                setForm((current) => {
                  const autoSlug =
                    !row && (!current.slug || current.slug === slugify(current.title))
                  const title = event.target.value
                  return {
                    ...current,
                    title,
                    slug: autoSlug ? slugify(title) : current.slug,
                  }
                })
              }
            />
          </label>

          <label className="afield">
            <span>SLUG <i>URL SAFE</i></span>
            <input
              className="ainput"
              value={form.slug}
              onChange={(event) => update('slug', event.target.value)}
              placeholder="netflix-ui-clone"
            />
          </label>

          <label className="afield">
            <span>CATEGORY</span>
            <input
              className="ainput"
              value={form.category}
              onChange={(event) => update('category', event.target.value)}
              placeholder="Frontend study"
            />
          </label>

          <label className="afield">
            <span>STATUS</span>
            <select
              className="ainput"
              value={form.status}
              onChange={(event) =>
                setForm((current) => {
                  const next = event.target.value as ProjectFormState['status']
                  const autoLabel =
                    !current.statusLabel || current.statusLabel === statusText[current.status]
                  return {
                    ...current,
                    status: next,
                    statusLabel: autoLabel ? statusText[next] : current.statusLabel,
                  }
                })
              }
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusText[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="afield">
            <span>STATUS LABEL <i>OPTIONAL</i></span>
            <input
              className="ainput"
              value={form.statusLabel}
              onChange={(event) => update('statusLabel', event.target.value)}
              placeholder="Learning project · Completed"
            />
          </label>

          <label className="afield afield--wide">
            <span>SHORT DESCRIPTION</span>
            <textarea
              className="ainput"
              rows={2}
              value={form.shortDescription}
              onChange={(event) => update('shortDescription', event.target.value)}
            />
          </label>

          <label className="afield afield--wide">
            <span>FULL DESCRIPTION</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.fullDescription}
              onChange={(event) => update('fullDescription', event.target.value)}
            />
          </label>

          <label className="afield">
            <span>LIVE URL <i>OPTIONAL</i></span>
            <input
              className="ainput"
              type="url"
              value={form.liveUrl}
              onChange={(event) => update('liveUrl', event.target.value)}
              placeholder="https://example.com"
            />
          </label>

          <label className="afield">
            <span>GITHUB URL <i>OPTIONAL</i></span>
            <input
              className="ainput"
              type="url"
              value={form.githubUrl}
              onChange={(event) => update('githubUrl', event.target.value)}
              placeholder="https://github.com/…"
            />
          </label>

          <label className="afield afield--wide">
            <span>TECHNOLOGIES <i>ONE PER LINE OR COMMA</i></span>
            <textarea
              className="ainput"
              rows={3}
              value={form.technologies}
              onChange={(event) => update('technologies', event.target.value)}
            />
          </label>

          <label className="afield">
            <span>ORDER</span>
            <input
              className="ainput"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(event) => update('sortOrder', event.target.value)}
            />
          </label>

          <label className="afield">
            <span>COMPLETION DATE <i>OPTIONAL</i></span>
            <input
              className="ainput"
              value={form.completionDate}
              onChange={(event) => update('completionDate', event.target.value)}
              placeholder="2025"
            />
          </label>

          <label className="acheck">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => update('published', event.target.checked)}
            />
            <span>VISIBLE ON THE SITE</span>
          </label>

          <label className="acheck">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update('featured', event.target.checked)}
            />
            <span>FEATURED</span>
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Images</h2>
          <span>STORAGE / 5 MB MAX</span>
        </div>

        <div className="admin-grid">
          <div className="afield afield--wide">
            <span>COVER IMAGE</span>            <div className="admin-image-row">
              {form.thumbnailUrl ? (
                <img className="admin-thumb" src={form.thumbnailUrl} alt="Cover preview" />
              ) : (
                <div className="admin-thumb admin-thumb--empty">NO IMAGE</div>
              )}
              <div className="admin-image-row__body">
                <input
                  className="ainput"
                  value={form.thumbnailUrl}
                  onChange={(event) => update('thumbnailUrl', event.target.value)}
                  placeholder="/media/projects/… or https://…"
                />
                <label className="admin-upload">
                  {uploading === 'thumbnail' ? 'UPLOADING…' : 'UPLOAD COVER'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    onChange={onThumbnail}
                    disabled={!!uploading}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-gallery-head">
          <h3>Gallery</h3>
          <label className="admin-upload">
            {uploading === 'gallery' ? 'UPLOADING…' : 'ADD IMAGES'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              multiple
              onChange={onGallery}
              disabled={!!uploading}
            />
          </label>
        </div>

        {form.gallery.length === 0 ? (
          <p className="admin-ok">No gallery images yet.</p>
        ) : (
          <div className="admin-gallery">
            {form.gallery.map((image, index) => (
              <div className="admin-gallery__item" key={`${image.src}-${index}`}>
                <img src={image.src} alt="" />
                <div className="admin-gallery__fields">
                  <label className="afield">
                    <span>IMAGE URL</span>
                    <input
                      className="ainput"
                      value={image.src}
                      onChange={(event) =>
                        setGalleryImage(index, { src: event.target.value })
                      }
                    />
                  </label>
                  <label className="afield">
                    <span>ALT TEXT</span>
                    <input
                      className="ainput"
                      value={image.alt}
                      onChange={(event) =>
                        setGalleryImage(index, { alt: event.target.value })
                      }
                    />
                  </label>
                  <label className="afield">
                    <span>CAPTION</span>
                    <input
                      className="ainput"
                      value={image.caption}
                      onChange={(event) =>
                        setGalleryImage(index, { caption: event.target.value })
                      }
                    />
                  </label>
                </div>
                <div className="admin-gallery__actions">
                  <button
                    type="button"
                    className="admin-small"
                    onClick={() => moveGalleryImage(index, -1)}
                    disabled={index === 0}
                    aria-label="Move image up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-small"
                    onClick={() => moveGalleryImage(index, 1)}
                    disabled={index === form.gallery.length - 1}
                    aria-label="Move image down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-small admin-small--danger"
                    onClick={() => removeGalleryImage(index)}
                  >
                    REMOVE
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Case study</h2>
          <span>DIALOG CONTENT</span>
        </div>

        <div className="admin-grid">
          <label className="afield afield--wide">
            <span>OVERVIEW</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.overview}
              onChange={(event) => update('overview', event.target.value)}
            />
          </label>

          <label className="afield afield--wide">
            <span>MOTIVATION</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.motivation}
              onChange={(event) => update('motivation', event.target.value)}
            />
          </label>

          <label className="afield afield--wide">
            <span>WHAT WAS BUILT <i>ONE PER LINE</i></span>
            <textarea
              className="ainput"
              rows={4}
              value={form.whatBuilt}
              onChange={(event) => update('whatBuilt', event.target.value)}
            />
          </label>

          <label className="afield afield--wide">
            <span>VERIFIED FEATURES <i>ONE PER LINE</i></span>
            <textarea
              className="ainput"
              rows={4}
              value={form.features}
              onChange={(event) => update('features', event.target.value)}
            />
          </label>

          <label className="afield afield--wide">
            <span>CHALLENGES</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.challenges}
              onChange={(event) => update('challenges', event.target.value)}
            />
          </label>

          <label className="afield">
            <span>CURRENT STATUS</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.currentStatus}
              onChange={(event) => update('currentStatus', event.target.value)}
            />
          </label>

          <label className="afield">
            <span>FUTURE WORK</span>
            <textarea
              className="ainput"
              rows={3}
              value={form.futureWork}
              onChange={(event) => update('futureWork', event.target.value)}
            />
          </label>
        </div>
      </section>

      <div className="admin-savebar">
        <p className={`admin-status${error ? ' is-error' : ''}`} role="status" aria-live="polite">
          {error || (uploading ? 'Uploading an image…' : '')}
        </p>
        <div className="admin-savebar__actions">
          <button type="button" className="admin-small" onClick={onCancel}>
            CANCEL
          </button>
          <button type="submit" className="admin-button" disabled={saving || !!uploading}>
            {saving ? 'SAVING…' : row ? 'SAVE CHANGES' : 'CREATE PROJECT'}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </form>
  )
}

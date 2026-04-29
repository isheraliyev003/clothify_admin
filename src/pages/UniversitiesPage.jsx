import { useEffect, useState } from 'react'
import { adminFetch, publicFetch } from '../api/client.js'
import { Pencil, Plus, Trash2 } from 'lucide-react'

const emptyCreate = () => ({
  slug: '',
  name: '',
  shortDetail: '',
  image: '',
  regionSlug: '',
})

export default function UniversitiesPage() {
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(emptyCreate)
  const [editingSlug, setEditingSlug] = useState(null)
  const [editDraft, setEditDraft] = useState(null)

  const reload = () => {
    setError('')
    return adminFetch('/admin/universities')
      .then((data) => {
        if (Array.isArray(data)) setItems(data)
      })
      .catch((e) => setError(String(e.message || e)))
  }

  useEffect(() => {
    let cancelled = false
    reload()
    publicFetch('/regions')
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setRegions(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const submitCreate = (e) => {
    e.preventDefault()
    setError('')
    adminFetch('/admin/universities', {
      method: 'POST',
      body: JSON.stringify({
        slug: form.slug.trim().toLowerCase(),
        name: form.name.trim(),
        shortDetail: form.shortDetail.trim(),
        image: form.image.trim(),
        regionSlug: form.regionSlug,
      }),
    })
      .then(() => {
        setCreating(false)
        setForm(emptyCreate())
        return reload()
      })
      .catch((err) => setError(String(err.message || err)))
  }

  const startEdit = (u) => {
    setEditingSlug(u.slug)
    setEditDraft({
      name: u.name,
      shortDetail: u.shortDetail,
      image: u.image,
      regionSlug: u.region || '',
    })
  }

  const saveEdit = () => {
    if (!editingSlug || !editDraft) return
    setError('')
    adminFetch(`/admin/universities/${encodeURIComponent(editingSlug)}`, {
      method: 'PATCH',
      body: JSON.stringify(editDraft),
    })
      .then(() => {
        setEditingSlug(null)
        setEditDraft(null)
        return reload()
      })
      .catch((e) => setError(String(e.message || e)))
  }

  const remove = (slug) => {
    if (
      !window.confirm(
        `Delete university "${slug}"? This fails if storefront products reference it.`,
      )
    )
      return
    setError('')
    adminFetch(`/admin/universities/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    })
      .then(() => reload())
      .catch((e) => setError(String(e.message || e)))
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Universities</h1>
          <p className="mt-1 text-sm text-slate-600">
            Slug cannot be renamed (used in URLs and catalog). Use Regions from the catalog API as reference.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreating(!creating)
            setForm(emptyCreate())
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          {creating ? 'Close' : <><Plus className="h-4 w-4" /> Add university</>}
        </button>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {creating ? (
        <form
          onSubmit={submitCreate}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h2 className="mb-4 text-sm font-semibold text-slate-800">New university</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600">
              Slug (URL)
              <input
                required
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. tuit"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Region
              <select
                required
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                value={form.regionSlug}
                onChange={(e) => setForm((f) => ({ ...f, regionSlug: e.target.value }))}
              >
                <option value="">Select…</option>
                {regions.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
              Name
              <input
                required
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>
            <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
              Short detail
              <textarea
                required
                rows={2}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                value={form.shortDetail}
                onChange={(e) => setForm((f) => ({ ...f, shortDetail: e.target.value }))}
              />
            </label>
            <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
              Image URL
              <input
                required
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                value={form.image}
                onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Create
          </button>
        </form>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length ? (
              items.map((u) => (
                <tr key={u.slug} className="align-top hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-800">{u.slug}</td>
                  <td className="px-4 py-3">
                    {editingSlug === u.slug && editDraft ? (
                      <div className="space-y-2">
                        <input
                          className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                          value={editDraft.name}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, name: e.target.value }))
                          }
                        />
                        <textarea
                          rows={2}
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          value={editDraft.shortDetail}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, shortDetail: e.target.value }))
                          }
                        />
                        <input
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          value={editDraft.image}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, image: e.target.value }))
                          }
                        />
                        <select
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          value={editDraft.regionSlug}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, regionSlug: e.target.value }))
                          }
                        >
                          {regions.map((r) => (
                            <option key={r.slug} value={r.slug}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="rounded bg-slate-900 px-2 py-1 text-xs text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlug(null)
                              setEditDraft(null)
                            }}
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="font-medium text-slate-900">{u.name}</div>
                        <div className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {u.shortDetail}
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.regionLabel || u.region}</td>
                  <td className="px-4 py-3 text-right">
                    {editingSlug === u.slug ? null : (
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => startEdit(u)}
                          className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => remove(u.slug)}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No universities or still loading.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

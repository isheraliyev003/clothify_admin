import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminFetch, siteOrigin } from '../api/client.js'
import { ExternalLink, Plus, Pencil, Trash2 } from 'lucide-react'

export default function ProductsPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [universityFilter, setUniversityFilter] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ page: String(page), limit: '20' })
    if (universityFilter.trim()) params.set('university', universityFilter.trim().toLowerCase())
    setError('')
    adminFetch(`/admin/products?${params}`)
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((e) => {
        if (!cancelled) setError(String(e.message || e))
      })
    return () => {
      cancelled = true
    }
  }, [page, universityFilter, refreshKey])

  const site = siteOrigin()
  const totalPages = data ? Math.max(1, Math.ceil((data.total || 0) / (data.limit || 20))) : 1

  const remove = (pid, label) => {
    if (!window.confirm(`Delete product "${label}" (${pid})?`)) return
    setError('')
    adminFetch(`/admin/products/${encodeURIComponent(pid)}`, { method: 'DELETE' })
      .then(() => {
        setPage(1)
        setRefreshKey((k) => k + 1)
      })
      .catch((e) => setError(String(e.message || e)))
  }

  const onUniFilterChange = (v) => {
    setUniversityFilter(v)
    setPage(1)
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Storefront SKUs (`store_products`). Min price is derived from variants.
          </p>
        </div>
        <Link
          to="/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          New product
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="text-xs font-medium text-slate-600">
          Filter by university slug
          <input
            type="search"
            placeholder="e.g. tuit"
            value={universityFilter}
            onChange={(e) => onUniFilterChange(e.target.value)}
            className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
        </label>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {!data ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">University</th>
                  <th className="px-4 py-3">Price from</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items?.length ? (
                  data.items.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">{p.category}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {p.universitySlug}
                      </td>
                      <td className="px-4 py-3 tabular-nums">${Number(p.price).toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end items-center gap-1">
                          <Link
                            to={`/products/${p.id}`}
                            title="Edit"
                            className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <a
                            href={`${site}/collections/${p.id}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open on site"
                            className="inline-flex rounded p-1.5 text-violet-700 hover:bg-violet-50"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => remove(p.id, p.name)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No products in this range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <span>
              Page {data.page} of {totalPages} ({data.total ?? 0} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => setPage((pg) => Math.max(1, pg - 1))}
                className="rounded border border-slate-300 px-3 py-1 hover:bg-white disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={data.page >= totalPages}
                onClick={() => setPage((pg) => pg + 1)}
                className="rounded border border-slate-300 px-3 py-1 hover:bg-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

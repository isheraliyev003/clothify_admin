import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminFetch } from '../api/client.js'

export default function OrdersPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let cancelled = false
    const q = new URLSearchParams({ page: String(page), limit: '15' })
    if (status) q.set('status', status)
    adminFetch(`/admin/orders?${q}`)
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((e) => {
        if (!cancelled) setError(String(e.message || e))
      })
    return () => {
      cancelled = true
    }
  }, [page, status])

  const totalPages = data ? Math.max(1, Math.ceil((data.total || 0) / (data.limit || 15))) : 1

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Orders</h1>
        <select
          value={status}
          onChange={(e) => {
            setPage(1)
            setStatus(e.target.value)
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending_payment">pending_payment</option>
          <option value="paid">paid</option>
          <option value="cancelled">cancelled</option>
          <option value="failed">failed</option>
        </select>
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
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">USD</th>
                  <th className="px-4 py-3">Lines</th>
                  <th className="px-4 py-3">Payme</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items?.length ? (
                  data.items.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs">
                        <Link to={`/orders/${row.id}`} className="text-violet-700 hover:underline">
                          {row.id}
                        </Link>
                      </td>
                      <td className="max-w-[120px] truncate px-4 py-3 font-mono text-xs text-slate-600">
                        {row.userId}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{row.status}</span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">${Number(row.amountUsd).toFixed(2)}</td>
                      <td className="px-4 py-3 tabular-nums">{row.lineCount}</td>
                      <td className="max-w-[100px] truncate px-4 py-3 font-mono text-xs text-slate-500">
                        {row.paymeId || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No orders
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <span>
              Page {data.page} · {data.total} total
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded border border-slate-300 bg-white px-3 py-1 disabled:opacity-50"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-300 bg-white px-3 py-1 disabled:opacity-50"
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

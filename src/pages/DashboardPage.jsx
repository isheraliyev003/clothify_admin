import { useEffect, useState } from 'react'
import { adminFetch } from '../api/client.js'

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    adminFetch('/admin/stats')
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((e) => {
        if (!cancelled) setError(String(e.message || e))
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading…</p>
  }

  const o = data.ordersByStatus || {}

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Users</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{data.totalUsers}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Products</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{data.productCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Orders (all)</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{data.totalOrders}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Paid orders</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-emerald-700">{o.paid ?? 0}</p>
        </div>
      </div>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm font-medium text-slate-700">Orders by status</p>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2">
            <dt className="text-slate-600">pending_payment</dt>
            <dd className="tabular-nums font-medium">{o.pending_payment ?? 0}</dd>
          </div>
          <div className="flex justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2">
            <dt className="text-slate-600">paid</dt>
            <dd className="tabular-nums font-medium">{o.paid ?? 0}</dd>
          </div>
          <div className="flex justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2">
            <dt className="text-slate-600">cancelled</dt>
            <dd className="tabular-nums font-medium">{o.cancelled ?? 0}</dd>
          </div>
          <div className="flex justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2">
            <dt className="text-slate-600">failed</dt>
            <dd className="tabular-nums font-medium">{o.failed ?? 0}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

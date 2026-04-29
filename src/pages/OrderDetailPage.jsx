import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { adminFetch } from '../api/client.js'
import { ArrowLeft } from 'lucide-react'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return undefined
    let cancelled = false
    adminFetch(`/admin/orders/${encodeURIComponent(id)}`)
      .then((d) => {
        if (!cancelled) setOrder(d)
      })
      .catch((e) => {
        if (!cancelled) setError(String(e.message || e))
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (error) {
    return (
      <div>
        <Link to="/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-violet-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Orders
        </Link>
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  if (!order) {
    return <p className="text-sm text-slate-500">Loading…</p>
  }

  return (
    <div>
      <Link to="/orders" className="mb-6 inline-flex items-center gap-1 text-sm text-violet-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>
      <h1 className="mb-2 font-mono text-lg text-slate-900">{order.id}</h1>
      <div className="mb-6 flex flex-wrap gap-3 text-sm text-slate-600">
        <span>
          Status:{' '}
          <strong className="text-slate-900">{order.status}</strong>
        </span>
        <span>User: {order.userId}</span>
        <span>
          Amount: ${Number(order.amountUsd).toFixed(2)} / {order.amountTiyin} tiyin
        </span>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <p className="mb-2 font-medium text-slate-700">Payme</p>
          <dl className="space-y-1 text-slate-600">
            <div>
              paymeId: <span className="font-mono text-xs">{order.paymeId || '—'}</span>
            </div>
            <div>paymeState: {order.paymeState ?? '—'}</div>
            <div>create_time: {order.paymeCreateTime ?? '—'}</div>
            <div>perform_time: {order.paymePerformTime ?? '—'}</div>
          </dl>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <p className="mb-2 font-medium text-slate-700">Timestamps</p>
          <div className="text-slate-600">
            <div>created: {order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}</div>
            <div>updated: {order.updatedAt ? new Date(order.updatedAt).toLocaleString() : '—'}</div>
          </div>
        </div>
      </div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Lines</h2>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-2">Product</th>
              <th className="px-4 py-2">Qty</th>
              <th className="px-4 py-2">Unit USD</th>
              <th className="px-4 py-2">Line USD</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(order.lines || []).map((line, i) => (
              <tr key={line.id || i}>
                <td className="px-4 py-2">
                  <div className="font-medium text-slate-900">{line.name}</div>
                  <div className="font-mono text-xs text-slate-500">{line.productId}</div>
                </td>
                <td className="px-4 py-2 tabular-nums">{line.quantity}</td>
                <td className="px-4 py-2 tabular-nums">${Number(line.unitPriceUsd).toFixed(2)}</td>
                <td className="px-4 py-2 tabular-nums">${Number(line.lineTotalUsd).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

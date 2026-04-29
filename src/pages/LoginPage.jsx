import { useState } from 'react'
import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { setAdminKey, adminFetch, clearAdminKey, getAdminKey } from '../api/client.js'
import { Lock } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const from = location.state?.from || '/dashboard'

  if (getAdminKey()) {
    return <Navigate to={from} replace />
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const trimmed = key.trim()
    if (!trimmed) {
      setError('Enter the admin API key.')
      return
    }
    setLoading(true)
    try {
      setAdminKey(trimmed)
      await adminFetch('/admin/stats')
      navigate(from, { replace: true })
    } catch (err) {
      clearAdminKey()
      setError(err instanceof Error ? err.message : 'Invalid key or server error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-200 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Union Admin</h1>
            <p className="text-sm text-slate-500">Paste the same key as ADMIN_API_KEY on the API server.</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="api-key" className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
              API key
            </label>
            <input
              id="api-key"
              type="password"
              autoComplete="off"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none ring-slate-400/0 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15"
              placeholder="Bearer token value"
            />
          </div>
          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? 'Checking…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}

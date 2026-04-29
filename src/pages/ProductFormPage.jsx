import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminFetch } from '../api/client.js'
import { ArrowLeft } from 'lucide-react'

const DEFAULT_OPTION_GROUPS = '[]'
const DEFAULT_VARIANTS = `[
  {
    "selection": {},
    "price": 29.99,
    "images": ["https://picsum.photos/seed/newp/640/800"],
    "image": "https://picsum.photos/seed/newp/640/800"
  }
]`

export default function ProductFormPage() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()
  const [universities, setUniversities] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!isNew)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [tag, setTag] = useState('')
  const [universitySlug, setUniversitySlug] = useState('')
  const [featuredScore, setFeaturedScore] = useState('0')
  const [optionGroupsText, setOptionGroupsText] = useState(DEFAULT_OPTION_GROUPS)
  const [variantsText, setVariantsText] = useState(DEFAULT_VARIANTS)

  useEffect(() => {
    let cancelled = false
    adminFetch('/admin/universities')
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setUniversities(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (isNew) return
    let cancelled = false
    setLoading(true)
    setError('')
    adminFetch(`/admin/products/${encodeURIComponent(id)}`)
      .then((p) => {
        if (cancelled) return
        setName(p.name || '')
        setCategory(p.category || '')
        setTag(p.tag || '')
        setUniversitySlug(p.universitySlug || '')
        setFeaturedScore(String(p.featuredScore ?? 0))
        setOptionGroupsText(
          JSON.stringify(p.optionGroups ?? [], null, 2),
        )
        setVariantsText(
          JSON.stringify(
            (p.variants || []).map((v) => ({
              selection: v.selection || {},
              price: v.price,
              images: v.images || [],
              image: v.image || '',
            })),
            null,
            2,
          ),
        )
      })
      .catch((e) => setError(String(e.message || e)))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, isNew])

  const parseJsonFields = () => {
    let optionGroups
    let variants
    try {
      optionGroups = JSON.parse(optionGroupsText)
    } catch {
      throw new Error('Option groups JSON is invalid.')
    }
    try {
      variants = JSON.parse(variantsText)
    } catch {
      throw new Error('Variants JSON is invalid.')
    }
    if (!Array.isArray(variants) || variants.length < 1) {
      throw new Error('Variants must be a non-empty JSON array.')
    }
    return { optionGroups, variants }
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    let optionGroups
    let variants
    try {
      ;({ optionGroups, variants } = parseJsonFields())
    } catch (err) {
      setError(String(err.message || err))
      return
    }
    const body = {
      name: name.trim(),
      category: category.trim(),
      tag: tag.trim(),
      universitySlug: universitySlug.trim().toLowerCase(),
      featuredScore: Number(featuredScore) || 0,
      optionGroups,
      variants,
    }
    const req = isNew
      ? adminFetch('/admin/products', { method: 'POST', body: JSON.stringify(body) })
      : adminFetch(`/admin/products/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
    req
      .then((res) => {
        navigate(`/products/${res.id}`, { replace: true })
      })
      .catch((err) => setError(String(err.message || err)))
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Loading product…</p>
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-4">
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-sm font-medium text-violet-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Products
        </Link>
        <h1 className="text-2xl font-semibold text-slate-900">
          {isNew ? 'New product' : 'Edit product'}
        </h1>
      </div>
      <p className="mb-4 text-sm text-slate-600">
        Storefront products embed option groups and sellable bundles (variants) as structured JSON matching the
        catalog schema.
      </p>
      {error ? <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-slate-600">
            Name
            <input
              required
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Featured score
            <input
              type="number"
              step="any"
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={featuredScore}
              onChange={(e) => setFeaturedScore(e.target.value)}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Category
            <input
              required
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Tag
            <input
              required
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
            University
            <select
              required
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              value={universitySlug}
              onChange={(e) => setUniversitySlug(e.target.value)}
            >
              <option value="">Select…</option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name} ({u.slug})
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-xs font-medium text-slate-600">
          Option groups (JSON)
          <textarea
            required
            rows={6}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-xs"
            value={optionGroupsText}
            onChange={(e) => setOptionGroupsText(e.target.value)}
            spellCheck={false}
          />
        </label>
        <label className="block text-xs font-medium text-slate-600">
          Variants (JSON array)
          <textarea
            required
            rows={12}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-xs"
            value={variantsText}
            onChange={(e) => setVariantsText(e.target.value)}
            spellCheck={false}
          />
        </label>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            {isNew ? 'Create' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

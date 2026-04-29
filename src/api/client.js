const STORAGE_KEY = 'union-admin-api-key'

export function getAdminKey() {
  try {
    return sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function setAdminKey(key) {
  sessionStorage.setItem(STORAGE_KEY, key.trim())
}

export function clearAdminKey() {
  sessionStorage.removeItem(STORAGE_KEY)
}

export function apiBase() {
  const b = import.meta.env.VITE_API_URL
  return String(b || '').replace(/\/$/, '') || 'http://localhost:3000'
}

/** Base URL of the public storefront (for “open on site” links). */
export function siteOrigin() {
  const s = import.meta.env.VITE_PUBLIC_SITE_URL
  return String(s || '').replace(/\/$/, '') || 'http://localhost:5173'
}

export async function adminFetch(path, options = {}) {
  const key = getAdminKey()
  const url = `${apiBase()}${path.startsWith('/') ? path : `/${path}`}`
  const headers = {
    ...(options.method && options.method !== 'GET' ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }
  if (key) {
    headers.Authorization = `Bearer ${key}`
  }

  const res = await fetch(url, { ...options, headers })
  if (res.status === 401) {
    clearAdminKey()
    window.dispatchEvent(new CustomEvent('union-admin-auth'))
    throw new Error('Unauthorized')
  }

  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!res.ok) {
    const msg =
      data?.message ||
      (Array.isArray(data?.message) ? data.message.join(', ') : null) ||
      data?.error ||
      res.statusText
    throw new Error(msg || `HTTP ${res.status}`)
  }
  return data
}

/** Public catalog (no admin key). */
export async function publicFetch(path) {
  const url = `${apiBase()}${path.startsWith('/') ? path : `/${path}`}`
  const res = await fetch(url)
  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  if (!res.ok) {
    throw new Error(data?.message || res.statusText)
  }
  return data
}

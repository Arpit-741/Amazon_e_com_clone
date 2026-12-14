import { products as sampleProducts } from '../data/products.js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const apiUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')
const sessionKey = 'amazon-clone-auth-session'

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(sessionKey) || 'null')
  } catch {
    localStorage.removeItem(sessionKey)
    return null
  }
}

export function saveSession(session) {
  if (session?.access_token) localStorage.setItem(sessionKey, JSON.stringify(session))
  else localStorage.removeItem(sessionKey)
}

async function responseData(response) {
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.detail || body.msg || body.message || body.error_description || 'The request could not be completed.')
  }
  return body
}

export async function authRequest(path, body, accessToken) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured in frontend/.env.')
  const response = await fetch(`${supabaseUrl}/auth/v1/${path}`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
  })
  return responseData(response)
}

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  return responseData(response)
}

export function toFrontendProduct(row, fallback = null) {
  const sample = fallback || sampleProducts.find((product) => row.slug?.endsWith(product.id))
  return {
    ...sample,
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category_name || row.categories?.name || sample?.category || 'Other',
    keywords: sample?.keywords || '',
    image: row.image_url || sample?.image || '',
    price: Number(row.price),
    rating: sample?.rating || 0,
    reviewCount: sample?.reviewCount || 0,
    description: row.description || sample?.description || '',
    highlights: sample?.highlights || [],
    stock: row.stock,
    currency: row.currency || 'INR',
  }
}

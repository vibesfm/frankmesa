import { byId } from '@/lib/guides/catalog.mjs'
import { configured, services, json, sameSite } from '@/lib/guides/services.mjs'
import { checkoutParams, hash } from '@/lib/guides/orders.mjs'

// Bound repeated creation on a warm instance. Don't persist customer IP addresses.
const attempts = new Map()
function limited(headers) {
  const ip = headers.get('x-real-ip') || headers.get('x-vercel-forwarded-for')
  if (!ip) return false
  const key = hash(ip)
  const now = Date.now()
  const entry = attempts.get(key)
  if (entry && entry.until > now) return ++entry.count > 10
  if (attempts.size >= 2000) attempts.delete(attempts.keys().next().value)
  attempts.set(key, { count: 1, until: now + 60000 })
  return false
}

export async function POST(request) {
  if (!sameSite(request)) return json(null, 403)
  if (!configured()) return json(null, 503)
  if (limited(request.headers)) return json(null, 429)
  const body = await request.json().catch(() => null)
  const guide = byId(body?.id)
  if (!guide || !/^[a-f0-9-]{36}$/.test(body?.attempt || '')) return json(null, 400)
  try {
    const api = services()
    const digest = await api.currentEdition(guide)
    if (!digest) return json(null, 404)
    const session = await api.stripe.checkout.sessions.create(checkoutParams(guide, digest), {
      idempotencyKey: hash([guide.id,digest,body.attempt].join(':')),
    })
    if (!session.url || !session.livemode) throw new Error('Unavailable')
    return json({ url: session.url })
  } catch {
    console.error('Guide checkout unavailable', guide.id)
    return json(null, 503)
  }
}

import { createHash } from 'node:crypto'
import { amount, brand, byId, collection, isDigest, origin } from './catalog.mjs'

export const hash = value => createHash('sha256').update(value).digest('hex')
export const orderPath = token => 'orders/' + hash(token) + '.json'
export const lifetime = 7 * 24 * 60 * 60
const icon = { type: 'url', url: brand }

export function checkoutParams(guide, digest) {
  if (!isDigest(digest)) throw new Error('Unreleased guide')
  return {
    mode: 'payment',
    integration_identifier: 'frankmesa_guides_krwjsmza',
    line_items: [{ price: guide.price, quantity: 1 }],
    adaptive_pricing: { enabled: false },
    branding_settings: { icon, logo: icon },
    metadata: { collection, guide: guide.id, digest },
    success_url: origin + '/guides/download#session={CHECKOUT_SESSION_ID}',
    cancel_url: origin + '/guides#' + guide.id,
  }
}

// Authorize against Stripe's canonical session, never a redirect or a browser-supplied product.
export function paidGuide(session) {
  const m = session.metadata
  const guide = byId(m?.guide)
  const items = session.line_items
  const line = items?.data?.[0]
  if (!guide || m.collection !== collection || !isDigest(m.digest) ||
      session.mode !== 'payment' || session.status !== 'complete' || session.payment_status !== 'paid' ||
      session.currency !== 'usd' || session.amount_total !== amount || session.amount_subtotal !== amount ||
      items?.has_more || items?.data?.length !== 1 || line.quantity !== 1 ||
      line.price?.id !== guide.price || line.price?.product !== guide.product) return null
  return guide
}

export async function fulfill(event, services) {
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded',
        'checkout.session.async_payment_failed'].includes(event.type)) return
  const incoming = event.data.object
  if (incoming.metadata?.collection !== collection || event.livemode !== services.live) return
  if (event.type === 'checkout.session.async_payment_failed' || incoming.payment_status !== 'paid') return
  const token = hash(incoming.id)
  const path = orderPath(token)
  const previous = await services.read(path)
  if (previous?.sent) return
  const session = await services.session(incoming.id)
  const guide = paidGuide(session)
  if (!guide || session.id !== incoming.id || session.livemode !== services.live) throw new Error('Invalid paid order')
  const email = session.customer_details?.email
  if (!email) throw new Error('Missing delivery address')
  const order = previous || {
    session: session.id, id: guide.id, digest: session.metadata.digest,
    expires: event.created + lifetime,
  }
  if (!previous) await services.write(path, order)
  // A retry after an email timeout reuses the same provider idempotency key.
  await services.send(email, guide, token)
  await services.write(path, { ...order, sent: true })
}

export async function access(token, services) {
  if (!isDigest(token)) return null
  const order = await services.read(orderPath(token))
  if (!order || !Number.isSafeInteger(order.expires) || order.expires <= Date.now()/1000 ||
      hash(order.session) !== token) return null
  const session = await services.session(order.session, true)
  const guide = paidGuide(session)
  const charge = session.payment_intent?.latest_charge
  if (!guide || session.livemode !== services.live || guide.id !== order.id ||
      session.metadata.digest !== order.digest || !charge?.paid || charge.disputed ||
      charge.refunded || charge.amount_refunded !== 0) return null
  return { guide, digest: order.digest }
}

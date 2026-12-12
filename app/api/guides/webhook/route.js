import Stripe from 'stripe'
import { fulfill } from '../../../../lib/guides/orders.mjs'
import { configured, json, services } from '../../../../lib/guides/services.mjs'
import { collection } from '../../../../lib/guides/catalog.mjs'

export async function POST(request) {
  const signature = request.headers.get('stripe-signature')
  const secret = process.env.GUIDES_WEBHOOK_SECRET
  if (!signature || !secret) return json(null, 400)
  let event
  try {
    event = Stripe.webhooks.constructEvent(await request.text(), signature, secret)
  } catch { return json(null, 400) }
  if (event.data.object.metadata?.collection !== collection) return json({ received: true })
  if (!configured()) return json(null, 503)
  try {
    await fulfill(event, services())
    return json({ received: true })
  } catch {
    console.error('Guide fulfillment failed', event.id)
    return json(null, 500)
  }
}

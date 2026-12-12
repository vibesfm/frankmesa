import Stripe from 'stripe'
import { origin } from './catalog.mjs'
import { hash } from './orders.mjs'
import * as store from './store.mjs'

export function configured() {
  return Boolean(process.env.GUIDES_STRIPE_KEY?.startsWith('rk_live_') &&
    process.env.GUIDES_WEBHOOK_SECRET?.startsWith('whsec_') &&
    process.env.GUIDES_RESEND_KEY?.startsWith('re_') && process.env.BLOB_READ_WRITE_TOKEN &&
    process.env.VERCEL_ENV === 'production')
}

export function services() {
  const stripe = new Stripe(process.env.GUIDES_STRIPE_KEY, { maxNetworkRetries: 2 })
  return {
    ...store,
    live: true,
    stripe,
    session: (id, verifyCharge = false) => stripe.checkout.sessions.retrieve(id, {
      expand: verifyCharge ? ['line_items', 'payment_intent.latest_charge'] : ['line_items'],
    }),
    send: async (email, guide, token) => {
      const link = origin + '/guides/download#key=' + token
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + process.env.GUIDES_RESEND_KEY,
          'Content-Type': 'application/json',
          'Idempotency-Key': 'guide-' + hash(token),
        },
        body: JSON.stringify({
          from: 'Frank Mesa <guides@franklyaf.com>',
          reply_to: 'frank@franklyaf.com',
          to: [email], subject: 'Your PDF from Frank Mesa — ' + guide.title,
          text: ['Thanks for purchasing ' + guide.title, '', 'Download your PDF within seven days using this private link.', link, '', 'If you need help, reply to this email.', '', 'Frank Mesa', 'Frankly, LLC'].join('\n'),
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw new Error('Email delivery failed')
    },
  }
}

export const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}
export const json = (body, status = 200) => Response.json(body, { status, headers })
export function sameSite(request) {
  return request.headers.get('origin') === origin && request.headers.get('content-type') === 'application/json'
}

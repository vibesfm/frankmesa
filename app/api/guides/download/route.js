import { configured, headers, json, services, sameSite } from '@/lib/guides/services.mjs'
import { access } from '@/lib/guides/orders.mjs'

export async function POST(request) {
  if (!sameSite(request)) return json(null, 403)
  if (!configured()) return json(null, 503)
  const body = await request.json().catch(() => null)
  try {
    const api = services()
    const order = await access(body?.key, api)
    if (!order) return json(null, 404)
    if (body.check === true) return json({ title: order.guide.title, file: order.guide.file })
    return new Response(await api.openPdf(order.guide, order.digest), { headers: {
      ...headers, 'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="' + order.guide.file + '"',
    } })
  } catch { return json(null, 503) }
}

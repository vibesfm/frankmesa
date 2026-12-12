import { available } from '@/lib/guides/store.mjs'
import { configured, json } from '@/lib/guides/services.mjs'

export const dynamic = 'force-dynamic'
export async function GET() {
  if (!configured()) return json([])
  try { return json(await available()) } catch { return json([], 503) }
}

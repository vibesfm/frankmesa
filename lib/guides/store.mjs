import { get, list, put } from '@vercel/blob'
import { guides, marker, edition, isDigest } from './catalog.mjs'

const options = { access: 'private', useCache: false }
export async function read(path) {
  const object = await get(path, options)
  if (!object) return null
  if (object.statusCode !== 200) throw new Error('Storage unavailable')
  return new Response(object.stream).json()
}

export async function write(path, data) {
  return put(path, JSON.stringify(data), {
    access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
  })
}

export async function available() {
  const { blobs } = await list({ prefix: 'released/' })
  const paths = new Set(blobs.map(b => b.pathname))
  return guides.filter(g => paths.has(marker(g))).map(g => g.id)
}

export async function currentEdition(guide) {
  const release = await read(marker(guide))
  if (!isDigest(release?.digest)) return null
  const pdf = await get(edition(guide, release.digest), options)
  if (!pdf?.stream) return null
  await pdf.stream.cancel()
  return pdf.blob.contentType === 'application/pdf' ? release.digest : null
}

export async function openPdf(guide, digest) {
  const pdf = await get(edition(guide, digest), { access: 'private' })
  if (!pdf?.stream || pdf.blob.contentType !== 'application/pdf') throw new Error('PDF unavailable')
  return pdf.stream
}

// Run through Vercel's env runner. PDFs stay outside the source tree.
import { readFile, realpath } from 'node:fs/promises'
import { basename, resolve, relative, isAbsolute } from 'node:path'
import { put, get, del } from '@vercel/blob'
import { guides, edition, marker } from '../lib/guides/catalog.mjs'
import { hash } from '../lib/guides/orders.mjs'
import { available, write, currentEdition } from '../lib/guides/store.mjs'

const [action, path] = process.argv.slice(2)
if (action !== 'check') {
  const project = JSON.parse(await readFile('.vercel/project.json', 'utf8'))
  if (project.projectName !== 'v0-personal-website-build' || !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('Use the linked Frank Mesa project and vercel env run -e production.')
  }
}
const guide = guides.find(g => g.file === basename(path || ''))
if (action === 'list') {
  const released = await available()
  for (const g of guides) console.log(released.includes(g.id) ? 'Released' : 'Held', g.file)
} else if (!guide || !['check','release','hold'].includes(action)) {
  throw new Error('Use list, check <PDF path>, release <PDF path> or hold <PDF filename>.')
} else if (action === 'hold') {
  await del(marker(guide))
  console.log('New checkouts stopped for', guide.title)
} else {
  const rel = relative(resolve('.'), await realpath(path))
  if (!isAbsolute(rel) && !rel.startsWith('..')) throw new Error('Keep paid files outside the repository.')
  const data = await readFile(path)
  if (data.subarray(0,5).toString() !== '%PDF-' || !data.subarray(-2048).includes('%%EOF')) {
    throw new Error('Incomplete or invalid PDF')
  }
  const digest = hash(data)
  console.log(guide.title, guide.file, data.length, 'bytes', digest)
  if (action === 'release') {
    const key = edition(guide, digest)
    const existing = await get(key, { access: 'private', useCache: false })
    if (!existing) {
      await put(key, data, { access: 'private', addRandomSuffix: false, contentType: 'application/pdf' })
    }
    const stored = existing || await get(key, { access: 'private', useCache: false })
    if (!stored?.stream || stored.blob.contentType !== 'application/pdf' ||
        hash(Buffer.from(await new Response(stored.stream).arrayBuffer())) !== digest) {
      throw new Error('Private upload verification failed. Release unchanged.')
    }
    await write(marker(guide), { digest })
    if (await currentEdition(guide) !== digest) throw new Error('Could not verify published edition')
    console.log('Published', guide.title)
  }
}

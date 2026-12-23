import {
  get,
  head,
  put,
  BlobPreconditionFailedError,
  BlobNotFoundError,
} from '@vercel/blob'
import { empty, processRequest } from './access.js'
const file = 'hostel/records-v1.json'

export async function transact(body, token, ip, store = { get, head, put }) {
  if (body.op === 'session' && !token) return { data: { role: 'guest' } }
  for (let attempt = 0; attempt < 3; attempt++) {
    // Get the canonical object version BEFORE reading the body. A change
    // between these requests will invalidate the conditional write.
    let version
    if (body.op !== 'session') {
      try {
        const info = await store.head(file)
        version = info.etag
        if (!version) throw Error('Missing storage version')
      } catch (error) {
        if (!(error instanceof BlobNotFoundError)) throw error
      }
    }
    const result = await store.get(file, {
      access: 'private',
      useCache: false,
      headers: { 'Accept-Encoding': 'identity' },
    })
    if (body.op !== 'session' && Boolean(result) !== Boolean(version)) continue
    const db = result ? await new Response(result.stream).json() : empty()
    const out = await processRequest(db, structuredClone(body), token, ip)
    if (!out.write) return out
    try {
      await store.put(file, JSON.stringify(db), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'application/json',
        ...(version
          ? { allowOverwrite: true, ifMatch: version }
          : { allowOverwrite: false }),
      })
      return out
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError)) throw error
      // Reload and rerun all permission checks, including the owner revision.
    }
  }
  return {
    status: 409,
    data: { error: 'Records changed while saving. Refresh and try again.' },
  }
}

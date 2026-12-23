import { get, put } from '@vercel/blob'
import { empty, processRequest, lifetime } from '../server/access.js'
const file = 'hostel/records-v1.json'
const origin = 'https://royalhostel-seven.vercel.app'
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers.host !== new URL(origin).host ||
    !/^application\/json(;|$)/i.test(req.headers['content-type'] || '')
  )
    return res.status(403).json({ error: 'Use the official hostel website.' })
  if (!req.body || JSON.stringify(req.body).length > 5000)
    return res.status(400).json({ error: 'Invalid form.' })
  const token =
    req.headers.cookie?.match(
      /(?:^|;\s*)__Host-royal=([a-f0-9]{64})(?:;|$)/,
    )?.[1] || ''
  const ip = (
    req.headers['x-real-ip'] ||
    req.headers['x-forwarded-for'] ||
    'unknown'
  ).split(',')[0]
  let phase = 'read'
  try {
    const result = await get(file, { access: 'private', useCache: false })
    phase = "decode"
    const db = result ? await new Response(result.stream).json() : empty()
    if (!result && req.body.op === 'session') {
      await put(file, JSON.stringify(db), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: 'application/json',
      })
    }
    phase = "account"
    const out = await processRequest(db, req.body, token, ip)
    if (out.write) {
      phase = "write"
      await put(file, JSON.stringify(db), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'application/json',
        ...(result
          ? { allowOverwrite: true, ifMatch: result.blob.etag }
          : { allowOverwrite: false }),
      })
    }
    phase = "session-response"
    if (out.cookie !== undefined)
      res.setHeader(
        'Set-Cookie',
        '__Host-royal=' +
          out.cookie +
          '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' +
          (out.cookie ? lifetime : 0),
      )
    return res.status(out.status || 200).json(out.data)
  } catch (e) {
    if (e.status && [400, 401, 403, 409, 429].includes(e.status))
      return res.status(e.status).json({ error: e.message })
    if (e.name === 'BlobPreconditionFailedError')
      return res
        .status(409)
        .json({ error: 'Records changed. Refresh and try again.' })
    const reason = String(e.message || '')
    const categories = [
      /rate limit|too many requests/i, /quota|exceeded|suspended|blocked/i,
      /ifmatch|etag|precondition/i, /oidc|token|unauthorized|forbidden/i,
      /fetch failed|network|timeout/i, /scrypt|memory|crypto/i,
      /overwrite|already exists/i, /invalid json|unexpected token/i
    ]
    const frame = String(e.stack || '').split('\n').find(line=>/^ +at /.test(line))
    const source=frame?.match(/([a-zA-Z0-9_.-]+\.[cm]?js:\d+:\d+)/)?.[1] || 'unknown'
    const kind = e.constructor?.name || 'Error'
    const code = /^([A-Z_0-9]{1,50})$/.test(e.code || '') ? e.code : '-'
    console.error('portal',phase,kind,code,source,'category',categories.findIndex(pattern=>pattern.test(reason)))
    return res
      .status(503)
      .json({ error: 'Portal unavailable. Please try again later.' })
  }
}

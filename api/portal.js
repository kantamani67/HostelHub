import { transact } from '../server/store.js'
import { lifetime } from '../server/access.js'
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
  try {
    const out = await transact(req.body, token, ip)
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
    console.error('Portal transaction failed', e.constructor?.name)
    return res
      .status(503)
      .json({ error: 'Portal unavailable. Please try again later.' })
  }
}

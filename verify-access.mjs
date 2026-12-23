import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { empty, processRequest } from './server/access.js'
import { today } from './app/model.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
const { Dashboard } = await vite.ssrLoadModule('/app/page.jsx')
const render = (data) =>
  renderToStaticMarkup(createElement(Dashboard, { data }))
await vite.close()
const code = randomBytes(32).toString('hex')
const hash = createHash('sha256').update(code).digest('hex')
const password = randomBytes(24).toString('hex')
const db = empty()
const req = (op, fields = {}, token = '') =>
  processRequest(db, { op, ...fields }, token, 'test', hash)
const save = (token, action) =>
  req('save', { action, revision: db.revision }, token)
const session = async (token) => (await req('session', {}, token)).data
assert.deepEqual(await session(''), { role: 'guest' })
await assert.rejects(save('', { type: 'expense' }), { status: 401 })
const setup = { email: 'owner@example.org', password }
await assert.rejects(req('setup', setup), { status: 403 })
const owner = (await req('setup', { ...setup, code })).cookie
await assert.rejects(req('setup', { ...setup, code }), { status: 403 })
assert.match(render(await session(owner)), /Student access/)
assert.equal(
  (await req('login', { ...setup, password: 'invalid-password' })).status,
  401,
)
await save(owner, {
  type: 'assign',
  id: 'new',
  name: 'Other resident',
  room: 101,
})
await save(owner, {
  type: 'expense',
  category: 'Food',
  note: 'Confidential',
  month: today().slice(0, 7),
  amount: 1500,
})
const user = {
  name: 'Resident Two',
  room: 102,
  email: 'resident@example.org',
  password,
}
const pending = await req('signup', {
  ...user,
  role: 'owner',
  status: 'approved',
})
const student = pending.cookie
assert.deepEqual(pending.data, { role: 'student', status: 'pending' })
await assert.rejects(save(student, { type: 'issue', title: 'test' }), {
  status: 403,
})
const key = (await session(owner)).accounts[0].key
await assert.rejects(save(owner, { type: 'approve', key, link: '0' }))
await save(owner, { type: 'approve', key, link: 'new' })
for (const type of [
  'approve',
  'revoke',
  'assign',
  'expense',
  'notice',
  'menu',
  'status',
  'payment',
]) {
  await assert.rejects(save(student, { type }), { status: 403 })
}
await save(student, { type: 'issue', title: 'Fan', id: 0 })
await save(student, {
  type: 'feedback',
  meal: 'Lunch',
  rating: 4,
  note: 'Thanks',
  id: 0,
})
assert.equal(db.state.issues[0].id, 1)
assert.equal(db.state.feedback[0].id, 1)
const mine = await session(student)
assert.equal(mine.state.people.length, 1)
assert.doesNotMatch(
  JSON.stringify(mine),
  /Other resident|Confidential|accounts|salt|hash/,
)
assert.doesNotMatch(
  render(mine),
  /Export CSV|Student access|Preview student|Other resident/,
)
assert.match(render(mine), /Resident Two/)
await save(owner, { type: 'revoke', key })
assert.deepEqual(await session(student), { role: 'guest' })
assert.equal((await req('login', user)).data.status, 'revoked')
await save(owner, { type: 'approve', key, link: '1' })
const signed = (await req('login', user)).cookie
await req('logout', {}, signed)
assert.deepEqual(await session(signed), { role: 'guest' })
console.log(
  'Owner setup, approval, privacy, dashboard rendering, revocation and sign-out passed',
)

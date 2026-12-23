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
const setup = { role: 'owner', email: 'owner@example.org', password }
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
  role: 'student',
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

import { transact } from './server/store.js'
import { BlobPreconditionFailedError } from '@vercel/blob'
let stored = structuredClone(db),
  generation = 10,
  writes = 0
const storage = {
  async head() {
    return { etag: 'version-' + generation }
  },
  async get() {
    return { blob: { etag: 'W/"compressed"' }, stream: JSON.stringify(stored) }
  },
  async put(path, value, options) {
    assert.equal(options.ifMatch, 'version-' + generation)
    generation++
    if (++writes === 1) {
      stored.state.notices.push({ title: 'Concurrent notice' })
      throw new BlobPreconditionFailedError()
    }
    stored = JSON.parse(value)
  },
}
const tx = (body, sid = '') => transact(body, sid, 'test-switch', storage)
const signup = await tx(
  { ...user, email: 'new@example.org', op: 'signup', room: 103 },
  owner,
)
assert.equal(signup.data.status, 'pending')
assert.equal(writes, 2)
await tx({ op: 'logout' }, signup.cookie)
const login = await tx({ ...setup, op: 'login' })
assert.equal(login.data.role, 'owner')
assert.equal(login.data.state.notices.at(-1).title, 'Concurrent notice')
const pendingAccount = login.data.accounts.find((a) => a.status === 'pending')
const approved = await tx(
  {
    op: 'save',
    revision: login.data.revision,
    action: { type: 'approve', key: pendingAccount.key, link: 'new' },
  },
  login.cookie,
)
assert.equal(approved.data.state.people.length, 3)
const residentLogin = await tx(
  { ...user, email: 'new@example.org', op: 'login' },
  login.cookie,
)
assert.equal(residentLogin.data.state.people[0].room, 103)
assert.equal(residentLogin.data.state.people.length, 1)
console.log(
  'Pending student → owner → approval → student passed after a conflicting write',
)

for (const [account, role] of [
  [setup, 'student'],
  [user, 'owner'],
]) {
  const before = db.sessions.length
  const mismatch = await req('login', { ...account, role })
  assert.equal(mismatch.status, 401)
  assert.equal(mismatch.cookie, undefined)
  assert.equal(mismatch.data.state, undefined)
  assert.equal(db.sessions.length, before)
}
await assert.rejects(req('login', { ...setup, role: undefined }), {
  status: 400,
})
console.log('Both role mismatches refused without granting a session')

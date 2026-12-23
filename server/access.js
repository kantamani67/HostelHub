import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { apply, rooms } from '../app/model.js'
import { activation } from './activation.js'

const derive = promisify(scrypt)
const random = () => randomBytes(32).toString('hex')
const digest = (value) => createHash('sha256').update(value).digest('hex')
export const lifetime = 8 * 3600
export const empty = () => ({
  accounts: [],
  sessions: [],
  limits: [],
  revision: 0,
  state: {
    people: [],
    payments: [],
    expenses: [],
    issues: [],
    feedback: [],
    menus: {},
    notices: [],
  },
})
const passwordHash = async (password, salt) =>
  (
    await derive(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 192 * 1024 * 1024,
    })
  ).toString('hex')
function requireThat(condition, message = 'Invalid request.', status = 400) {
  if (!condition) throw Object.assign(Error(message), { status })
}
function view(db, user) {
  const { state, revision } = db
  if (user.role === 'owner')
    return {
      role: 'owner',
      revision,
      state,
      accounts: db.accounts
        .filter((u) => u.role === 'student')
        .map(({ key, email, name, room, status, resident }) => ({
          key,
          email,
          name,
          room,
          status,
          resident,
        })),
    }
  if (user.status !== 'approved')
    return { role: 'student', status: user.status }
  const person = state.people.find((p) => p.id === user.resident)
  requireThat(person, 'Contact the hostel owner.', 403)
  // Only one resident is returned. IDs in the resident view are local to that view.
  const mine = (rows) =>
    rows.filter((row) => row.id === person.id).map((row) => ({ ...row, id: 0 }))
  return {
    role: 'student',
    status: 'approved',
    state: {
      people: [{ ...person, id: 0 }],
      payments: mine(state.payments),
      issues: mine(state.issues),
      feedback: mine(state.feedback),
      menus: state.menus,
      notices: state.notices,
      expenses: [],
    },
  }
}
function throttle(db, key, limit, now) {
  db.limits = db.limits.filter((x) => x.until > now)
  const hashed = digest(key)
  let bucket = db.limits.find((x) => x.key === hashed)
  if (!bucket) {
    bucket = { key: hashed, count: 0, until: now + 900000 }
    db.limits.push(bucket)
  }
  requireThat(
    ++bucket.count <= limit,
    'Too many attempts. Try again in 15 minutes.',
    429,
  )
}
export async function processRequest(
  db,
  body,
  token,
  ip,
  setupHash = activation,
) {
  const { op } = body,
    now = Date.now()
  db.sessions = db.sessions.filter((s) => s.expires > now)
  const session = db.sessions.find((s) => s.hash === digest(token))
  const user = session && db.accounts.find((u) => u.key === session.key)
  if (op === 'session')
    return { data: user ? view(db, user) : { role: 'guest' } }
  if (op === 'logout') {
    db.sessions = db.sessions.filter((s) => s !== session)
    return { write: !!session, cookie: '', data: { role: 'guest' } }
  }
  if (['setup', 'signup', 'login'].includes(op)) {
    const email = String(body.email ?? '')
        .trim()
        .toLowerCase(),
      pw = body.password
    requireThat(
      email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),
      'Enter a valid email.',
    )
    requireThat(
      typeof pw === 'string' && pw.length >= 12 && pw.length <= 128,
      'Use 12–128 characters for your password.',
    )
    let account = db.accounts.find((u) => u.email === email)
    if (op === 'setup') {
      requireThat(
        !db.accounts.length &&
          typeof body.code === 'string' &&
          digest(body.code.trim()) === setupHash,
        'Invalid or already used setup code.',
        403,
      )
    } else {
      requireThat(
        db.accounts.length,
        'The owner needs to activate this hostel first.',
        403,
      )
      throttle(db, op + ip, op === 'signup' ? 10 : 30, now)
      if (op === 'login') throttle(db, 'email' + email, 10, now)
    }
    if (op === 'login') {
      requireThat(
        ['student', 'owner'].includes(body.role),
        'Refresh the page and choose Owner or Student.',
      )
      const hash = await passwordHash(pw, account?.salt || random())
      if (
        !account ||
        !timingSafeEqual(
          Buffer.from(hash, 'hex'),
          Buffer.from(account.hash, 'hex'),
        ) ||
        account.role !== body.role
      )
        return {
          write: true,
          status: 401,
          data: { error: 'Check your selected role, email and password.' },
        }
    } else {
      if (account)
        return {
          write: true,
          status: 400,
          data: { error: 'Cannot register this address. Try signing in.' },
        }
      const owner = op === 'setup',
        name = owner ? 'Owner' : String(body.name ?? '').trim(),
        room = Number(body.room)
      requireThat(
        owner ||
          (name.length >= 2 && name.length <= 60 && rooms.includes(room)),
        'Enter your name and current room.',
      )
      requireThat(db.accounts.length < 501, 'Please contact the owner.')
      const salt = random()
      account = {
        key: random(),
        email,
        name,
        salt,
        hash: await passwordHash(pw, salt),
        role: owner ? 'owner' : 'student',
        status: owner ? 'approved' : 'pending',
        room: owner ? null : room,
      }
      db.accounts.push(account)
    }
    const sid = random()
    db.sessions = db.sessions.filter((s) => s !== session)
    const previous = db.sessions.filter((s) => s.key === account.key)
    if (previous.length >= 5)
      db.sessions = db.sessions.filter((s) => s !== previous[0])
    db.sessions.push({
      hash: digest(sid),
      key: account.key,
      expires: now + lifetime * 1000,
    })
    return { write: true, cookie: sid, data: view(db, account) }
  }
  requireThat(user, 'Please sign in again.', 401)
  const a = body.action
  requireThat(op === 'save' && a && typeof a.type === 'string')
  if (user.role === 'student') {
    requireThat(
      user.status === 'approved' && ['issue', 'feedback'].includes(a.type),
      'Access denied.',
      403,
    )
    throttle(db, 'post' + user.key, 25, now)
    a.id = user.resident
  } else {
    requireThat(
      body.revision === db.revision,
      'Records have changed. Refresh before trying again.',
      409,
    )
  }
  const change = (action) => {
    try {
      apply(db.state, action)
    } catch (e) {
      requireThat(false, e.message)
    }
  }
  if (['approve', 'deny', 'revoke'].includes(a.type)) {
    const target = db.accounts.find(
      (u) => u.key === a.key && u.role === 'student',
    )
    requireThat(
      target && (target.status === 'approved') === (a.type === 'revoke'),
      'Refresh the account list.',
      409,
    )
    if (a.type === 'approve') {
      if (a.link === 'new') {
        change({
          type: 'assign',
          id: 'new',
          name: target.name,
          room: target.room,
        })
        target.resident = db.state.people.at(-1).id
      } else {
        const resident = db.state.people.find(
          (p) => p.id === Number(a.link) && p.room === target.room,
        )
        requireThat(
          a.link !== '' &&
            resident &&
            !db.accounts.some(
              (u) => u.status === 'approved' && u.resident === resident.id,
            ),
          'Choose an unlinked resident in the requested room.',
        )
        target.resident = resident.id
      }
      target.status = 'approved'
    } else {
      target.room = db.state.people[target.resident]?.room ?? target.room
      target.status = a.type === 'deny' ? 'denied' : 'revoked'
      db.sessions = db.sessions.filter((s) => s.key !== target.key)
    }
  } else change(a)
  db.revision++
  return { write: true, data: view(db, user) }
}

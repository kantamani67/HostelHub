import { useEffect, useState, useRef } from 'react'
import { X, LockKeyhole, Building2, GraduationCap } from 'lucide-react'
import Tour from './tour'
import { rooms } from './model'
export async function request(body) {
  const response = await fetch('/api/portal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  const data = await response
    .json()
    .catch(() => ({ error: 'The portal is unavailable. Please retry.' }))
  if (!response.ok || data.error)
    throw Object.assign(Error(data.error || 'Please retry.'), {
      status: response.status,
    })
  return data
}
export function Access({ enter }) {
  const [mode, change] = useState(
    location.hash === '#owner-setup' ? 'setup' : '',
  )
  const [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const [role, setRole] = useState('student')
  const ref = useRef(null)
  function show(m) {
    fail('')
    change(m)
    if (location.hash === '#owner-setup') history.replaceState(null, '', '/')
  }
  useEffect(() => {
    if (mode) ref.current?.showModal()
  }, [mode])
  async function run(body) {
    if (busy) return
    wait(true)
    fail('')
    try {
      const data = await request(body)
      if (data.state) {
        enter(data)
        return
      }
      show(data.status || 'login')
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  const title = {
    setup: 'Activate owner account',
    login: 'Sign in',
    signup: 'Student registration',
    pending: 'Awaiting approval',
    denied: 'Request declined',
    revoked: 'Access suspended',
  }
  const form = ['setup', 'login', 'signup'].includes(mode)
  return (
    <>
      <Tour manage={() => show('login')} />
      {mode && (
        <dialog ref={ref} className="accessBox" onCancel={() => show('')}>
          <header>
            <span className="ico purple">
              <LockKeyhole size={20} />
            </span>
            <button aria-label="Close" onClick={() => show('')}>
              <X />
            </button>
          </header>
          <h2>{title[mode]}</h2>
          {mode === 'login' && (
            <div className="rolePicker" role="group" aria-label="Sign in as">
              {['owner', 'student'].map((kind) => (
                <button
                  key={kind}
                  type="button"
                  disabled={busy}
                  aria-pressed={role === kind}
                  onClick={() => {
                    setRole(kind)
                    fail('')
                  }}
                >
                  {kind === 'owner' ? (
                    <>
                      <Building2 size={18} />
                      Owner
                    </>
                  ) : (
                    <>
                      <GraduationCap size={19} />
                      Student
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
          <p>
            {
              {
                setup:
                  'Use your one-time owner code and choose your sign-in details.',
                login:
                  role === 'owner'
                    ? 'Manage rooms, finances and student approvals.'
                    : 'Open your student portal or check your approval status.',
                signup:
                  'The owner must verify your room before you can access the student portal.',
                pending:
                  'Your application is with the owner. You can check its status here after verification.',
                denied: 'Speak to the owner to correct your application.',
                revoked: 'Contact the owner to restore your access.',
              }[mode]
            }
          </p>
          {form ? (
            <form
              key={mode + role}
              onSubmit={(e) => {
                e.preventDefault()
                run({
                  op: mode,
                  ...(mode === 'login' ? { role } : {}),
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                })
              }}
            >
              {mode === 'setup' && (
                <label>
                  Private setup code
                  <input
                    required
                    name="code"
                    type="password"
                    autoComplete="off"
                  />
                </label>
              )}
              {mode === 'signup' && (
                <>
                  <label>
                    Full name
                    <input
                      name="name"
                      required
                      minLength={2}
                      maxLength={60}
                      autoComplete="name"
                    />
                  </label>
                  <label>
                    Current room
                    <select required name="room" defaultValue="">
                      <option value="" disabled>
                        Select your room
                      </option>
                      {rooms.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <label>
                Email address
                <input
                  required
                  type="email"
                  name="email"
                  maxLength={254}
                  autoComplete="username"
                />
              </label>
              <label>
                Password
                <input
                  required
                  type="password"
                  name="password"
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  minLength={12}
                  maxLength={128}
                  placeholder="At least 12 characters"
                />
              </label>
              <button className="primary" disabled={busy}>
                {busy
                  ? 'Please wait…'
                  : mode === 'signup'
                    ? 'Request approval'
                    : mode === 'setup'
                      ? 'Activate owner account'
                      : role === 'owner'
                        ? 'Sign in as owner'
                        : 'Sign in as student'}
              </button>
              {(mode !== 'login' || role === 'student') && (
                <button
                  type="button"
                  className="link"
                  disabled={busy}
                  onClick={() => show(mode === 'login' ? 'signup' : 'login')}
                >
                  {mode === 'login'
                    ? 'New student? Sign up'
                    : 'Back to sign in'}
                </button>
              )}
            </form>
          ) : (
            <div className="accessActions">
              <button
                className="primary"
                disabled={busy}
                onClick={() => run({ op: 'session' })}
              >
                Check status
              </button>
              <button disabled={busy} onClick={() => run({ op: 'logout' })}>
                Sign out
              </button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </dialog>
      )}
    </>
  )
}
export function Approvals({ data, save, busy }) {
  const [expanded, toggle] = useState(false)
  const rows = data.accounts,
    pending = rows.filter((a) => a.status === 'pending')
  return (
    <section className="card accountBox">
      <header>
        <h2>Student access · {pending.length} pending</h2>
        <button className="link" onClick={() => toggle(!expanded)}>
          {expanded ? 'Pending only' : 'All accounts (' + rows.length + ')'}
        </button>
      </header>
      <p>
        Verify the student and their email in person before linking a room.
        Refresh to see new requests.
      </p>
      {(expanded ? rows : pending).map((a) => {
        const linked = data.state.people.find((p) => p.id === a.resident)
        return (
          <form
            key={a.key}
            onSubmit={(e) => {
              e.preventDefault()
              save({
                type: 'approve',
                key: a.key,
                link: new FormData(e.currentTarget).get('link'),
              })
            }}
          >
            <div>
              <b>
                {a.name} · Room{' '}
                {a.status === 'approved' ? linked?.room : a.room}
              </b>
              <small>
                {a.email} · {a.status}
              </small>
            </div>
            {a.status === 'approved' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      'Revoke this account’s portal access? The room and rent history will be retained.',
                    )
                  )
                    save({ type: 'revoke', key: a.key })
                }}
              >
                Revoke access
              </button>
            ) : (
              <>
                <select
                  required
                  name="link"
                  defaultValue=""
                  aria-label={'Assign ' + a.name}
                >
                  <option value="" disabled>
                    Choose resident record
                  </option>
                  {data.state.people
                    .filter(
                      (p) =>
                        p.room === a.room &&
                        !rows.some(
                          (u) => u.status === 'approved' && u.resident === p.id,
                        ),
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        Link to {p.name} · {p.room}
                      </option>
                    ))}
                  <option value="new">New resident · Room {a.room}</option>
                </select>
                <button disabled={busy} className="primary">
                  Approve
                </button>
                {a.status === 'pending' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => save({ type: 'deny', key: a.key })}
                  >
                    Decline
                  </button>
                )}
              </>
            )}
          </form>
        )
      })}
    </section>
  )
}

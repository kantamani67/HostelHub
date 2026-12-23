'use client'
import { useState, useEffect, useRef } from 'react'
import {
  Building2,
  LayoutDashboard,
  BedDouble,
  Wallet,
  Wrench,
  Utensils,
  Bell,
  Plus,
  ArrowUpRight,
  Receipt,
  IndianRupee,
  X,
  Menu,
  Megaphone,
  ChevronDown,
  CalendarDays,
  Users,
  CircleCheck,
  Banknote,
  ChartColumn,
  GraduationCap,
  DoorOpen,
  ArrowDownToLine,
} from 'lucide-react'
import { Access, Approvals, request } from './access'
import {
  beds,
  rates,
  titles as sharing,
  size,
  monthly,
  floors,
  today,
  monthAt,
  rooms,
  meals,
  costs,
  states,
  total,
  due,
  summary,
} from './model'
const cash = (n) =>
  (n < 0 ? '−' : '') + '₹' + Math.abs(n).toLocaleString('en-IN')
const stamp = (x) =>
  new Date(x).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const label = (m, year = true) =>
  new Date(m + '-01T12:00Z').toLocaleDateString('en-GB', {
    month: 'short',
    ...(year ? { year: 'numeric' } : {}),
  })
const names = [
  'Overview',
  'Rooms & residents',
  'Rent payments',
  'Expenses',
  'Maintenance',
  'Mess & feedback',
  'Notices',
]
const icons = [
  LayoutDashboard,
  BedDouble,
  Wallet,
  Receipt,
  Wrench,
  Utensils,
  Megaphone,
]
const actions = [
  'Record payment',
  'Allocate room',
  'Record payment',
  'Add expense',
  'New complaint',
  'Update menu',
  'Post notice',
]
const types = [
  'payment',
  'assign',
  'payment',
  'expense',
  'issue',
  'menu',
  'notice',
]
const initials = (n) =>
  n
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
const dateKey = (d) => new Date(d + 19800000).toISOString().slice(0, 7)
function Field({ title, children, ...attrs }) {
  return (
    <label>
      {title}
      {children || <input required {...attrs} />}
    </label>
  )
}
function Select({ options, ...attrs }) {
  return (
    <select {...attrs}>
      {options.map((o) =>
        Array.isArray(o) ? (
          <option key={o[0]} value={o[0]}>
            {o[1]}
          </option>
        ) : (
          <option key={o}>{o}</option>
        ),
      )}
    </select>
  )
}
function Card({ title, extra, children, cls = '' }) {
  return (
    <section className={'card ' + cls}>
      <header>
        <h2>{title}</h2>
        {extra}
      </header>
      {children}
    </section>
  )
}
function Metric({ icon: Icon, title, value, sub, tone = 'purple', click }) {
  return (
    <button className="metric card" onClick={click}>
      <span className={'ico ' + tone}>
        <Icon size={19} />
      </span>
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </button>
  )
}
function Table({ cols, rows }) {
  return rows.length ? (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="empty">No records to show yet.</p>
  )
}
function Dialog({ title, children, onClose }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <header>
        <h2>{title}</h2>
        <button aria-label="Close" onClick={onClose}>
          <X size={19} />
        </button>
      </header>
      {children}
    </dialog>
  )
}
function Trend({ s, month }) {
  const [hover, setHover] = useState(null)
  const data = Array.from({ length: 6 }, (_, i) => monthAt(month, i - 5))
    .filter((m) => m >= (s.people[0]?.start ?? ''))
    .map((m) => ({ m, ...summary(s, m) }))
  const peak = Math.max(
    50000,
    Math.ceil(
      Math.max(...data.flatMap((x) => [x.income, x.expenses])) / 40000,
    ) * 40000,
  )
  return (
    <Card
      title="Rent & costs"
      extra={
        <small>
          {data.length} {data.length === 1 ? 'month' : 'months'} ending{' '}
          {label(month)}
        </small>
      }
    >
      <div className="leg">
        <span>Rent collected</span>
        <span>Expenses</span>
      </div>
      <div className="plot">
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="line" style={{ bottom: i * 25 + '%' }} key={i}>
            <small>{i ? '₹' + (peak * i) / 4000 + 'k' : '₹0'}</small>
          </div>
        ))}
        {data.map((x) => (
          <button
            className="bars"
            style={{ width: 100 / data.length + '%' }}
            aria-label={
              label(x.m) +
              ' collected ' +
              cash(x.income) +
              ' expenses ' +
              cash(x.expenses)
            }
            key={x.m}
            onClick={() => setHover(hover === x.m ? null : x.m)}
            onMouseEnter={() => setHover(x.m)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(x.m)}
            onBlur={() => setHover(null)}
          >
            <i style={{ height: (x.income / peak) * 100 + '%' }} />
            <i style={{ height: (x.expenses / peak) * 100 + '%' }} />
            <small>{label(x.m, false)}</small>
            {hover === x.m && (
              <span className="tip">
                {label(x.m)}
                <br />
                Rent {cash(x.income)}
                <br />
                Costs {cash(x.expenses)}
              </span>
            )}
          </button>
        ))}
      </div>
    </Card>
  )
}
export default function Hub() {
  const [data, setData] = useState(null)
  useEffect(() => {
    let active = true
    const refresh = () =>
      request({ op: 'session' })
        .then((next) => {
          if (active) setData(next.state ? next : null)
        })
        .catch(() => {
          if (active) setData(null)
        })
    refresh()
    const check = () => {
      if (!document.hidden) refresh()
    }

    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      active = false
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  if (!data)
    return (
      <Access
        enter={(d) => {
          history.replaceState(null, '', '/')
          setData(d)
          window.scrollTo(0, 0)
        }}
      />
    )
  return <Dashboard key={data.role} data={data} setData={setData} />
}
export function Dashboard({ data, setData }) {
  const owner = data.role === 'owner'
  async function logout() {
    try {
      await request({ op: 'logout' })
      setData(null)
      window.scrollTo(0, 0)
    } catch (e) {
      setError(e.message)
    }
  }
  const [floor, setFloor] = useState('All'),
    [page, setPage] = useState(0),
    [student, setStudent] = useState(!owner),
    [id, setId] = useState(0),
    [modal, setModal] = useState(''),
    [open, setOpen] = useState(false)
  const [month, setMonth] = useState(today().slice(0, 7)),
    [day, setDay] = useState(today()),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState(''),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState('All')
  const timer = useRef(null)
  useEffect(() => {
    setMonth(today().slice(0, 7))
    setDay(today())
  }, [])
  useEffect(() => {
    const check = setInterval(async () => {
      try {
        const session = await request({ op: 'session' })
        if (!session.state || session.role !== data.role) setData(null)
      } catch {
        setData(null)
      }
    }, 120000)
    return () => clearInterval(check)
  }, [data.role])
  const s = data.state,
    me = s.people[id],
    now = today().slice(0, 7),
    months = Array.from({ length: 6 }, (_, i) => monthAt(now, -i))
  const people = s.people.map((p) => [p.id, p.name + ' · ' + p.room])
  const money = summary(s, month),
    taken = s.people.length
  const debts = s.people.filter((p) => due(s, p, month) > 0)
  const expenses = s.expenses.filter((x) => x.month === month)
  const issues = s.issues.filter((x) => (student ? x.id === id : true))
  const finished = issues.filter((x) => x.state === 2),
    active = issues.length - finished.length
  const titles = student
    ? [
        'My hostel',
        'My room',
        'Rent history',
        '',
        'Maintenance',
        'Mess & feedback',
        'Notices',
      ]
    : names
  const menu = s.menus[day]
  function go(i) {
    setPage(i)
    setOpen(false)
    setSearch('')
    setFilter('All')
    setError('')
    window.scrollTo(0, 0)
  }
  function form(type, who = student ? id : 0) {
    setId(who)
    setError('')
    setModal(type)
  }
  async function save(action) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await request({
        op: 'save',
        action,
        revision: data.revision,
      })
      setData(result)
      setModal('')
      setToast('Saved')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setToast(''), 2600)
    } catch (e) {
      if ([401, 403].includes(e.status)) setData(null)
      setError(e.message || 'Could not save. Please retry.')
    } finally {
      setBusy(false)
    }
  }
  const link = (i, text = 'View all') => (
    <button className="link" onClick={() => go(i)}>
      {text}
      <ArrowUpRight size={15} />
    </button>
  )
  const resident = (p) => (
    <span className="person">
      <b>{initials(p.name)}</b>
      {p.name}
    </span>
  )
  const pending = (rows) => (
    <Table
      cols={['Resident', 'Room', 'Due', '']}
      rows={rows.map((p) => [
        resident(p),
        p.room,
        cash(due(s, p, month)),
        <button className="link" onClick={() => form('payment', p.id)}>
          Record
        </button>,
      ])}
    />
  )
  const tickets = (rows) => (
    <Table
      cols={['Request', 'Room', 'Reported', 'Status']}
      rows={rows.map((x) => [
        x.title,
        x.room,
        stamp(x.created),
        student ? (
          <span className={'badge b' + x.state}>{states[x.state]}</span>
        ) : (
          <Select
            aria-label={'Status of ' + x.title}
            className={'badge b' + x.state}
            disabled={busy}
            value={x.state}
            options={states.map((v, i) => [i, v])}
            onChange={(e) =>
              save({
                type: 'status',
                created: x.created,
                state: +e.target.value,
              })
            }
          />
        ),
      ])}
    />
  )
  const notices = (rows) => (
    <div>
      {rows.map((x, i) => (
        <div className="note" key={i}>
          <span className="ico purple">
            <Megaphone size={18} />
          </span>
          <div>
            <b>{x.title}</b>
            <small>{stamp(x.date)}</small>
            <p>{x.body}</p>
          </div>
        </div>
      ))}
    </div>
  )
  const mealCard = (
    <Card
      title={day === today() ? 'Today’s menu' : 'Daily menu'}
      extra={
        <input
          className="date"
          aria-label="Menu date"
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value || today())}
        />
      }
    >
      {menu ? (
        meals.map((m, i) => (
          <div className="pair" key={m}>
            <small>{m}</small>
            <b>{menu[i]}</b>
          </div>
        ))
      ) : (
        <p>No menu posted for this day.</p>
      )}
    </Card>
  )
  const expenseList = (
    <Card
      title="Expense breakdown"
      extra={<small>{cash(money.expenses)}</small>}
    >
      {costs.map((c) => {
        const amount = total(expenses.filter((x) => x.category === c))
        return (
          <div className="pair" key={c}>
            {c}
            <b>{cash(amount)}</b>
          </div>
        )
      })}
    </Card>
  )
  const myRoom = me && (
    <Card title={'Room ' + me.room}>
      <div className="roomhero">
        <BedDouble size={30} /> Floor {Math.floor(me.room / 100)} ·{' '}
        {sharing[size(me.room)]} · {cash(me.rent)}/month
      </div>
      {s.people
        .filter((p) => p.room === me.room)
        .map((p) => (
          <div className="pair" key={p.id}>
            {resident(p)}
            {p.id === id ? 'You' : ''}
          </div>
        ))}
    </Card>
  )
  function csv() {
    const content = [
      'Month,Rent collected,Expenses,Outstanding rent,Net cash flow',
      ...months.map((m) => {
        const x = summary(s, m)
        return [m, x.income, x.expenses, x.pending, x.profit].join(',')
      }),
    ].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/csv' }))
    a.download = 'Rogal-Villas-finances.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const buttons = student ? { 4: 'New complaint', 5: 'Give feedback' } : actions
  const openAction = () => {
    if (!people.length && [0, 2, 4].includes(page)) {
      setError('Approve a student or allocate a room first.')
      return
    }
    form(
      student && page === 5 ? 'feedback' : types[page],
      student
        ? id
        : page === 1
          ? 'new'
          : page === 0 || page === 2
            ? (debts[0]?.id ?? 0)
            : 0,
    )
  }
  return (
    <div className="app">
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={open ? 'open' : ''}>
        <div className="brand">
          <span>
            <Building2 size={23} />
          </span>
          HostelHub
        </div>
        <div className="property">
          <span>
            <DoorOpen size={18} />
          </span>
          <div>
            Rogal Villas<small>Hyderabad</small>
          </div>
        </div>
        <small className="caption">
          {student ? 'STUDENT PORTAL' : 'WORKSPACE'}
        </small>
        {titles.map((n, i) => {
          const Icon = icons[i]
          return (
            n && (
              <button
                key={n}
                className={'nav ' + (i === page ? 'current' : '')}
                onClick={() => go(i)}
              >
                <Icon size={18} />
                {n}
                {i === 4 && active > 0 && <em>{active}</em>}
              </button>
            )
          )
        })}
        <div className="sidefoot">
          <div className="person">
            <b>{student ? initials(me.name) : 'MD'}</b>
            <div>
              {student ? me.name : 'Rogal Villas'}
              <small>{student ? 'Student' : 'Hostel owner'}</small>
            </div>
          </div>
        </div>
      </aside>
      <main>
        <div className="top">
          <button
            className="mobile"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <button
            className="backTour"
            onClick={() => {
              logout()
              window.scrollTo(0, 0)
            }}
          >
            Sign out
          </button>
          {owner && (
            <div className="tabs">
              {['Owner', 'Student'].map((r, i) => (
                <button
                  disabled={!!i && !people.length}
                  title={
                    i && !people.length
                      ? 'Add a resident to preview their portal'
                      : undefined
                  }
                  className={student === !!i ? 'chosen' : ''}
                  key={r}
                  onClick={() => {
                    setStudent(!!i)
                    setId(0)
                    go(0)
                  }}
                >
                  {i ? <GraduationCap size={17} /> : <Building2 size={16} />}
                  {r}
                </button>
              ))}
            </div>
          )}
          <div className="right">
            {owner &&
              (student ? (
                <Select
                  aria-label="Preview student"
                  value={id}
                  options={people}
                  onChange={(e) => setId(+e.target.value)}
                />
              ) : (
                <button className="export" onClick={csv}>
                  <ArrowDownToLine size={16} />
                  Export CSV
                </button>
              ))}
            <button title="Notices" aria-label="Notices" onClick={() => go(6)}>
              <Bell size={19} />
            </button>
          </div>
        </div>
        <div className="body">
          <div className="heading">
            <div>
              <h1>{titles[page]}</h1>
              <p>
                {student
                  ? me.name + ' · Room ' + me.room
                  : page === 0
                    ? 'Rogal Villas at a glance'
                    : page === 4
                      ? 'All requests · Change the status to update the student portal.'
                      : page === 5
                        ? 'Daily meals and student ratings'
                        : page === 1
                          ? 'Four floors · 8 rooms per floor · 92 beds'
                          : page === 6
                            ? 'Updates for all residents'
                            : 'Figures by rent or expense month'}
              </p>
            </div>
            <div className="tools">
              {!student && [0, 2, 3].includes(page) && (
                <div className="month">
                  <CalendarDays size={16} />
                  <Select
                    aria-label="Reporting month"
                    value={month}
                    options={months.map((m) => [m, label(m)])}
                    onChange={(e) => setMonth(e.target.value)}
                  />
                </div>
              )}
              {buttons[page] && (
                <button className="primary" onClick={openAction}>
                  <Plus size={17} />
                  {buttons[page]}
                </button>
              )}
            </div>
          </div>
          {toast && (
            <div className="toast" role="status">
              <CircleCheck size={16} />
              {toast}
            </div>
          )}
          {error && !modal && <p role="alert">{error}</p>}
          {!student && page === 0 && (
            <>
              <Approvals data={data} save={save} busy={busy} />
              <div className="metrics">
                <Metric
                  title="Rent collected"
                  icon={IndianRupee}
                  value={cash(money.income)}
                  sub={
                    Math.round(
                      (money.income * 100) /
                        (money.income + money.pending || 1),
                    ) + '% of monthly rent'
                  }
                  click={() => go(2)}
                />
                <Metric
                  title="Pending rent"
                  icon={Wallet}
                  value={cash(money.pending)}
                  sub={debts.length + ' residents with dues'}
                  tone="amber"
                  click={() => go(2)}
                />
                <Metric
                  title="Total expenses"
                  icon={Receipt}
                  value={cash(money.expenses)}
                  sub={expenses.length + ' entries this month'}
                  tone="pink"
                  click={() => go(3)}
                />
                <Metric
                  title={money.profit < 0 ? 'Net loss' : 'Net profit'}
                  icon={ChartColumn}
                  value={cash(money.profit)}
                  sub="Rent received less costs"
                  tone="green"
                  click={() => go(3)}
                />
              </div>
              <div className="columns">
                <Trend s={s} month={month} />
                <Card title="Bed occupancy" extra={link(1, 'Rooms')}>
                  <div
                    className="ring"
                    style={{
                      background:
                        'conic-gradient(#7356e8 ' +
                        (taken / beds) * 360 +
                        'deg,#ebe8fa 0)',
                    }}
                  >
                    <div>
                      <strong>{Math.round((taken / beds) * 100)}%</strong>
                      <small>Occupied</small>
                    </div>
                  </div>
                  <div className="split">
                    <span>
                      <b>{taken}</b> occupied
                    </span>
                    <span>
                      <b>{beds - taken}</b> vacant
                    </span>
                  </div>
                </Card>
              </div>
              <div className="columns">
                <Card title="Pending rent" extra={link(2)}>
                  {pending(debts.slice(0, 4))}
                </Card>
                <Card title="Maintenance" extra={link(4)}>
                  {states.map((n, i) => (
                    <div className="pair" key={n}>
                      <span className={'badge b' + i}>{n}</span>
                      <b>{issues.filter((x) => x.state === i).length}</b>
                    </div>
                  ))}
                  <p>
                    {Math.round((finished.length / (issues.length || 1)) * 100)}
                    % resolved · All requests
                  </p>
                </Card>
              </div>
            </>
          )}
          {student && page === 0 && (
            <>
              <div className="metrics student">
                <Metric
                  icon={BedDouble}
                  title="Room"
                  value={me.room}
                  sub="View room details"
                  click={() => go(1)}
                />
                <Metric
                  icon={Wallet}
                  title="Rent due"
                  value={cash(due(s, me, now))}
                  sub={label(now)}
                  click={() => go(2)}
                  tone="amber"
                />
                <Metric
                  icon={Wrench}
                  title="Active requests"
                  value={active}
                  sub="View maintenance"
                  click={() => go(4)}
                  tone="green"
                />
              </div>
              <div className="columns equal">
                {mealCard}
                <Card title="Latest notices" extra={link(6)}>
                  {notices(s.notices.slice(0, 2))}
                </Card>
              </div>
              <Card
                title="My requests"
                extra={
                  <button className="link" onClick={() => form('issue')}>
                    New complaint
                  </button>
                }
              >
                {tickets(issues)}
              </Card>
            </>
          )}
          {page === 1 &&
            (student ? (
              myRoom
            ) : (
              <>
                <div className="filterRooms">
                  <Select
                    aria-label="Floor"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    options={[
                      ['All', 'All floors'],
                      ...floors.map((f) => [f, 'Floor ' + f]),
                    ]}
                  />
                  <input
                    className="search"
                    type="search"
                    placeholder="Search room or resident"
                    aria-label="Search room or resident"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="rooms">
                  {rooms
                    .filter(
                      (r) => floor === 'All' || Math.floor(r / 100) === +floor,
                    )
                    .map((r) => {
                      const rows = s.people.filter((p) => p.room === r)
                      if (
                        !(r + ' ' + rows.map((p) => p.name).join(' '))
                          .toLowerCase()
                          .includes(search.toLowerCase())
                      )
                        return null
                      return (
                        <Card
                          key={r}
                          title={'Room ' + r}
                          extra={
                            <small>
                              {rows.length} / {size(r)} beds
                            </small>
                          }
                        >
                          <div className="roomRate">
                            {sharing[size(r)]} · {cash(rates[size(r)])} per bed
                          </div>
                          {rows.map((p) => (
                            <div className="pair" key={p.id}>
                              {resident(p)}
                              <button
                                className="link"
                                onClick={() => form('assign', p.id)}
                              >
                                Move
                              </button>
                            </div>
                          ))}
                          {rows.length < size(r) && (
                            <p>{size(r) - rows.length} vacant</p>
                          )}
                        </Card>
                      )
                    })}
                </div>
              </>
            ))}
          {page === 2 && (
            <>
              {!student && (
                <Card title={'Outstanding · ' + cash(money.pending)}>
                  {pending(debts)}
                </Card>
              )}
              {student && (
                <Card title="Rent by month">
                  <Table
                    cols={['Month', 'Rent', 'Collected', 'Due']}
                    rows={months
                      .filter((m) => me.start <= m)
                      .map((m) => [
                        label(m),
                        cash(monthly(me, m)),
                        cash(monthly(me, m) - due(s, me, m)),
                        cash(due(s, me, m)),
                      ])}
                  />
                </Card>
              )}
              <Card title="Payment history">
                <Table
                  cols={[
                    'Resident',
                    'Rent month',
                    'Received',
                    'Method',
                    'Amount',
                  ]}
                  rows={s.payments
                    .filter((x) => (student ? x.id === id : x.month === month))
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((x) => [
                      resident(s.people[x.id]),
                      label(x.month),
                      stamp(x.date),
                      x.method,
                      cash(x.amount),
                    ])}
                />
              </Card>
            </>
          )}
          {page === 3 && (
            <>
              <div className="columns">
                {expenseList}
                <Card title="Profit & loss">
                  {[
                    ['Rent received', money.income],
                    ['Costs', money.expenses],
                    ['Net result', money.profit],
                  ].map(([k, n]) => (
                    <div key={k} className="pair">
                      {k}
                      <b>{cash(n)}</b>
                    </div>
                  ))}
                </Card>
              </div>
              <Card title="Expense ledger">
                <Table
                  cols={['Logged', 'Category', 'Description', 'Amount']}
                  rows={expenses.map((x) => [
                    stamp(x.date),
                    x.category,
                    x.note,
                    cash(x.amount),
                  ])}
                />
              </Card>
            </>
          )}
          {page === 4 && (
            <>
              {!student && (
                <div className="metrics student">
                  {[
                    ['Active', active],
                    ['Resolved', finished.length],
                    [
                      'Avg. resolution',
                      finished.length
                        ? (
                            finished.reduce(
                              (n, x) => n + x.closed - x.created,
                              0,
                            ) /
                            finished.length /
                            3600000
                          ).toFixed(1) + ' h'
                        : '—',
                    ],
                  ].map(([n, v], i) => (
                    <section className="card" key={n}>
                      <small>{n}</small>
                      <h1>{v}</h1>
                    </section>
                  ))}
                </div>
              )}
              <Card
                title="Maintenance log"
                extra={
                  <Select
                    aria-label="Filter by status"
                    options={['All', ...states]}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                }
              >
                {tickets(
                  issues.filter(
                    (x) => filter === 'All' || states[x.state] === filter,
                  ),
                )}
              </Card>
            </>
          )}
          {page === 5 && (
            <div className="columns equal">
              {mealCard}
              <Card title="Mess feedback">
                {s.feedback.filter((x) => !student || x.id === id).length ? (
                  s.feedback
                    .filter((x) => !student || x.id === id)
                    .map((x, i) => (
                      <div className="note" key={i}>
                        <div>
                          <b>
                            {x.meal} · {x.rating}/5
                          </b>
                          <small>
                            {s.people[x.id].name} · {stamp(x.date)}
                          </small>
                          <p>{x.note}</p>
                        </div>
                      </div>
                    ))
                ) : (
                  <p>No feedback yet.</p>
                )}
              </Card>
            </div>
          )}
          {page === 6 && <Card title="Noticeboard">{notices(s.notices)}</Card>}
        </div>
      </main>
      {modal && (
        <Dialog
          title={
            modal === 'feedback'
              ? 'Give feedback'
              : actions[types.lastIndexOf(modal)]
          }
          onClose={() => {
            if (!busy) {
              setModal('')
              setError('')
            }
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              save({
                ...Object.fromEntries(new FormData(e.currentTarget)),
                type: modal,
                id,
                month,
                date: day,
              })
            }}
          >
            {['payment', 'assign', 'issue'].includes(modal) && !student && (
              <Field title="Resident">
                <Select
                  value={id}
                  onChange={(e) =>
                    setId(e.target.value === 'new' ? 'new' : +e.target.value)
                  }
                  options={
                    modal === 'assign'
                      ? [['new', 'New resident'], ...people]
                      : people
                  }
                />
              </Field>
            )}
            {modal === 'assign' && (
              <>
                {id === 'new' && (
                  <>
                    <Field name="name" title="Full name" maxLength={60} />
                  </>
                )}
                <Field title="Available room">
                  <Select
                    required
                    name="room"
                    options={rooms
                      .filter(
                        (r) =>
                          r !== me?.room &&
                          s.people.filter((p) => p.room === r).length < size(r),
                      )
                      .map((r) => [
                        r,
                        'Room ' +
                          r +
                          ' · ' +
                          sharing[size(r)] +
                          ' · ' +
                          cash(rates[size(r)]),
                      ])}
                  />
                </Field>
                <small>
                  Rent follows the room type from this month. Earlier months
                  keep their original rate.
                </small>
              </>
            )}
            {modal === 'payment' && (
              <>
                <p>
                  {label(month)} · Outstanding {cash(due(s, me, month))}
                </p>
                <Field
                  key={id}
                  title="Amount received (₹)"
                  name="amount"
                  type="number"
                  min={1}
                  max={due(s, me, month)}
                  defaultValue={due(s, me, month)}
                />
                <Field title="Payment method">
                  <Select
                    name="method"
                    options={['UPI', 'Cash', 'Bank transfer']}
                  />
                </Field>
                <small>
                  Records rent already received. No money is transferred.
                </small>
              </>
            )}
            {modal === 'expense' && (
              <>
                <p>{label(month)}</p>
                <Field title="Expense category">
                  <Select name="category" options={costs} />
                </Field>
                <Field title="Amount (₹)" type="number" min={1} name="amount" />
                <Field title="Description" name="note" />
              </>
            )}
            {modal === 'notice' && (
              <>
                <Field name="title" title="Notice title" />
                <Field title="Message">
                  <textarea name="body" required maxLength="500" />
                </Field>
              </>
            )}
            {modal === 'menu' && (
              <>
                <p>{stamp(day)}</p>
                {meals.map((k, i) => (
                  <Field
                    key={k}
                    title={k}
                    name={k}
                    defaultValue={menu?.[i] || ''}
                  />
                ))}
              </>
            )}
            {modal === 'issue' && (
              <>
                <small>Room {me.room}</small>
                <Field title="What needs fixing?">
                  <textarea required maxLength="120" name="title" />
                </Field>
              </>
            )}
            {modal === 'feedback' && (
              <>
                <Field title="Meal">
                  <Select name="meal" options={meals} />
                </Field>
                <Field title="Rating">
                  <Select
                    name="rating"
                    options={[5, 4, 3, 2, 1].map((n) => [n, n + ' / 5'])}
                  />
                </Field>
                <Field title="Comments">
                  <textarea name="note" required maxLength="300" />
                </Field>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button
              className="primary"
              disabled={busy || (modal === 'payment' && !due(s, me, month))}
            >
              {busy ? 'Saving…' : 'Save'}
            </button>
          </form>
        </Dialog>
      )}
    </div>
  )
}

export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10)
export const monthAt = (month, n) => {
  const d = new Date(month + '-01T12:00Z')
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.toISOString().slice(0, 7)
}
export const mix = [1, 1, 2, 3, 3, 4, 4, 5]
export const rates = [0, 8500, 7500, 6500, 5500, 5000]
export const titles = ['', 'Single', 'Double', 'Triple', '4-share', '5-share']
export const floors = [1, 2, 3, 4]
export const rooms = floors.flatMap((f) => mix.map((_, i) => 100 * f + i + 1))
export const size = (r) => mix[(r % 100) - 1]
export const beds = rooms.reduce((n, r) => n + size(r), 0)
export const monthly = (p, m) => p.rates?.[m] ?? p.rent
export const meals = ['Breakfast', 'Lunch', 'Snacks', 'Dinner']
export const costs = ['Food', 'Electricity', 'Staff', 'Maintenance', 'Other']
export const states = ['Open', 'In progress', 'Resolved']
export const total = (rows) => rows.reduce((n, p) => n + p.amount, 0)
export const due = (s, p, m) =>
  p.start > m
    ? 0
    : monthly(p, m) -
      total(s.payments.filter((x) => x.id === p.id && x.month === m))
export function summary(s, m) {
  const income = total(s.payments.filter((x) => x.month === m))
  const expenses = total(s.expenses.filter((x) => x.month === m))
  const pending = s.people.reduce((n, p) => n + due(s, p, m), 0)
  return { income, expenses, pending, profit: income - expenses }
}
export function seed(day = today()) {
  const month = day.slice(0, 7),
    now = Date.now()
  const first =
    'Mani Priya Arjun Kavya Aditya Neha Sai Varun Meera Nikhil Akash Riya Ananya Surya Anil Divya Ravi Isha Harsha Rohan Sneha Siddharth Navya Teja Anika Arun Kiran Preeti Deepak Vijay'.split(
      ' ',
    )
  const last = [
    'Kumar',
    'Reddy',
    'Rao',
    'Shah',
    'Nair',
    'Das',
    'Raj',
    'Sen',
    'Roy',
    'Gupta',
    'Jain',
  ]
  const people = []
  for (const r of rooms) {
    const floor = Math.floor(r / 100),
      index = r % 100
    const count =
      size(r) -
      Number([1, 3, 5, 6, 8].includes(index) && !(index === 1 && floor !== 4)) -
      Number(index === 7 && floor !== 4)
    for (let j = 0; j < count; j++) {
      const id = people.length
      people.push({
        id,
        name: first[id % first.length] + ' ' + last[id % last.length],
        room: r,
        rent: rates[size(r)],
        start: monthAt(month, -5),
      })
    }
  }
  const payments = [],
    expenses = []
  for (let i = 0; i < 6; i++) {
    const m = monthAt(month, i - 5),
      date = m === month ? day : m + '-05'
    people.forEach((p) => {
      if ((i === 5 && p.id % 8 === 0) || p.id >= [51, 60, 57, 66, 69, 72][i])
        return
      payments.push({
        id: p.id,
        month: m,
        date,
        amount: p.rent,
        method: p.id % 2 ? 'UPI' : 'Bank transfer',
      })
    })
    ;[
      [138000, 154000, 145000, 172000, 164000, 166500][i],
      20500 + i * 900,
      60000,
      8200 + i * 420,
    ].forEach((amount, k) =>
      expenses.push({
        amount,
        month: m,
        date,
        category: costs[k],
        note: ['Mess supplies', 'Power bill', 'Staff salaries', 'Repairs'][k],
      }),
    )
  }
  const issues = [
    'Ceiling fan is noisy',
    'Leaking washbasin',
    'Wi-Fi keeps dropping',
    'Broken cupboard latch',
    'Tube light replacement',
    'Water filter service',
    'Loose power switch',
    'Door hinge repair',
  ].map((title, i) => ({
    title,
    id: [0, 7, 3, 12, 10, 5, 2, 8][i],
    room: people[[0, 7, 3, 12, 10, 5, 2, 8][i]].room,
    created: now - (i * 19 + 2) * 3600000,
    state: [0, 1, 0, 1, 2, 2, 2, 2][i],
    closed: i >= 4 ? now - i * 13 * 3600000 : null,
  }))
  return {
    people,
    payments,
    expenses,
    issues,
    menus: {
      [day]: [
        'Idli, sambar & chutney',
        'Rice, dal, beans fry & curd',
        'Tea & pakora',
        'Chapati, paneer curry & rice',
      ],
    },
    feedback: [],
    notices: [
      {
        title: 'Water tank cleaning',
        body: 'Water supply will pause on Sunday from 10 am to noon. Please store what you need in advance.',
        date: day,
      },
      {
        title: 'Mess timings',
        body: 'Dinner is served from 7:30 pm to 9:30 pm in the ground floor dining hall.',
        date: day,
      },
    ],
  }
}
export function apply(s, a) {
  const day = today(),
    month = day.slice(0, 7)
  const check = (ok, msg = 'Please check your entries.') => {
    if (!ok) throw Error(msg)
  }
  const str = (v, max = 300) => {
    check(typeof v === 'string' && v.trim() && v.length <= max)
    return v.trim()
  }
  const amt = Number(a.amount)
  const person = s.people.find((p) => p.id === Number(a.id))
  if (['payment', 'expense'].includes(a.type)) {
    check(
      Number.isInteger(amt) && amt > 0 && amt <= 10000000,
      'Enter a positive whole rupee amount.',
    )
    check(
      /^\d{4}-(0[1-9]|1[0-2])$/.test(a.month) &&
        a.month <= month &&
        a.month >= monthAt(month, -5),
    )
  }
  switch (a.type) {
    case 'payment':
      check(
        person && amt <= due(s, person, a.month),
        'Amount exceeds outstanding rent.',
      )
      check(['UPI', 'Cash', 'Bank transfer'].includes(a.method))
      s.payments.unshift({
        id: person.id,
        amount: amt,
        month: a.month,
        date: day,
        method: a.method,
      })
      break
    case 'expense':
      check(costs.includes(a.category))
      s.expenses.unshift({
        month: a.month,
        date: day,
        category: a.category,
        note: str(a.note),
        amount: amt,
      })
      break
    case 'assign': {
      const room = Number(a.room)
      check(
        rooms.includes(room) &&
          s.people.filter((p) => p.room === room).length < size(room),
        'That room is full.',
      )
      if (a.id === 'new') {
        const rent = rates[size(room)]
        s.people.push({
          name: str(a.name, 60),
          rent,
          id: s.people.length,
          room,
          start: month,
        })
      } else {
        check(person)
        const rent = rates[size(room)]
        check(
          monthly(person, month) - due(s, person, month) <= rent,
          'Rent received this month exceeds the new rate. Choose another room.',
        )
        person.rates ??= {}
        for (let i = 1; i < 6; i++) {
          const m = monthAt(month, -i)
          if (m >= person.start) person.rates[m] ??= person.rent
        }
        person.room = room
        person.rent = rent
      }
      break
    }
    case 'issue':
      check(person)
      s.issues.unshift({
        title: str(a.title, 120),
        id: person.id,
        room: person.room,
        created: Date.now(),
        state: 0,
        closed: null,
      })
      break
    case 'status': {
      const row = s.issues.find((x) => x.created === a.created)
      check(row && [0, 1, 2].includes(a.state))
      row.state = a.state
      row.closed = a.state === 2 ? Date.now() : null
      break
    }
    case 'menu':
      check(/^\d{4}-\d{2}-\d{2}$/.test(a.date))
      s.menus[a.date] = meals.map((k) => str(a[k], 160))
      break
    case 'feedback':
      check(
        person && meals.includes(a.meal) && [1, 2, 3, 4, 5].includes(+a.rating),
      )
      s.feedback.unshift({
        id: person.id,
        date: day,
        meal: a.meal,
        rating: +a.rating,
        note: str(a.note),
      })
      break
    case 'notice':
      s.notices.unshift({
        date: day,
        title: str(a.title, 80),
        body: str(a.body, 500),
      })
      break
    default:
      throw Error('Unknown action')
  }
  return s
}

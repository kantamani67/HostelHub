import { seed, today, summary, apply, due, monthAt } from './app/model.js'
import assert from 'node:assert/strict'
const s = seed(),
  m = today().slice(0, 7)
const a = summary(s, m)
console.log(a)
assert.equal(
  a.income + a.pending,
  s.people.reduce((n, x) => n + x.rent, 0),
)
apply(s, { type: 'payment', id: 0, month: m, amount: 2500, method: 'Cash' })
assert.equal(due(s, s.people[0], m), 6000)
assert.throws(() =>
  apply(s, { type: 'payment', id: 0, month: m, amount: 6001, method: 'Cash' }),
)
apply(s, {
  type: 'expense',
  category: 'Electricity',
  month: m,
  amount: 500,
  note: 'Test',
})
assert.equal(summary(s, m).profit, a.profit + 2000)
assert.throws(() => apply(s, { type: 'assign', id: 0, room: 102 }))
apply(s, { type: 'assign', id: 0, room: 108 })
apply(s, { type: 'issue', id: 0, title: 'Check tap' })
assert.equal(s.issues[0].room, 108)
apply(s, { type: 'status', created: s.issues[0].created, state: 2 })
assert.ok(s.issues[0].closed)
apply(s, { type: 'feedback', id: 0, meal: 'Lunch', rating: 4, note: 'Great' })
apply(s, { type: 'notice', title: 'Info', body: 'Dinner at 7' })
apply(s, {
  type: 'menu',
  date: today(),
  Breakfast: 'Dosa',
  Lunch: 'Rice',
  Snacks: 'Tea',
  Dinner: 'Dal',
})
assert.equal(s.menus[today()][0], 'Dosa')
assert.equal(s.feedback[0].rating, 4)
assert.equal(s.notices[0].title, 'Info')
console.log('Passed')
import { beds, rooms, size, rates, monthly, floors, mix } from './app/model.js'
assert.equal(rooms.length, 32)
assert.equal(beds, 92)
assert.equal(
  rooms.reduce((a, r) => a + size(r) * rates[size(r)], 0),
  560000,
)
assert.equal(monthly(s.people[0], monthAt(m, -1)), 8500)
assert.equal(due(s, s.people[0], m), 2500)
for (const f of floors)
  assert.deepEqual(
    rooms.filter((r) => Math.floor(r / 100) === f).map(size),
    [1, 1, 2, 3, 3, 4, 4, 5],
  )
const all = seed()
for (const r of rooms) {
  const vacant = size(r) - all.people.filter((p) => p.room === r).length
  for (let n = 0; n < vacant; n++)
    apply(all, { type: 'assign', id: 'new', name: 'Test Resident', room: r })
  assert.throws(() =>
    apply(all, { type: 'assign', id: 'new', name: 'Extra Resident', room: r }),
  )
}
assert.equal(all.people.length, 92)
assert.equal(
  all.people.reduce((a, p) => a + p.rent, 0),
  560000,
)
console.log('Room mix, occupancy, historical rent and price checks passed')
import { readFileSync } from 'node:fs'
for (let i = 1; i <= 5; i++) {
  const jpeg = readFileSync('public/tour/pg-' + i + '.jpg')
  assert.equal(jpeg.readUInt16BE(0), 0xffd8)
  assert.ok(jpeg.length > 15000)
}
console.log('All five gallery assets verified')

# HostelHub · Rogal Villas

[Open the live demo](https://hostelhub-room-tour-67.dressyjay16.chatgpt.site) · [Explore room prices](https://hostelhub-room-tour-67.dressyjay16.chatgpt.site/#rooms) · [View the Hyderabad map pin](https://www.google.com/maps/search/?api=1&query=17.4336797%2C78.4388353)

HostelHub lets a student compare rooms before moving in and gives the owner a way to track what happens after move-in. Both views use the same sample records within a browser tab. Try recording rent as the owner, then switch to the student portal to see the remaining balance.

## A glimpse of Rogal Villas

![HostelHub tour showing the exterior, mess hall and covered bike parking](https://hostelhub-room-tour-67.dressyjay16.chatgpt.site/screens/tour.jpg)

The demo models **four floors, 32 rooms and 92 beds** in Hyderabad. Each floor has eight rooms and 23 beds. Open a room photo to inspect the layout, then check which floors have space.

| Room type | Rooms per floor | Total beds | Monthly rent per person |
|---|---:|---:|---:|
| Single | 2 | 8 | ₹8,500 |
| Double | 1 | 8 | ₹7,500 |
| Triple | 2 | 24 | ₹6,500 |
| Four-share | 2 | 32 | ₹5,500 |
| Five-share | 1 | 20 | ₹5,000 |

At full occupancy, the listed rents total **₹5,60,000 per month** before expenses. The dashboard uses actual entries in the demo to calculate collections.

## Owner dashboard

![Owner overview showing rent collection, costs, occupancy and pending requests](https://hostelhub-room-tour-67.dressyjay16.chatgpt.site/screens/owner.jpg)

The screenshot shows 72 occupied beds out of 92. The owner collected ₹3,82,500 and recorded ₹2,61,800 in expenses, leaving **₹1,20,700** for that month. The ₹54,500 still due is excluded from collections.

- Assign beds, move residents and check vacancies by floor.
- Record partial payments, log food and electricity costs, compare six months of trends and export financial data as CSV.
- Track repairs, publish menus, review meal feedback and post notices.

## Student portal

![Student view with room assignment, outstanding rent, meal schedule, notices and a maintenance ticket](https://hostelhub-room-tour-67.dressyjay16.chatgpt.site/screens/student.jpg)

Residents can check roommates and rent history, read notices, review meals, leave feedback and follow repair requests.

### Try a repair request

1. Open **Management → Student** and select a sample resident.
2. Choose **New complaint** and report a leaking tap.
3. Switch to **Owner → Maintenance** and mark the request in progress.
4. Return to the same student to check the updated status.

## How it works

| Technology | Role |
|---|---|
| React 19 and JavaScript | Render the gallery, forms and dashboards. Both roles use the same state. |
| CSS and Lucide React | Provide responsive layouts, charts and navigation icons. |
| Vinext, Vite and Cloudflare Workers | Build and serve the application. |
| Browser sessionStorage | Keep demo changes through a same-day refresh in the current tab. |
| Node.js assertions | Check room capacity, rent calculations and financial totals. |

The room tour lives in `app/tour.jsx`, the dashboards in `app/page.jsx` and the allocation rules, sample data and financial calculations in `app/model.js`.

### Run locally

Use Node.js 22.13 or newer and npm from the project root.

```sh
npm ci
node verify.mjs
npm run dev
```

## Demo boundaries and photos

Use fictional details only. Each visitor can switch roles without signing in. The public app has no shared resident database, payment processing or live booking service. Changes stay in the current tab and a new day starts fresh on reload.

Rogal Villas is a demonstration property. The map pin illustrates the location. The exterior, dining hall and parking photos come from [PGO](https://www.gopgo.in/hyderabad/gachibowli/pg/8937-sugathi-hometel-for-women/pgo-properties), [Bagan House](https://www.stanzaliving.com/hyderabad/hostel-pg-in-kukatpally/male/bagan-house) and [Manchester House](https://www.stanzaliving.com/bengaluru/pg-near-manyata-tech-park/co_ed/manchester-house). Each room photo links to its source in the tour.

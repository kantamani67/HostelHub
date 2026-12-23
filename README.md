# HostelHub · Rogal Villas

[Tour Rogal Villas](https://royalhostel-seven.vercel.app) · [Explore room prices](https://royalhostel-seven.vercel.app/#rooms) · [View the Hyderabad map pin](https://www.google.com/maps/search/?api=1&query=17.4336797%2C78.4388353)

Visitors can compare room layouts and monthly rent, open directions and call the hostel. Resident information and management records require sign-in.

## Who can access what?

| Visitor | Access |
|---|---|
| Guest | Tour, directions, contact and registration |
| Pending applicant | Application status only |
| Approved resident | Their room, payments, maintenance requests and feedback, plus hostel menus and notices |
| Owner | Assignments, approvals, revocation, operating costs, payments, analytics and the student portal |

Owners select **Sign in → Owner** to manage the hostel. Students select **Sign in → Student → New student? Sign up** and enter their current room, name, email and password. The owner must independently verify the applicant and their email in person. In **Student access**, assign a new resident or link the request to an existing resident in that room. Linking gives access to that resident’s history. Revoking access ends their sessions while preserving the room assignment and financial records.

## A glimpse of Rogal Villas

![HostelHub tour showing the exterior, mess hall and covered bike parking](docs/screens/tour.jpg)

Rogal Villas has **four floors, 32 rooms and 92 beds** in Hyderabad. Each floor has eight rooms and 23 beds. Open a room photo to inspect the layout, then call to confirm current vacancies.

| Room type | Rooms per floor | Total beds | Monthly rent per person |
|---|---:|---:|---:|
| Single | 2 | 8 | ₹8,500 |
| Double | 1 | 8 | ₹7,500 |
| Triple | 2 | 24 | ₹6,500 |
| Four-share | 2 | 32 | ₹5,500 |
| Five-share | 1 | 20 | ₹5,000 |

At full occupancy, the listed rents total **₹5,60,000 per month** before expenses. The dashboard uses recorded payments to calculate collections.

## Owner dashboard

These screenshots show illustrative data from the earlier prototype. No live resident data is included.

![Owner overview showing rent collection, costs, occupancy and pending requests](docs/screens/owner.jpg)

The screenshot shows 72 occupied beds out of 92. The owner collected ₹3,82,500 and recorded ₹2,61,800 in expenses, leaving **₹1,20,700** for that month. The ₹54,500 still due is excluded from collections.

- Assign beds, move residents and check vacancies by floor.
- Record partial payments, log food and electricity costs, compare six months of trends and export financial data as CSV.
- Track repairs, publish menus, review meal feedback and post notices.

## Student portal

![Student view with room assignment, outstanding rent, meal schedule, notices and a maintenance ticket](docs/screens/student.jpg)

Residents can check their room and rent history, read notices, review meals, leave feedback and follow repair requests.

## Technology and deployment

- React, Vite, CSS and Lucide React power the tour and dashboards.
- A Vercel Node.js function verifies permissions, filters resident responses and handles changes. The public app uses a private Vercel Blob store in Mumbai with conditional writes. The store holds a single small hostel dataset, so concurrent changes can require a refresh and retry.
- Passwords use salted scrypt. Sign-in uses an eight-hour secure HttpOnly cookie and revocable server-side sessions. The app does not send verification emails or process money.
- The first owner must present a private one-time setup code. Its fingerprint alone is in the repository. Keep login details in a password manager. No self-service password reset is provided.

## Development

Use Node.js 22.13+ or 24 LTS.

```sh
npm ci
npm test
npm run dev
npm run build
```

The local Vite server previews the tour only. The test suite exercises authentication with disposable in-memory records. The deployed API is restricted to the production origin. For a separate deployment, configure a separate private store, replace the origin in `api/portal.js`, and supply your own activation fingerprint in `server/activation.js`. Never commit the actual setup code or storage credentials.

## Photos

The photos illustrate possible layouts at other hostels. The exterior, dining hall and parking photos come from [PGO](https://www.gopgo.in/hyderabad/gachibowli/pg/8937-sugathi-hometel-for-women/pgo-properties), [Bagan House](https://www.stanzaliving.com/hyderabad/hostel-pg-in-kukatpally/male/bagan-house) and [Manchester House](https://www.stanzaliving.com/bengaluru/pg-near-manyata-tech-park/co_ed/manchester-house). Each room photo links to its source in the tour.

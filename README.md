# HostelHub · Hostel Management System

**[Explore the live website](https://royalhostel-seven.vercel.app/)** · [Compare rooms and rent](https://royalhostel-seven.vercel.app/#rooms) · [Owner dashboard](#owner-dashboard) · [Student portal](#student-portal) · [Run locally](#run-locally)

HostelHub brings room tours, student onboarding and monthly accounts into one web application. It models **Rogal Villas**, a 92-bed hostel in Hyderabad. Visitors can compare rooms without signing in. Once a student moves in, the owner can link their account to the right room and rent history.

![Rogal Villas room tour with the building exterior, mess hall and covered parking](docs/screens/tour.jpg)

> The screenshots show an earlier prototype with sample records. The tour uses example property photos. The live site requires sign-in for both portals.

## Explore the hostel

**4 floors · 32 rooms · 92 beds · 5 room types**

Each floor has eight rooms and 23 beds. Select a room type on the [live tour](https://royalhostel-seven.vercel.app/#rooms) to enlarge its photo, check the floor layout and compare monthly rent. Visitors can call the owner to confirm vacancies or open directions from the landing page.

| Room type | Rooms across all floors | Beds | Monthly rent per person | Rent at full occupancy |
|---|---:|---:|---:|---:|
| Single | 8 | 8 | ₹8,500 | ₹68,000 |
| Double | 4 | 8 | ₹7,500 | ₹60,000 |
| Triple | 8 | 24 | ₹6,500 | ₹1,56,000 |
| Four-share | 8 | 32 | ₹5,500 | ₹1,76,000 |
| Five-share | 4 | 20 | ₹5,000 | ₹1,00,000 |
| **Total** | **32** | **92** | | **₹5,60,000** |

The final column estimates monthly rent if every bed is occupied at the listed rate. The owner dashboard calculates collections from payments actually recorded.

## From signup to room access

1. **Apply.** A resident chooses **Sign in → Student → New student? Sign up** and enters their name, current room, email and password.
2. **Verify.** The owner opens **Sign in → Owner → Student access** and verifies the resident’s identity, email and room in person.
3. **Assign or link.** The owner creates a resident record or links the request to an existing record in that room. Linking gives the student access to that record’s history.
4. **Approve.** The resident checks their status or signs in again. The server returns only their personal records and shared hostel updates.

| Account | Access |
|---|---|
| Visitor | Public tour, prices, directions, phone contact and signup |
| Pending student | Application status while awaiting approval |
| Approved student | Personal room, payments, maintenance requests and meal feedback, plus shared menus and notices |
| Owner | All resident records, approvals, room allocation, finances, operations and student portal previews |

The server checks the selected role against the account at sign-in. Revoking access ends the student’s sessions while keeping their financial history and room assignment intact.

## Owner dashboard

![Owner dashboard with monthly collections, operating expenses, six months of trends and bed occupancy](docs/screens/owner.jpg)

The dashboard answers three questions an owner faces each month.

- **How many beds are free?** Filter rooms by floor, find a resident and move them to a room with space. The sample shows 72 of 92 beds occupied, leaving **20 vacancies**.
- **How much rent is still due?** Record full or partial payments and review outstanding balances. In the example, ₹3,82,500 was collected and ₹54,500 remained due.
- **How much was left after expenses?** Compare six months of collections and costs, then export the monthly figures as CSV. The example leaves **₹1,20,700** after subtracting ₹2,61,800 in expenses from ₹3,82,500 collected.

The owner can also publish menus, post notices, review meal ratings and update maintenance requests. Payment entries record money received outside the app.

## Student portal

![Student portal showing room details, rent due, the daily menu, notices and an open maintenance request](docs/screens/student.jpg)

Students can check their rent history, see what’s being served today and track a repair without visiting the office. For example, a resident reports a noisy ceiling fan. The owner sees the request under **Maintenance**, marks it **In progress** and closes it as **Resolved** after the repair. The resident can check the updated status in **My requests**.

## How it works

| Layer | Implementation |
|---|---|
| Public tour | React, CSS and Lucide React. Vite builds the app and pre-renders the public tour so the room details are available before JavaScript loads. |
| Business rules | JavaScript calculates room capacity, monthly rent, outstanding balances and operating costs. Room changes preserve earlier rental rates. |
| Access control | A Node.js function on Vercel validates sessions, checks permissions and filters each student’s response before sending it to the browser. |
| Authentication | Salted scrypt password hashes, secure HttpOnly cookies and revocable eight-hour sessions. Owner activation requires a one-time private code. |
| Storage | Private Vercel Blob storage in Mumbai holds one hostel dataset. Conditional writes and bounded retries protect concurrent updates. |
| Deployment | Changes to the GitHub `main` branch trigger a Vercel production build. |

### Code guide

- [Room tour](app/tour.jsx) and [account access](app/access.jsx)
- [Owner and student dashboards](app/page.jsx) and [rent calculations](app/model.js)
- [API endpoint](api/portal.js), [permission checks](server/access.js) and [storage transactions](server/store.js)
- [Business rule tests](verify.mjs) and [access-control tests](verify-access.mjs)

## Run locally

Use Node.js 22.13+ or Node.js 24 LTS with npm.

```sh
git clone https://github.com/kantamani67/HostelHub.git
cd HostelHub
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite to explore the public tour. Run `npm run build` to generate the production assets in `dist/`.

The test suite uses disposable records to exercise room assignments, payment limits, approval, role mismatches, student privacy, session revocation and conflicting writes.

### Deployment notes

The local Vite server previews the public interface only. The private API checks the production origin. For a separate deployment, configure a new private store, update the origin in `api/portal.js`, replace the activation fingerprint in `server/activation.js` and update the public URLs in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

Keep the activation code and storage credentials out of version control. The current release uses manual resident verification and has no self-service password reset.

'use client'
import { useState, useEffect, useRef } from 'react'
import {
  Building2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Maximize2,
  X,
  BedDouble,
  Check,
  Layers,
} from 'lucide-react'
import { mix, rooms, floors, rates, size, beds, titles } from './model'
const sources = [
  [
    'https://www.stanzaliving.com/girls-pg-hostel-paying-guest-near-hyderabad',
    'Stanza Living · Hyderabad',
  ],
  [
    'https://www.stanzaliving.com/coliving-pg-paying-guest-for-working-professionals-near-suchitra-bus-stop-quthubullapur-main-road-vennalagadda-qutubullapur-hyderabad-slnc71ai39a11',
    'Stanza Living · Suchitra',
  ],
  ['https://cofynd.com/co-living/hyderabad/madhapur', 'CoFynd · Madhapur'],
  [
    'https://www.stanzaliving.com/paying-guest-pg-hostel-near-malla-reddy-health-city-mrhc-jeedimetla-main-road-venkatarama-colony-hyderabad-slngag1c197i1',
    'Stanza Living · Jeedimetla',
  ],
  [
    'https://www.chennaiproperties.com/rent/pg-hostels/t-nagar',
    'Chennai Properties · T Nagar',
  ],
]
const details = [
  '',
  'One bed beside a study desk, with a wardrobe and a window.',
  'Two single beds face each other across a shared aisle.',
  'Three single beds with bedside storage and a window.',
  'Four individual beds with tall wardrobes between them.',
  'Five single beds in a row, with wooden dividers between them.',
]
const photo = (k) => '/tour/pg-' + k + '.jpg'
const money = (k) => '₹' + rates[k].toLocaleString('en-IN')
const name = (k) => titles[k] + ' room'
const numbers = [1, 2, 3, 4, 5]
const pin = '17.4336797%2C78.4388353'
const scenes = [
  [
    'building',
    'Hostel exterior',
    'Four-storey hostel with open balconies',
    'PGO · Sugathi Hometel',
    'https://www.gopgo.in/hyderabad/gachibowli/pg/8937-sugathi-hometel-for-women/pgo-properties',
  ],
  [
    'mess',
    'Mess hall',
    'Dining tables and chairs in a bright yellow mess hall',
    'Stanza Living · Bagan House',
    'https://www.stanzaliving.com/hyderabad/hostel-pg-in-kukatpally/male/bagan-house',
  ],
  [
    'parking',
    'Covered parking',
    'Motorbikes parked under the building',
    'Stanza Living · Manchester House',
    'https://www.stanzaliving.com/bengaluru/pg-near-manyata-tech-park/co_ed/manchester-house',
  ],
]
function Glimpse() {
  const [index, select] = useState(0)
  const viewer = useRef(null)
  const move = (n) => select((i) => (i + n + scenes.length) % scenes.length)
  const [file, label, alt, source, url] = scenes[index]
  return (
    <section
      aria-label="Hostel at a glance"
      onKeyDown={(e) => {
        e.stopPropagation()
        if (viewer.current.open) {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }
      }}
    >
      <div className="glimpse">
        {scenes.map(([id, title, description], i) => (
          <button
            key={id}
            onClick={() => {
              select(i)
              viewer.current.showModal()
            }}
            aria-label={'Enlarge ' + title}
          >
            <img src={'/tour/' + id + '.jpg'} alt={description} />
            <span>
              {title}
              <Maximize2 size={17} />
            </span>
          </button>
        ))}
      </div>
      <div className="credits">
        <span>Demo property · Example photos from other hostels</span>
        <a href="#rooms">Explore rooms &amp; rent ↓</a>
      </div>
      <dialog ref={viewer} className="sceneViewer" aria-label="Hostel photos">
        <div className="light">
          <button
            aria-label="Close photo"
            onClick={() => viewer.current.close()}
          >
            <X />
          </button>
          <img src={'/tour/' + file + '.jpg'} alt={alt} />
          <div className="tourControls">
            <button aria-label="Previous photo" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <span aria-live="polite">{label}</span>
            <button aria-label="Next photo" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
          <a href={url} target="_blank" rel="noreferrer">
            Example photo · {source}
          </a>
        </div>
      </dialog>
    </section>
  )
}
export default function Tour({ state, manage }) {
  const [kind, choose] = useState(1),
    [zoom, setZoom] = useState(false)
  useEffect(() => {
    const el = document.querySelector('.tourStrip button[aria-pressed=true]')
    if (el && el.parentNode.scrollWidth > el.parentNode.clientWidth)
      el.parentNode.scrollLeft = el.offsetLeft - el.parentNode.offsetLeft - 12
  }, [kind])
  const counts = (r) => state.people.filter((p) => p.room === r).length
  const available = (k) =>
    rooms.filter((r) => size(r) === k).reduce((n, r) => n + k - counts(r), 0)
  const change = (n) => choose(((kind + 4 + n) % 5) + 1)
  const controls = (
    <div className="tourControls">
      <button onClick={() => change(-1)} aria-label="Previous room">
        <ChevronLeft size={20} />
      </button>
      <span>0{kind} / 05</span>
      <button onClick={() => change(1)} aria-label="Next room">
        <ChevronRight size={20} />
      </button>
    </div>
  )
  const credit = (
    <a href={sources[kind - 1][0]} target="_blank" rel="noreferrer">
      Example photo · {sources[kind - 1][1]}
    </a>
  )
  return (
    <div
      className="tour"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') change(-1)
        if (e.key === 'ArrowRight') change(1)
        if (e.key === 'Escape') setZoom(false)
      }}
    >
      <nav>
        <div className="brand">
          <span>
            <Building2 size={22} />
          </span>
          HostelHub
        </div>
        <div className="tourTabs">
          <b>Room tour</b>
          <button onClick={() => manage(false)}>
            <LayoutDashboard size={16} />
            Management
          </button>
        </div>
      </nav>
      <div className="tourWrap">
        <div className="tourTitle">
          <div>
            <div className="tourCity">
              <MapPin size={15} />
              <a
                href={'https://www.google.com/maps/search/?api=1&query=' + pin}
                target="_blank"
                rel="noreferrer"
              >
                Hyderabad, Telangana
              </a>{' '}
              ·{' '}
              <a
                href={
                  'https://www.google.com/maps/dir/?api=1&destination=' + pin
                }
                target="_blank"
                rel="noreferrer"
              >
                Directions ↗
              </a>
            </div>
            <h1>Rogal Villas</h1>
          </div>
          <div className="facts">
            <span>
              <Layers />4 floors
            </span>
            <span>
              <Building2 />
              {rooms.length} rooms
            </span>
            <span>
              <BedDouble />
              {beds} beds
            </span>
          </div>
        </div>
        <Glimpse />
        <h2 id="rooms">Rooms &amp; rent</h2>
        <div className="hero">
          <div className="heroCopy" aria-live="polite">
            <div className="eyebrow">
              <i />
              {available(kind)} {available(kind) === 1 ? 'bed' : 'beds'}{' '}
              available
            </div>
            <h2>{name(kind)}</h2>
            <p>{details[kind]}</p>
            <div className="rate">
              {money(kind)} <span>per person / month</span>
            </div>
            <button
              className="floorLink"
              onClick={() =>
                document
                  .getElementById('floors')
                  .scrollIntoView({ behavior: 'smooth' })
              }
            >
              Check rooms by floor
            </button>
          </div>
          <div className="heroPhoto">
            <img src={photo(kind)} alt={details[kind]} key={kind} />
            <button
              className="zoom"
              aria-label="Enlarge room photo"
              onClick={() => setZoom(true)}
            >
              <Maximize2 size={17} />
            </button>
            {controls}
          </div>
        </div>
        <div className="tourStrip">
          {numbers.map((k) => (
            <button
              key={k}
              aria-pressed={kind === k}
              aria-label={'Show ' + name(k)}
              onClick={() => choose(k)}
            >
              <img src={photo(k)} alt="" />
              {kind === k && (
                <span className="tick">
                  <Check size={15} />
                </span>
              )}
              <div>
                {titles[k]}
                <small>{money(k)} / month</small>
              </div>
            </button>
          ))}
        </div>
        <div className="credits">
          {credit}
          <span>
            Photos from other PGs for comparison. Monthly rent is per person.
          </span>
        </div>
        <section id="floors">
          <header>
            <div>
              <h2>{titles[kind]} availability</h2>
              <p>
                Each floor has eight rooms. Select a different room type above
                to compare vacancies.
              </p>
            </div>
            <button className="primary" onClick={() => manage(true)}>
              Manage rooms
            </button>
          </header>
          <div className="floorGrid">
            {floors.map((f) => (
              <div key={f}>
                <b>Floor {f}</b>
                {rooms
                  .filter((r) => Math.floor(r / 100) === f && size(r) === kind)
                  .map((r) => (
                    <div className="floorRow" key={r}>
                      Room {r}
                      <span
                        className={
                          'badge ' + (kind === counts(r) ? 'full' : 'b2')
                        }
                      >
                        {kind === counts(r)
                          ? 'Full'
                          : kind - counts(r) + ' free'}
                      </span>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </section>
        <p style={{ textAlign: 'center', marginTop: 32 }}>
          <a href="/project.html">About HostelHub · Project README</a>
        </p>
      </div>
      {zoom && (
        <div
          className="light"
          role="dialog"
          aria-modal="true"
          aria-label="Room photo"
        >
          <button
            autoFocus
            aria-label="Close photo"
            onClick={() => setZoom(false)}
          >
            <X />
          </button>
          <img src={photo(kind)} alt={details[kind]} />
          {controls}
          {credit}
        </div>
      )}
    </div>
  )
}

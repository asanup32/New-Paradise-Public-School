# New Paradise Public School — demo web application

**Version 1.9**

A complete school website + staff portal in **plain HTML, CSS and JavaScript**. No framework, no
build step, no server. All data lives in the browser's `localStorage`, so it runs by opening one
file.

**Classes: Nursery to Class 8 only.** UP Board, English Medium.
Laxmipur Suras, Campierganj, Gorakhpur, UP 273158 · Reg. No. 1740/2017-18 · UDISE 09501606805.

## School details

| Field | Value |
|---|---|
| Address | New Paradise Public School, Laxmipur Suras, Campierganj, Gorakhpur, Uttar Pradesh – 273158 |
| Affiliation | UP Board |
| Medium | English |
| Classes | Nursery to Class 8 |
| Established | 2017 |
| Reg. No. | 1740/2017-18 |
| UDISE No. | 09501606805 |
| Office hours | Monday–Saturday, 8:00 am – 3:00 pm |
| Map | OpenStreetMap embed + marker at **27.083384, 83.313371**; directions link uses the school's shared Google Maps link |

Phone and email are not published in any public listing; the Contact page says so and points visitors
to the enquiry form. Add the school's real number/email to the Contact card when available.

## Run it

Double-click **`index.html`** (Chrome or Edge recommended). That is the whole install.

```powershell
Start-Process .\index.html
```

## Demo logins

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | Administrator — everything |
| `clerk` | `clerk123` | Clerk — students, teachers, fees, read-only marks/attendance |
| `teacher1` | `teacher123` | Teacher — own class 5-A, Mathematics; **no fee access** |

## What's new in 1.9

- **Smoother dropdowns:** opacity + slide/scale transitions on desktop, a max-height accordion on
  mobile, and a hover bridge so the menu does not close while moving the cursor into it.
- **Mobile responsive pass:**
  - Compact header at ≤640 px (50 px logo, smaller wordmark, Login and menu buttons).
  - Single-column grids and forms on phones; two-column details.
  - Reduced hero/page heading sizes, balanced heading wrapping, tighter section padding.
  - Smaller admission photo/map, narrower carousel cards, scrollable mobile nav, footer stacks.
  - `overflow-x: clip` prevents sideways scrolling without breaking sticky headers.
- **Landing page stays lightweight:** CSS-only transitions, no new libraries, no new images.
  The hero glow is disabled on phones to reduce paint cost.

## What's new in 1.8

- **Every dropdown item now opens its own page:**
  - About Us → Our Pillars · Vision & Mission · Leadership
  - Academics → Pre-Primary · Primary Grade I–V · Secondary Grade VI–VIII
  - Admission → Admission Process · Campus & Facility · School Services
- **Book a Tour removed** from the Admission dropdown.
- **Campus restored to the top bar** as its own item (the photo-gallery page).
- **Desktop dropdowns open on hover** (no click needed); touch devices still tap to open. Clicking any item navigates to that module’s page.
- All detail pages share the same page-head, card and spacing system, so the navigation and layout stay consistent.
- “Secondary” remains labelled without “ICSE” to match the UP Board affiliation.

## What's new in 1.7

- **Top navigation rebuilt with dropdowns:**
  - **About Us:** Our Pillars · Vision & Mission · Leadership
  - **Academics:** Pre-Primary · Primary Grade I–V · Secondary Grade VI–VIII
  - **Admission:** Admission Process · Book a Tour · Campus & Facility · School Services
  - plus Home, Notice Board and Contact.
- **Campus removed from the top bar**; it remains reachable through **Admission → Campus & Facility**.
- **Parent login removed** from the home quick links and CTA; replaced by Notice board and Apply for admission. The staff **Login** button remains.
- About gained a **Leadership** section; Academics gained **Admission Process** (four steps) and **School Services** sections. Dropdown items scroll to their anchors.
- “Secondary” is labelled without “ICSE” to stay consistent with the school’s UP Board affiliation.

## What's new in 1.6

- **Header:** logo increased to 64 px; “New Paradise / Public School” now both large and stacked,
  with the compact address directly beneath in small muted text.
- **Academics admission block:** a real campus photo now sits in the copy column (outside the form),
  and the form has a **Previous school (if any)** field, stored with the lead and shown in the
  Enquiries inbox.
- **Admin → Site settings:** edit or hide the admissions label, show/hide the whole Academics
  admission block, and edit its heading and intro text. Changes apply immediately to the public
  home and Academics pages.

## What's new in 1.5

- **Bigger logo** in the header, portal sidebar and footer, with a compact address line under the
  school name (hidden on narrow screens).
- **Two distinct enquiry forms:**
  - **Academics → Get admission:** student name, parent, phone, email, class applying for,
    preferred call time and message. Saved with `source: "academics"`.
  - **Contact:** general enquiry with a subject (Admissions / Fees / Transport / Documents / Other).
    Saved with `source: "contact"`.
- **Admin/Clerk → Enquiries:** source badges, search, status (New / Contacted / Closed), an unread
  count in the sidebar, and **Email office / SMS parent / SMS office** action links.
- **Notification wiring:** set `N.NOTIFY_EMAIL` and `N.NOTIFY_PHONE` in `js/store.js` to the
  school's real details. Email alerts use formsubmit.co (no key); the first submission sends an
  activation link. SMS actions open the phone's messaging app pre-filled — automatic SMS needs
  Twilio/MSG91 plus DLT registration.

**Static-site caveat:** the enquiry inbox uses `localStorage`, so it shows leads submitted in the
same browser. Cross-device/visitor notification works through the email constant; true shared lead
storage needs a backend or form service.

## What's new in 1.4

The home hero was rebuilt as a full-screen cinematic section:

- **Glass navbar** over the hero (`rgba(255,255,255,.1)` + 12 px blur), white nav links, white
  login button, and it reverts to the normal light sticky bar on every other public page.
- **Ticker removed** from the top so the hero starts clean; the same notices remain in the
  “Latest notices” section below.
- **Hero:** `min-height: 100vh`, maroon → red → amber gradient with radial spotlights, curved SVG
  wave, 900-weight headline, white solid + outline CTAs, floating stat badges, and a 4° tilted
  floating logo card. Headline elements fade up on load.
- **Campus highlights carousel** moved below the hero on a light-grey band, with a
  “CAMPUS HIGHLIGHTS” label, larger rounded cards and an 8 px hover lift.
- Smooth scrolling, and all animations are disabled under `prefers-reduced-motion`.
- **AI campus photos:** the eight seeded highlight images (school building, classrooms,
  playground, prayer assembly, computer lab, school van, library, annual function) are
  AI-generated, stored locally in `assets/highlights/` as 600×400 JPEGs. Regenerate with
  `tools/fetch-highlights.sh` then `tools/crop-highlights.ps1`; admin-uploaded replacements are
  never overwritten.

## What's new in 1.3

A continuous **scrolling photo strip** now runs across the landing page, compact and directly under
the flash-news ticker with no heading row. It is fully admin-managed:

- **Public:** photos scroll horizontally in an endless loop, pause on hover, and fade at the edges.
  Sized to the page (300 × 200 px desktop, 260 × 175 px tablet, 220 × 150 px phone) with
  `object-fit: cover`, so mixed photo shapes stay in proportion.
- **Admin:** log in as admin → **Structure & gallery** → **Scrolling photo strip**. Add, edit,
  delete, hide/show, and reorder photos with ↑ ↓. Each photo has a title shown as a caption.
- Managed in `npps_scroller`; hidden photos stay stored but leave the loop. No new libraries or
  external requests.

## What's new in 1.2

The public landing page was rebuilt with a more graphic, image-led school-website feel, in the
existing red/cream theme and with **no new libraries or external photos**:

- **Flash-news ticker** across the top, fed by the published notices.
- **Full-bleed hero** with layered gradient shapes, a crest card, floating live stat chips and a
  wave transition — all CSS/SVG.
- **Quick-link cards** for admissions, academics, campus and parent/staff login.
- **Live stats band** (students, teachers, classes, years) computed from the demo data.
- **Welcome section** with a photo/logo collage and school motto.
- **Notices and school calendar side by side** — the calendar reads the annual curriculum module.
- **Campus gallery strip** showing the first four gallery photos.
- Responsive down to 390 px; respects `prefers-reduced-motion`.
- **Final school logo** adopted site-wide: `Logo Final1.png` (2048 px source) optimized to
  `assets/logo.png` (256 px, ~100 KB) for the header, hero, sidebar, footer, fee receipts, admit
  cards and result cards.

## What's new in 1.1

Version 1.0 covered students, staff, fees, marks, attendance, notices and promotions. Version 1.1
adds the modules that were missing from the architecture plan:

| Module | Where | Notes |
|---|---|---|
| School structure / gallery | Portal → **Structure & gallery**; public **Campus** page | Upload photos, tag one of 14 campus categories, edit and delete. |
| Student accounts | Portal → **Student accounts** | Auto account numbers (`NPPS-<year>-001`), searchable directory, printable fee statement per student. |
| Books & syllabus | Portal → **Books & syllabus** | Class-wise books, publisher, lesson/chapter count, notes. |
| Annual curriculum | Portal → **Annual curriculum** | Month, working days, leaves, total working days, festivals/exams/PTM. |
| Transport | Portal → **Transport** | Van photo cards plus route, van, driver, phone and monthly rent. |
| Stock register | Portal → **Stock register** | Goods, current quantity, requirement, short/adequate status. |
| Examination | Portal → **Examination** | Quarterly / Half Yearly / Annual. Time table, printable admit card, question-paper upload, result sheet and printable result card. |

Aadhaar is stored as **last four digits only** (`XXXX XXXX 1234`) alongside the scanned document —
the full number is never kept in `localStorage`. Role names are unchanged from 1.0
(`admin`, `clerk`, `teacher`).

## Academic years and promotion

- Years are generated automatically: **2017-18** through the **current** and **next** academic year.
  The academic year runs April–March, so on 2026-11-30 the list ends at **2026-27** and **2027-28**;
  from April 2027 it ends at **2027-28** and **2028-29**.
- The current year is active by default and moves forward automatically each April. An admin can
  pre-activate the next year from **Promotions → Academic years**.
- Every admission is tagged with an academic year. The student list can be filtered by year.
- **Promotions** (admin): choose *from* year, *to* year, class and section, then tick individual
  students or the header checkbox to select the whole batch. Transferring moves each student up one
  class in the target year and records an academic-history entry on their profile.
- **Class 8 → passed out**: students are marked *Left* with reason “Completed Class 8”.
- Pre-activate the next year when you are ready for it to become the default.

## Student records

- **Photographs (required for a new admission):** student, father, mother. JPG/PNG, automatically
  resized to 320px before saving.
- **Documents (optional):** student / father / mother Aadhaar card, birth certificate, leaving
  certificate, transfer certificate, previous marksheet. Accepts **PDF, JPG, PNG**; each file is
  capped at **350 KB** (images are recompressed first).
- Each document can be viewed from the student profile; missing ones are listed as *Missing* so the
  office can chase them.
- Deleting a document in the edit form removes its stored data too.

## What each role sees

**Public (no login):** Home, About, Academics (Nursery–8), Notice board, Contact + admission
enquiry form.

**Admin:** dashboard, students, teachers, clerks, fees (payments / defaulters / fee setup), marks
(entry / marksheet / class summary), attendance (mark / report), notice board, **promotions &
academic years**, reports, profile + demo reset.

**Clerk:** dashboard, students, teachers, fees (record + receipts + defaulters), marks (read-only),
attendance (read-only), profile and password change. No promotions, no fee setup.

**Teacher:** dashboard for own class, own-class student list and registration, marks entry limited
to own class + subject, attendance for own class, profile and password change. Fee data is not
reachable from any teacher route or action.

## Project layout

```
index.html          public site + portal shell + login
styles.css          brand theme, responsive layout, print styles
js/store.js         storage, seed, auth, academic years, fees/marks/attendance, documents
js/views.js         every screen as an HTML template
js/app.js           router, role guards, modals, forms, tables, promotion logic
assets/logo.png     web logo — 256 px, used everywhere
assets/Logo Final1.png  original 2048 px logo source
assets/highlights/  8 AI campus photos (600×400 JPEG)
shots/              local-only verification screenshots (gitignored)
tools/cdp-shot.js   headless-Chrome screenshot helper (dev only)
tools/v11-smoke.js  headless module/landing smoke test (dev only)
tools/ref-capture.js reference-site text + screenshot capture (dev only)
tools/fetch-highlights.sh  download the AI campus photos (rate-limited free API)
tools/crop-highlights.ps1  crop + compress the downloaded photos
```

## Data stored in the browser

`npps_users`, `npps_students`, `npps_teachers`, `npps_clerks`, `npps_fees`, `npps_marks`,
`npps_attendance`, `npps_notices`, `npps_enquiries`, `npps_years`, `npps_session`, `npps_settings`,
`npps_gallery`, `npps_books`, `npps_curriculum`, `npps_transport`, `npps_stock`, `npps_timetables`,
`npps_papers`, `npps_scroller`, plus one `npps_doc_<id>` key per uploaded document or question paper.

Reset everything: log in as admin → **My profile → Reset demo data**. Or in DevTools console:
`localStorage.clear(); location.reload()`.

## Verification performed

- Headless Chrome rendered every admin, clerk and teacher view — including **Promotions** — with
  zero JS exceptions.
- **New admission with files**: three photographs and a PDF transfer certificate were attached
  through the real form, saved, and the document was read back from storage.
- **Batch promotion**: added academic year `2028-29`, selected all students in Class 3-B, and
  transferred them to `2027-28` / Class 4 with a history entry.
- Role isolation re-checked: promotions is absent from teacher and clerk navigation; no fee,
  receipt or defaulter text reaches a teacher session.
- True 390px mobile emulation — no horizontal overflow.

### 1.1 verification (2026-12-05)

`node tools/v11-smoke.js` loads the app in headless Chrome, signs in as admin and asserts: no JS
exceptions; gallery, accounts, books, curriculum, transport, stock and examination all render;
account numbers exist for every student; admit card, result sheet, result card and question-paper
tabs render; the fee statement renders; the public gallery is populated; and the landing page's
ticker, live stats, calendar and gallery strip are populated.

## Honest limitations (read before real use)

- **Client-side auth only.** Anyone with the file can open DevTools and read or change the data.
  Passwords use a non-cryptographic digest — a demo, not a security boundary.
- **Data is per browser, per device.** A clerk's entry on one laptop does not reach the principal's
  phone. No real accounts, no backups, no server.
- **Document storage is tight.** `localStorage` is roughly 5 MB per browser. Seven documents at the
  350 KB cap can approach 2.5 MB for a single student, so keep scans small. When storage fills, the
  app shows an error and refuses the upload rather than losing data silently.
- IndexedDB was tested for larger files but **hangs on `file://` pages in Chrome**, so documents use
  capped data URLs instead.
- **Not suitable for real student or fee records** without a backend.

## Upgrade path

A Next.js + Postgres (Vercel + Neon) scaffold for the real multi-user version already exists at
`..\new-paradise-public-school\`. The data model here (users, students, teachers, clerks, fees,
marks, attendance, notices, academic years, promotions, documents) maps 1:1 onto it; the UI can be
reused as the design reference.

## Version history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-30 | Public site, staff portal (admin/clerk/teacher), students, staff, fees, marks, attendance, notices, academic years and promotions. |
| 1.1 | 2026-12-05 | Added gallery/structure, student accounts + fee statements, books & syllabus, annual curriculum, transport, stock register and the examination module. School identity corrected to UP Board, Gorakhpur. Aadhaar stored as last-4 only. Roles unchanged. |
| 1.2 | 2026-12-05 | Redesigned the public landing page: ticker, graphic hero with crest and floating stats, quick links, live stats band, welcome collage, notices + calendar, campus gallery strip. Original theme kept; no new dependencies or external images. Final logo (`Logo Final1.png`) optimized and adopted site-wide. |
| 1.3 | 2026-12-05 | Added the admin-managed scrolling photo strip on the landing page (add/edit/delete, hide/show, reorder). Proportionate fixed-height cards with edge fades and hover-pause; replaces the static four-photo strip. |
| 1.9 | 2026-12-05 | Smooth dropdown transitions, hover bridge, mobile accordion menus; full phone responsive pass (header, grids, forms, headings, images, footer) while keeping the landing page lightweight. |
| 1.8 | 2026-12-05 | Each dropdown item is now a dedicated page; Book a Tour removed; Campus restored to the top bar; desktop dropdowns open on hover, touch taps still work. |
| 1.7 | 2026-12-05 | Top nav dropdowns (About/Academics/Admission), Campus removed from top, Parent login removed, new Leadership / Admission Process / School Services sections with anchor navigation. |
| 1.6 | 2026-12-05 | Header logo 64 px with stacked school name + address. Admission block campus photo and previous-school field. Admin Site settings to edit/hide the admissions label and show/hide/edit the Academics admission block. |
| 1.5 | 2026-12-05 | Bigger logo + compact address line. Academics admission form separate from Contact enquiries (`source` tagging). Admin/Clerk Enquiries inbox with unread badge, status, Email/SMS actions and notification settings. Configurable email alerts via `N.NOTIFY_EMAIL`. |
| 1.4 | 2026-12-05 | Cinematic full-screen hero with glass navbar overlay, maroon→amber gradient, spotlight, wave, fade-up headline and tilted logo card. Carousel moved below the hero with a “Campus Highlights” label and hover lift. Ticker removed from the top. Eight AI campus photos added. Contact page populated with address, affiliation, Reg./UDISE, office hours, directions and an OpenStreetMap embed; About gained a “School at a glance” card. |

Deferred from the plan (needs a backend or external account): SMS alerts to defaulters (Indian DLT
registration required), component fee heads (tuition/van/other) and principal-approval workflow for
admissions. These belong to the Next.js + Postgres version.

## Browser support

Chrome, Edge, Firefox and Safari (current versions). Requires `localStorage`; without it the app
still runs for the session but data is not saved.

# دورك Dawrak: clickable prototypes

Throwaway prototypes in plain HTML, CSS and JavaScript. There is no build step and there are no modules, so every page also opens with a double-click.

**Start at the hub:** `prototypes/index.html`. It has a card for each prototype, and every feature links straight to its own page.

| Prototype | What it is | Entry |
| --- | --- | --- |
| `mobile/` | The customer app. On a phone it fills the screen; on a computer it sits inside a drawn iPhone | `mobile/index.html` → `splash/` |
| `web/dashboard/` | The shop dashboard: desktop with a sidebar, phone with a floating tab bar | `web/dashboard/index.html` → `today/` |
| `web/booking-link/` | The public booking page a shop shares on WhatsApp or as a QR code (phone width) | `web/booking-link/index.html` → `booking/` |
| `admin/` | The Dawrak team's admin dashboard (built by the admin agent) | `admin/index.html` |
| `shared/` | `brand.css` (tokens and base parts) and `art.js` (icons and drawn pictures), the single source for every prototype; `gallery.html` previews them; `sync.sh` copies them into each `core/` | |

## Open locally

Double-click `prototypes/index.html`, or serve the folder:

```bash
cd prototypes && python3 -m http.server 8000
```

Then open http://localhost:8000/. The "prototypes" entry in `.claude/launch.json` does the same thing.

**Trying the phone layout on a computer:** use the browser's device mode (390 × 844).

## The folder rule: one folder per feature, and each feature is its own page

Every prototype has the same shape:

```
<prototype>/
  index.html            only redirects: to the feature that holds the screen in the hash, or to the first feature
  core/                 shared by every page of this prototype
    brand.css, art.js   copies of shared/ (run shared/sync.sh after editing the originals)
    app.css, app.js     shell (device frame / sidebar / tab bar), router, journeys menu, dead-end audit
    ui.js (+ ui.css)    shared helpers and parts
    data.js             data several features use (shops, barbers, the user, today)
    routes.js           which feature folder holds each screen: the map the router uses to cross pages
  <feature>/
    index.html          the feature's page: loads ../core/, then its own data.js and <feature>.js
    <feature>.js        its screens, plus the overlays it opens
    <feature>.css       its own styles (only if it has any)
    data.js             data only this feature uses
```

- **New screens** go in their feature's folder, or in a new feature folder (kebab-case English name), with a line in `core/routes.js`.
- **Connected through core only.** A feature never loads another feature's files. It links to other screens by name only (`data-go="shop"`). The router changes the hash when the screen is on the same page; otherwise it opens `../shop/index.html#shop`.
- **State across pages** goes in the hash params, e.g. `#ticket?shop=nokhba&slot=6:00`. Each page reads them on arrival and tidies the address back to `#ticket`. sessionStorage holds a copy only as a fallback. The back button and in-app back arrows keep working across pages.
- **Pieces several pages draw** live in core. For example, `mobile/core/parts.js` holds the picture of home that the welcome screen and the search backdrop show, and the cancel sheet that opens over the live ticket and over my bookings.

### mobile/

```
mobile/
  index.html          → splash/ (or the feature holding #<screen>)
  core/               brand.css art.js app.css app.js ui.js data.js routes.js parts.js
  splash/             splash, splash-back
  onboarding/         welcome, phone, otp, name, perm-location, perm-notify
  home/               home, home-refresh, home-b, home-c, home-dark, the 4 area sheets, rebook
  search/             search, search-results, search-empty
  map/                explore, explore-shop
  shop/               shop, shop-team, shop-photos, shop-hours, shop-photo, shop-call, shop-share, shop-closed, barber, barber-photo
  booking/            book, book-two, book-full, book-fast
  take-a-number/      number, number-live, number-turn
  ticket/             ticket, ticket-share, live, live-share, leave-push, leave-now, lock, late, late-reply, arrived, chair, done (+ cancel sheet)
  my-bookings/        bookings, bookings-done, bookings-cancelled, bookings-empty, reschedule, rescheduled, cancel, cancelled, memory
  notifications/      alerts, alerts-empty
  account/            account, profile, favourites, notif-prefs, help, privacy, delete-account, logout
  edge-states/        edge-states, offline
```
Each feature folder holds `index.html`, `<feature>.js`, `<feature>.css` and `data.js`. 73 screens.

### web/dashboard/

```
web/dashboard/
  index.html          → today/
  core/               brand.css art.js app.css app.js ui.js ui.css data.js routes.js
                      overlays.js overlays.css: the sheets several pages open (quick add, booking detail,
                      move, cancel booking, no-show, walk-in, QR poster, go Pro)
  sign-in/            signin, signin-otp
  setup/              setup-shop, setup-barbers, setup-services, setup-hours, setup-ready, invite
  today/  bookings/  queue/  activity/  reports/  plan-and-sms/  reminders/  shop-profile/  more/
  team/               team (+ service sheet)
  customers/          customers, block (+ customer, block-new)
  booking-link/       link (+ link-preview)
  barber-app/         barber-login, barber-day
```
23 screens and 12 overlays. An overlay lives with the only feature that opens it. The eight that several pages open live in `core/overlays.js`, so they appear over whichever page you are on.

### web/booking-link/

```
web/booking-link/
  index.html          → booking/
  core/               brand.css art.js app.css app.js data.js routes.js
  booking/            book, book-service, book-time, book-confirm, book-check, book-friday
  ticket/             ticket, ticket-app, sms
  manage/             manage, manage-move, manage-moved, manage-late, manage-late-sent, manage-cancel, manage-cancelled
  shop-states/        closed, full, paused
  not-found/          notfound, notfound-app
```
21 screens.

## How the prototypes link to each other

All links use relative paths.

| From | To |
| --- | --- |
| Hub cards | Each feature's own page, e.g. `mobile/home/index.html#home`, `web/dashboard/queue/index.html#queue` |
| "كل النماذج" in each prototype's journeys menu (dashboard: sidebar footer, and `more` on phone) | The hub |
| Booking link, ticket → "open in the app" (store buttons) | `mobile/ticket/index.html#ticket` |
| Dashboard, booking link & QR → "معاينة صفحة الزبون" | `web/booking-link/booking/index.html#book` |
| Customer app, share a shop (استوديو نادر) → "شوف الصفحة اللي يفتحها صاحبك" | `web/booking-link/booking/index.html#book` |
| Admin, "view as owner" (added by the admin agent) | `web/dashboard/today/index.html#today` |

## Moving around and checking

- The small "الرحلات" button opens the journeys menu (press `j` on a keyboard). It starts each journey from the beginning and lists every screen of the prototype, across all its pages.
- Every tap leads somewhere. Each page has a dead-end check in the browser console: `App.audit()` (mobile), `DASH.audit()` (dashboard), `BL.audit()` (booking link). `list()` gives the screens on that page and `all()` every screen in `routes.js`.

## Shared brand files

`shared/brand.css` and `shared/art.js` are the single source. After editing them, run:

```bash
sh prototypes/shared/sync.sh
```

## Hosting rules

- **What the pages may load:**
  - relative files;
  - inline code;
  - Google Fonts (Alexandria, Cairo, IBM Plex Mono).
- **Images:** no remote images. Every picture is inline SVG from `art.js`.
- **Hash routes:** plain ASCII names only. Never `settings`, `sidebar`, `customize`, `upgrade`, `downloads` or `comment-*`.
- **Dialogs:** no `alert`, `confirm` or `prompt`. Sheets and dialogs are built into the page.

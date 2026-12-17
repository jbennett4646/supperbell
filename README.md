# Supper Bell

Mobile ordering for farm days, fall festivals and food-truck events. Guests
scan a QR code, order from their phone, get a ring when the food is ready, and
pay at pickup.

The approved designs live in `design/`. Project rules for Claude Code live in
`CLAUDE.md`.

## What's built so far

- [x] **Step 1: Data model and sample data.** Database tables, access rules,
  and a sample farm event with two vendors.
- [x] **Step 2: Guest ordering.** Menu, cart, checkout and an order status
  page.
- [x] **Step 3: Kitchen screen.** Staff sign-in and a live list of open
  orders with Ready, Picked up, No-show, Undo and a pause switch.
- [x] **Step 4: Wait times and notifications.** Live wait times, a live
  order page, and the "your order's up" bell (Web Push, sound, vibration).
- [x] **Step 5: Admin setup and printable QR codes.** Events, vendors,
  menus, kitchen logins, and print-ready QR signs.

## The live site

Supper Bell runs at **https://supperbell.vercel.app**:

- **Code:** GitHub, `jbennett4646/supperbell`. Every push to `main` makes
  Vercel rebuild and publish the site, usually in a minute or two.
- **Website:** Vercel, project `supperbell`, at <https://supperbell.farm>.
  The domain is registered at Porkbun; its DNS points at Vercel (an `A`
  record for `supperbell.farm` and a `CNAME` for `www`, using the values
  Vercel shows under **Settings → Domains**).
- **Database:** Supabase, created from Vercel's **Storage** tab. Open it from
  there ("Open in Supabase"); it isn't under your regular Supabase login.

Database changes in `supabase/migrations/` are applied automatically during
each production build (`scripts/migrate.mjs`), so the database always
matches the code. Preview builds don't touch the database.

The live site's settings (database details, notification keys, `SITE_URL`)
are in Vercel under **Settings → Environment Variables**. The database ones
were added by Vercel's Supabase connection.

**Pilot requests:** the "Request a pilot" form on the home page saves to
the `pilot_requests` table. Read them in Supabase's **Table Editor**.

**First-time setup:** on a brand-new database, open `/setup` on the live
site to make the first admin login. It stops working once an admin exists.

## One-time setup (running it on your computer)

You need three things on your computer: **Node.js**, **Docker**, and this
project's packages. Run each command in a terminal opened in this folder.

### 1. Node.js (runs the app)

If `node -v` prints `v22` or higher, skip this. Otherwise install it with nvm,
which doesn't need an admin password:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Close and reopen the terminal, then:

```bash
nvm install 22
```

### 2. Docker (runs the database on your computer)

The database (Supabase) runs inside Docker. On Ubuntu, Zorin, or Mint:

```bash
sudo apt install -y docker.io
```

```bash
sudo usermod -aG docker $USER
```

Then **log out and back in** (or restart) so you can use Docker without
`sudo`. Check it worked with `docker ps`: it should print a header line, not
a "permission denied" error.

On a Mac or Windows, install [Docker Desktop](https://www.docker.com/products/docker-desktop/)
instead and make sure it's running.

### 3. Project packages

```bash
npm install
```

## Running it

Start Docker if it isn't running, then start the database. The first run downloads a few gigabytes and takes several
minutes; after that it starts in seconds:

```bash
npm run db:start
```

When it finishes it prints some addresses and keys. Copy `.env.example` to a
new file named `.env.local` and fill in the values it asks for from that
output. You can see them again any time with `npm run db:status`.

`.env.local` also needs a pair of notification keys. Make them once with the
command below and paste the two values into `.env.local`. Keep them forever:
changing them stops existing notifications from arriving.

```bash
npx web-push generate-vapid-keys
```

Start the app:

```bash
npm run dev
```

Then open <http://localhost:3000>.

## Trying the guest side

With the database and app both running, open these on your computer, or on
your phone if it's on the same Wi-Fi (swap `localhost` for your computer's
local address, e.g. `192.168.1.20:3000`):

- **Every vendor (the event QR code):**
  <http://localhost:3000/e/bramble-creek-harvest-days>
- **One vendor (a vendor's own QR code):**
  <http://localhost:3000/e/bramble-creek-harvest-days/cider-house>

Things to try:

1. Add a few items from both vendors. The bar at the bottom shows your total.
2. Tap **Review order**, enter any first name and a phone number like
   `404-555-0150`, and tap **Send my order**. You get two order numbers, one
   per kitchen.
3. Go back and order once more with the same phone number. You're told you
   already have 2 open orders. That's the no-show protection.
4. The peach hand pie is sold out, so it has no Add button.

The order page updates on its own: the wait time drops as orders ahead of
yours finish, and the page flips to "Ding! Your order's up" the moment the
kitchen taps Ready.

## Trying the bell

1. Place an order, then tap **Turn on the bell** on the order page. You'll
   hear a soft ding so you know what to listen for.
2. On the kitchen screen, tap **Ready** for that order. The order page rings
   twice, buzzes (on Android), and the browser tab's title changes.
3. If your browser asked to allow notifications and you said yes, you also
   get a notification, even with the page in the background.

How the bell reaches guests:

| Phone | Page open | Phone locked / page closed |
|---|---|---|
| Android (Chrome, Samsung) | Sound + buzz | Notification |
| iPhone in Safari | Sound | Nothing, unless the guest adds the page to their home screen and opens it from there (iOS 16.4+) |
| iPhone, opened from home screen | Sound | Notification |
| Desktop Chrome, Edge, Firefox | Sound | Notification |

Notifications only work on secure (`https://`) pages, plus
`http://localhost`. So they work when you test on this computer, but **not**
on your phone over Wi-Fi (`http://192.168...`): there you get the sound and
buzz only. Notifications on phones get tested once the app is online with
`https://`.

Wait time = (orders ahead of you + 1) × the vendor's average prep time. The
menu shows each vendor's current wait, too.

## Trying the kitchen screen

Open <http://localhost:3000/kitchen> (or <http://localhost:3000/login>) and sign in with one of the sample
logins. They're listed near the bottom of `supabase/seed.sql` (local
development only; real ones are made on the admin screens):

- **kitchen@bramble.test** runs Bramble Creek Kitchen
- **kitchen@ciderhouse.test** runs The Cider House
- **admin@supperbell.test** can pick either kitchen

Things to try:

1. Open the kitchen screen on your computer and a menu on your phone. Place
   an order on the phone: it pops up on the kitchen screen within a second or
   two, with no refresh.
2. Tap **Ready**. The order moves to "Waiting for pickup", and a bar at the
   bottom offers **Undo** for a few seconds in case of a mis-tap.
3. Tap **Picked up** or **No-show** to clear it off the screen.
4. Tap **Pause ordering**. Reload the menu on your phone: that vendor shows
   "Not taking orders" and its Add buttons are greyed out. Tap **Resume
   ordering** to turn it back on.

The dot next to **Live** turns rust-colored and says "Reconnecting…" if the
screen loses its live connection. It keeps checking every 20 seconds either
way, and catches up as soon as the signal comes back. Where the browser
allows it, the screen also stays awake while it's open.

## Setting up an event (admin)

Sign in at <http://localhost:3000/admin> as **admin@supperbell.test**. From
there:

1. **New event:** give it a name (and optionally where and when).
2. **Add a vendor:** a name, a short description, and an average prep time.
   Wait times are based on the prep time, so a rough guess is fine and you
   can change it any time.
3. On the vendor's page, **add menu items** (name, price, optional
   description). Each item has **Mark sold out** and **Delete** buttons.
   Deleting is safe: past orders keep the item's name and price.
4. Still on the vendor's page, **add a kitchen login**: an email and a
   password to share with the vendor. They sign in at `/login` and go
   straight to their kitchen screen. If the email already has a login (say,
   for another vendor), leave the password blank and it just gets access to
   this kitchen too.
5. Back on the event page, **Print QR signs**.

Web addresses (`/e/fall-festival` and so on) are made from the names when
you create things and never change after that, so printed codes keep
working even if you rename an event or vendor.

### Printing QR signs

Pick which code (the whole event, or one vendor) and which sign:

| Sign | Size |
|---|---|
| Counter sign | 18 × 24 in |
| Table tent | 5 × 7 in |
| Truck decal | 8 × 8 in |
| Event banner | 3 × 6 ft |

**Print or save as PDF** sets the paper size for you. For anything bigger
than letter paper, choose "Save as PDF" in the print window and send the PDF
to a print shop. **Download just the QR code** gives a plain QR code you can
drop into your own designs.

The codes point at the address the app is running on. While you're testing
on this computer that's `localhost`, which phones can't reach, and the page
warns you. Don't print signs for real until the app is online and
`SITE_URL` is set in `.env.local`. Always scan one with your phone before
printing a batch.

### Making an admin

Nobody can sign themselves up. To make the first admin on a fresh database
(or a new admin later), run:

```bash
npm run create-admin -- you@example.com
```

It asks for a password. It uses whichever database `.env.local` points to.

## Looking at the data

Supabase Studio is a spreadsheet-like view of the database. With the database
running, open <http://127.0.0.1:54323> and click **Table Editor**. You'll see:

- **events**: Harvest Days at Bramble Creek Farm
- **vendors**: Bramble Creek Kitchen and The Cider House
- **menu_items**: nine items (the peach hand pie is marked sold out)
- **orders** and **order_items**: three sample orders, so the kitchen screen
  has something on it

To wipe the database and reload the sample data:

```bash
npm run db:reset
```

To stop the database when you're done (your data is kept):

```bash
npm run db:stop
```

## How the data is organized

| Table | What it holds |
|---|---|
| `events` | A farm weekend season or a festival. Order numbers count up per event. |
| `vendors` | A kitchen or truck at an event, with its average prep time and a pause switch. |
| `menu_items` | Name, price, optional description, sold-out switch. |
| `orders` | One guest's order from one vendor: number, first name, phone, status. |
| `order_items` | The lines on an order. Name and price are copied in, so editing the menu later doesn't change past orders. |
| `admins` | Logins that can set up events, vendors and menus. |
| `kitchen_staff` | Logins that run a vendor's kitchen screen. |

Staff sign in with an email and password. Nobody can sign themselves up;
accounts are created by an admin on the vendor's admin page.

Guests never log in. They can read menus, but they can't read anyone's order
or phone number. Orders are only visible to that vendor's kitchen and to
admins.

Guests place orders through a database function (`place_orders`) that
checks everything in one go: the items are on the menu, nothing is sold out,
the vendor isn't paused, and the phone number has room under the 2-open-order
limit. The guest's status page uses a long random order ID in its address, so
only the phone that placed the order can find it.

Kitchen buttons go through two more functions, `set_order_status` and
`set_vendor_paused`, which check that the person signed in works that
vendor's kitchen. Each kitchen only ever receives its own orders.

Notifications go through `src/lib/notify/`. Each way of reaching a guest is
a "notifier"; today there's one for Web Push. Adding text messages later
(e.g. Twilio) means writing one more notifier and adding it to the list in
`src/lib/notify/index.ts`. Nothing else changes.

Database changes live in `supabase/migrations/`. The sample data is in
`supabase/seed.sql`.

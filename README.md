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
- [ ] Step 4: Wait times and notifications
- [ ] Step 5: Admin setup and printable QR codes

## One-time setup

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

For now the guest taps **Check for updates** to see when their order is
ready. Live updates and the ring come in step 4.

## Trying the kitchen screen

Open <http://localhost:3000/kitchen> and sign in with one of the sample
logins. They're listed near the bottom of `supabase/seed.sql` (local
development only; real accounts get created in step 5):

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
accounts are created by an admin (step 5).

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

Database changes live in `supabase/migrations/`. The sample data is in
`supabase/seed.sql`.

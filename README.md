# Supper Bell

Mobile ordering for farm days, fall festivals and food-truck events. Guests
scan a QR code, order from their phone, get a ring when the food is ready, and
pay at pickup.

The approved designs live in `design/`. Project rules for Claude Code live in
`CLAUDE.md`.

## What's built so far

- [x] **Step 1: Data model and sample data.** Database tables, access rules,
  and a sample farm event with two vendors.
- [ ] Step 2: Guest ordering
- [ ] Step 3: Kitchen screen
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

Start the database. The first run downloads a few gigabytes and takes several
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

Guests never log in. They can read menus, but they can't read anyone's order
or phone number. Orders are only visible to that vendor's kitchen and to
admins.

Database changes live in `supabase/migrations/`. The sample data is in
`supabase/seed.sql`.

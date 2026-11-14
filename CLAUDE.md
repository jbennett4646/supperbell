# Supper Bell — project instructions

Supper Bell is a simple mobile-ordering web app for farm days, fall festivals and food-truck events. Guests scan a QR code, order from their phone, get notified when the food is ready, and **pay at pickup**. There are no online payments.

The first real-world pilot is a single family farm running its own food during weekend seasons. After that comes event-wide use, where one festival covers many food trucks.

## Who uses it

1. **Guest.** Scans a QR code and sees the menu in their phone's browser. There's no app download and no account. They add items, enter a first name and phone number, and submit. They get an order number and an estimated wait time, then a "Your order's up" notification when it's ready.
2. **Kitchen.** A tablet or phone shows open orders oldest-first, each with a big **Ready** button, then **Picked up** / **No-show** after that. This screen must be dead simple, because busy people use it mid-rush.
3. **Organizer/admin.** Sets up an event or venue, adds one or more vendors, and enters each vendor's menu (name, price, optional description, sold-out toggle). Sets an average prep time per vendor and downloads printable QR codes.

## Product rules

- **Multi-vendor from day one.** One event can have many vendors. One QR code per event shows every vendor's menu, and each vendor can also have its own QR code. Each order goes to one vendor's kitchen, so a guest ordering from two trucks creates two orders.
- **No payments and no card on file.** Show "Pay at pickup" clearly at checkout and on the status screen.
- **No-show protection.** The phone number is required. A phone number can have at most 2 open orders per event. Vendors can pause ordering with one tap.
- **Wait time** = (orders ahead of you + 1) × the vendor's average prep time. It updates live.
- **Notifications.** Use Web Push (PWA) first. While the page is open, show live status plus sound and vibration as a fallback. Build the notification layer behind an interface so SMS (e.g. Twilio) can be added later without rewriting. Note that iPhone Web Push only works after the guest adds the page to their home screen.
- **Real-time** updates on both the kitchen and guest screens.
- **Built for the outdoors.** It has to work on cheap phones and spotty cell service. That means small pages, fast loads, touch targets of 44px or more, and high contrast that stays readable in sunlight.
- **Fair pricing is part of the brand.** Never add per-order fees, revenue share, or anything that takes a cut of a vendor's sales.

## Tech

- Recommend a stack and explain why before building. The owner's leaning is Next.js (App Router, TypeScript) + Supabase (Postgres, realtime, auth for admins and kitchens only) + Tailwind, hosted on Vercel.
- Keep monthly costs near zero at small scale.
- Guests never log in.

## Design

The `design/` folder holds the approved look. Match it.

- `design/png/` holds screenshots to view first: the home page (desktop and phone) and four QR signs.
- `design/*.html` holds standalone HTML versions with the exact styles.
- `design/logo.svg` is the logo: a brass dinner bell hanging from a bar, inside a green circle. Make it a reusable component.
- `design/src/` holds the original design-tool source files, for reference only.

Brand tokens:

| Token | Value | Use |
|---|---|---|
| Barn green | `#1F3A2E` | primary, text, dark backgrounds |
| Cornsilk cream | `#F6EFD9` | page background |
| Warm white | `#FFFDF6` | cards, inputs |
| Brass | `#C8902F` / `#E6BC62` | highlights, the bell |
| Rust | `#9A3B1E` | small accents, eyebrow labels |
| Muted text | `#33493E` / `#5A6B62` | secondary text |
| Border | `#E4DCC4` | dividers, card borders |

Typography: **Zilla Slab** (700) for headings, **Work Sans** (400/500/600) for body. The overall feel is a farm sign, not a tech app. Avoid gradients and emoji.

The QR codes in the designs are fake placeholder patterns. Generate real ones with a QR library.

## How to work

- **Plan first.** Before writing code, give a short plan covering the data model (tables), pages/routes and build order. Wait for an OK.
- **Build in small, testable steps:**
  1. Data model plus seed data with a sample farm event and two vendors
  2. Guest ordering flow
  3. Kitchen screen with realtime
  4. Wait times and notifications
  5. Admin setup and the printable QR code page
- After each step, say how to try it locally.
- Keep `README.md` up to date with setup steps written for someone who isn't a full-time developer, plus a `.env.example`.
- **Don't add what wasn't asked for.** That means no payments, loyalty, analytics dashboards or delivery yet. Write ideas in `TODO.md` instead.

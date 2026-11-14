# Ideas for later

Not part of the MVP. Kept here so they don't get built by accident.

- **Marketing home page.** Build the full page from `design/home-page.html`.
  Decide where "Request a pilot" submissions go (a database table, or just an
  email link).
- **Multiple organizers.** Right now every admin can manage every event,
  which is fine for one pilot farm. Event-wide use with many organizers
  would need events owned by an organization.
- **Kitchen sold-out toggle.** Let the kitchen mark an item sold out
  mid-rush, not only the admin.
- **SMS notifications** (Twilio) behind the notification interface.
- **Reserved vendor addresses.** A vendor with the web address `checkout`
  would clash with the checkout page. The admin screens (step 5) should
  refuse it.
- **Abuse limits on ordering.** Anyone can send orders with made-up phone
  numbers. Consider a per-device or per-IP rate limit if that becomes a
  problem.
- **Retry safety.** If a guest's signal drops right after they tap Send, and
  they tap again, they could place the same order twice (the 2-open-order
  limit caps the damage). A one-time submission ID would prevent it.
- **Remember the guest.** Pre-fill first name and phone on the next order.
- **New-order chime on the kitchen screen.** A short sound when an order
  lands, for kitchens that aren't watching the screen.
- **Kitchen sign-in without email.** A short PIN per vendor might be faster
  for teenage helpers on a borrowed tablet.
- **Send a reminder ring.** If an order sits at "ready" for 5+ minutes,
  ring again before a no-show.
- **Wait time that counts down.** Today it's (orders ahead + 1) × prep time;
  it could also subtract how long the order has already been cooking.

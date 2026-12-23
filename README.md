# Tablebell 🍽️

**A restaurant ordering workflow, demonstrated in one browser.**

Tablebell explores how a guest can place a table-specific order without waiting for a printed menu, and how a kitchen and owner might manage that order. Built as an AI-assisted student portfolio prototype, using only HTML, CSS and vanilla JavaScript.

![HTML](https://img.shields.io/badge/HTML5-Frontend-E34F26) ![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E) ![Tests](https://img.shields.io/badge/logic%20tests-6%20passing-brightgreen)

## What you can try

| View | Demonstrates |
| --- | --- |
| Guest menu | Select a table, filter dishes, add quantities and kitchen notes; call a waiter; simulate billing and submit feedback |
| Kitchen | Review table-specific tickets, acknowledge waiter requests, and move orders through Queued → Preparing → Ready → Served |
| Owner | Inspect order counts, mock paid/unpaid totals, menu availability and feedback; open a table QR preview |

## Run the demo

No build step, npm packages, database account or API key required. Download this repository ZIP or clone it, then run:

```bash
python -m http.server 8000
```

Open **http://localhost:8000/?table=03**. On Windows, `py -m http.server 8000` also works. The QR images encode local preview URLs, not publicly hosted menu URLs.

### Two-minute walkthrough

1. Select Table 03 and add Paneer Tikka (₹229). Enter a note: `No onions`.
2. Place the order, then switch to Kitchen. On a fresh demo, order #101 appears with the note.
3. Request and acknowledge a waiter, then move the ticket to Served.
4. Back in Guest menu, open the bill and choose Simulate UPI. No real charge is made.
5. Give a sample rating of 2; in Owner, check the total and staff follow-up flag.

## Architecture

```mermaid
flowchart LR
  G["Guest menu"] --> C["Cart and validation"]
  C --> O["Order state"]
  O <--> S["Browser localStorage"]
  O --> K["Kitchen queue"]
  O --> B["Mock bill and feedback"]
  O --> D["Owner dashboard"]
```

All three views read and update the same local browser state. JavaScript handles ordering, stage transitions and totals; localStorage retains demonstration data across page refreshes.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Main page, navigation and bill dialog |
| `style.css` | Responsive visual layout |
| `app.js` | Catalog, cart, order stages, mock bills and feedback |
| `qr-01.svg` – `qr-06.svg` | Local table QR illustrations |
| `test_logic.js` | Tests against actual application functions with a small DOM stub |

## Testing

Node.js 18+ is only needed to run the tests:

```bash
node --test test_logic.js
```

**6/6 logic tests passed:** item price, invalid quantities, quantity cap, table-specific unpaid bills, order stages and HTML escaping. The prototype's guest-to-kitchen-to-owner flow was also manually exercised in a browser. Automated cross-device and live payment testing has not been done.

## Limits and roadmap

- Browser-local sample data only; separate devices do not sync.
- No live WhatsApp, n8n, real payment provider, staff authentication or kitchen backend.
- Real QR ordering would require a reachable deployed URL and shared authenticated backend.
- Next: shared order storage, staff roles, duplicate-order prevention, and payment-provider verification.

AI coding assistance was used to build this student portfolio prototype. The app uses a fictional restaurant and demonstration data only.

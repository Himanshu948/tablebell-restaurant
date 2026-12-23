# Tablebell — Restaurant ordering prototype

AI-assisted student portfolio prototype of a table-based restaurant ordering workflow. Includes a guest menu and cart, kitchen order tickets and status changes, waiter requests, mock billing, feedback, and an owner dashboard.

## Run locally

Run `python -m http.server 8000` from the repository folder and open `http://localhost:8000/`. Select a table, add Paneer Tikka with a kitchen note, place an order, and switch to Kitchen to advance the ticket. Use Guest menu for mock billing and Owner for demonstration totals.

## Tech stack

HTML, CSS, JavaScript, browser localStorage.

## Limitations

Single-browser demo, sample data only. Separate devices do not synchronize. Payments, live WhatsApp, n8n and live kitchen integrations are not connected. QR preview links require a reachable deployment URL for other devices. No real payments are collected.

AI coding assistance was used to produce this prototype.

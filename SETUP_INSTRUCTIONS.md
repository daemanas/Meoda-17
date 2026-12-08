# MEODA-17 — Setup

This repository now contains the **new platform architecture** plus the original
code kept for reference:

```
server/   Express + MongoDB + Socket.io API (current)
client/   React + Tailwind single-page app (current)
games/    Independent HTML5 games + MEODA Game SDK (current)
docs/     Setup, API, admin and SDK guides
BACKEND/  Legacy Express backend (reference only)
FRONTEND/ Legacy static frontend (reference only)
```

> Payments, Razorpay, wallet, deposits and withdrawals have been **removed**.
> MEODA-17 is a free-to-play platform.

## Quick start

See [docs/SETUP.md](docs/SETUP.md) for full instructions, [docs/ADMIN_SETUP.md](docs/ADMIN_SETUP.md)
for admin setup, [docs/API.md](docs/API.md) for API routes, and
[docs/GAME_DEVELOPMENT.md](docs/GAME_DEVELOPMENT.md) for the game SDK.

The admin panel is available at `/admin` in the web app.

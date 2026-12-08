# MEODA-17 troubleshooting

Use the current `server/` API and `client/` React app. The old `BACKEND/` and
`FRONTEND/` directories are retained for reference only. See [Setup](docs/SETUP.md)
for installation details.

## API or database unavailable

- Start MongoDB and confirm `MONGO_URI` in `server/.env`.
- Start the API from `server/` with `npm run dev`.
- Check `http://localhost:5000/api/health`.
- Review the API terminal for database connection and request errors.

## Browser API or Socket.io errors

- Start Vite from `client/` with `npm run dev`; use `http://localhost:5173`.
- Confirm the Vite proxy target points to the API port.
- If accessing the API from a different browser origin, add that exact origin to
  `CLIENT_ORIGIN` in `server/.env`, then restart the API.
- For a 401 response, sign in again. User and admin sessions use separate
  browser-storage keys (`meoda_token` and `meoda_admin_token`); remove only the
  expired key in DevTools if necessary.

## Email verification or password reset

- Verification is required by default. Configure SMTP in `server/.env` for
  delivery. In development without SMTP, the API logs the email content and
  verification URL in its terminal.
- Resend a verification email from `/verify-email`. The API returns a generic
  response regardless of whether an account exists for the submitted email.
- Confirm `CLIENT_ORIGIN` is the browser origin users open; email links use its
  first configured value.

## Admin login or first setup

- Set `SEED_SUPERADMIN_PASSWORD` to a unique password of at least 14 characters.
- Run `npm run seed` from `server/`, then sign in at `/admin/login`.
- The seed command does not overwrite existing admin passwords. See
  [Admin setup](docs/ADMIN_SETUP.md).

## Image uploads

- Cloudinary uploads require all `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
  and `CLOUDINARY_API_SECRET` values.
- Without Cloudinary, local disk storage is for development only.
- Confirm the upload request uses the expected image field and file type.

## Game not visible or fails to start

- The game must have `games/<slug>/index.html`, a matching catalog record, and
  be enabled and published by an admin.
- Games without a local HTML entry point cannot be published. The initial game
  integration is in `games/snake/`; other catalog examples remain drafts until
  their assets exist.
- Confirm the API responds to `POST /api/play/<slug>/start` for an authenticated
  user and inspect browser/API logs for session-token errors.

## Payment routes

Payment, wallet, deposit, and withdrawal features are intentionally not
available. Use no payment credentials or gateway configuration.

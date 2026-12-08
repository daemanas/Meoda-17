# MEODA-17 setup

## Requirements

- Node.js 18 or newer and npm
- MongoDB (local or hosted)
- Optional: SMTP credentials for email delivery and Cloudinary credentials for hosted media

## Configure and run

From the repository root, create the server environment file and enter your own
secrets:

```powershell
Copy-Item server\.env.example server\.env
```

Set `MONGO_URI`, a random `JWT_SECRET` (at least 32 characters in production),
`CLIENT_ORIGIN`, and `SEED_SUPERADMIN_PASSWORD` (at least 14 characters).
Email verification is required by default; keep `REQUIRE_EMAIL_VERIFICATION=true`.
Configure `SMTP_*` to send verification and password-reset emails; without SMTP,
the development email service logs links to the server console. Configure all
three `CLOUDINARY_*` variables to use Cloudinary. Local disk uploads are for
development only.

Start the API in a terminal:

```powershell
Set-Location server
npm install
npm run seed
npm run dev
```

In another terminal, start the React app:

```powershell
Set-Location client
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The API is normally at
`http://localhost:5000`; `GET /api/health` checks availability. Vite proxies
API, game, upload, and Socket.io requests to the API server.

The seed command is idempotent and does not overwrite existing CMS content or
game configuration. Set a unique seed admin password before the first run; the
script will not create an account with a built-in/default password. Change the
seed email/password in the environment before first seeding if desired.

## Production notes

- Set `NODE_ENV=production`, `JWT_SECRET`, `MONGO_URI`, and the exact deployed
  web origin in `CLIENT_ORIGIN`.
- Configure SMTP and Cloudinary, then seed the first administrator using a
  one-time strong password and change it after signing in.
- Serve the built `client/dist` directory through the API or a static host.
- Use HTTPS, restrict database access, and keep `.env` files out of source control.
- Run `npm test` from `server` and `npm run build` from `client` before release.

## Existing legacy folders

`BACKEND/` and `FRONTEND/` are retained as legacy/reference code. Run the new
platform from `server/` and `client/`; do not launch both backends against the
same production environment.

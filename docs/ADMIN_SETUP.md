# Admin setup and operations

## First administrator

1. Configure `MONGO_URI`, `SEED_SUPERADMIN_EMAIL`, and a unique
   `SEED_SUPERADMIN_PASSWORD` of at least 14 characters in `server/.env`.
2. Run `npm run seed` from `server/`. This creates the first super-admin only
   when that email does not already exist. The password is never printed.
3. Start the API and React app, then open `/admin/login`.
4. Sign in with the configured seed email/password and change the password
   using the admin account controls or environment-specific secret management.

The seed script is repeatable and does not replace existing admin passwords.
Never use an example password or share production credentials.

## Roles

- `super_admin`: all permissions, including admin account management
- `admin`: platform operations, users, games, CMS, notifications, and logs
- `game_manager`: game/catalog and limited CMS operations
- `support_manager`: user support, status actions, messages, and notifications

The API enforces role permissions independently of the frontend. Admin
operations are recorded in activity logs.

## Admin capabilities

The `/admin` interface provides dashboard analytics, user management, game
publishing/visibility and media, game categories, homepage CMS and banners,
announcements, contact messages, admin roles, and activity logs. Configure
Cloudinary to store uploaded media outside local development.

There is no payment or wallet management area.

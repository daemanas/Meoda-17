# API reference

All endpoints are prefixed with `/api`. Successful responses use
`{ "success": true, "message": "...", "data": ... }`. Protected endpoints
accept `Authorization: Bearer <token>`. User, admin, and game-session tokens
are separate. Errors use a non-2xx status and a JSON error response.

## Public and user endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | API health |
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Sign in |
| POST | `/auth/verify-email` | Public | Verify email token |
| POST | `/auth/resend-verification` | Public, rate-limited | Resend verification (generic response) |
| POST | `/auth/forgot-password` | Public | Request reset email |
| POST | `/auth/reset-password` | Public | Reset password |
| GET | `/auth/me` | User | Current account |
| PATCH | `/auth/change-password` | User | Change password |
| GET | `/games` | Public | Published games |
| GET | `/games/home` | Public | Homepage game data |
| GET | `/games/categories` | Public | Published categories |
| GET | `/games/:slug` | Public | Game details |
| GET | `/games/:slug/leaderboard` | Public | Game leaderboard |
| POST | `/play/:slug/start` | User | Create a secure game session |
| POST | `/play/score` | Game session | Submit a score |
| POST | `/play/finish` | Game session | Finish a session |
| POST | `/play/pause`, `/play/resume` | Game session | Update session state |
| GET | `/users/:username/profile` | Public | Public profile |
| GET | `/users/me/stats` | User | Own gameplay statistics |
| PATCH | `/users/profile`, `/users/settings` | User | Update profile/settings |
| POST | `/users/avatar` | User | Upload avatar |
| DELETE | `/users/account` | User | Delete own account |
| GET | `/friends`, `/friends/requests` | User | Friends and requests |
| POST | `/friends/requests` | User | Send a friend request |
| POST | `/friends/requests/:id/respond` | User | Accept or decline request |
| DELETE | `/friends/:id` | User | Remove a friend |
| GET | `/notifications` | User | List notifications |
| POST | `/notifications/read-all` | User | Mark all read |
| GET | `/site`, `/banners` | Public | Site content and banners |
| POST | `/contact` | Public | Send a contact message |

## Admin endpoints

Admin routes are under `/admin`; authenticate with the admin token. See
[Admin setup](./ADMIN_SETUP.md) for access and role details. The API includes
dashboard analytics, user and game management, categories, CMS settings and
banners, notifications, contact messages, admin accounts, and activity logs.
Their route definitions are in `server/src/routes/admin/index.js`; each route
is permission-protected.

## Payments

There are no payment, wallet, deposit, withdrawal, or paid-entry API routes.

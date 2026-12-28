# Deployment Guide (Render + Vercel)

The backend API is deployed separately on **Render** and the static frontend is deployed on **Vercel**. The backend no longer serves frontend static files from disk.

## Render Service Settings
- **Root Directory:** `THE-GOSSIP-HUB-main/backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start` (`node server.js`)
- **Health Check Path:** `/api/health`

## Environment Variables

Configure these in the Render dashboard (do not commit `.env`). See [.env.example](../.env.example) for placeholder format.

### Required in Production
| Variable | Purpose |
|---|---|
| `NODE_ENV` | Set to `production` so missing `CLIENT_URL` fails fast on startup. |
| `DB_URL` | MongoDB connection string (e.g., MongoDB Atlas). |
| `JWT_SECRET` | Signing secret for auth tokens. Must be at least 32 characters. |
| `CLIENT_URL` | Comma-separated list of allowed frontend origins (e.g., `https://your-site.vercel.app`). Trailing slashes are stripped automatically. |

### Provided by Platform / Optional
| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | Injected automatically by Render. |
| `TABLE_QR_SECRET` | unset | Enables signed table QR ordering when set (at least 32 characters). Leave unset to use manual `tableNumber`. |
| `TABLE_COUNT` | `50` | Maximum table number allowed for dine-in orders. |
| `LOYALTY_MIN_BILL` | `0` | Minimum paid order total required to award a loyalty stamp. |

### One-Time Setup Scripts (run manually, not required at runtime)
| Variable | Script | Purpose |
|---|---|---|
| `OWNER_USERNAME` | `npm run create-owner` | Initial owner username. |
| `OWNER_PASSWORD` | `npm run create-owner` | Initial owner password. |

## Vercel & CORS Notes
- Set the Vercel frontend's API base URL to your Render service URL ending in `/api` (e.g., `https://your-api.onrender.com/api`).
- Add your production Vercel URL (and any custom domain) to `CLIENT_URL` on Render, separated by commas without spaces or with spaces (both are trimmed).
- Requests without an `Origin` header (Render health checks, `curl`) continue to be allowed.
- Disallowed browser origins do not receive an `Access-Control-Allow-Origin` header.

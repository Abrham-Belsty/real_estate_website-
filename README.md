# Ethiopia Real Estate Platform

A full-stack MERN real estate listing platform for the Ethiopian market.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + React Router
- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Payments**: Chapa (ETB)
- **Maps**: Leaflet.js
- **Images**: Cloudinary
- **Email**: Nodemailer
- **Deploy**: Vercel (frontend) + Render (backend) + MongoDB Atlas

## Quick Start

### 1. Clone & Install

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment

```bash
# Server
cp .env.example server/.env
# Fill in all values in server/.env

# Client
cp client/.env.example client/.env
# Set VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Run Development

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## User Roles

| Role | Access |
|------|--------|
| **Seeker** | Browse, save properties, send inquiries, saved searches |
| **Agent** | Create/manage listings, respond to inquiries, featured plans |
| **Admin** | Verify listings, verify TINs, manage featured slots, revenue reports |

## Featured Listing Plans (Chapa)

| Plan | Price | Duration | Slots |
|------|-------|----------|-------|
| Basic | 499 ETB | 1 month | 1 |
| Professional | 1,299 ETB | 3 months | 3 |
| Enterprise | 3,999 ETB | 1 year | Unlimited |

## Deployment

### Backend → Render
1. Push `server/` to GitHub
2. Create new Web Service on Render
3. Set all env vars from `.env.example`
4. Build: `npm install` · Start: `node server.js`

### Frontend → Vercel
1. Push `client/` to GitHub
2. Import project on Vercel
3. Set `VITE_API_URL` to your Render backend URL
4. Deploy

### Database → MongoDB Atlas
1. Create free M0 cluster
2. Add connection string to `MONGODB_URI`
3. Whitelist Render's IP (or use 0.0.0.0/0 for dev)

## API Base URL

```
/api/v1/auth
/api/v1/properties
/api/v1/search
/api/v1/inquiries
/api/v1/payments
/api/v1/users
/api/v1/admin
```

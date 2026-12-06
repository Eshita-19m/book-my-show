# BookMyShow — Live Ticket Booking App

A standalone, zero-backend-dependency BookMyShow-style React + Vite web application built for instant deployment on **Vercel** (no MongoDB Atlas or external server required).

## Features
- **No external DB / zero network errors**: Powered by a persistent `localStorage` data engine with real-time cross-tab synchronization via `BroadcastChannel`.
- **5-minute live seat holds**: Tapping seats locks them with a live countdown timer and syncs across open tabs.
- **Role-based accounts**: Pre-seeded Demo User (`user@showtime.com` / `user123`) and Admin (`admin@showtime.com` / `admin123`) plus 1-click demo login & custom registration.
- **Reviews & Ratings**: Star ratings, verified-ticket badges, and review edit/delete.
- **Wishlist**: Save shows and manage them from your dedicated Wishlist view.
- **Admin Dashboard**: Live analytics (occupancy rate, active holds, category revenue breakdown, top shows) + full Show CRUD & Booking management.

## Run locally
```bash
npm install
npm run dev
```

## Deploy on Vercel
Import the repository on Vercel with **Framework Preset: Vite** and **Root Directory: `.`** — no environment variables needed.

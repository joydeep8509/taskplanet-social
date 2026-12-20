# TaskPlanet Social — Mini Social Post Application

A production-ready full-stack social post application inspired by the **TaskPlanet Social Page**, built with **React 19 (Vite 8)**, **Basic CSS (no TailwindCSS)**, **Node.js + Express**, **MongoDB** (strictly two collections: `users` and `posts`), and **pnpm**.

## Live Links

- **Frontend (Vercel / Netlify):** `<add-your-deployed-frontend-url>`
- **Backend API (Render):** `<add-your-deployed-backend-url>/api/health`

## Features

- **Account Creation & Auth:** Email/password signup and login with `bcryptjs` password hashing, JWT authentication, and dedicated auth rate limiting.
- **Create Post:** Post text, an image (file upload with client-side Canvas compression or image URL), or both — neither field is mandatory as long as at least one is provided. Includes `All Posts` / `Promotions` category toggle, emoji picker, and Boost option.
- **Public Feed & Filtering:** View posts from all users with `All Post`, `For You`, `Most Liked`, `Most Commented`, `Most Shared`, and `Promotions` tabs plus debounced real-time search.
- **Instant Likes & Comments:** Optimistic UI updates for liking and commenting on any post with automatic rollback on failure, persisting the usernames of every user who liked or commented.
- **Daily Social Rewards:** Live task progress tracking (`+100 Pts` for first post of the day, `+5 Pts` per post when you both like and comment, up to 15/day).
- **Efficient Pagination:** Indexed MongoDB pagination with `IntersectionObserver` infinite scroll, `Load More` fallback, `AbortController` request cancellation, and skeleton loaders.
- **Responsive TaskPlanet-Inspired UI:** Mobile-first layout with safe-area bottom navigation, bottom-sheet modals, GPU-composited animations, and a 3-column desktop layout — styled 100% with plain CSS.

## Project Structure

```text
taskplanet-social/
├── backend/                 # Node.js + Express + MongoDB REST API
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Auth & Post controllers
│   │   ├── middleware/      # JWT auth, Multer image upload, error handler
│   │   ├── models/          # Strictly 2 collections: User.js & Post.js
│   │   ├── routes/          # Express route definitions
│   │   ├── scripts/         # Demo seed script (seed.js)
│   │   ├── utils/           # Safe regex & pagination validators
│   │   ├── app.js           # Express setup (Helmet, Gzip, CORS, rate limits)
│   │   └── server.js        # Server bootstrap
│   ├── .env.example
│   ├── render.yaml
│   └── package.json
└── frontend/                # React 19 + Vite 8 + Plain CSS SPA
    ├── public/
    │   └── _redirects       # Netlify SPA routing
    ├── src/
    │   ├── components/      # Modular components (auth, community, composer, feed, layout, rewards, ui)
    │   ├── context/         # AuthContext
    │   ├── hooks/           # useFeed, useInfiniteScroll, useDebounce, useClickOutside, useToast
    │   ├── services/        # Fetch API client with AbortSignal support
    │   ├── styles/          # Optimized plain CSS (app.css, no TailwindCSS)
    │   ├── utils/           # Time/link formatters & Canvas image compressor
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── vercel.json          # Vercel SPA routing
    └── package.json
```

## Database Schema (Strictly 2 Collections)

1. **`users`:** Stores account credentials, profile metadata (`name`, `username`, `email`, `password`), points, tier badge, followers/following, and daily reward counters.
2. **`posts`:** Stores post content (`text`, `image`, `category`, `isBoosted`), author snapshot, `likes` array (saving `{ userId, username }`), `comments` array (saving `{ userId, username, authorName, text, createdAt }`), and compound-indexed counters (`likesCount`, `commentsCount`, `sharesCount`).

## Local Setup (with `pnpm`)

### Prerequisites
- Node.js `>= 18`
- `pnpm` (`npm install -g pnpm` or `corepack enable`)
- MongoDB Atlas connection string (or local MongoDB instance)

### 1. Configure & Start Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
pnpm install
pnpm seed        # Optional: populates sample users & posts
pnpm dev         # Starts API on http://localhost:5000
```

### 2. Configure & Start Frontend
```bash
cd frontend
cp .env.example .env
# Default VITE_API_URL is http://localhost:5000/api
pnpm install
pnpm dev         # Starts React app on http://localhost:5173
```

## Deployment Guide

### Database — MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Whitelist `0.0.0.0/0` in **Network Access** and create a database user.
3. Copy the connection string into `MONGODB_URI`.

### Backend — Render
1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `pnpm install` and **Start Command** to `pnpm start`.
4. Add Environment Variables:
   - `MONGODB_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a strong random string
   - `CLIENT_URL` — your deployed Vercel/Netlify frontend URL (comma-separated if multiple)
   - `NODE_ENV` — `production`

### Frontend — Vercel or Netlify
1. Import the GitHub repo in [Vercel](https://vercel.com) or [Netlify](https://www.netlify.com).
2. Set **Root Directory** to `frontend`.
3. Set **Install Command** to `pnpm install`, **Build Command** to `pnpm build`, and **Output Directory** to `dist`.
4. Add Environment Variable:
   - `VITE_API_URL` — `https://<your-render-service>.onrender.com/api`

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Protected | Fetch current logged-in user profile |
| `GET` | `/api/auth/suggested` | Optional | Fetch suggested users to follow |
| `POST` | `/api/auth/follow/:userId` | Protected | Follow or unfollow a user |
| `GET` | `/api/posts` | Optional | Paginated public feed (`page`, `limit`, `filter`, `search`) |
| `POST` | `/api/posts` | Protected | Create a post (text, image file/URL, or both) |
| `POST` | `/api/posts/:id/like` | Protected | Toggle like & save liker username |
| `POST` | `/api/posts/:id/comment` | Protected | Add comment & save commenter username |
| `POST` | `/api/posts/:id/share` | Optional | Increment post share counter |
| `DELETE` | `/api/posts/:id` | Protected | Delete own post |
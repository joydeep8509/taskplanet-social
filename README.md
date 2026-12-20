# TaskPlanet Social — Mini Social Post Application

A full-stack social post application inspired by the **TaskPlanet Social Page**, built with **React 19 (Vite 8)**, **Plain CSS (no TailwindCSS)**, **Node.js + Express**, **MongoDB** (strictly two collections: `users` and `posts`), and **pnpm**.

## Live Links

- **Frontend (Vercel):** https://taskplanet-zeta.vercel.app
- **Backend API (Render):** https://taskplanet-social-xbee.onrender.com/api/health
- **Repository:** https://github.com/joydeep8509/taskplanet-social

---

## Features

- **Account Creation & Auth:** Email/password signup and login with `bcryptjs` password hashing, JWT authentication, and dedicated auth rate limiting.
- **Create Post:** Publish text, an image (file upload with client-side Canvas compression or direct image URL), or both — neither field is mandatory as long as at least one is provided. Supports `All Posts` / `Promotions` category toggle, emoji picker, and Boost option.
- **Public Feed & Filtering:** Browse posts from all users across `All Post`, `For You`, `Most Liked`, `Most Commented`, `Most Shared`, and `Promotions` tabs with debounced real-time search.
- **Instant Likes, Comments (Add / Edit / Delete) & Share:**
  - Optimistic UI updates for likes, adding comments, editing your own comments, and deleting comments (comment author or post owner), backed by atomic MongoDB updates.
  - Saves usernames of everyone who liked or commented on each post.
  - Full **Share Modal** (rendered via React Portal) with direct sharing to **WhatsApp, X (Twitter), Telegram, LinkedIn**, and **Copy Link**, plus live share count tracking.
- **Follow System:** Atomic follow/unfollow toggling with live follower counts and a "Suggested for you" strip.
- **Daily Social Rewards:** Real-time task progress (`+100 Pts` for first post of the day, `+5 Pts` per post when you both like and comment, up to 15/day) with automatic tier progression (`Bronze` → `Gold` → `Platinum` → `Diamond`).
- **Performance & UX:** Compound-indexed MongoDB pagination, `IntersectionObserver` infinite scroll with `Load More` fallback, `AbortController` request cancellation, skeleton loaders, React Portal modals & image lightbox, and a mobile-first 3-column responsive layout styled 100% with plain CSS.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19.3, Vite 8.4, Lucide React 1.94, Plain CSS (`app.css`, zero TailwindCSS) |
| **Backend** | Node.js, Express 4, Mongoose 8, JWT, `bcryptjs`, Multer, Helmet, Compression, `express-rate-limit` |
| **Database** | MongoDB Atlas (strictly 2 collections: `users` and `posts`) |
| **Package Manager** | `pnpm` |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Database Schema (Strictly 2 Collections)

1. **`users`:** Credentials (`name`, `username`, `email`, hashed `password`), profile badges (`tier`, `level`, `points`, `walletBalance`), `following` array, `followersCount`, and `dailyRewards` progress.
2. **`posts`:** Author snapshot, content (`text`, `image`, `category`, `isBoosted`), embedded `likes` (`{ userId, username, createdAt }`), embedded `comments` (`{ _id, userId, username, authorName, authorAvatar, text, createdAt, editedAt }`), and compound-indexed counters (`likesCount`, `commentsCount`, `sharesCount`).

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/signup` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Protected | Fetch current logged-in user profile |
| `GET` | `/api/auth/suggested` | Optional | Fetch suggested users to follow |
| `POST` | `/api/auth/follow/:userId` | Protected | Atomically follow or unfollow a user |
| `GET` | `/api/posts` | Optional | Paginated public feed (`page`, `limit`, `filter`, `search`) |
| `POST` | `/api/posts` | Protected | Create a post (text, image file/URL, or both) |
| `POST` | `/api/posts/:id/like` | Protected | Toggle like & persist liker username |
| `POST` | `/api/posts/:id/comment` | Protected | Add comment & persist commenter username |
| `PATCH` | `/api/posts/:id/comment/:commentId` | Protected | Atomically edit own comment |
| `DELETE` | `/api/posts/:id/comment/:commentId` | Protected | Atomically delete own comment (or comment on own post) |
| `POST` | `/api/posts/:id/share` | Optional | Atomically increment post share counter |
| `DELETE` | `/api/posts/:id` | Protected | Delete own post |

---

## Project Structure

```text
taskplanet-social/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection (db.js)
│   │   ├── controllers/     # authController.js, postController.js
│   │   ├── middleware/      # auth.js, upload.js, errorHandler.js
│   │   ├── models/          # User.js, Post.js (2 collections only)
│   │   ├── routes/          # authRoutes.js, postRoutes.js
│   │   ├── scripts/         # seed.js (demo users & posts)
│   │   ├── utils/           # validators.js
│   │   ├── app.js           # Express app, Helmet, CORS, Gzip, Rate Limiter
│   │   └── server.js        # Server bootstrap
│   ├── package.json
│   └── render.yaml
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── auth/        # AuthModal.jsx
    │   │   ├── community/   # SuggestedUsers.jsx
    │   │   ├── composer/    # CreatePost.jsx, EmojiPicker.jsx, ImageAttachmentPreview.jsx
    │   │   ├── feed/        # FeedList.jsx, FilterTabs.jsx, PostCard.jsx, PostHeader.jsx,
    │   │   │                # PostContent.jsx, PostRewardStrip.jsx, PostActions.jsx,
    │   │   │                # CommentsDrawer.jsx, LikesModal.jsx, ShareModal.jsx, ImageLightbox.jsx
    │   │   ├── layout/      # TopHeader.jsx, SearchBar.jsx, BottomNav.jsx, DesktopLeftRail.jsx, DesktopRightRail.jsx
    │   │   ├── rewards/     # RewardsCard.jsx, RewardTaskRow.jsx
    │   │   ├── ui/          # Avatar.jsx, EmptyState.jsx, Modal.jsx, PostSkeleton.jsx, TierBadge.jsx, Toast.jsx
    │   │   └── ErrorBoundary.jsx
    │   ├── context/         # AuthContext.jsx
    │   ├── hooks/           # useFeed.js, useInfiniteScroll.js, useDebounce.js, useClickOutside.js, useToast.js
    │   ├── services/        # api.js
    │   ├── styles/          # app.css (single plain CSS stylesheet)
    │   ├── utils/           # formatters.js, imageCompressor.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vercel.json
```

---

## Local Development Setup

### Prerequisites
- Node.js `>= 20`
- `pnpm` (`npm install -g pnpm`)
- MongoDB Atlas URI (or local MongoDB instance)

### 1. Clone & Install Dependencies

```bash
git clone [https://github.com/joydeep8509/taskplanet-social.git](https://github.com/joydeep8509/taskplanet-social.git)
cd taskplanet-social

pnpm --dir backend install
pnpm --dir frontend install
```

### 2. Configure Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. (Optional) Seed Demo Data

```bash
pnpm --dir backend seed
```

### 4. Run Backend & Frontend

```bash
# Terminal 1 — Backend
pnpm --dir backend dev

# Terminal 2 — Frontend
pnpm --dir frontend dev
```

Open `http://localhost:5173` in your browser.

---

## Deployment

- **Backend (Render):** Root directory `backend`, Build Command `pnpm install`, Start Command `pnpm start`, with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (comma-separated Vercel URLs) set in Environment Variables.
- **Frontend (Vercel):** Root directory `frontend`, Framework Preset `Vite`, with `VITE_API_URL=https://taskplanet-social-xbee.onrender.com/api`.

# TaskPlanet Social — Mini Social Post Application

A production-ready full-stack social post application inspired by the **TaskPlanet Social Page**, built with **React 19 (Vite 8)**, **Basic CSS (no TailwindCSS)**, **Node.js + Express**, **MongoDB** (strictly two collections: `users` and `posts`), and **pnpm**.

## Live Links

- **Frontend (Vercel):** https://taskplanet-zeta.vercel.app
- **Backend API (Render):** https://taskplanet-social-xbee.onrender.com/api/health

## Features

- **Account Creation & Auth:** Email/password signup and login with `bcryptjs` password hashing, JWT authentication, and dedicated auth rate limiting.
- **Create Post:** Post text, an image (file upload with client-side Canvas compression or image URL), or both — neither field is mandatory as long as at least one is provided. Includes `All Posts` / `Promotions` category toggle, emoji picker, and Boost option.
- **Public Feed & Filtering:** View posts from all users with `All Post`, `For You`, `Most Liked`, `Most Commented`, `Most Shared`, and `Promotions` tabs plus debounced real-time search.
- **Instant Likes, Comments (Add / Edit / Delete) & Share:** Optimistic UI updates for liking, adding, editing, and deleting comments, persisting liker/commenter usernames in MongoDB, plus native OS share sheet / Share Modal (WhatsApp, X, Telegram, LinkedIn, Copy Link).
- **Daily Social Rewards:** Live task progress tracking (`+100 Pts` for first post of the day, `+5 Pts` per post when you both like and comment, up to 15/day).
- **Efficient Pagination:** Indexed MongoDB pagination with `IntersectionObserver` infinite scroll, `Load More` fallback, `AbortController` request cancellation, and skeleton loaders.
- **Responsive TaskPlanet-Inspired UI:** Mobile-first layout with safe-area bottom navigation, bottom-sheet modals, GPU-composited animations, and a 3-column desktop layout — styled 100% with plain CSS.

## Database Schema (Strictly 2 Collections)

1. **`users`:** Account credentials, profile metadata (`name`, `username`, `email`, `password`), points, tier badge, followers/following, and daily reward counters.
2. **`posts`:** Post content (`text`, `image`, `category`, `isBoosted`), author snapshot, `likes` array (saving `{ userId, username }`), `comments` array (saving `{ userId, username, authorName, text, createdAt, editedAt }`), and compound-indexed counters (`likesCount`, `commentsCount`, `sharesCount`).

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
| `PATCH` | `/api/posts/:id/comment/:commentId` | Protected | Edit own comment |
| `DELETE` | `/api/posts/:id/comment/:commentId` | Protected | Delete own comment (or comment on own post) |
| `POST` | `/api/posts/:id/share` | Optional | Increment post share counter |
| `DELETE` | `/api/posts/:id` | Protected | Delete own post |

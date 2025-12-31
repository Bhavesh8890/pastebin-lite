# Pastebin Lite

A secure, ephemeral text sharing application built with Next.js and Redis.

## Features

- **Create Pastes**: Share arbitrary text securely.
- **Expiration (TTL)**: Optional time-based expiry (e.g., 1 hour, 1 day).
- **View Limits**: Optional maximum view count (e.g., burn after reading).
- **Premium UI**: Clean, responsive dark-mode interface.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Persistence**: Redis (ioredis)
- **Styling**: Vanilla CSS (Modules/Global)

## Persistence Layer

This project uses **Redis** for persistence.
The data model consists of:
- `paste:<id>`: JSON string containing content, creation time, expiry time, max views, and initial remaining views.
- `paste:<id>:views`: Atomic integer counter for remaining views (if max views is set).

**Design Decision**:
Redis is ideal for this use case because:
1. **TTL Support**: Redis handle time-based eviction natively, ensuring data is cleaned up.
2. **Atomic Operations**: `DECR` ensures that concurrent requests cannot exceed the view limit (race-condition free).
3. **Performance**: Fast in-memory access is crucial for a read-heavy pastebin.

## Running Locally

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd pastebin-lite
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start Redis**:
   Ensure you have a Redis instance running locally (default port 6379).
   ```bash
   # Example with Docker
   docker run -p 6379:6379 -d redis
   ```

4. **Environment Setup** (Optional):
   Create a `.env.local` file if your Redis URL differs from `redis://localhost:6379`.
   ```bash
   REDIS_URL=redis://your-redis-host:6379
   ```

5. **Run the app**:
   ```bash
   npm run dev
   ```

6. **Open in Browser**:
   Visit [http://localhost:3000](http://localhost:3000).

## Testing

Deterministic time testing is supported via `TEST_MODE=1` and `x-test-now-ms` header.
- If `TEST_MODE=1`, the application uses the timestamp provided in the header for expiry logic.
- Redis expires are still set for cleanup, but logic validation strictly follows the header time.

## Deployment

Deploying to Vercel is recommended:
1. Push code to GitHub.
2. Import project in Vercel.
3. Provision a Vercel KV store (Redis) and link it.
4. The environment variable `REDIS_URL` (or `KV_URL`) will be automatically set.

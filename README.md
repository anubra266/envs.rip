# envs.rip

Zero-knowledge, self-destructing `.env` file sharing.

Paste sensitive environment variables, get a one-time URL. The secret is permanently deleted after the recipient views it. The encryption key never touches the server — it lives only in the URL fragment.

## Stack

- **Frontend:** Next.js (App Router) + Tailwind CSS v4
- **Backend:** Next.js API Routes (Vercel serverless)
- **Storage:** Upstash Redis (with TTL-based auto-expiry)
- **Encryption:** Web Crypto API — AES-GCM 256-bit, entirely in-browser

## How It Works

1. Sender pastes `.env` content and clicks "Generate secure link"
2. Browser encrypts the payload with a random AES-256-GCM key
3. Encrypted blob is stored in Redis; the key stays in the URL fragment (`#`)
4. Recipient opens the link — browser fetches the blob, Redis deletes it atomically (`GETDEL`)
5. Browser decrypts using the key from the fragment — server never sees it

## Setup

```bash
npm install
```

Create `.env.local`:

```bash
UPSTASH_REDIS_REST_URL=https://your-db.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
```

Run locally:

```bash
npm run dev
```

## Deploy

Deploy to Vercel and set the environment variables in Project → Settings → Environment Variables.

# AGENTS.md

## Cursor Cloud specific instructions

**envs.rip** is a single-service Next.js 16 app (App Router) for zero-knowledge, self-destructing `.env` file sharing. Upstash Redis is the only external dependency.

### Required secrets

- `UPSTASH_REDIS_REST_URL` — Upstash Redis REST endpoint
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis REST auth token

These must be set as environment variables (injected via Cursor Secrets). On startup, create `.env.local` from them:

```bash
echo "UPSTASH_REDIS_REST_URL=$UPSTASH_REDIS_REST_URL" > .env.local
echo "UPSTASH_REDIS_REST_TOKEN=$UPSTASH_REDIS_REST_TOKEN" >> .env.local
```

### Common commands

See `package.json` scripts:

| Task | Command |
|------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` (port 3000) |
| Lint | `npm run lint` |
| Type check | `npx tsc --noEmit` |
| Build | `npm run build` |

### Notes

- No automated test suite exists yet; testing is manual (create a secret, open the link, verify decryption).
- The app uses `package-lock.json` — always use `npm`, not `pnpm` or `yarn`.
- `.env.local` is gitignored and must be recreated each session from the environment secrets.

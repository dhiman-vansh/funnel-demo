# Home insurance quote funnel (Next.js)

3-step funnel -> `POST /api/lead` (server-side validation) -> Upstash Redis -> `/admin` dashboard.

## Deploy
1. Push to GitHub, import in Vercel.
2. Vercel > Storage / Marketplace > add **Upstash Redis** (sets the REST env vars automatically).
3. Add env var `ADMIN_PASSWORD`.
4. Visit `/admin` (any username, your password). `/admin/export` downloads CSV.

## Local
`cp .env.example .env.local && npm i && npm run dev`
Without Redis keys, leads sit in memory for local testing only.

## Notes
- Partial leads are saved after each step, so the dashboard shows drop-off.
- Replace the consent text in `app/page.js` with your legal copy.
- Add rate limiting (e.g. @upstash/ratelimit) before running paid traffic.

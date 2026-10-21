# aayushshrma.me

My portfolio. Every number on the page cites its source: hover a `[n]` to see where it came from.

**Stack:** Next.js 15 (static), Tailwind CSS v4, Motion, Lenis.

```bash
npm install
npm run dev        # http://localhost:3000
npm run activity   # refresh LeetCode + GitHub heatmap snapshot (also runs before every build)
npm run build
```

- Content and receipts (sources): `src/data/content.ts`
- Activity snapshot: `scripts/fetch-activity.mjs` → `src/data/activity.json`
- Security headers (CSP, HSTS, etc.): `next.config.ts`

Code is MIT; written content, screenshots, resume and avatar are not. See [LICENSE](LICENSE).

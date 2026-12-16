# Patchnote

Write a release note once. Get a public changelog page and a ready-to-post
share image for every version.

**Live:** https://patchnote-alpha.vercel.app · **Example changelog:**
[/c/patchnote](https://patchnote-alpha.vercel.app/c/patchnote) (Patchnote's own
release history)

## What it does

- **Private workspaces, no sign-up.** A visitor's first action creates a
  workspace tied to their browser by an httpOnly session cookie. The database
  stores only a SHA-256 of the token, so a leaked table can't be replayed as a
  login.
- **Draft → ship.** Each release has a semantic version, a title and notes
  (lines starting with `- ` become a list). Shipping stamps the date and puts
  the release on the project's public page.
- **Public changelog** at `/c/<slug>`, with Open Graph tags pointing at the
  latest release's image.
- **Share images** at `/api/card/<noteId>`: a 1200 × 630 "shipping label"
  rendered with Satori (`next/og`), only for saved, published releases.
  Edge-cached for a day; links carry `?v=<updatedAt>`, so edits bust the cache.

## Stack

Next.js 16 (App Router, Cache Components, Server Actions) · React 19 ·
TypeScript · Tailwind CSS 4 · Drizzle ORM · Neon Postgres · Vitest · Vercel.

## How it's built

| Concern | Where | Notes |
|---|---|---|
| Schema & migrations | `db/schema.ts`, `drizzle/` | Versioned SQL migrations, never hand-edited in prod. `0001` backfills before adding `NOT NULL`. |
| Input validation | `lib/release.ts` | Pure functions: semver, length caps, whitespace normalisation. Every field error is reported at once. |
| Authorisation | `lib/data.ts` | Every project or note read or write is scoped to its owner. Someone else's id returns the same 404 as a missing one. |
| Sessions | `lib/session.ts`, `lib/ids.ts` | 256-bit random token in the cookie; only its hash in the database. |
| Mutations | `app/app/actions.ts` | Server Actions: validate → check owner → enforce limits → write → revalidate. Submitted values come back on error, so a mistake never wipes the form. |
| Share image | `app/api/card/[noteId]/route.tsx` | Self-hosted OFL fonts in `assets/fonts/`. |

Limits: 10 projects per workspace, 200 releases per project, 120-character
titles, 4,000-character notes.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and DATABASE_URL_UNPOOLED from Neon
npx drizzle-kit migrate      # apply migrations
node --env-file=.env.local scripts/seed-showcase.mjs   # optional: /c/patchnote
npm run dev
npm test
```

## Known limits

- A workspace lives in one browser. Clearing cookies loses access to it;
  published changelogs stay public. Real login is the next step.
- No per-IP rate limiting on workspace creation yet.

## Design

The visual system (a shipping label and manifest: kraft, thermal black, one
signal-orange stamp) is documented in [`DESIGN.md`](DESIGN.md).

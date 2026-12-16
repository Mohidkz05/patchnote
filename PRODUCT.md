# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indie developers and small teams who ship a product and need to tell people
what changed. They write release notes in a few minutes right after shipping,
usually on a laptop, then post the news on X, LinkedIn, Discord or a mailing
list. They want something minimal and fast, with no setup.

## Product Purpose

Write a versioned release note once and get two things from it: a public
changelog page for the project, and an auto-generated share image for each
release, ready to post. Success is a release written, published and shared in
under five minutes.

## Positioning

Changelog tools tend to be either a heavyweight widget platform or a Markdown
file nobody reads. Patchnote sits in between: one page per project, one image
per release, nothing to install.

## Operating Context

- **Try without signing up:** every visitor gets a private workspace held in a
  signed, httpOnly cookie. There is no login or email. Clearing cookies loses
  the workspace (shown honestly in the UI).
- **Public surfaces:** `/` (home), `/c/[slug]` (a project's public changelog),
  and `/api/card/[noteId]` (the share image, published notes only).
- **Private surfaces:** `/app` (your projects) and `/app/[projectId]` (write,
  edit, publish and delete notes).

## Capabilities and Constraints

- **Stack:** Next.js 16 (App Router, Cache Components), React 19,
  TypeScript, Tailwind 4, Drizzle ORM on Neon Postgres, Vercel. Share images
  are rendered with `next/og` (Satori) and edge-cached.
- **One shared database** for local and production. Schema changes go through
  committed Drizzle migrations only, never by hand.
- **Built as a learning project:** see `../PROGRESS.md` and `../docs/`. Lesson
  work in progress (`lib/slug.*`) belongs to the owner.

## Brand Commitments

- Name: **Patchnote**.
- No invented customers, logos, testimonials or usage numbers.

## Accessibility & Inclusion

WCAG 2.2 AA: 4.5:1 text contrast, visible focus, full keyboard paths, 44×44px
targets, real labels on every field, honour `prefers-reduced-motion`.

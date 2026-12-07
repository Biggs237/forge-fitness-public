# Forge

> Public snapshot: a single-commit copy prepared for public review. The shared preview sign-in secret is read from the PREVIEW_CLIENT_SECRET environment variable.

Mobile-first workout companion: Train · Fuel · Mind · Profile.

## Quick start

```bash
npm install
npm run dev   # http://0.0.0.0:8080
```

## Deploy (Vercel)

1. Import this repo in Vercel
2. Framework preset: auto (Nitro / Vite)
3. Add env: `XAI_API_KEY` (optional — Grok Voice Ara + macro coach)
4. Deploy

## Local secrets

```bash
cp .env.example .env.local
# XAI_API_KEY=...
```

Never commit `.env.local`.

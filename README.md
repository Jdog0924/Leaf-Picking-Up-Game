# Leaf Yard

Leaf Yard is a small 3D backyard game built with React, Three.js, and Vite. Pick up leaves, fill the bucket, and unlock larger tools.

## Local development

```bash
npm install
npm run dev
```

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Progress and privacy

- Game progress is stored locally in the browser under `leafyard-v2`. It records banked leaves, lifetime progress, and the unlocked tool. It is not synced between devices.
- The app uses a system font stack and does not request Google Fonts.
- Privacy, terms, and browser-storage notices are linked from the start screen.
- The current Vercel project has no project-level environment variables configured. Federated sign-in stays disabled unless `VITE_AUTH_ENABLED=true` and per-app `GROK_AUTH_CLIENT_ID` / `GROK_AUTH_CLIENT_SECRET` values are configured server-side. No OAuth client secret is stored in source code. Authentication and database provisioning are not verified as production features.
- Embedded builder previews may inject a preview-bridge script controlled by the preview host, not by the game source.
- The Vercel response headers include content-type, referrer, permissions, and HSTS protections. A restrictive CSP is deferred because the app uses framework hydration and inline style output, and the preview is embedded. Do not add `unsafe-inline` as a shortcut; use a nonce/hash-compatible approach after testing.

## Prototype limitations

There are no purchases, subscriptions, user uploads, public profiles, or real-money transactions. Local progress can be lost if browser storage is cleared.

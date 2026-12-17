# Security Policy

## Status and scope

This repository contains a browser-based game with an optional authentication/data foundation. The supported development line is `main`. A code review is not a guarantee that every route, query, or deployment setting is secure.

## Report a vulnerability

Do not post exploitable details in a public issue. Use GitHub's private vulnerability reporting feature from the repository's **Security** tab when enabled. Otherwise contact the repository owner privately through GitHub before disclosure.

## Initial review findings

- The inspected auth middleware resolves a verified session user on the server and applies a same-site request check before protected server functions continue. Keep this as a required chokepoint.
- A shared low-privilege preview OAuth client credential is currently hard-coded in `src/lib/auth/preview.ts`. The file is server-only, but the repository is public, so the value is source-visible and must be treated as exposed. Issue #4 tracks coordinated broker rotation and secure runtime injection. Do not reuse this credential for deployed apps.
- Better Auth 1.7 changes the generic OAuth client API and callback path. This branch migrates the client/server sign-in calls; the broker redirect allowlist must also accept `/api/auth/callback/:id` before the upgrade is deployed.
- The security baseline branch updates the vulnerable dependency tree using non-force fixes. Its latest `npm audit` reports 0 vulnerabilities, and the tests, type-check, lint, and build pass. Re-run the audit after future dependency changes.
- Any server function that reads or writes account-owned data must use the auth middleware and scope every database query by the verified server-side user ID. Never trust a client-supplied user ID, role, or ownership field.
- The authentication migration and Better Auth configuration are security-sensitive. Do not hand-edit generated schema without updating the source-of-truth migration and tests.
- Multiplayer and peer-to-peer messages are untrusted. Validate message shape, size, frequency, and state transitions; never let a peer authoritatively award progress or modify another user's data.
- Review OAuth redirect handling, trusted origins, cookie flags, session expiry/revocation, database roles, and row-level access rules whenever auth or persistence changes.

## Required controls before launch

- Maintain tests proving unauthenticated requests fail closed and one user cannot read or mutate another user's records.
- Verify authorization on every server function, not just in the UI.
- Add abuse limits for multiplayer signaling and state changes.
- Keep secrets server-only, validate uploads if added, and keep dependencies patched.
- Test keyboard controls, reduced motion, mobile layouts, and interrupted sessions.

Only test systems and accounts you own or are explicitly authorized to assess.

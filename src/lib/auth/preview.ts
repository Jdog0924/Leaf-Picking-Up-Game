/**
 * Public identifiers and callback allowlist for the optional Grok auth broker.
 *
 * A client ID is public; a client secret is not. Never commit OAuth client
 * secrets here or in any other source file.
 *
 * Federated sign-in stays disabled unless the deployment provides a per-app
 * GROK_AUTH_CLIENT_SECRET and explicitly enables VITE_AUTH_ENABLED. The preview
 * host allowlist only constrains callback origins; it does not authenticate users.
 */
export const PREVIEW_CLIENT_ID = "grok_preview";

/** The shared auth broker issuer (OIDC discovery lives under it). */
export const GROK_ISSUER_DEFAULT = "https://auth.grok.me";

/** Callback hosts permitted by the optional preview broker integration. */
export const PREVIEW_ALLOWED_HOSTS = ["*.grok-sandbox.com"] as const;

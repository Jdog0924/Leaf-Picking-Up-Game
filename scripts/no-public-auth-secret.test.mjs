import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const [preview, server, envExample] = await Promise.all([
  readFile(new URL("../src/lib/auth/preview.ts", import.meta.url), "utf8"),
  readFile(new URL("../src/lib/auth/server.ts", import.meta.url), "utf8"),
  readFile(new URL("../.env.example", import.meta.url), "utf8"),
]);

test("OAuth client secrets are environment-only, never checked into source", () => {
  assert.doesNotMatch(preview, /PREVIEW_CLIENT_SECRET/);
  assert.doesNotMatch(preview, /(?:secret|token)\s*[:=]\s*["'][A-Za-z0-9_-]{24,}["']/i);
  assert.doesNotMatch(server, /PREVIEW_CLIENT_SECRET/);
  assert.match(server, /const grokClientSecret = env\("GROK_AUTH_CLIENT_SECRET"\) \?\? "";/);
  assert.match(envExample, /^VITE_AUTH_ENABLED=false$/m);
  assert.match(envExample, /^GROK_AUTH_CLIENT_SECRET=$/m);
  assert.match(preview, /PREVIEW_CLIENT_ID = "grok_preview"/);
});

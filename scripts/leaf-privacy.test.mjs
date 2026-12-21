import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Leaf Yard does not request Google-hosted fonts", async () => {
  const [root, css] = await Promise.all([read("src/routes/__root.tsx"), read("src/styles.css")]);
  assert.doesNotMatch(root + css, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.match(css, /--font-sans:\s*system-ui/);
});

test("Legal notices are linked from the start screen and disclose local saves", async () => {
  const [hud, privacy, terms, storage] = await Promise.all([
    read("src/game/Hud.tsx"), read("public/privacy.html"), read("public/terms.html"), read("public/cookie-policy.html")
  ]);
  for (const path of ["/privacy.html", "/terms.html", "/cookie-policy.html"]) assert.ok(hud.includes(path));
  assert.match(privacy, /leafyard-v2/);
  assert.match(privacy, /does not sync between devices/);
  assert.match(privacy, /no project-level environment variables/);
  assert.match(terms, /No real account service/);
  assert.match(terms, /no current refund transaction/);
  assert.match(storage, /does not intentionally set cookies/);
});

test("Backgrounding the game clears controls and persists progress", async () => {
  const [game, sim] = await Promise.all([read("src/game/GameApp.tsx"), read("src/game/sim.ts")]);
  assert.match(game, /addEventListener\("pagehide"/);
  assert.match(game, /addEventListener\("visibilitychange"/);
  assert.match(game, /persistGame\(\)/);
  assert.match(sim, /parseGameSave/);
  assert.match(sim, /serializeGameSave/);
  assert.match(sim, /Storage can be disabled or full/);
});

test("Vercel sends baseline headers without breaking embedded preview framing", async () => {
  const config = JSON.parse(await read("vercel.json"));
  const headers = config.headers.flatMap((entry) => entry.headers || []);
  const get = (name) => headers.find((header) => header.key === name)?.value || "";
  assert.equal(get("X-Content-Type-Options"), "nosniff");
  assert.equal(get("Referrer-Policy"), "no-referrer");
  assert.match(get("Permissions-Policy"), /geolocation=\(\)/);
  assert.match(get("Strict-Transport-Security"), /max-age=/);
  assert.equal(get("X-Frame-Options"), "");
});

test("Preview auth credential stays out of client-side auth imports", async () => {
  const [client, provider, server] = await Promise.all([
    read("src/lib/auth/client.ts"), read("src/lib/auth/provider.tsx"), read("src/lib/auth/server.ts")
  ]);
  assert.doesNotMatch(client, /PREVIEW_CLIENT_SECRET|from ["']\.\/preview["']/);
  assert.doesNotMatch(provider, /PREVIEW_CLIENT_SECRET|from ["']\.\/preview["']/);
  assert.match(server, /server-only/);
});

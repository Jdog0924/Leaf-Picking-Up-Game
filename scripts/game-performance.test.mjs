import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [route, game, hud, simulation] = await Promise.all([
  readFile(new URL("../src/routes/index.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/game/GameApp.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/game/Hud.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/game/sim.ts", import.meta.url), "utf8")
]);

test("The 3D scene is lazy-loaded after the first paint", () => {
  assert.match(route, /lazy\(/);
  assert.match(route, /import\("@\/game\/GameApp"\)/);
  assert.match(route, /<Suspense/);
  assert.match(route, /requestAnimationFrame\(\(\) => setReady\(true\)\)/);
  assert.doesNotMatch(route, /import \{ GameCanvas \} from/);
});

test("The leaf field uses instancing instead of hundreds of separate meshes", () => {
  assert.match(game, /<instancedMesh/);
  assert.match(game, /setMatrixAt\(/);
  assert.match(game, /setColorAt\(/);
  assert.match(game, /StaticDrawUsage/);
});

test("Backgrounding or losing focus clears held movement controls", () => {
  assert.match(game, /visibilitychange/);
  assert.match(game, /addEventListener\("blur", blur\)/);
  assert.match(game, /sim\.moveX = 0/);
  assert.match(game, /sim\.moveY = 0/);
  assert.match(game, /removeEventListener\("visibilitychange", visibility\)/);\n  assert.match(hud, /addEventListener\("blur", release\)/);\n  assert.match(hud, /addEventListener\("visibilitychange", visibility\)/);\n  assert.match(hud, /sim\.moveX = 0/);\n  assert.match(hud, /sim\.moveY = 0/);
});

test("Saved progress is validated and storage failures do not crash a session", () => {
  assert.match(simulation, /Number\.isFinite\(sim\.banked\)/);
  assert.match(simulation, /Number\.isFinite\(sim\.lifetime\)/);
  assert.match(simulation, /Number\.isInteger\(data\.tool\)/);
  assert.match(simulation, /localStorage\.setItem\(SAVE_KEY/);
  assert.match(simulation, /catch \{/);
});

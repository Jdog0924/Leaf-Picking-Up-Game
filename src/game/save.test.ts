import assert from "node:assert/strict";
import test from "node:test";
import { parseGameSave, serializeGameSave } from "./save.ts";

test("reads current and legacy save versions", () => {
  assert.deepEqual(
    parseGameSave(JSON.stringify({ version: 2, banked: 125, lifetime: 900, tool: 4 }), 7),
    { version: 2, banked: 125, lifetime: 900, tool: 4 },
  );
  assert.deepEqual(
    parseGameSave(JSON.stringify({ version: 1, banked: 20, lifetime: 30, tool: 1 }), 7),
    { version: 2, banked: 20, lifetime: 30, tool: 1 },
  );
});

test("rejects malformed, oversized, and unsupported saves", () => {
  assert.equal(parseGameSave(null, 7), null);
  assert.equal(parseGameSave("{broken", 7), null);
  assert.equal(parseGameSave(" ".repeat(4097), 7), null);
  assert.equal(parseGameSave(JSON.stringify({ version: 99, banked: 1 }), 7), null);
  assert.equal(parseGameSave(JSON.stringify(["not", "an", "object"]), 7), null);
});

test("clamps numeric progress and rejects non-numeric values", () => {
  assert.deepEqual(
    parseGameSave(JSON.stringify({ version: 2, banked: -9, lifetime: 1e30, tool: 100 }), 7),
    { version: 2, banked: 0, lifetime: 1_000_000_000_000, tool: 6 },
  );
  assert.deepEqual(
    parseGameSave(JSON.stringify({ version: 2, banked: "500", lifetime: null, tool: "3" }), 7),
    { version: 2, banked: 0, lifetime: 0, tool: 0 },
  );
});

test("serializes a bounded version 2 record", () => {
  assert.deepEqual(
    JSON.parse(serializeGameSave({ banked: 15.8, lifetime: 100, tool: 99 }, 7)),
    { version: 2, banked: 15, lifetime: 100, tool: 6 },
  );
});

export type GameSave = {
  version: 2;
  banked: number;
  lifetime: number;
  tool: number;
};

const MAX_PROGRESS = 1_000_000_000_000;
const MAX_SAVE_LENGTH = 4096;

function boundedInteger(value: unknown, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

function maxToolIndex(toolCount: number): number {
  return Number.isInteger(toolCount) && toolCount > 0 ? toolCount - 1 : 0;
}

/** Parse and normalize local progress. Invalid storage never reaches game state. */
export function parseGameSave(raw: string | null, toolCount: number): GameSave | null {
  if (!raw || raw.length > MAX_SAVE_LENGTH) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    if (record.version !== 1 && record.version !== 2) return null;

    return {
      version: 2,
      banked: boundedInteger(record.banked, MAX_PROGRESS),
      lifetime: boundedInteger(record.lifetime, MAX_PROGRESS),
      tool: boundedInteger(record.tool, maxToolIndex(toolCount)),
    };
  } catch {
    return null;
  }
}

/** Serialize only the fields the game needs, after applying the same bounds. */
export function serializeGameSave(
  value: { banked: unknown; lifetime: unknown; tool: unknown },
  toolCount: number,
): string {
  return JSON.stringify({
    version: 2,
    banked: boundedInteger(value.banked, MAX_PROGRESS),
    lifetime: boundedInteger(value.lifetime, MAX_PROGRESS),
    tool: boundedInteger(value.tool, maxToolIndex(toolCount)),
  } satisfies GameSave);
}

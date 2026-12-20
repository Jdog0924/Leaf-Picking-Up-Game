import { create } from "zustand";
import { sfxCrinkle, sfxDump, sfxFoot, sfxUpgrade, setMuted, unlockAudio } from "@/game/audio";
import {
  BOUNDS,
  DUMP,
  LEAF_COUNT,
  LEAF_HEX,
  PLAYER_START,
  POP_COUNT,
  SHED,
  SOLIDS,
  TREES,
} from "@/game/layout";

export type Tool = {
  id: string;
  name: string;
  blurb: string;
  carry: number;
  radius: number;
  rate: number;
  magnet: number;
  pull: number;
  mode: "none" | "fan" | "cone" | "omni";
  speed: number;
  cost: number;
};

export const TOOLS: Tool[] = [
  {
    id: "pinch",
    name: "Bare hands",
    blurb: "One leaf. One trip to the bucket.",
    carry: 1,
    radius: 0.72,
    rate: 1,
    magnet: 0,
    pull: 0,
    mode: "none",
    speed: 6.4,
    cost: 0,
  },
  {
    id: "handful",
    name: "Handfuls",
    blurb: "Scoop a little pile. Carry eight.",
    carry: 8,
    radius: 1.28,
    rate: 5,
    magnet: 0,
    pull: 0,
    mode: "none",
    speed: 6.5,
    cost: 50,
  },
  {
    id: "rake",
    name: "Rake",
    blurb: "Pull a fan of leaves in as you walk.",
    carry: 30,
    radius: 1.55,
    rate: 10,
    magnet: 3.3,
    pull: 6.2,
    mode: "fan",
    speed: 6.6,
    cost: 200,
  },
  {
    id: "sucker",
    name: "Leaf sucker",
    blurb: "The backpack vac inhales what's ahead.",
    carry: 100,
    radius: 1.35,
    rate: 16,
    magnet: 5.8,
    pull: 9,
    mode: "cone",
    speed: 6.8,
    cost: 800,
  },
  {
    id: "hopper",
    name: "Rolling hopper",
    blurb: "A wide cart that catches both sides.",
    carry: 280,
    radius: 2.5,
    rate: 22,
    magnet: 4.6,
    pull: 8,
    mode: "fan",
    speed: 7,
    cost: 3000,
  },
  {
    id: "rider",
    name: "Riding vac",
    blurb: "Sit down. The mower eats the lawn.",
    carry: 900,
    radius: 3.5,
    rate: 34,
    magnet: 6.4,
    pull: 11,
    mode: "omni",
    speed: 9.1,
    cost: 12000,
  },
  {
    id: "typhoon",
    name: "Yard typhoon",
    blurb: "Every leaf in the yard leans toward you.",
    carry: 4000,
    radius: 5.2,
    rate: 70,
    magnet: 15,
    pull: 14,
    mode: "omni",
    speed: 8.5,
    cost: 48000,
  },
];

export type Leaf = {
  x: number;
  z: number;
  drop: number;
  alive: boolean;
  phase: number;
  spin: number;
  tint: number;
  scale: number;
  recolor: boolean;
};

export type Pop = {
  x: number;
  y: number;
  z: number;
  vy: number;
  vx: number;
  vz: number;
  life: number;
  tint: number;
  fresh: boolean;
};

const SAVE_KEY = "leafyard-v2";

function samplePoint(i: number): { x: number; z: number } {
  for (let k = 0; k < 40; k++) {
    const nearTree = Math.random() < 0.22;
    const nearCenter = Math.random() < 0.35;
    let x: number;
    let z: number;

    if (nearTree && TREES.length) {
      const t = TREES[i % TREES.length];
      const ang = Math.random() * Math.PI * 2;
      const dist = 1.1 + Math.random() * 3.2;
      x = t.x + Math.cos(ang) * dist;
      z = t.z + Math.sin(ang) * dist;
    } else if (nearCenter) {
      x = -6 + Math.random() * 12;
      z = -4 + Math.random() * 9;
    } else {
      x = -14.2 + Math.random() * 28.4;
      z = -11.2 + Math.random() * 18.5;
    }

    if (blockedLeaf(x, z)) continue;
    return { x, z };
  }
  return { x: -3 + Math.random() * 6, z: 1 + Math.random() * 3 };
}

function blockedLeaf(x: number, z: number) {
  if (x < BOUNDS.minX + 0.35 || x > BOUNDS.maxX - 0.35 || z < BOUNDS.minZ + 0.35 || z > 7.4) return true;
  if (Math.hypot(x - DUMP.x, z - DUMP.z) < DUMP.r + 0.5) return true;
  if (x > SHED.minX - 0.25 && x < SHED.maxX + 0.25 && z > SHED.minZ - 0.25 && z < SHED.maxZ + 0.25) return true;
  for (const t of TREES) if (Math.hypot(x - t.x, z - t.z) < t.r + 0.55) return true;
  for (const s of SOLIDS) if (Math.hypot(x - s.x, z - s.z) < s.r + 0.12) return true;
  return false;
}

function makeLeaf(i: number, falling: boolean): Leaf {
  const p = samplePoint(i);
  return {
    x: p.x,
    z: p.z,
    drop: falling ? 2 + Math.random() * 2.4 : 0,
    alive: true,
    phase: Math.random() * Math.PI * 2,
    spin: Math.random() * Math.PI * 2,
    tint: i % LEAF_HEX.length,
    scale: 0.78 + Math.random() * 0.55,
    recolor: false,
  };
}

const leaves: Leaf[] = Array.from({ length: LEAF_COUNT }, (_, i) => makeLeaf(i, false));
const pops: Pop[] = Array.from({ length: POP_COUNT }, () => ({
  x: 0, y: -8, z: 0, vy: 0, vx: 0, vz: 0, life: 0, tint: 0, fresh: false,
}));

export const sim = {
  time: 0,
  px: PLAYER_START.x,
  pz: PLAYER_START.z,
  yaw: 0,
  vx: 0,
  vz: 0,
  speed: 0,
  camYaw: 0,
  camPitch: 0.35,
  camDist: 5.0,
  userLooked: false,
  walk: 0,
  tool: 0,
  carrying: 0,
  banked: 0,
  lifetime: 0,
  playing: false,
  upgradesOpen: false,
  scoop: 0,
  scoopQueued: false,
  pickupCd: 0,
  footCd: 0,
  sfxCd: 0,
  gustCd: 8,
  shake: 0,
  banner: "",
  bannerT: 0,
  pop: "",
  popT: 0,
  nearDump: false,
  alive: LEAF_COUNT,
  dumpPulse: 0,
  pile: 0,
  nearest: -1,
  keys: new Set<string>(),
  forcedKeys: null as Set<string> | null,
  moveX: 0,
  moveY: 0,
  prevSpace: false,
  jumpY: 0,
  jumpV: 0,
  onGround: true,
  leaves,
  pops,
};

export type HudSnap = {
  playing: boolean;
  upgradesOpen: boolean;
  carrying: number;
  cap: number;
  banked: number;
  lifetime: number;
  tool: number;
  nearDump: boolean;
  alive: number;
  banner: string;
  pop: string;
  affordable: boolean;
  hint: string;
  muted: boolean;
};

function hintFor() {
  const tool = TOOLS[sim.tool];
  if (sim.carrying >= tool.carry) return "Full — dump in the gold ring";
  if (sim.carrying > 0) return "Carry them to the leaf bucket";
  if (sim.lifetime === 0 && sim.tool === 0) return "Right-click near a leaf to pick it up";
  return tool.blurb;
}

export function snapshot(): HudSnap {
  const next = TOOLS[sim.tool + 1];
  return {
    playing: sim.playing,
    upgradesOpen: sim.upgradesOpen,
    carrying: sim.carrying,
    cap: TOOLS[sim.tool].carry,
    banked: sim.banked,
    lifetime: sim.lifetime,
    tool: sim.tool,
    nearDump: sim.nearDump,
    alive: sim.alive,
    banner: sim.bannerT > 0 ? sim.banner : "",
    pop: sim.popT > 0 ? sim.pop : "",
    affordable: Boolean(next && sim.banked >= next.cost),
    hint: hintFor(),
    muted: false,
  };
}

export const useHud = create<HudSnap>(() => snapshot());

let lastKey = "";
export function publish(force = false) {
  const snap = snapshot();
  snap.muted = mutedNow;
  const key = JSON.stringify(snap);
  if (!force && key === lastKey) return;
  lastKey = key;
  useHud.setState(snap);
}

let mutedNow = false;

function save() {
  if (typeof localStorage === "undefined") return;
  const data = {
    version: 2,
    banked: Number.isFinite(sim.banked) ? Math.max(0, sim.banked) : 0,
    lifetime: Number.isFinite(sim.lifetime) ? Math.max(0, sim.lifetime) : 0,
    tool: Number.isInteger(sim.tool) ? Math.max(0, Math.min(TOOLS.length - 1, sim.tool)) : 0,
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Keep the current session playable if browser storage is full or unavailable.
  }
}

export function persistGame() { save(); }

export function loadSave() {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as { version?: number; banked?: unknown; lifetime?: unknown; tool?: unknown };
    if (!data || typeof data !== "object" || (data.version !== 2 && data.version !== 1)) return;
    const nonNegative = (value: unknown) =>
      typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
    sim.banked = nonNegative(data.banked);
    sim.lifetime = nonNegative(data.lifetime);
    sim.tool = typeof data.tool === "number" && Number.isInteger(data.tool)
      ? Math.max(0, Math.min(TOOLS.length - 1, data.tool))
      : 0;
    sim.pile = Math.min(1, sim.lifetime / 180);
  } catch { /* ignore */ }
  publish(true);
}

export function startGame() {
  unlockAudio();
  sim.playing = true;
  sim.upgradesOpen = false;
  sim.camYaw = 0;
  sim.camPitch = 0.35;
  sim.camDist = 5.0;
  sim.userLooked = true;
  sim.banner = "";
  sim.bannerT = 0;
  publish(true);
}

export function toggleUpgrades(open?: boolean) {
  sim.upgradesOpen = open ?? !sim.upgradesOpen;
  publish(true);
}

export function toggleMute() {
  mutedNow = !mutedNow;
  setMuted(mutedNow);
  publish(true);
}

export function queueScoop() {
  sim.scoopQueued = true;
}

export function buyNext() {
  const next = sim.tool + 1;
  if (next >= TOOLS.length) return;
  const cost = TOOLS[next].cost;
  if (sim.banked < cost) return;
  sim.banked -= cost;
  sim.tool = next;
  sim.carrying = Math.min(sim.carrying, TOOLS[next].carry);
  sim.banner = `${TOOLS[next].name} unlocked`;
  sim.bannerT = 2.4;
  sfxUpgrade();
  save();
  publish(true);
}

export function resetProgress() {
  sim.banked = 0;
  sim.lifetime = 0;
  sim.tool = 0;
  sim.carrying = 0;
  sim.pile = 0;
  sim.banner = "Fresh yard";
  sim.bannerT = 1.6;
  sim.leaves.forEach((leaf, i) => {
    const p = samplePoint(i + 50);
    leaf.x = p.x;
    leaf.z = p.z;
    leaf.drop = 0;
    leaf.alive = true;
    leaf.recolor = true;
    leaf.tint = (i + 3) % LEAF_HEX.length;
  });
  if (typeof localStorage !== "undefined") localStorage.removeItem(SAVE_KEY);
  publish(true);
}

function burst(x: number, z: number, n: number, tint: number) {
  let left = n;
  for (const p of sim.pops) {
    if (left <= 0) break;
    if (p.life > 0) continue;
    p.life = 0.55 + Math.random() * 0.15;
    p.x = x; p.y = 0.25; p.z = z;
    p.vx = (Math.random() - 0.5) * 2.2;
    p.vz = (Math.random() - 0.5) * 2.2;
    p.vy = 2.1 + Math.random() * 1.2;
    p.tint = tint; p.fresh = true;
    left--;
  }
}

function collide(x: number, z: number) {
  for (const t of TREES) {
    const dx = x - t.x; const dz = z - t.z;
    const min = t.r + 0.46; const d = Math.hypot(dx, dz);
    if (d < min && d > 1e-5) { x = t.x + (dx / d) * min; z = t.z + (dz / d) * min; }
  }
  for (const s of SOLIDS) {
    const dx = x - s.x; const dz = z - s.z;
    const min = s.r + 0.38; const d = Math.hypot(dx, dz);
    if (d < min && d > 1e-5) { x = s.x + (dx / d) * min; z = s.z + (dz / d) * min; }
  }
  if (x > SHED.minX - 0.42 && x < SHED.maxX + 0.42 && z > SHED.minZ - 0.42 && z < SHED.maxZ + 0.42) {
    const left = x - (SHED.minX - 0.42);
    const right = SHED.maxX + 0.42 - x;
    const down = z - (SHED.minZ - 0.42);
    const up = SHED.maxZ + 0.42 - z;
    const m = Math.min(left, right, down, up);
    if (m === down) z = SHED.minZ - 0.42;
    else if (m === up) z = SHED.maxZ + 0.42;
    else if (m === left) x = SHED.minX - 0.42;
    else x = SHED.maxX + 0.42;
  }
  x = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, x));
  z = Math.min(BOUNDS.maxZ, Math.max(BOUNDS.minZ, z));
  return { x, z };
}

function readPad() {
  let ix = 0, iz = 0, lookX = 0, lookY = 0, scoop = false;
  if (typeof navigator === "undefined" || !navigator.getGamepads) return { ix, iz, scoop, lookX, lookY };
  for (const pad of navigator.getGamepads()) {
    if (!pad) continue;
    const dz = 0.18;
    let x = pad.axes[0] ?? 0; let y = pad.axes[1] ?? 0;
    const m = Math.hypot(x, y);
    if (m < dz) { x = 0; y = 0; }
    else { const s = (m - dz) / ((1 - dz) * m); x *= s; y *= s; }
    ix += x; iz += -y;
    const rx = pad.axes[2] ?? 0; const ry = pad.axes[3] ?? 0;
    if (Math.abs(rx) > 0.18) lookX += rx;
    if (Math.abs(ry) > 0.18) lookY += ry;
    if (pad.buttons[0]?.pressed) scoop = true;
  }
  return { ix, iz, scoop, lookX, lookY };
}

const nearIdx: number[] = [];

function gust() {
  let made = 0;
  for (const leaf of sim.leaves) {
    if (leaf.alive) continue;
    if (made >= 160) break;
    const p = samplePoint(80 + made);
    leaf.x = p.x; leaf.z = p.z;
    leaf.drop = 2.4 + Math.random() * 2.2;
    leaf.alive = true;
    leaf.tint = (leaf.tint + 1) % LEAF_HEX.length;
    leaf.recolor = true;
    leaf.spin = Math.random() * 6;
    made++;
  }
  if (made > 0) {
    sim.banner = "A fresh gust dumps more leaves";
    sim.bannerT = 2;
  }
}

let hudAcc = 0;

export function step(dt: number) {
  sim.time += dt;
  sim.shake = Math.max(0, sim.shake - dt * 0.55);
  sim.dumpPulse = Math.max(0, sim.dumpPulse - dt);
  sim.bannerT = Math.max(0, sim.bannerT - dt);
  sim.popT = Math.max(0, sim.popT - dt);
  sim.pickupCd = Math.max(0, sim.pickupCd - dt);
  sim.sfxCd = Math.max(0, sim.sfxCd - dt);
  if (sim.scoop > 0) sim.scoop = Math.max(0, sim.scoop - dt);

  const forced = sim.forcedKeys;
  const want = (code: string) => (forced ? forced.has(code) : sim.keys.has(code));
  const control = (sim.playing && !sim.upgradesOpen) || forced != null;

  // Jump
  if (control && want("Space") && sim.onGround && !sim.prevSpace) {
    sim.jumpV = 5.8;
    sim.onGround = false;
  }
  sim.prevSpace = want("Space");

  // Apply jump physics
  if (!sim.onGround || sim.jumpV !== 0) {
    sim.jumpV -= 18 * dt;
    sim.jumpY += sim.jumpV * dt;
    if (sim.jumpY <= 0) {
      sim.jumpY = 0;
      sim.jumpV = 0;
      sim.onGround = true;
    }
  }

  let ix = 0;
  let iz = 0;
  if (control) {
    // FIXED directions: W = forward, S = back, A = left, D = right
    if (want("KeyW") || want("ArrowUp")) iz -= 1;   // forward (toward camera look)
    if (want("KeyS") || want("ArrowDown")) iz += 1; // backward
    if (want("KeyD") || want("ArrowRight")) ix += 1;
    if (want("KeyA") || want("ArrowLeft")) ix -= 1;
    if (want("KeyQ")) sim.camYaw += dt * 1.5;
    if (want("KeyE")) sim.camYaw -= dt * 1.5;
    if (!forced) {
      ix += sim.moveX;
      iz += sim.moveY;
      const pad = readPad();
      ix += pad.ix;
      iz += pad.iz;
      if (Math.abs(pad.lookX) > 0) sim.camYaw -= pad.lookX * dt * 1.7;
      if (Math.abs(pad.lookY) > 0) {
        sim.camPitch = Math.min(0.95, Math.max(0.12, sim.camPitch + pad.lookY * dt * 0.9));
      }
      if (pad.scoop) sim.scoop = Math.max(sim.scoop, 0.2);
    }
  }

  if (sim.scoopQueued) {
    sim.scoop = 0.45;
    sim.scoopQueued = false;
  }

  let inputMag = Math.hypot(ix, iz);
  if (inputMag > 1) {
    ix /= inputMag;
    iz /= inputMag;
    inputMag = 1;
  }

  const tool = TOOLS[sim.tool];
  const sprint = !forced && (sim.keys.has("ShiftLeft") || sim.keys.has("ShiftRight")) ? 1.28 : 1;

  // Movement relative to camera yaw
  const fX = Math.sin(sim.camYaw);
  const fZ = Math.cos(sim.camYaw);
  const rX = Math.cos(sim.camYaw);
  const rZ = -Math.sin(sim.camYaw);

  const wishX = (fX * iz + rX * ix) * tool.speed * sprint;
  const wishZ = (fZ * iz + rZ * ix) * tool.speed * sprint;

  const accel = 1 - Math.exp(-14 * dt);
  sim.vx += (wishX - sim.vx) * accel;
  sim.vz += (wishZ - sim.vz) * accel;
  sim.speed = Math.hypot(sim.vx, sim.vz);

  if (sim.speed > 0.3) {
    const nx = sim.vx / sim.speed;
    const nz = sim.vz / sim.speed;
    const desired = Math.atan2(nx, nz);
    const diff = Math.atan2(Math.sin(desired - sim.yaw), Math.cos(desired - sim.yaw));
    sim.yaw += diff * (1 - Math.exp(-10 * dt));
    sim.walk += dt * (2.2 + sim.speed * 1.5);
    sim.footCd -= dt;
    if (sim.footCd <= 0 && sim.playing) {
      sim.footCd = 0.38;
      sfxFoot();
    }
  }

  const moved = collide(sim.px + sim.vx * dt, sim.pz + sim.vz * dt);
  sim.px = moved.x;
  sim.pz = moved.z;

  const scooping = sim.scoop > 0;
  const magnet = tool.magnet * (scooping ? 1.45 : 1);
  const pull = tool.pull * (scooping ? 1.7 : 1);

  if (magnet > 0 && sim.carrying < tool.carry) {
    const faceX = Math.sin(sim.yaw);
    const faceZ = Math.cos(sim.yaw);
    for (const leaf of sim.leaves) {
      if (!leaf.alive) continue;
      if (leaf.drop > 0.4 && tool.mode !== "omni") continue;
      const dx = sim.px - leaf.x;
      const dz = sim.pz - leaf.z;
      const dist = Math.hypot(dx, dz) || 0.0001;
      if (dist > magnet || dist < 0.2) continue;
      if (tool.mode !== "omni") {
        const dot = ((leaf.x - sim.px) / dist) * faceX + ((leaf.z - sim.pz) / dist) * faceZ;
        const need = tool.mode === "cone" ? 0.28 : 0.02;
        if (dot < need) continue;
      }
      const stepIn = Math.min(dist - 0.18, pull * dt);
      leaf.x += (dx / dist) * stepIn;
      leaf.z += (dz / dist) * stepIn;
    }
  }

  nearIdx.length = 0;
  if (sim.pickupCd <= 0 && sim.carrying < tool.carry) {
    const radius = tool.radius * (scooping ? 1.55 : 1);
    for (let i = 0; i < sim.leaves.length; i++) {
      const leaf = sim.leaves[i];
      if (!leaf.alive || leaf.drop > 0.25) continue;
      const d = Math.hypot(leaf.x - sim.px, leaf.z - sim.pz);
      if (d <= radius) nearIdx.push(i);
    }
    nearIdx.sort((a, b) => {
      const la = sim.leaves[a]; const lb = sim.leaves[b];
      return (la.x - sim.px) ** 2 + (la.z - sim.pz) ** 2 - ((lb.x - sim.px) ** 2 + (lb.z - sim.pz) ** 2);
    });
    const room = tool.carry - sim.carrying;
    const batch = Math.min(room, tool.rate, nearIdx.length);
    for (let n = 0; n < batch; n++) {
      const leaf = sim.leaves[nearIdx[n]];
      leaf.alive = false;
      burst(leaf.x, leaf.z, 1, leaf.tint);
    }
    if (batch > 0) {
      sim.carrying += batch;
      sim.pickupCd = tool.id === "pinch" ? 0.16 : 0.08;
      if (sim.sfxCd <= 0) {
        sfxCrinkle(batch);
        sim.sfxCd = 0.08;
      }
    }
  }

  sim.nearDump = Math.hypot(sim.px - DUMP.x, sim.pz - DUMP.z) < DUMP.r;
  if (sim.nearDump && sim.carrying > 0 && sim.playing) {
    const full = sim.tool > 0 && sim.carrying >= tool.carry;
    const bonus = full ? Math.ceil(sim.carrying * 0.25) : 0;
    const gain = sim.carrying + bonus;
    sim.banked += gain;
    sim.lifetime += gain;
    sim.pop = bonus ? `+${gain} full bucket` : `+${gain}`;
    sim.popT = 0.9;
    burst(DUMP.x, DUMP.z, 6, 0);
    sim.carrying = 0;
    sim.dumpPulse = 0.45;
    sim.shake = 0.12;
    sim.pile = Math.min(1, sim.pile + gain / 320);
    sfxDump();
    save();
    if (sim.tool === 0 && sim.banked >= 50) {
      sim.banner = "Handfuls are ready";
      sim.bannerT = 2.2;
    }
  }

  let alive = 0;
  let nearest = -1;
  let nearestD = 7.5;
  for (let i = 0; i < sim.leaves.length; i++) {
    const leaf = sim.leaves[i];
    if (!leaf.alive) continue;
    alive++;
    if (leaf.drop > 0) leaf.drop = Math.max(0, leaf.drop - dt * 3.4);
    if (sim.tool === 0 && sim.carrying === 0 && leaf.drop <= 0) {
      const d = Math.hypot(leaf.x - sim.px, leaf.z - sim.pz);
      if (d < nearestD) { nearestD = d; nearest = i; }
    }
  }
  sim.alive = alive;
  sim.nearest = nearest;

  if (sim.playing) {
    sim.gustCd -= dt;
    if (alive < 80 && sim.gustCd <= 0) {
      gust();
      sim.gustCd = 9;
    }
  }

  for (const p of sim.pops) {
    if (p.life <= 0) continue;
    p.life -= dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.y += p.vy * dt;
    p.vy -= dt * 5.5;
  }

  hudAcc += dt;
  if (hudAcc > 0.12) {
    hudAcc = 0;
    publish();
  }
}

export function fmt(n: number) {
  return Math.floor(n).toLocaleString("en-US");
}

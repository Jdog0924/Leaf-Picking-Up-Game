import { Leaf, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  TOOLS,
  buyNext,
  fmt,
  queueScoop,
  resetProgress,
  sim,
  startGame,
  toggleMute,
  toggleUpgrades,
  useHud,
} from "@/game/sim";

export function Hud() {
  const hud = useHud();
  const [touch, setTouch] = useState(false);
  const [fine, setFine] = useState(true);

  useEffect(() => {
    const touchMq = window.matchMedia("(pointer: coarse), (max-width: 820px)");
    const fineMq = window.matchMedia("(pointer: fine) and (min-width: 821px)");
    const sync = () => {
      setTouch(touchMq.matches);
      setFine(fineMq.matches);
    };
    sync();
    touchMq.addEventListener("change", sync);
    fineMq.addEventListener("change", sync);
    return () => {
      touchMq.removeEventListener("change", sync);
      fineMq.removeEventListener("change", sync);
    };
  }, []);

  const next = TOOLS[hud.tool + 1];
  const pct = next ? Math.min(100, Math.round((hud.banked / next.cost) * 100)) : 100;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {!hud.playing ? <StartScreen /> : null}

      {hud.playing ? (
        <>
          <div className="absolute inset-x-3 top-3 flex items-start gap-2 sm:inset-x-4 sm:gap-3">
            <section className="panel min-w-0 flex-1 px-3 py-2 sm:px-4 sm:py-3" data-ui>
              <p className="text-xs font-extrabold tracking-wide text-bark uppercase">{TOOLS[hud.tool].name}</p>
              <p className="font-display text-2xl leading-none sm:text-3xl">
                {hud.carrying}
                <span className="text-base text-bark"> / {hud.cap}</span>
                {hud.pop ? <span className="ml-2 text-rust">{hud.pop}</span> : null}
              </p>
              <p className="mt-1 text-sm font-extrabold text-bark">{hud.hint}</p>
              {next ? (
                <div className="mt-2">
                  <div className="flex justify-between text-xs font-extrabold text-bark">
                    <span>{next.name}</span>
                    <span>
                      {fmt(hud.banked)} / {fmt(next.cost)}
                    </span>
                  </div>
                  <div className="meter mt-1">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm font-extrabold text-moss">The yard doesn't stand a chance.</p>
              )}
            </section>

            <section className="panel w-36 shrink-0 px-3 py-2 text-right sm:w-44 sm:px-4 sm:py-3" data-ui>
              <p className="text-xs font-extrabold tracking-wide text-bark uppercase">In the bucket</p>
              <p className="font-display text-2xl leading-none sm:text-3xl">{fmt(hud.banked)}</p>
              <p className="text-xs font-extrabold text-bark">{fmt(hud.lifetime)} cleaned</p>
              <p className="text-xs font-extrabold text-bark">{hud.alive} still out</p>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="btn-quiet px-3" onClick={() => toggleMute()} aria-label={hud.muted ? "Unmute" : "Mute"}>
                  {hud.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
                </button>
                <button
                  type="button"
                  className={`btn-quiet ${hud.affordable ? "btn-hot btn-pulse" : ""}`}
                  onClick={() => toggleUpgrades()}
                >
                  <Leaf className="mr-1 size-4" aria-hidden />
                  Tools
                </button>
              </div>
            </section>
          </div>

          {hud.banner ? (
            <p className="hero-title pointer-events-none absolute inset-x-4 top-36 text-center text-3xl sm:top-40 sm:text-5xl">
              {hud.banner}
            </p>
          ) : null}

          {fine ? (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-sm font-extrabold text-cream lede">
              WASD walk · drag look · right-click scoop · Space jump · Shift run
            </p>
          ) : null}

          {touch ? <Joystick /> : null}
          {touch ? (
            <button type="button" className="btn-primary pointer-events-auto absolute right-4 bottom-24 z-20" data-ui onPointerDown={() => queueScoop()}>
              Scoop
            </button>
          ) : null}

          {hud.upgradesOpen ? <UpgradeSheet /> : null}
        </>
      ) : null}
    </div>
  );
}

function StartScreen() {
  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="px-4 pt-5 text-center sm:pt-8">
        <h1 className="hero-title text-6xl sm:text-hero">
          <span className="block">LEAF</span>
          <span className="block">YARD</span>
        </h1>
        <p className="lede mx-auto mt-3 max-w-md text-base sm:text-lg">
          Fifty leaves. Then handfuls. Then a rake, a sucker, and a personal typhoon.
        </p>
      </div>
      <div className="flex-1" />
      <div className="panel pointer-events-auto mx-auto mb-5 w-[min(92vw,28rem)] px-5 py-4" data-ui>
        <p className="text-sm leading-relaxed font-extrabold text-bark">
          Walk the yard like you own it. Pinch one leaf at a time, drop it in the bucket with the gold ring, and buy a
          bigger tool when the pile is deep enough.
        </p>
        <p className="mt-2 text-sm font-extrabold text-ink">WASD or the stick to move. Drag to look around. Right-click to scoop, Space to jump.</p>
        <button type="button" className="btn-primary mt-4 w-full text-lg" onClick={() => startGame()}>
          Start
        </button>
        <nav className="mt-4 flex flex-wrap justify-center gap-4 text-xs font-extrabold text-bark" aria-label="Privacy and legal information">
          <a href="/privacy.html" className="underline underline-offset-4">Privacy</a>
          <a href="/terms.html" className="underline underline-offset-4">Terms</a>
          <a href="/cookie-policy.html" className="underline underline-offset-4">Storage</a>
        </nav>
      </div>
    </div>
  );
}

function UpgradeSheet() {
  const hud = useHud();
  const [confirm, setConfirm] = useState(false);
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-center bg-ink/40 p-3 sm:items-center"
      data-ui
      onClick={() => toggleUpgrades(false)}
    >
      <div
        role="dialog"
        aria-label="Tools"
        className="panel max-h-[78dvh] w-full max-w-md overflow-y-auto p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-3xl leading-none">Tools</h2>
          <button type="button" className="btn-quiet" onClick={() => toggleUpgrades(false)} aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {TOOLS.map((tool, index) => {
            const owned = index <= hud.tool;
            const isNext = index === hud.tool + 1;
            const affordable = isNext && hud.banked >= tool.cost;
            return (
              <li
                key={tool.id}
                className={`rounded-2xl px-3 py-3 ${owned ? "bg-moss text-cream" : "bg-cream-deep text-ink"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold">{tool.name}</p>
                    <p className={`text-sm font-extrabold ${owned ? "text-cream" : "text-bark"}`}>{tool.blurb}</p>
                    <p className={`text-xs font-extrabold ${owned ? "text-cream" : "text-bark"}`}>Carries {tool.carry}</p>
                  </div>
                  {index === 0 ? null : owned ? (
                    <span className="text-sm font-extrabold">Yours</span>
                  ) : isNext ? (
                    <button type="button" className="btn-primary px-3 py-2" disabled={!affordable} onClick={() => buyNext()}>
                      {affordable ? `Buy ${fmt(tool.cost)}` : `Need ${fmt(tool.cost)}`}
                    </button>
                  ) : (
                    <span className="text-sm font-extrabold text-bark">{fmt(tool.cost)}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex justify-end">
          {confirm ? (
            <button type="button" className="btn-quiet" onClick={() => resetProgress()}>
              Really reset
            </button>
          ) : (
            <button type="button" className="btn-quiet" onClick={() => setConfirm(true)}>
              Reset progress
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Joystick() {
  const ref = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id: number | null = null;
    const apply = (clientX: number, clientY: number, down: boolean) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const max = rect.width * 0.36;
      const mag = Math.hypot(dx, dy);
      if (mag > max && mag > 0) {
        dx = (dx / mag) * max;
        dy = (dy / mag) * max;
      }
      sim.moveX = down ? dx / max : 0;
      sim.moveY = down ? -dy / max : 0;
      setKnob(down ? { x: dx, y: dy } : { x: 0, y: 0 });
    };
    const down = (e: PointerEvent) => {
      id = e.pointerId;
      el.setPointerCapture(e.pointerId);
      apply(e.clientX, e.clientY, true);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      apply(e.clientX, e.clientY, true);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      sim.moveX = 0;
      sim.moveY = 0;
      setKnob({ x: 0, y: 0 });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-ui
      className="pointer-events-auto absolute bottom-16 left-4 z-20 size-28 touch-none rounded-full bg-bark-deep/35"
      aria-label="Move"
      role="application"
    >
      <div
        className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream shadow-md"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { Hud } from "@/game/Hud";

const GameCanvas = lazy(() =>
  import("@/game/GameApp").then((module) => ({ default: module.GameCanvas })),
);

export const Route = createFileRoute("/")({
  component: Home,
  ssr: false,
});

function Home() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="game-root">
      {ready ? (
        <Suspense
          fallback={
            <div
              className="absolute inset-0 grid place-items-center bg-sky-400 text-slate-900"
              role="status"
              aria-live="polite"
            >
              Loading the yard...
            </div>
          }
        >
          <GameCanvas />
        </Suspense>
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: "#7eb8e0" }}
          aria-hidden="true"
        />
      )}
      <Hud />
    </main>
  );
}

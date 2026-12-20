import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { Hud } from "@/game/Hud";

const GameCanvas = lazy(() =>
  import("@/game/GameApp").then((module) => ({ default: module.GameCanvas })),
);

export const Route = createFileRoute("/")({
  component: Home,
  ssr: false,
});

function Home() {
  const [started, setStarted] = useState(false);

  return (
    <main className="game-root">
      {started ? (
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
      <Hud onStart={() => setStarted(true)} />
    </main>
  );
}

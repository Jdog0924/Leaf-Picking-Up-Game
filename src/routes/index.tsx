import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GameCanvas } from "@/game/GameApp";
import { Hud } from "@/game/Hud";

export const Route = createFileRoute("/")({
  component: Home,
  ssr: false,
});

function Home() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Wait until the window is fully ready and has size
    const go = () => setReady(true);
    if (document.readyState === "complete") {
      requestAnimationFrame(go);
    } else {
      window.addEventListener("load", go, { once: true });
      // Fallback in case load already fired
      const t = setTimeout(go, 100);
      return () => {
        window.removeEventListener("load", go);
        clearTimeout(t);
      };
    }
  }, []);

  return (
    <main className="game-root">
      {ready ? (
        <GameCanvas />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: "#7eb8e0" }}
        >
          <p className="text-lg font-extrabold text-white drop-shadow">Loading yard…</p>
        </div>
      )}
      <Hud />
    </main>
  );
}

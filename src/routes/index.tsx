import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GameCanvas } from "@/game/GameApp";
import { Hud } from "@/game/Hud";

export const Route = createFileRoute("/")({
  component: Home,
  ssr: false, // Critical: Three.js / R3F must be client-only
});

function Home() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Delay one frame so the DOM has size before Canvas mounts
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <main className="game-root">
      {ready ? <GameCanvas /> : (
        <div className="absolute inset-0 bg-sky" style={{ background: "#8ec5ea" }} />
      )}
      <Hud />
    </main>
  );
}

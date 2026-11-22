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
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <main className="game-root">
      {ready ? <GameCanvas /> : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#7eb8e0",
          }}
        />
      )}
      <Hud />
    </main>
  );
}

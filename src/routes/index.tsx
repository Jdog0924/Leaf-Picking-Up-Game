import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GameCanvas } from "@/game/GameApp";
import { Hud } from "@/game/Hud";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [world, setWorld] = useState(false);
  useEffect(() => setWorld(true), []);
  return (
    <main className="game-root">
      {world ? <GameCanvas /> : null}
      <Hud />
    </main>
  );
}

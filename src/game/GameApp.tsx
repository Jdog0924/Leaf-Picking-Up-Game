import { useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadSave, persistGame, sim, step, toggleUpgrades } from "@/game/sim";
import { Yard } from "@/game/Yard";

const GAME_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "KeyQ", "KeyE", "ShiftLeft", "ShiftRight",
]);

function Systems() {
  const camera = useThree((s) => s.camera);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    step(dt);
    // Simple camera follow while diagnosing
    camera.position.set(sim.px + 2.5, 5.5, sim.pz + 9);
    camera.lookAt(sim.px, 0.8, sim.pz);
  }, 1);
  return null;
}

function installInput() {
  const down = (e: KeyboardEvent) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    sim.keys.add(e.code);
    if (e.code === "Escape") toggleUpgrades(false);
  };
  const up = (e: KeyboardEvent) => sim.keys.delete(e.code);
  const blur = () => sim.keys.clear();

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
  };
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#7eb8e0"]} />
      <fog attach="fog" args={["#b8d4ea", 30, 75]} />
      <hemisphereLight args={["#ffe6c4", "#3d6b34", 0.8]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[14, 22, 10]} intensity={1.4} color="#ffd2a0" />

      <Yard />

      {/* Simple yellow player marker so we can still move */}
      <mesh position={[sim.px, 0.6, sim.pz]}>
        <boxGeometry args={[0.7, 1.2, 0.7]} />
        <meshStandardMaterial color="#e8b84a" />
      </mesh>

      <Systems />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    loadSave();
    sim.playing = true;
    return installInput();
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
        background: "#7eb8e0",
      }}
    >
      <Canvas
        dpr={1}
        camera={{ position: [2.2, 5, 10], fov: 52, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#7eb8e0", 1);
        }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

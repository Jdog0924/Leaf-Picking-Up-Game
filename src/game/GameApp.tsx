import { useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { loadSave, sim, step, toggleUpgrades } from "@/game/sim";

const GAME_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "KeyQ", "KeyE", "ShiftLeft", "ShiftRight",
]);

function Systems() {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    step(dt);
    camera.position.set(sim.px + 3, 6, sim.pz + 11);
    camera.lookAt(sim.px, 0.5, sim.pz);
  });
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

function MinimalScene() {
  return (
    <>
      <color attach="background" args={["#5ba3d0"]} />
      <ambientLight intensity={1} />
      <directionalLight position={[5, 10, 5]} intensity={1.4} />

      {/* Green ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial color="#2d8a3e" />
      </mesh>

      {/* Red box */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[2.5, 2.5, 2.5]} />
        <meshBasicMaterial color="#c93a1e" />
      </mesh>

      {/* Yellow player */}
      <mesh position={[sim.px, 0.5, sim.pz]}>
        <boxGeometry args={[0.7, 1, 0.7]} />
        <meshBasicMaterial color="#e8b84a" />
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
        background: "#5ba3d0",
      }}
    >
      <Canvas
        dpr={1}
        camera={{ position: [0, 7, 12], fov: 50, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#5ba3d0", 1);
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
        <MinimalScene />
      </Canvas>
    </div>
  );
}

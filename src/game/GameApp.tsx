import { useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadSave, persistGame, sim, step, toggleUpgrades } from "@/game/sim";
import { syncWorld } from "@/game/sync";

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
    // Simple camera follow while we diagnose
    camera.position.x = sim.px + 2.5;
    camera.position.y = 5.5;
    camera.position.z = sim.pz + 9;
    camera.lookAt(sim.px, 0.8, sim.pz);
  }, 1);
  return null;
}

export function installInput() {
  const down = (e: KeyboardEvent) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    sim.keys.add(e.code);
    if (e.code === "Escape") toggleUpgrades(false);
  };
  const up = (e: KeyboardEvent) => sim.keys.delete(e.code);
  const blur = () => sim.keys.clear();

  let lookId: number | null = null;
  let lastX = 0, lastY = 0;

  const pointerDown = (e: PointerEvent) => {
    if (!sim.playing) return;
    if ((e.target as HTMLElement)?.closest("[data-ui]")) return;
    lookId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    sim.userLooked = true;
  };
  const pointerMove = (e: PointerEvent) => {
    if (e.pointerId !== lookId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    sim.camYaw -= dx * 0.005;
    sim.camPitch = Math.min(1.05, Math.max(0.22, sim.camPitch + dy * 0.003));
  };
  const pointerUp = (e: PointerEvent) => {
    if (e.pointerId === lookId) lookId = null;
  };

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  window.addEventListener("pointerdown", pointerDown);
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
    window.removeEventListener("pointerdown", pointerDown);
    window.removeEventListener("pointermove", pointerMove);
    window.removeEventListener("pointerup", pointerUp);
    window.removeEventListener("pointercancel", pointerUp);
  };
}

/** Absolute minimal scene – if this is still blank, WebGL itself is failing */
function MinimalScene() {
  return (
    <>
      <color attach="background" args={["#5ba3d0"]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} />

      {/* Big green ground – MUST be visible */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#2d8a3e" />
      </mesh>

      {/* Big red test box in the middle */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[3, 3, 3]} />
        <meshStandardMaterial color="#d94a2a" />
      </mesh>

      {/* Player marker so we can see movement */}
      <mesh position={[sim.px, 0.6, sim.pz]}>
        <boxGeometry args={[0.8, 1.2, 0.8]} />
        <meshStandardMaterial color="#f0c14a" />
      </mesh>

      <Systems />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    loadSave();
    // Auto-start so we can immediately test
    if (!sim.playing) {
      sim.playing = true;
    }
    return installInput();
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#5ba3d0" }}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 8, 14], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor("#5ba3d0", 1);
        }}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <MinimalScene />
      </Canvas>
    </div>
  );
}

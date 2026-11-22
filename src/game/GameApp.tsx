import { useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Actors } from "@/game/Actors";
import { loadSave, persistGame, sim, step, toggleUpgrades } from "@/game/sim";
import { syncWorld } from "@/game/sync";
import { Yard } from "@/game/Yard";

const GAME_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Space",
  "KeyQ",
  "KeyE",
  "ShiftLeft",
  "ShiftRight",
]);

function Systems() {
  const camera = useThree((s) => s.camera);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    step(dt);
    syncWorld(camera as THREE.PerspectiveCamera, dt);
  }, 1);
  return null;
}

export function installInput() {
  const down = (e: KeyboardEvent) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    sim.keys.add(e.code);
    if (e.code === "Escape") toggleUpgrades(false);
  };
  const up = (e: KeyboardEvent) => {
    sim.keys.delete(e.code);
  };
  const blur = () => {
    sim.keys.clear();
  };
  let lookId: number | null = null;
  let lastX = 0;
  let lastY = 0;
  const pointerDown = (e: PointerEvent) => {
    if (!sim.playing) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-ui]")) return;
    if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 2) return;
    if (e.pointerType !== "mouse" && e.clientX < window.innerWidth * 0.42) return;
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
  const wheel = (e: WheelEvent) => {
    if ((e.target as HTMLElement | null)?.closest("[data-ui]")) return;
    e.preventDefault();
    sim.camDist = Math.min(11, Math.max(4.0, sim.camDist + Math.sign(e.deltaY) * 0.32));
  };
  const context = (e: Event) => e.preventDefault();
  const hide = () => {
    if (document.hidden) {
      sim.keys.clear();
      persistGame();
    }
  };

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  window.addEventListener("pointerdown", pointerDown);
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);
  window.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("contextmenu", context);
  document.addEventListener("visibilitychange", hide);

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
    window.removeEventListener("pointerdown", pointerDown);
    window.removeEventListener("pointermove", pointerMove);
    window.removeEventListener("pointerup", pointerUp);
    window.removeEventListener("pointercancel", pointerUp);
    window.removeEventListener("wheel", wheel);
    window.removeEventListener("contextmenu", context);
    document.removeEventListener("visibilitychange", hide);
  };
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#8ec5ea"]} />
      <fog attach="fog" args={["#c5d8ea", 28, 72]} />
      <hemisphereLight args={["#ffe6c4", "#3d6b34", 0.72]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        position={[16, 24, 12]}
        intensity={1.45}
        color="#ffd2a0"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0006}
      />
      <Yard />
      <Actors />
      <Systems />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    loadSave();
    return installInput();
  }, []);

  return (
    <div className="absolute inset-0" style={{ background: "#8ec5ea" }}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [1.8, 3.9, 8.6], fov: 54, near: 0.1, far: 260 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.06;
          gl.setClearColor("#8ec5ea", 1);
        }}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

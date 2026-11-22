import { useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadSave, persistGame, sim, step, toggleUpgrades } from "@/game/sim";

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
    camera.position.set(sim.px + 3, 6, sim.pz + 10);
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
      <color attach="background" args={["#4a9bc7"]} />
      <ambientLight intensity={1} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial color="#2a7a38" />
      </mesh>

      {/* Big red box */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[2.5, 2.5, 2.5]} />
        <meshBasicMaterial color="#c93a1e" />
      </mesh>

      {/* Player */}
      <mesh position={[0, 0.5, 3]}>
        <boxGeometry args={[0.7, 1, 0.7]} />
        <meshBasicMaterial color="#e8b84a" />
      </mesh>

      <Systems />
    </>
  );
}

export function GameCanvas() {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // Detect if WebGL is available at all
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglOk(false);
        setErrorMsg("Your browser blocked WebGL or it is not available.");
      } else {
        setWebglOk(true);
      }
    } catch {
      setWebglOk(false);
      setErrorMsg("WebGL check failed.");
    }

    loadSave();
    sim.playing = true; // auto start for testing
    return installInput();
  }, []);

  if (webglOk === false) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#1a1a2e",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          textAlign: "center",
          fontFamily: "system-ui",
        }}
      >
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>3D cannot start</h2>
        <p style={{ opacity: 0.85, maxWidth: 360 }}>{errorMsg}</p>
        <p style={{ opacity: 0.6, marginTop: 16, fontSize: 14 }}>
          Try Chrome or Edge, or make sure hardware acceleration is turned on.
        </p>
      </div>
    );
  }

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
        background: "#4a9bc7",
      }}
    >
      <Canvas
        dpr={1}
        orthographic={false}
        camera={{ position: [0, 7, 12], fov: 50, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#4a9bc7", 1);
          gl.setSize(window.innerWidth, window.innerHeight);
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

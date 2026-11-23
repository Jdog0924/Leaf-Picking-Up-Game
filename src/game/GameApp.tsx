import { useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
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

    // Fortnite-style: close behind + slightly above the character
    const dist = sim.camDist;          // ~4.5 – 7
    const pitch = sim.camPitch;        // look angle
    const yaw = sim.camYaw;

    // Camera sits behind the player relative to look direction
    const backX = Math.sin(yaw) * dist;
    const backZ = Math.cos(yaw) * dist;

    const targetX = sim.px - backX;
    const targetY = 1.6 + Math.sin(pitch) * dist * 0.7;
    const targetZ = sim.pz - backZ;

    // Smooth follow
    camera.position.x += (targetX - camera.position.x) * (1 - Math.exp(-10 * dt));
    camera.position.y += (targetY - camera.position.y) * (1 - Math.exp(-10 * dt));
    camera.position.z += (targetZ - camera.position.z) * (1 - Math.exp(-10 * dt));

    // Look at a point slightly above the character
    camera.lookAt(sim.px, 1.15, sim.pz);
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

  let lookId: number | null = null;
  let lastX = 0;
  let lastY = 0;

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
    sim.camYaw -= dx * 0.0055;
    sim.camPitch = Math.min(0.95, Math.max(0.12, sim.camPitch + dy * 0.004));
  };
  const pointerUp = (e: PointerEvent) => {
    if (e.pointerId === lookId) lookId = null;
  };
  const wheel = (e: WheelEvent) => {
    if ((e.target as HTMLElement)?.closest("[data-ui]")) return;
    e.preventDefault();
    sim.camDist = Math.min(8.5, Math.max(3.8, sim.camDist + Math.sign(e.deltaY) * 0.35));
  };

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  window.addEventListener("pointerdown", pointerDown);
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);
  window.addEventListener("wheel", wheel, { passive: false });

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
    window.removeEventListener("pointerdown", pointerDown);
    window.removeEventListener("pointermove", pointerMove);
    window.removeEventListener("pointerup", pointerUp);
    window.removeEventListener("pointercancel", pointerUp);
    window.removeEventListener("wheel", wheel);
  };
}

function Tree({ x, z, color = "#d85a24", scale = 1 }: { x: number; z: number; color?: string; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.28, 0.35, 2.2, 6]} />
        <meshBasicMaterial color="#6b4428" />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[1.4, 8, 6]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0.5, 2.8, 0.3]}>
        <sphereGeometry args={[0.8, 6, 5]} />
        <meshBasicMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[-0.4, 2.3, -0.2]}>
        <sphereGeometry args={[0.6, 6, 5]} />
        <meshBasicMaterial color="#c4491d" />
      </mesh>
    </group>
  );
}

function LeafField() {
  const leaves = useMemo(() => {
    const arr: { x: number; z: number; color: string; s: number; r: number }[] = [];
    const colors = ["#e07a2f", "#c4491d", "#f0c14a", "#a33b22", "#d98a3a", "#e8b15a"];
    for (let i = 0; i < 320; i++) {
      const x = -13.5 + Math.random() * 27;
      const z = -10.5 + Math.random() * 17;
      if (z > 7.8) continue;
      arr.push({
        x,
        z,
        color: colors[i % colors.length],
        s: 0.16 + Math.random() * 0.24,
        r: Math.random() * Math.PI,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {leaves.map((l, i) => (
        <mesh key={i} position={[l.x, 0.04, l.z]} rotation={[-Math.PI / 2, 0, l.r]}>
          <circleGeometry args={[l.s, 5]} />
          <meshBasicMaterial color={l.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#7eb8e0"]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[12, 22, 8]} intensity={1.15} />

      {/* Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 42]} />
        <meshBasicMaterial color="#3c7834" />
      </mesh>

      {/* Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3.5]}>
        <planeGeometry args={[2.2, 14]} />
        <meshBasicMaterial color="#c6a36a" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.03, 7.8]}>
        <planeGeometry args={[10, 3.5]} />
        <meshBasicMaterial color="#c49a6c" />
      </mesh>

      <LeafField />

      {/* House */}
      <group position={[0, 0, 11.5]}>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[13, 3.1, 5.2]} />
          <meshBasicMaterial color="#f3e6cf" />
        </mesh>
        <mesh position={[0, 3.4, -0.9]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[14, 0.28, 3.6]} />
          <meshBasicMaterial color="#7a4332" />
        </mesh>
        <mesh position={[0, 3.4, 1.0]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[14, 0.28, 3.6]} />
          <meshBasicMaterial color="#6b3a2c" />
        </mesh>
        <mesh position={[-2.2, 1.1, -2.65]}>
          <boxGeometry args={[1.3, 2.2, 0.12]} />
          <meshBasicMaterial color="#6b2e22" />
        </mesh>
        {[
          [-5.2, 1.7],
          [1.5, 1.7],
          [4.5, 1.7],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -2.65]}>
            <boxGeometry args={[1.4, 1.2, 0.1]} />
            <meshBasicMaterial color="#ffe3a8" />
          </mesh>
        ))}
      </group>

      {/* Shed */}
      <group position={[12.5, 0, 0.5]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[3.4, 2.2, 3.5]} />
          <meshBasicMaterial color="#d8c4a0" />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[3.8, 0.3, 3.9]} />
          <meshBasicMaterial color="#6e4a32" />
        </mesh>
        <mesh position={[0, 1.0, 1.8]}>
          <boxGeometry args={[1.1, 1.7, 0.1]} />
          <meshBasicMaterial color="#6b3a22" />
        </mesh>
      </group>

      <Tree x={-8.5} z={-3.5} color="#d85a24" />
      <Tree x={7.2} z={-6.5} color="#e39b2d" scale={1.1} />
      <Tree x={-2.5} z={-9.2} color="#c43b2a" scale={0.9} />
      <Tree x={11.5} z={-8} color="#e0b04a" scale={0.85} />
      <Tree x={-12.5} z={2.5} color="#b8431c" />
      <Tree x={4.5} z={-10.5} color="#d96b28" scale={0.8} />

      {/* Fence */}
      {Array.from({ length: 16 }, (_, i) => -15 + i * 2).map((x) => (
        <mesh key={`fn-${x}`} position={[x, 0.5, -12.5]}>
          <boxGeometry args={[0.14, 1.0, 0.14]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => -15 + i * 2).map((x) => (
        <mesh key={`fs-${x}`} position={[x, 0.5, 8.5]}>
          <boxGeometry args={[0.14, 1.0, 0.14]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}
      {Array.from({ length: 11 }, (_, i) => -12 + i * 2).map((z) => (
        <mesh key={`fe-${z}`} position={[15.5, 0.5, z]}>
          <boxGeometry args={[0.14, 1.0, 0.14]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}
      {Array.from({ length: 11 }, (_, i) => -12 + i * 2).map((z) => (
        <mesh key={`fw-${z}`} position={[-15.5, 0.5, z]}>
          <boxGeometry args={[0.14, 1.0, 0.14]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}

      {/* Dump bucket + gold ring */}
      <group position={[3.2, 0, 2.8]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.48, 0.4, 0.75, 12]} />
          <meshBasicMaterial color="#c47a3a" />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.3, 32]} />
          <meshBasicMaterial color="#e7b34a" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.08, 12]} />
          <meshBasicMaterial color="#e4e8ee" />
        </mesh>
      </group>

      {/* Scarecrow */}
      <group position={[-9.8, 0, 3.2]}>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.9, 6]} />
          <meshBasicMaterial color="#6b4428" />
        </mesh>
        <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.08, 1.35, 0.08]} />
          <meshBasicMaterial color="#5c3b22" />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[0.52, 0.7, 0.28]} />
          <meshBasicMaterial color="#c45a2c" />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <sphereGeometry args={[0.28, 8, 6]} />
          <meshBasicMaterial color="#e07a2f" />
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <cylinderGeometry args={[0.32, 0.34, 0.08, 8]} />
          <meshBasicMaterial color="#3a2616" />
        </mesh>
      </group>

      {/* Wheelbarrow */}
      <group position={[8.2, 0, 3.6]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.95, 0.28, 0.55]} />
          <meshBasicMaterial color="#6b3a22" />
        </mesh>
        <mesh position={[0.42, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.1, 10]} />
          <meshBasicMaterial color="#2a1a12" />
        </mesh>
      </group>

      {/* Pumpkins */}
      <mesh position={[-11.2, 0.22, -5.8]}>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshBasicMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[-10.7, 0.16, -5.5]}>
        <sphereGeometry args={[0.22, 8, 6]} />
        <meshBasicMaterial color="#e07a2f" />
      </mesh>

      {/* Player – closer third person so you can see yourself */}
      <group position={[sim.px, 0, sim.pz]} rotation={[0, sim.yaw + Math.PI, 0]}>
        {/* body */}
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[0.5, 0.75, 0.32]} />
          <meshBasicMaterial color="#d15a2c" />
        </mesh>
        {/* head */}
        <mesh position={[0, 1.25, 0]}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshBasicMaterial color="#e4b48f" />
        </mesh>
        {/* legs */}
        <mesh position={[-0.13, 0.22, 0]}>
          <boxGeometry args={[0.16, 0.44, 0.18]} />
          <meshBasicMaterial color="#2c4c72" />
        </mesh>
        <mesh position={[0.13, 0.22, 0]}>
          <boxGeometry args={[0.16, 0.44, 0.18]} />
          <meshBasicMaterial color="#2c4c72" />
        </mesh>
        {/* arms */}
        <mesh position={[-0.35, 0.75, 0]}>
          <boxGeometry args={[0.14, 0.5, 0.14]} />
          <meshBasicMaterial color="#d15a2c" />
        </mesh>
        <mesh position={[0.35, 0.75, 0]}>
          <boxGeometry args={[0.14, 0.5, 0.14]} />
          <meshBasicMaterial color="#d15a2c" />
        </mesh>
      </group>

      <Systems />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    loadSave();
    sim.playing = true;
    sim.camPitch = 0.38;
    sim.camDist = 5.2; // closer Fortnite-style distance
    sim.camYaw = 0.1;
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
        camera={{ position: [0, 3.5, 6], fov: 55, near: 0.1, far: 120 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "default",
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

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadSave, sim, step, toggleUpgrades, queueScoop } from "@/game/sim";

const GAME_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "KeyQ", "KeyE", "ShiftLeft", "ShiftRight",
]);

function Systems({ playerRef }: { playerRef: React.RefObject<THREE.Group | null> }) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    step(dt);
    // Apply the authoritative simulation position directly from the camera-follow system.
    if (playerRef.current) {
      playerRef.current.position.set(sim.px, sim.jumpY || 0, sim.pz);
      playerRef.current.rotation.y = sim.yaw;
    }

    // Fortnite-style third-person follow/orbit camera.
    const pitch = sim.camPitch;
    const yaw = sim.camYaw;
    const dist = sim.camDist || 4.8;
    const targetY = 1.15 + (sim.jumpY || 0);
    camera.position.set(
      sim.px - Math.sin(yaw) * Math.cos(pitch) * dist,
      targetY + Math.sin(pitch) * dist + 0.45,
      sim.pz - Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(sim.px, targetY, sim.pz);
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

    // Right click = pick up leaves
    if (e.button === 2) {
      e.preventDefault();
      queueScoop();
      return;
    }

    // Left click / drag = look around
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
    sim.camPitch = Math.min(0.62, Math.max(-0.12, sim.camPitch + dy * 0.0038));
  };

  const pointerUp = (e: PointerEvent) => {
    if (e.pointerId === lookId) lookId = null;
  };

  const wheel = (e: WheelEvent) => {
    if ((e.target as HTMLElement)?.closest("[data-ui]")) return;
    e.preventDefault();
    sim.camDist = Math.min(7.5, Math.max(3.0, sim.camDist + Math.sign(e.deltaY) * 0.3));
  };

  const contextMenu = (e: Event) => e.preventDefault(); // stop browser menu on right-click

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  window.addEventListener("pointerdown", pointerDown);
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);
  window.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("contextmenu", contextMenu);

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
    window.removeEventListener("pointerdown", pointerDown);
    window.removeEventListener("pointermove", pointerMove);
    window.removeEventListener("pointerup", pointerUp);
    window.removeEventListener("pointercancel", pointerUp);
    window.removeEventListener("wheel", wheel);
    window.removeEventListener("contextmenu", contextMenu);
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
    </group>
  );
}

function LeafField() {
  const leaves = useMemo(() => {
    const arr: { x: number; z: number; color: string; s: number; r: number }[] = [];
    const colors = ["#e07a2f", "#c4491d", "#f0c14a", "#a33b22", "#d98a3a", "#e8b15a"];
    for (let i = 0; i < 300; i++) {
      const x = -13.5 + Math.random() * 27;
      const z = -10.5 + Math.random() * 17;
      if (z > 7.8) continue;
      arr.push({
        x, z,
        color: colors[i % colors.length],
        s: 0.16 + Math.random() * 0.22,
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

function Player({ rootRef }: { rootRef: React.RefObject<THREE.Group | null> }) {
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  useFrame(() => {
    const moving = sim.speed > 0.35;
    const swing = moving ? Math.sin(sim.walk) * 0.62 : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    if (leftArm.current) leftArm.current.rotation.x = -swing * 0.7;
    if (rightArm.current) rightArm.current.rotation.x = swing * 0.7;
    if (body.current) body.current.position.y = (sim.jumpY || 0) + (moving ? Math.abs(Math.sin(sim.walk)) * 0.04 : 0);
  });

  // Simple friendly block-person: pale skin, blue eyes, tidy suit and blue tie.
  return (
    <group ref={rootRef}>
      <group ref={body}>
        {/* Suit jacket and white shirt */}
        <mesh position={[0, 0.78, 0]} castShadow>
          <boxGeometry args={[0.52, 0.68, 0.34]} />
          <meshStandardMaterial color="#243c5c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.79, 0.181]} castShadow>
          <boxGeometry args={[0.2, 0.58, 0.025]} />
          <meshStandardMaterial color="#f7f5ee" roughness={0.9} />
        </mesh>
        {/* Small blue tie */}
        <mesh position={[0, 0.87, 0.204]} castShadow>
          <boxGeometry args={[0.075, 0.14, 0.035]} />
          <meshStandardMaterial color="#2879d6" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.66, 0.205]} castShadow>
          <boxGeometry args={[0.11, 0.23, 0.04]} />
          <meshStandardMaterial color="#2879d6" roughness={0.75} />
        </mesh>
        {/* Block head, light skin tone */}
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[0.42, 0.42, 0.4]} />
          <meshStandardMaterial color="#f0c9a6" roughness={0.9} />
        </mesh>
        {/* Brown hair cap */}
        <mesh position={[0, 1.51, -0.025]} castShadow>
          <boxGeometry args={[0.45, 0.13, 0.43]} />
          <meshStandardMaterial color="#4b3021" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.43, -0.19]} castShadow>
          <boxGeometry args={[0.44, 0.12, 0.08]} />
          <meshStandardMaterial color="#4b3021" roughness={0.95} />
        </mesh>
        {/* Friendly blue eyes, looking forward */}
        {[-0.095, 0.095].map((x, i) => (
          <group key={i} position={[x, 1.33, 0.207]}>
            <mesh>
              <sphereGeometry args={[0.044, 10, 8]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.027]}>
              <sphereGeometry args={[0.026, 10, 8]} />
              <meshStandardMaterial color="#4b91e8" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.044]}>
              <sphereGeometry args={[0.012, 8, 6]} />
              <meshStandardMaterial color="#172334" roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* Small warm, non-creepy smile: three dots forming a gentle curve */}
        {[-0.045, 0, 0.045].map((x, i) => (
          <mesh key={i} position={[x, 1.235 + (i === 1 ? 0.008 : 0), 0.207]}>
            <sphereGeometry args={[0.012, 8, 6]} />
            <meshStandardMaterial color="#8a4d42" roughness={0.8} />
          </mesh>
        ))}
        {/* Pants and simple shoes */}
        <group ref={leftLeg} position={[-0.14, 0.48, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.17, 0.46, 0.18]} />
            <meshStandardMaterial color="#263b55" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.47, 0.045]} castShadow>
            <boxGeometry args={[0.19, 0.12, 0.27]} />
            <meshStandardMaterial color="#24272c" roughness={0.85} />
          </mesh>
        </group>
        <group ref={rightLeg} position={[0.14, 0.48, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.17, 0.46, 0.18]} />
            <meshStandardMaterial color="#263b55" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.47, 0.045]} castShadow>
            <boxGeometry args={[0.19, 0.12, 0.27]} />
            <meshStandardMaterial color="#24272c" roughness={0.85} />
          </mesh>
        </group>
        {/* Suit sleeves with skin-tone hands */}
        <group ref={leftArm} position={[-0.35, 1.0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.15, 0.42, 0.15]} />
            <meshStandardMaterial color="#243c5c" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.45, 0.015]} castShadow>
            <boxGeometry args={[0.13, 0.12, 0.14]} />
            <meshStandardMaterial color="#f0c9a6" roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.35, 1.0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.15, 0.42, 0.15]} />
            <meshStandardMaterial color="#243c5c" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.45, 0.015]} castShadow>
            <boxGeometry args={[0.13, 0.12, 0.14]} />
            <meshStandardMaterial color="#f0c9a6" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
function Scene() {
  const playerRef = useRef<THREE.Group>(null);
  return (
    <>
      <color attach="background" args={["#7eb8e0"]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[12, 22, 8]} intensity={1.15} />

      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 42]} />
        <meshBasicMaterial color="#3c7834" />
      </mesh>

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
        {[[-5.2, 1.7], [1.5, 1.7], [4.5, 1.7]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -2.65]}>
            <boxGeometry args={[1.4, 1.2, 0.1]} />
            <meshBasicMaterial color="#ffe3a8" />
          </mesh>
        ))}
      </group>

      <group position={[12.5, 0, 0.5]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[3.4, 2.2, 3.5]} />
          <meshBasicMaterial color="#d8c4a0" />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[3.8, 0.3, 3.9]} />
          <meshBasicMaterial color="#6e4a32" />
        </mesh>
      </group>

      <Tree x={-8.5} z={-3.5} color="#d85a24" />
      <Tree x={7.2} z={-6.5} color="#e39b2d" scale={1.1} />
      <Tree x={-2.5} z={-9.2} color="#c43b2a" scale={0.9} />
      <Tree x={11.5} z={-8} color="#e0b04a" scale={0.85} />
      <Tree x={-12.5} z={2.5} color="#b8431c" />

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

      {/* Bucket + gold ring */}
      <group position={[3.2, 0, 2.8]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.48, 0.4, 0.75, 12]} />
          <meshBasicMaterial color="#c47a3a" />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.3, 32]} />
          <meshBasicMaterial color="#e7b34a" side={THREE.DoubleSide} />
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
      </group>

      <Player rootRef={playerRef} />

      <Systems playerRef={playerRef} />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    loadSave();
    sim.playing = true;
    sim.camPitch = 0.24;
    sim.camDist = 4.8;
    sim.camYaw = 0;
    return installInput();
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#7eb8e0" }}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 2.4, -4.8], fov: 70, near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: false, powerPreference: "default", failIfMajorPerformanceCaveat: false }}
        onCreated={({ gl }) => gl.setClearColor("#7eb8e0", 1)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

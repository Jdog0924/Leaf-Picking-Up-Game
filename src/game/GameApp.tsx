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
    camera.position.set(sim.px + 2.8, 5.8, sim.pz + 10);
    camera.lookAt(sim.px, 0.6, sim.pz);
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

function Tree({ x, z, color = "#d85a24" }: { x: number; z: number; color?: string }) {
  return (
    <group position={[x, 0, z]}>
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

function Scene() {
  return (
    <>
      <color attach="background" args={["#7eb8e0"]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[10, 20, 8]} intensity={1.2} />

      {/* Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[50, 40]} />
        <meshBasicMaterial color="#3c7834" />
      </mesh>

      {/* Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3]}>
        <planeGeometry args={[2, 12]} />
        <meshBasicMaterial color="#c6a36a" />
      </mesh>

      {/* House */}
      <group position={[0, 0, 11]}>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[12, 3.2, 5]} />
          <meshBasicMaterial color="#f3e6cf" />
        </mesh>
        {/* Roof */}
        <mesh position={[0, 3.5, -0.8]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[13, 0.3, 3.5]} />
          <meshBasicMaterial color="#7a4332" />
        </mesh>
        <mesh position={[0, 3.5, 0.9]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[13, 0.3, 3.5]} />
          <meshBasicMaterial color="#6b3a2c" />
        </mesh>
        {/* Door */}
        <mesh position={[-2, 1.1, -2.55]}>
          <boxGeometry args={[1.2, 2.2, 0.1]} />
          <meshBasicMaterial color="#6b2e22" />
        </mesh>
        {/* Windows */}
        <mesh position={[2.5, 1.8, -2.55]}>
          <boxGeometry args={[1.3, 1.2, 0.1]} />
          <meshBasicMaterial color="#ffe3a8" />
        </mesh>
        <mesh position={[5, 1.8, -2.55]}>
          <boxGeometry args={[1.3, 1.2, 0.1]} />
          <meshBasicMaterial color="#ffe3a8" />
        </mesh>
        <mesh position={[-5, 1.8, -2.55]}>
          <boxGeometry args={[1.3, 1.2, 0.1]} />
          <meshBasicMaterial color="#ffe3a8" />
        </mesh>
      </group>

      {/* Shed */}
      <group position={[12, 0, 0]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[3.2, 2.2, 3.4]} />
          <meshBasicMaterial color="#d8c4a0" />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[3.6, 0.3, 3.8]} />
          <meshBasicMaterial color="#6e4a32" />
        </mesh>
      </group>

      {/* Trees */}
      <Tree x={-8} z={-3} color="#d85a24" />
      <Tree x={7} z={-6} color="#e39b2d" />
      <Tree x={-2} z={-9} color="#c43b2a" />
      <Tree x={11} z={-8} color="#e0b04a" />
      <Tree x={-12} z={2} color="#b8431c" />

      {/* Fence posts (simple) */}
      {[-14, -10, -6, -2, 2, 6, 10, 14].map((x) => (
        <mesh key={`f1-${x}`} position={[x, 0.5, -12]}>
          <boxGeometry args={[0.15, 1, 0.15]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}
      {[-14, -10, -6, -2, 2, 6, 10, 14].map((x) => (
        <mesh key={`f2-${x}`} position={[x, 0.5, 8]}>
          <boxGeometry args={[0.15, 1, 0.15]} />
          <meshBasicMaterial color="#8d5a34" />
        </mesh>
      ))}

      {/* Dump bucket + gold ring */}
      <group position={[3.2, 0, 2.8]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.45, 0.38, 0.7, 12]} />
          <meshBasicMaterial color="#c47a3a" />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.25, 32]} />
          <meshBasicMaterial color="#e7b34a" side={2} />
        </mesh>
      </group>

      {/* Scarecrow */}
      <group position={[-9.5, 0, 3]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.8, 6]} />
          <meshBasicMaterial color="#6b4428" />
        </mesh>
        <mesh position={[0, 1.3, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.08, 1.3, 0.08]} />
          <meshBasicMaterial color="#5c3b22" />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[0.5, 0.65, 0.25]} />
          <meshBasicMaterial color="#c45a2c" />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.26, 8, 6]} />
          <meshBasicMaterial color="#e07a2f" />
        </mesh>
      </group>

      {/* Wheelbarrow */}
      <group position={[8, 0, 3.5]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[0.9, 0.25, 0.55]} />
          <meshBasicMaterial color="#6b3a22" />
        </mesh>
        <mesh position={[0.4, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.1, 10]} />
          <meshBasicMaterial color="#2a1a12" />
        </mesh>
      </group>

      {/* Pumpkins */}
      <mesh position={[-11, 0.2, -5.5]}>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshBasicMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[-10.6, 0.15, -5.3]}>
        <sphereGeometry args={[0.2, 8, 6]} />
        <meshBasicMaterial color="#e07a2f" />
      </mesh>

      {/* Player */}
      <mesh position={[sim.px, 0.55, sim.pz]}>
        <boxGeometry args={[0.65, 1.1, 0.65]} />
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
        background: "#7eb8e0",
      }}
    >
      <Canvas
        dpr={1}
        camera={{ position: [2, 6, 12], fov: 50, near: 0.1, far: 100 }}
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

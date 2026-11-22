import { useMemo } from "react";
import * as THREE from "three";
import { BOARD, HOUSE, SHED, TREES } from "@/game/layout";
import { view } from "@/game/view";

function FenceMeshes() {
  const data = useMemo(() => {
    const posts: THREE.Matrix4[] = [];
    const rails: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    const edges: Array<[number, number, number, number]> = [
      [-16, -13, 16, -13],
      [16, -13, 16, 14.5],
      [16, 14.5, -16, 14.5],
      [-16, 14.5, -16, -13],
    ];
    for (const [ax, az, bx, bz] of edges) {
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(len / 2));
      const rot = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        dummy.position.set(ax + (bx - ax) * t, 0.52, az + (bz - az) * t);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        posts.push(dummy.matrix.clone());
        if (i < n) {
          const mx = ax + (bx - ax) * ((i + 0.5) / n);
          const mz = az + (bz - az) * ((i + 0.5) / n);
          for (const y of [0.4, 0.82]) {
            dummy.position.set(mx, y, mz);
            dummy.rotation.set(0, rot, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            rails.push(dummy.matrix.clone());
          }
        }
      }
    }
    return { posts, rails };
  }, []);

  return (
    <group>
      <instancedMesh
        ref={(mesh) => {
          if (!mesh) return;
          data.posts.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
        }}
        args={[undefined, undefined, data.posts.length]}
        castShadow
      >
        <boxGeometry args={[0.14, 1.05, 0.14]} />
        <meshStandardMaterial color="#8d5a34" roughness={0.86} />
      </instancedMesh>
      <instancedMesh
        ref={(mesh) => {
          if (!mesh) return;
          data.rails.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
        }}
        args={[undefined, undefined, data.rails.length]}
      >
        <boxGeometry args={[0.09, 0.09, 2]} />
        <meshStandardMaterial color="#a56b3d" roughness={0.84} />
      </instancedMesh>
    </group>
  );
}

function Flowers({ x, z, hue }: { x: number; z: number; hue: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.3, 0.12, 0.7]} />
        <meshStandardMaterial color="#6a4a2c" roughness={1} />
      </mesh>
      {[
        [-0.35, 0.1],
        [0.1, -0.2],
        [0.4, 0.15],
        [-0.05, 0.35],
        [0.28, 0.32],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.22, sz]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color={i % 2 ? hue : "#f2d36b"} />
        </mesh>
      ))}
    </group>
  );
}

function Scarecrow() {
  return (
    <group position={[-9.8, 0, 3.2]}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.9, 6]} />
        <meshStandardMaterial color="#6b4428" />
      </mesh>
      <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.08, 1.35, 0.08]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.55, 0.7, 0.28]} />
        <meshStandardMaterial color="#c45a2c" />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.14, 5]} />
        <meshStandardMaterial color="#3f6b32" />
      </mesh>
      <mesh position={[-0.09, 1.9, 0.22]}>
        <boxGeometry args={[0.06, 0.07, 0.03]} />
        <meshStandardMaterial color="#24170f" />
      </mesh>
      <mesh position={[0.09, 1.9, 0.22]}>
        <boxGeometry args={[0.06, 0.07, 0.03]} />
        <meshStandardMaterial color="#24170f" />
      </mesh>
      <mesh position={[0, 2.12, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.34, 0.08, 10]} />
        <meshStandardMaterial color="#3a2616" />
      </mesh>
      <mesh position={[0, 2.28, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.28, 8]} />
        <meshStandardMaterial color="#3a2616" />
      </mesh>
    </group>
  );
}

function Wheelbarrow() {
  return (
    <group position={[8.4, 0, 3.8]} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.95, 0.28, 0.58]} />
        <meshStandardMaterial color="#6b3a22" />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.88, 0.08, 0.5]} />
        <meshStandardMaterial color="#8d4b3a" />
      </mesh>
      <mesh position={[-0.55, 0.55, 0.18]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.06, 0.06]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      <mesh position={[-0.55, 0.55, -0.18]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.06, 0.06]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      <mesh position={[0.42, 0.22, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.1, 12]} />
        <meshStandardMaterial color="#2a1a12" />
      </mesh>
      <mesh position={[-0.28, 0.18, 0.22]} castShadow>
        <boxGeometry args={[0.06, 0.32, 0.06]} />
        <meshStandardMaterial color="#4a3220" />
      </mesh>
      <mesh position={[-0.28, 0.18, -0.22]} castShadow>
        <boxGeometry args={[0.06, 0.32, 0.06]} />
        <meshStandardMaterial color="#4a3220" />
      </mesh>
    </group>
  );
}

export function Yard() {
  return (
    <group>
      {/* Simple sky sphere */}
      <mesh>
        <sphereGeometry args={[120, 24, 12]} />
        <meshBasicMaterial color="#7eb8e0" side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Sun */}
      <mesh position={[40, 30, 15]}>
        <sphereGeometry args={[4, 16, 12]} />
        <meshBasicMaterial color="#ffe3b0" fog={false} />
      </mesh>

      {/* Main grass – solid color, no canvas texture */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#3c7834" roughness={1} />
      </mesh>

      {/* Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.02, 4.6]} receiveShadow>
        <planeGeometry args={[1.7, 8.2]} />
        <meshStandardMaterial color="#c6a36a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.03, 7.55]} receiveShadow>
        <planeGeometry args={[11.2, 3.7]} />
        <meshStandardMaterial color="#c49a6c" roughness={0.95} />
      </mesh>

      <FenceMeshes />
      <House />
      <Shed />
      {TREES.map((tree) => (
        <Tree key={`${tree.x}-${tree.z}`} {...tree} />
      ))}
      <Picnic />
      <Swing />
      <Grill />
      <DogHouse />
      <Log />
      <Pumpkins />
      <Scarecrow />
      <Wheelbarrow />
      <Flowers x={-14.2} z={-4.2} hue="#d15a2c" />
      <Flowers x={13.6} z={4.4} hue="#de4d78" />
      <Flowers x={-5.2} z={-6.4} hue="#f0d15a" />
      <Flowers x={9.2} z={-3.5} hue="#e07a2f" />

      {/* Tools board */}
      <group position={[BOARD.x, 0, BOARD.z]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <meshStandardMaterial color="#6b4428" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[0.08, 0.62, 1.15]} />
          <meshStandardMaterial color="#f6edd8" />
        </mesh>
      </group>
    </group>
  );
}

function House() {
  const front = -HOUSE.d / 2;
  return (
    <group position={[HOUSE.x, 0, HOUSE.z]}>
      <mesh position={[0, HOUSE.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[HOUSE.w, HOUSE.h, HOUSE.d]} />
        <meshStandardMaterial color="#f3e6cf" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[HOUSE.w + 0.08, 0.56, HOUSE.d + 0.08]} />
        <meshStandardMaterial color="#cbb79a" />
      </mesh>
      <mesh position={[0, 3.55, -0.55]} rotation={[0.5, 0, 0]} castShadow>
        <boxGeometry args={[15.1, 0.22, 3.5]} />
        <meshStandardMaterial color="#7a4332" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.55, 0.7]} rotation={[-0.48, 0, 0]} castShadow>
        <boxGeometry args={[15.1, 0.22, 3.5]} />
        <meshStandardMaterial color="#6b3a2c" roughness={0.82} />
      </mesh>
      <mesh position={[-2.1, 1.15, front - 0.02]} castShadow>
        <boxGeometry args={[1.15, 2.15, 0.08]} />
        <meshStandardMaterial color="#6b2e22" />
      </mesh>
      <mesh position={[-2.1, 0.55, front - 0.08]}>
        <boxGeometry args={[1.4, 0.12, 0.4]} />
        <meshStandardMaterial color="#d7c3a2" />
      </mesh>
      {[
        [-5.2, 1.7],
        [-0.2, 1.7],
        [2.6, 1.7],
        [5.1, 1.55],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, front - 0.04]}>
          <boxGeometry args={[1.15, 1.15, 0.08]} />
          <meshStandardMaterial color="#ffe3a8" emissive="#ffc56a" emissiveIntensity={0.4} />
        </mesh>
      ))}
      <mesh position={[4.4, 3.9, 0.2]} castShadow>
        <boxGeometry args={[0.7, 1.3, 0.7]} />
        <meshStandardMaterial color="#8d4b3a" />
      </mesh>
    </group>
  );
}

function Shed() {
  const cx = (SHED.minX + SHED.maxX) / 2;
  const cz = (SHED.minZ + SHED.maxZ) / 2;
  return (
    <group position={[cx, 0, cz]}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 2.1, 3.4]} />
        <meshStandardMaterial color="#d8c4a0" />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <boxGeometry args={[3.7, 0.28, 3.8]} />
        <meshStandardMaterial color="#6e4a32" />
      </mesh>
      <mesh position={[0, 1.05, 1.72]}>
        <boxGeometry args={[1.1, 1.7, 0.08]} />
        <meshStandardMaterial color="#6b3a22" />
      </mesh>
    </group>
  );
}

function Tree({ x, z, r, crown, color }: { x: number; z: number; r: number; crown: number; color: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[r * 0.7, r, 2.3, 7]} />
        <meshStandardMaterial color="#6b4428" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <sphereGeometry args={[crown * 0.72, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[crown * 0.28, 2.9, crown * 0.1]} castShadow>
        <sphereGeometry args={[crown * 0.48, 8, 7]} />
        <meshStandardMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[-crown * 0.32, 2.35, -crown * 0.15]}>
        <sphereGeometry args={[crown * 0.4, 8, 7]} />
        <meshStandardMaterial color="#c4491d" />
      </mesh>
    </group>
  );
}

function Picnic() {
  return (
    <group position={[5.5, 0, -1.6]}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.85]} />
        <meshStandardMaterial color="#a56b3d" />
      </mesh>
      {[
        [-0.7, -0.32],
        [0.7, -0.32],
        [-0.7, 0.32],
        [0.7, 0.32],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.36, z]} castShadow>
          <boxGeometry args={[0.1, 0.72, 0.1]} />
          <meshStandardMaterial color="#6b4428" />
        </mesh>
      ))}
      <mesh position={[0, 0.48, 0.7]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.28]} />
        <meshStandardMaterial color="#8d5a34" />
      </mesh>
      <mesh position={[0, 0.48, -0.7]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.28]} />
        <meshStandardMaterial color="#8d5a34" />
      </mesh>
    </group>
  );
}

function Swing() {
  return (
    <group position={[-6.5, 0, 1.35]}>
      <mesh position={[-1.05, 1.15, 0]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.1, 2.3, 0.1]} />
        <meshStandardMaterial color="#6b4428" />
      </mesh>
      <mesh position={[1.05, 1.15, 0]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.1, 2.3, 0.1]} />
        <meshStandardMaterial color="#6b4428" />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[2.5, 0.1, 0.1]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      <group ref={(g) => { view.swing = g; }} position={[0, 2.15, 0]}>
        {[-0.45, 0.5].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, -0.55, 0]}>
              <boxGeometry args={[0.03, 1.1, 0.03]} />
              <meshStandardMaterial color="#d7c3a2" />
            </mesh>
            <mesh position={[0.08, -0.55, 0]}>
              <boxGeometry args={[0.03, 1.1, 0.03]} />
              <meshStandardMaterial color="#d7c3a2" />
            </mesh>
            <mesh position={[0.04, -1.1, 0]}>
              <boxGeometry args={[0.42, 0.06, 0.2]} />
              <meshStandardMaterial color="#c4491d" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Grill() {
  return (
    <group position={[-3.8, 0, 6.15]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos((i / 3) * Math.PI * 2) * 0.18, 0.28, Math.sin((i / 3) * Math.PI * 2) * 0.18]}>
          <cylinderGeometry args={[0.03, 0.03, 0.56, 6]} />
          <meshStandardMaterial color="#2a2420" />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 0]} castShadow>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color="#2c2a28" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

function DogHouse() {
  return (
    <group position={[-12.5, 0, 5.5]}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[0.95, 0.7, 1.05]} />
        <meshStandardMaterial color="#c47a3a" />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.7, 0.7, 1.1]} />
        <meshStandardMaterial color="#8d3d2c" />
      </mesh>
      <mesh position={[0, 0.28, 0.48]}>
        <boxGeometry args={[0.38, 0.42, 0.06]} />
        <meshStandardMaterial color="#24170f" />
      </mesh>
    </group>
  );
}

function Log() {
  return (
    <mesh position={[1.3, 0.2, -3.6]} rotation={[0, 0.2, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.22, 0.26, 2.3, 8]} />
      <meshStandardMaterial color="#6b4428" roughness={0.95} />
    </mesh>
  );
}

function Pumpkins() {
  return (
    <group position={[-11.2, 0, -6.2]}>
      {[
        [0, 0.22, 0, 0.28],
        [0.42, 0.16, 0.1, 0.2],
        [-0.34, 0.14, 0.16, 0.18],
      ].map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh castShadow>
            <sphereGeometry args={[s, 10, 8]} />
            <meshStandardMaterial color="#e07a2f" />
          </mesh>
          <mesh position={[0, s * 0.85, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.12, 5]} />
            <meshStandardMaterial color="#3f6b32" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

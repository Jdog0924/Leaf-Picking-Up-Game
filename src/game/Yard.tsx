import { useMemo } from "react";
import * as THREE from "three";
import { BOARD, HOUSE, SHED, TREES } from "@/game/layout";
import { view } from "@/game/view";

function grassTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#3c7834";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = i % 2 === 0 ? "#4e9140" : "#2d612b";
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 3 + Math.random() * 4);
  }
  g.fillStyle = "#6a5130";
  for (let i = 0; i < 180; i++) g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 11);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function labelTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#f6edd8";
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#3a2616";
  g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 112);
  g.fillStyle = "#3a2616";
  g.font = "700 62px Georgia";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function skyGeometry() {
  const geo = new THREE.SphereGeometry(140, 28, 16);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const top = new THREE.Color("#6eb4e6");
  const mid = new THREE.Color("#b9d7ef");
  const warm = new THREE.Color("#f3d2a4");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 140;
    const t = THREE.MathUtils.clamp((y + 0.15) / 1.05, 0, 1);
    c.copy(warm).lerp(mid, Math.min(1, t * 1.6));
    if (t > 0.35) c.lerp(top, (t - 0.35) / 0.65);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

function FenceMeshes() {
  const data = useMemo(() => buildFence(), []);
  return (
    <group>
      <instancedMesh
        ref={(mesh) => {
          if (!mesh) return;
          data.posts.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
          mesh.computeBoundingSphere();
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
          mesh.computeBoundingSphere();
        }}
        args={[undefined, undefined, data.rails.length]}
      >
        <boxGeometry args={[0.09, 0.09, 2]} />
        <meshStandardMaterial color="#a56b3d" roughness={0.84} />
      </instancedMesh>
    </group>
  );
}

function buildFence() {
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
}

function Flowers({ x, z, hue }: { x: number; z: number; hue: string }) {
  const spots = [
    [-0.35, 0.1],
    [0.1, -0.2],
    [0.4, 0.15],
    [-0.05, 0.35],
    [0.28, 0.32],
  ];
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.3, 0.12, 0.7]} />
        <meshStandardMaterial color="#6a4a2c" roughness={1} />
      </mesh>
      {spots.map(([sx, sz], i) => (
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
      {/* post */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.9, 6]} />
        <meshStandardMaterial color="#6b4428" />
      </mesh>
      {/* arms */}
      <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.08, 1.35, 0.08]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      {/* body / shirt */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.55, 0.7, 0.28]} />
        <meshStandardMaterial color="#c45a2c" />
      </mesh>
      {/* pumpkin head */}
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#e07a2f" />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.14, 5]} />
        <meshStandardMaterial color="#3f6b32" />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.09, 1.9, 0.22]}>
        <boxGeometry args={[0.06, 0.07, 0.03]} />
        <meshStandardMaterial color="#24170f" />
      </mesh>
      <mesh position={[0.09, 1.9, 0.22]}>
        <boxGeometry args={[0.06, 0.07, 0.03]} />
        <meshStandardMaterial color="#24170f" />
      </mesh>
      {/* hat */}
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
      {/* tray */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.95, 0.28, 0.58]} />
        <meshStandardMaterial color="#6b3a22" />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.88, 0.08, 0.5]} />
        <meshStandardMaterial color="#8d4b3a" />
      </mesh>
      {/* handles */}
      <mesh position={[-0.55, 0.55, 0.18]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.06, 0.06]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      <mesh position={[-0.55, 0.55, -0.18]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.06, 0.06]} />
        <meshStandardMaterial color="#5c3b22" />
      </mesh>
      {/* wheel */}
      <mesh position={[0.42, 0.22, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.1, 12]} />
        <meshStandardMaterial color="#2a1a12" />
      </mesh>
      {/* legs */}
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
  const grass = useMemo(() => grassTexture(), []);
  const toolsLabel = useMemo(() => labelTexture("TOOLS"), []);
  const sky = useMemo(() => skyGeometry(), []);

  return (
    <group>
      <mesh geometry={sky} frustumCulled={false}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      <mesh position={[48, 26, 18]}>
        <sphereGeometry args={[5.5, 20, 16]} />
        <meshBasicMaterial color="#ffe3b0" fog={false} />
      </mesh>

      <group ref={(g) => { view.clouds = g; }}>
        {[
          [-12, 15.5, -8, 1.15],
          [4, 17, -14, 1.4],
          [14, 14.5, 2, 1],
          [-4, 16, 6, 0.9],
          [8, 18, -2, 1.2],
        ].map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.3, 10, 8]} />
              <meshBasicMaterial color="#fffaf2" fog={false} />
            </mesh>
            <mesh position={[1.1, -0.15, 0.2]}>
              <sphereGeometry args={[0.95, 10, 8]} />
              <meshBasicMaterial color="#fff6ea" fog={false} />
            </mesh>
            <mesh position={[-1.05, -0.1, -0.1]}>
              <sphereGeometry args={[0.85, 10, 8]} />
              <meshBasicMaterial color="#fffaf2" fog={false} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial map={grass ?? undefined} color={grass ? "#ffffff" : "#3c7834"} roughness={1} />
      </mesh>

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

      <group position={[BOARD.x, 0, BOARD.z]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <meshStandardMaterial color="#6b4428" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[0.08, 0.62, 1.15]} />
          <meshStandardMaterial map={toolsLabel ?? undefined} color="#f6edd8" />
        </mesh>
      </group>

      <group ref={(g) => { view.bird = g; }}>
        <mesh>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshBasicMaterial color="#2a1a12" />
        </mesh>
        <mesh position={[0.12, 0.02, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.2, 0.04, 0.1]} />
          <meshBasicMaterial color="#3a2616" />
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
          <meshStandardMaterial color="#ffe3a8" emissive="#ffc56a" emissiveIntensity={0.55} />
        </mesh>
      ))}
      <mesh position={[4.4, 3.9, 0.2]} castShadow>
        <boxGeometry args={[0.7, 1.3, 0.7]} />
        <meshStandardMaterial color="#8d4b3a" />
      </mesh>
      <group ref={(g) => { view.smoke = g; }} position={[4.4, 4.6, 0.2]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.18, 8, 8]} />
            <meshBasicMaterial color="#f7f3ec" transparent opacity={0.7} />
          </mesh>
        ))}
      </group>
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
      <mesh position={[0, 2.25, 0]} rotation={[0, 0, 0]} castShadow>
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
      <mesh position={[0.32, 0.66, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.28, 6]} />
        <meshStandardMaterial color="#1a1816" />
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
      <group position={[0.7, 0, 0.35]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.55, 0.28, 0.26]} />
          <meshStandardMaterial color="#d39a45" />
        </mesh>
        <mesh position={[0.22, 0.36, 0.02]}>
          <boxGeometry args={[0.26, 0.22, 0.22]} />
          <meshStandardMaterial color="#e0ac58" />
        </mesh>
        <mesh position={[0.32, 0.4, 0.08]}>
          <boxGeometry args={[0.05, 0.05, 0.04]} />
          <meshStandardMaterial color="#24170f" />
        </mesh>
        <group ref={(g) => { view.tail = g; }} position={[-0.28, 0.32, 0]}>
          <mesh position={[-0.12, 0.06, 0]} rotation={[0, 0, 0.7]}>
            <boxGeometry args={[0.22, 0.07, 0.07]} />
            <meshStandardMaterial color="#b67a30" />
          </mesh>
        </group>
      </group>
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

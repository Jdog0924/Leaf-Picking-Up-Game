import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { DUMP, LEAF_COUNT, POP_COUNT, SWIRL_COUNT } from "@/game/layout";
import { makeLeafGeometry } from "@/game/leaf";
import { paintLeafColors, placeInstances } from "@/game/sync";
import { view } from "@/game/view";

function blobTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return null;
  const grd = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  grd.addColorStop(0, "rgba(30, 24, 16, 0.45)");
  grd.addColorStop(1, "rgba(30, 24, 16, 0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function dumpTexture() {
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
  g.fillStyle = "#8f3416";
  g.font = "700 64px Georgia";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("DUMP", 128, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Actors() {
  const leafGeo = useMemo(() => makeLeafGeometry(), []);
  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.62,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const blob = useMemo(() => blobTexture(), []);
  const dump = useMemo(() => dumpTexture(), []);

  useLayoutEffect(() => {
    paintLeafColors();
    placeInstances();
    return () => {
      leafGeo.dispose();
      leafMat.dispose();
      blob?.dispose();
      dump?.dispose();
    };
  }, [blob, dump, leafGeo, leafMat]);

  return (
    <group>
      <instancedMesh
        ref={(mesh) => {
          view.leaves = mesh;
        }}
        args={[leafGeo, leafMat, LEAF_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={(mesh) => {
          view.pops = mesh;
        }}
        args={[leafGeo, leafMat, POP_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={(mesh) => {
          view.swirl = mesh;
        }}
        args={[leafGeo, leafMat, SWIRL_COUNT]}
        frustumCulled={false}
      />

      <group
        ref={(g) => {
          view.player = g;
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
          <circleGeometry args={[0.46, 16]} />
          <meshBasicMaterial map={blob ?? undefined} transparent depthWrite={false} />
        </mesh>
        <group
          ref={(g) => {
            view.bob = g;
          }}
        >
          <group
            ref={(g) => {
              view.legL = g;
            }}
            position={[-0.12, 0.5, 0]}
          >
            <mesh position={[0, -0.24, 0]} castShadow>
              <boxGeometry args={[0.16, 0.46, 0.18]} />
              <meshStandardMaterial color="#2c4c72" />
            </mesh>
            <mesh position={[0, -0.48, 0.04]}>
              <boxGeometry args={[0.18, 0.12, 0.26]} />
              <meshStandardMaterial color="#3a2616" />
            </mesh>
          </group>
          <group
            ref={(g) => {
              view.legR = g;
            }}
            position={[0.12, 0.5, 0]}
          >
            <mesh position={[0, -0.24, 0]} castShadow>
              <boxGeometry args={[0.16, 0.46, 0.18]} />
              <meshStandardMaterial color="#2c4c72" />
            </mesh>
            <mesh position={[0, -0.48, 0.04]}>
              <boxGeometry args={[0.18, 0.12, 0.26]} />
              <meshStandardMaterial color="#3a2616" />
            </mesh>
          </group>
          <mesh position={[0, 0.86, 0]} castShadow>
            <boxGeometry args={[0.52, 0.52, 0.3]} />
            <meshStandardMaterial color="#d15a2c" />
          </mesh>
          <mesh position={[0, 0.86, 0.155]}>
            <boxGeometry args={[0.54, 0.1, 0.02]} />
            <meshStandardMaterial color="#6b2e22" />
          </mesh>
          <group
            ref={(g) => {
              view.armL = g;
            }}
            position={[-0.34, 1.05, 0]}
          >
            <mesh position={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[0.14, 0.42, 0.14]} />
              <meshStandardMaterial color="#d15a2c" />
            </mesh>
            <mesh position={[0, -0.44, 0.02]}>
              <boxGeometry args={[0.13, 0.12, 0.13]} />
              <meshStandardMaterial color="#e4b48f" />
            </mesh>
          </group>
          <group
            ref={(g) => {
              view.armR = g;
            }}
            position={[0.34, 1.05, 0]}
          >
            <mesh position={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[0.14, 0.42, 0.14]} />
              <meshStandardMaterial color="#d15a2c" />
            </mesh>
            <mesh position={[0, -0.44, 0.02]}>
              <boxGeometry args={[0.13, 0.12, 0.13]} />
              <meshStandardMaterial color="#e4b48f" />
            </mesh>
          </group>
          <mesh position={[0, 1.4, 0]} castShadow>
            <boxGeometry args={[0.4, 0.38, 0.38]} />
            <meshStandardMaterial color="#e4b48f" />
          </mesh>
          <mesh position={[0, 1.56, -0.02]}>
            <boxGeometry args={[0.44, 0.16, 0.4]} />
            <meshStandardMaterial color="#2a1a12" />
          </mesh>
          <mesh position={[-0.08, 1.42, 0.2]}>
            <boxGeometry args={[0.07, 0.08, 0.04]} />
            <meshStandardMaterial color="#24170f" />
          </mesh>
          <mesh position={[0.08, 1.42, 0.2]}>
            <boxGeometry args={[0.07, 0.08, 0.04]} />
            <meshStandardMaterial color="#24170f" />
          </mesh>
          <mesh position={[0, 1.3, 0.2]}>
            <boxGeometry args={[0.1, 0.035, 0.03]} />
            <meshStandardMaterial color="#a3411c" />
          </mesh>

          <group
            ref={(g) => {
              view.handLeaves = g;
            }}
            position={[0.02, 0.78, 0.36]}
            visible={false}
          >
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[(i - 1.5) * 0.08, (i % 2) * 0.05, i * 0.02]} rotation={[0.4, i, 0.2]}>
                <sphereGeometry args={[0.07, 6, 5]} />
                <meshStandardMaterial color={i % 2 ? "#e07a2f" : "#c4491d"} />
              </mesh>
            ))}
          </group>

          <group
            ref={(g) => {
              view.rake = g;
            }}
            position={[0.28, 0.72, 0.15]}
            visible={false}
          >
            <mesh position={[0, -0.15, 0.45]} castShadow>
              <boxGeometry args={[0.06, 0.06, 1.15]} />
              <meshStandardMaterial color="#c4a574" />
            </mesh>
            <mesh position={[0, -0.15, 1.02]}>
              <boxGeometry args={[0.72, 0.22, 0.06]} />
              <meshStandardMaterial color="#8d5a34" />
            </mesh>
            {[-0.24, -0.08, 0.08, 0.24].map((x) => (
              <mesh key={x} position={[x, -0.28, 1.08]}>
                <boxGeometry args={[0.04, 0.16, 0.04]} />
                <meshStandardMaterial color="#6b4428" />
              </mesh>
            ))}
          </group>

          <group
            ref={(g) => {
              view.sucker = g;
            }}
            visible={false}
          >
            <mesh position={[0, 1.02, -0.24]} castShadow>
              <boxGeometry args={[0.4, 0.46, 0.24]} />
              <meshStandardMaterial color="#2c4c72" />
            </mesh>
            <mesh position={[0.22, 0.78, 0.28]} rotation={[Math.PI / 2, 0.15, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 0.72, 8]} />
              <meshStandardMaterial color="#d5e2ea" />
            </mesh>
          </group>

          <group
            ref={(g) => {
              view.hopper = g;
            }}
            position={[0, 0.32, 0.95]}
            visible={false}
          >
            <mesh castShadow>
              <boxGeometry args={[1.2, 0.42, 0.72]} />
              <meshStandardMaterial color="#2f6a3a" />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[1.05, 0.16, 0.55]} />
              <meshStandardMaterial color="#c4491d" />
            </mesh>
            {[-0.48, 0.48].map((x) => (
              <mesh key={x} position={[x, -0.22, 0.15]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.16, 0.16, 0.1, 10]} />
                <meshStandardMaterial color="#24170f" />
              </mesh>
            ))}
          </group>
        </group>

        <group
          ref={(g) => {
            view.mower = g;
          }}
          position={[0, 0.28, 0.15]}
          visible={false}
        >
          <mesh castShadow>
            <boxGeometry args={[0.95, 0.22, 1.35]} />
            <meshStandardMaterial color="#c4491d" />
          </mesh>
          <mesh position={[0, 0.26, -0.15]}>
            <boxGeometry args={[0.42, 0.28, 0.48]} />
            <meshStandardMaterial color="#3a2616" />
          </mesh>
          <mesh position={[0, 0.32, -0.62]}>
            <boxGeometry args={[0.55, 0.42, 0.38]} />
            <meshStandardMaterial color="#2f6a3a" />
          </mesh>
          {[
            [-0.42, 0.45],
            [0.42, 0.45],
            [-0.38, -0.45],
            [0.38, -0.45],
          ].map(([x, z]) => (
            <mesh key={`${x}-${z}`} position={[x, -0.12, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.16, 0.1, 10]} />
              <meshStandardMaterial color="#24170f" />
            </mesh>
          ))}
        </group>

        <group
          ref={(g) => {
            view.cone = g;
          }}
          position={[0, 0.7, 1.15]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <mesh>
            <coneGeometry args={[0.62, 1.5, 14, 1, true]} />
            <meshBasicMaterial color="#e7f6ff" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      </group>

      <group
        ref={(g) => {
          view.bucket = g;
        }}
        position={[DUMP.x, 0, DUMP.z]}
      >
        <mesh
          ref={(m) => {
            view.ring = m;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.045, 0]}
        >
          <ringGeometry args={[1.05, 1.28, 40]} />
          <meshBasicMaterial color="#e7b34a" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.46, 0.38, 0.72, 14]} />
          <meshStandardMaterial color="#c47a3a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.06, 14]} />
          <meshStandardMaterial color="#e4e8ee" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.08, 14]} />
          <meshStandardMaterial color="#e4e8ee" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.74, 0]}>
          <circleGeometry args={[0.4, 14]} />
          <meshStandardMaterial color="#2a1a12" />
        </mesh>
        <mesh
          ref={(m) => {
            view.pile = m;
          }}
          position={[0, 0.55, 0]}
        >
          <sphereGeometry args={[0.32, 10, 8]} />
          <meshStandardMaterial color="#c4491d" />
        </mesh>
        <mesh position={[0.62, 0.85, 0]}>
          <boxGeometry args={[0.06, 0.46, 0.7]} />
          <meshStandardMaterial map={dump ?? undefined} color="#f6edd8" />
        </mesh>
        <mesh position={[0.66, 0.42, 0]}>
          <boxGeometry args={[0.08, 0.9, 0.08]} />
          <meshStandardMaterial color="#6b4428" />
        </mesh>
        <group
          ref={(g) => {
            view.arrow = g;
          }}
          position={[0, 1.7, 0]}
        >
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.2, 0.38, 8]} />
            <meshStandardMaterial color="#e7b34a" emissive="#e7b34a" emissiveIntensity={0.45} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

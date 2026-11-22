import * as THREE from "three";
import { LEAF_HEX } from "@/game/layout";
import { sim, TOOLS } from "@/game/sim";
import { view } from "@/game/view";

const dummy = new THREE.Object3D();
const color = new THREE.Color();

export function paintLeafColors() {
  const mesh = view.leaves;
  if (!mesh) return;
  sim.leaves.forEach((leaf, i) => {
    color.set(LEAF_HEX[leaf.tint]);
    mesh.setColorAt(i, color);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  const pops = view.pops;
  if (pops) {
    for (let i = 0; i < sim.pops.length; i++) {
      color.set(LEAF_HEX[i % LEAF_HEX.length]);
      pops.setColorAt(i, color);
    }
    if (pops.instanceColor) pops.instanceColor.needsUpdate = true;
  }
  const swirl = view.swirl;
  if (swirl) {
    for (let i = 0; i < swirl.count; i++) {
      color.set(LEAF_HEX[i % LEAF_HEX.length]);
      swirl.setColorAt(i, color);
    }
    if (swirl.instanceColor) swirl.instanceColor.needsUpdate = true;
  }
}

export function placeInstances() {
  const leaves = view.leaves;
  if (leaves) {
    for (let i = 0; i < sim.leaves.length; i++) {
      const leaf = sim.leaves[i];
      if (leaf.recolor) {
        color.set(LEAF_HEX[leaf.tint]);
        leaves.setColorAt(i, color);
        leaf.recolor = false;
        if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      }
      if (!leaf.alive) {
        dummy.position.set(0, -12, 0);
        dummy.scale.setScalar(0.0001);
        dummy.rotation.set(0, 0, 0);
      } else {
        const bob = Math.sin(sim.time * 1.7 + leaf.phase) * 0.05;
        const pulse = i === sim.nearest ? 1.22 + Math.sin(sim.time * 6) * 0.12 : 1;
        dummy.position.set(leaf.x, 0.03 + leaf.drop + bob, leaf.z);
        dummy.rotation.set(leaf.drop > 0 ? 0.4 : 0, leaf.spin + sim.time * 0.15, bob * 2);
        dummy.scale.setScalar(leaf.scale * pulse);
      }
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
  }

  const pops = view.pops;
  if (pops) {
    for (let i = 0; i < sim.pops.length; i++) {
      const p = sim.pops[i];
      if (p.fresh) {
        color.set(LEAF_HEX[p.tint % LEAF_HEX.length]);
        pops.setColorAt(i, color);
        p.fresh = false;
        if (pops.instanceColor) pops.instanceColor.needsUpdate = true;
      }
      if (p.life <= 0) {
        dummy.position.set(0, -12, 0);
        dummy.scale.setScalar(0.0001);
      } else {
        dummy.position.set(p.x, Math.max(0.05, p.y), p.z);
        dummy.rotation.set(0, sim.time * 4, 0.4);
        dummy.scale.setScalar(Math.max(0.05, p.life) * 0.8);
      }
      dummy.updateMatrix();
      pops.setMatrixAt(i, dummy.matrix);
    }
    pops.instanceMatrix.needsUpdate = true;
  }

  const swirl = view.swirl;
  if (swirl) {
    const on = sim.tool === 6;
    for (let i = 0; i < swirl.count; i++) {
      if (!on) {
        dummy.position.set(0, -12, 0);
        dummy.scale.setScalar(0.0001);
      } else {
        const a = sim.time * 2.4 + i * 0.42;
        const rad = 1.2 + (i % 5) * 0.38;
        const y = 0.35 + (i % 4) * 0.28 + Math.sin(a * 2) * 0.12;
        dummy.position.set(sim.px + Math.cos(a) * rad, y, sim.pz + Math.sin(a) * rad);
        dummy.rotation.set(0.6, a, 0.2);
        dummy.scale.setScalar(0.7 + (i % 3) * 0.15);
      }
      dummy.updateMatrix();
      swirl.setMatrixAt(i, dummy.matrix);
    }
    swirl.instanceMatrix.needsUpdate = true;
  }
}

export function syncWorld(camera: THREE.PerspectiveCamera, dt: number) {
  const player = view.player;
  if (player) {
    player.position.set(sim.px, 0, sim.pz);
    player.rotation.y = sim.yaw + Math.PI;
  }

  const riding = sim.tool === 5;
  const moving = sim.speed > 0.35;
  const swing = moving && !riding ? Math.sin(sim.walk) * 0.7 : 0;
  if (view.bob) {
    view.bob.position.y =
      (riding ? 0.46 : 0) + (moving ? Math.abs(Math.sin(sim.walk)) * 0.06 : Math.sin(sim.time * 2) * 0.015);
  }
  if (view.armL && view.armR && view.legL && view.legR) {
    if (riding) {
      view.armL.rotation.x = -0.4;
      view.armR.rotation.x = -0.5;
      view.legL.rotation.x = -1.15;
      view.legR.rotation.x = -1.15;
    } else {
      view.armL.rotation.x = swing;
      view.armR.rotation.x = -swing;
      view.legL.rotation.x = -swing * 0.85;
      view.legR.rotation.x = swing * 0.85;
    }
  }

  const tool = TOOLS[sim.tool];
  if (view.handLeaves) view.handLeaves.visible = sim.carrying > 0 && sim.tool <= 1;
  if (view.rake) view.rake.visible = sim.tool === 2;
  if (view.sucker) view.sucker.visible = sim.tool === 3;
  if (view.hopper) view.hopper.visible = sim.tool === 4;
  if (view.mower) view.mower.visible = riding;
  if (view.cone) {
    const showCone = tool.mode === "cone" || tool.mode === "fan";
    view.cone.visible = showCone && sim.tool >= 2 && sim.tool !== 5;
    const s = sim.tool === 4 ? 1.7 : sim.tool === 2 ? 1.35 : 1;
    view.cone.scale.setScalar(s);
  }
  if (view.handLeaves) {
    const t = Math.min(1, sim.carrying / Math.max(1, tool.carry));
    view.handLeaves.scale.setScalar(0.7 + t * 0.6);
  }

  placeInstances();

  if (view.arrow) {
    view.arrow.visible = sim.carrying > 0 || sim.tool === 0;
    view.arrow.position.y = 1.7 + Math.sin(sim.time * 3) * 0.12;
  }
  if (view.ring) {
    const s = 1 + Math.sin(sim.time * 3.2) * (sim.carrying > 0 ? 0.06 : 0.025);
    view.ring.scale.setScalar(s);
    const mat = view.ring.material;
    if (!Array.isArray(mat)) mat.opacity = sim.nearDump && sim.carrying > 0 ? 1 : 0.78;
  }
  if (view.pile) {
    const s = 0.15 + sim.pile * 0.95;
    view.pile.scale.set(s, 0.35 + sim.pile * 0.7, s);
    view.pile.position.y = 0.42 + sim.dumpPulse * 0.08;
  }
  if (view.bucket) {
    const k = 1 + sim.dumpPulse * 0.08;
    view.bucket.scale.setScalar(k);
  }

  if (view.tail) view.tail.rotation.z = Math.sin(sim.time * 6) * 0.5;
  if (view.swing) view.swing.rotation.z = Math.sin(sim.time * 1.3) * 0.08;
  if (view.smoke) {
    view.smoke.children.forEach((child, i) => {
      const t = (sim.time * 0.22 + i * 0.25) % 1;
      child.position.y = t * 2.4;
      child.position.x = Math.sin(sim.time * 0.8 + i) * 0.18;
      child.scale.setScalar(0.55 + t * 1.5);
    });
  }
  if (view.clouds) {
    view.clouds.children.forEach((child, i) => {
      if (child.userData.bx === undefined) child.userData.bx = child.position.x;
      child.position.x = Number(child.userData.bx) + Math.sin(sim.time * 0.05 + i) * 1.4;
    });
  }
  if (view.bird) {
    const a = sim.time * 0.35;
    view.bird.position.set(Math.cos(a) * 7.5 - 1, 6.2 + Math.sin(a * 2) * 0.3, Math.sin(a) * 6.5 - 2);
    view.bird.rotation.y = -a;
  }

  const fX = -Math.sin(sim.camYaw);
  const fZ = -Math.cos(sim.camYaw);
  const back = Math.cos(sim.camPitch) * sim.camDist;
  let cx = sim.px - fX * back;
  let cz = sim.pz - fZ * back;
  let cy = 1.15 + Math.sin(sim.camPitch) * sim.camDist;
  if (cz > 8.7) {
    cz = 8.7;
    cy += 0.8;
  }
  if (cz < -12.15) cz = -12.15;
  if (cx < -15.3) cx = -15.3;
  if (cx > 15.3) cx = 15.3;
  cy += Math.sin(sim.time * 42) * sim.shake;
  const k = 1 - Math.exp(-6 * dt);
  camera.position.x += (cx - camera.position.x) * k;
  camera.position.y += (cy - camera.position.y) * k;
  camera.position.z += (cz - camera.position.z) * k;
  camera.lookAt(sim.px, 1.05, sim.pz);
}

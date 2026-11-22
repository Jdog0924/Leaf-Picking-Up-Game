import * as THREE from "three";

export function makeLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.24);
  shape.bezierCurveTo(0.16, 0.12, 0.13, -0.02, 0.05, -0.18);
  shape.bezierCurveTo(0.02, -0.24, -0.02, -0.24, -0.05, -0.18);
  shape.bezierCurveTo(-0.13, -0.02, -0.16, 0.12, 0, 0.24);
  const geo = new THREE.ShapeGeometry(shape, 3);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

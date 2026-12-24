import {
  InstancedBufferAttribute,
  InstancedMesh,
  Object3D,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fragmentShader, vertexShader } from "./finish";

// Porcelain, red lacquer, black chrome and wine. Each layer runs from back to front.
const palette = [
  [1, 2, 0,  2, 1, 3,  1, 0, 2],
  [0, 1, 2,  1, 2, 0,  3, 1, 0],
  [3, 0, 1,  1, 0, 3,  0, 1, 0],
];

export function createPuzzle(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(25, 1, 0.1, 30);
  camera.position.z = 12;
  const scene = new Scene();
  const geometry = new RoundedBoxGeometry(.98, .98, .98, 8, .155);
  const material = new ShaderMaterial({ vertexShader, fragmentShader });
  const cells = palette.flatMap((row, layer) =>
    row.map((finish, i) => [i % 3 - 1, layer - 1, Math.floor(i / 3) - 1, finish]),
  );
  geometry.setAttribute("cell", new InstancedBufferAttribute(new Float32Array(cells.flat()), 4));
  const puzzle = new InstancedMesh(geometry, material, cells.length);
  puzzle.frustumCulled = false;
  scene.add(puzzle);
  const tile = new Object3D();

  function resize() {
    const size = Math.min(1500, Math.round(canvas.clientWidth * Math.max(1.35, Math.min(devicePixelRatio, 2))));
    if (size > 0) renderer.setSize(size, size, false);
  }

  function draw(pitch: number, yaw: number, roll: number, turn: number) {
    puzzle.rotation.set(pitch, yaw, roll, "ZXY");
    cells.forEach(([x, y, z], index) => {
      const angle = y === 1 ? -.285 + turn : y === -1 ? .055 - turn : 0;
      tile.rotation.y = angle;
      tile.position.set(x, y * 1.06, z).applyQuaternion(tile.quaternion);
      tile.updateMatrix();
      puzzle.setMatrixAt(index, tile.matrix);
    });
    puzzle.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function dispose() {
    puzzle.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }
  return { draw, resize, dispose };
}

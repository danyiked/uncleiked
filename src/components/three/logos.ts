import {
  CanvasTexture, CatmullRomCurve3, ExtrudeGeometry, Group, Mesh, Path,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Shape, SphereGeometry, TubeGeometry,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { marks } from "@/lib/marks";
import type { Tool } from "@/lib/portfolio";
import { studioLight } from "./finish";

// A shared studio reflection ties the logos to the ceramic puzzle in the hero.
const colors = {
  red: [1, .025, .091],
  wine: [.5, .021, .13],
  pearl: [.985, .978, .965],
  graphite: [.042, .023, .035],
  silver: [.36, .32, .34],
};

type Finish = keyof typeof colors;

function enamel(finish: Finish, mark?: Tool) {
  let texture: CanvasTexture | undefined;
  if (mark) {
    const surface = document.createElement("canvas");
    surface.width = surface.height = 512;
    const ctx = surface.getContext("2d")!;
    ctx.scale(512 / 24, 512 / 24);
    ctx.fill(new Path2D(marks[mark]), "evenodd");
    texture = new CanvasTexture(surface);
  }

  return new ShaderMaterial({
    defines: mark ? { HAS_MARK: 1 } : {},
    uniforms: {
      paint: { value: colors[finish] },
      metal: { value: finish === "silver" ? .74 : finish === "graphite" ? .28 : .07 },
      icon: { value: texture },
    },
    vertexShader: `
      varying vec3 vNormal, vLocal, vEye;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.);
        vNormal = normalMatrix * (normal + .15 * position);
        vLocal = position;
        vEye = -view.xyz;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 paint;
      uniform float metal;
      uniform sampler2D icon;
      varying vec3 vNormal, vLocal, vEye;
      ${studioLight}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vEye);
        vec3 env = studio(reflect(-eye,n));
        float key = .54 + .46 * dot(n, normalize(vec3(-.38,.67,.7)));
        float rim = pow(1. - max(0.,dot(n, eye)), 3.);
        vec3 c = paint * (.36 + .72 * key);
        c += env * (.05 + .53 * metal) + max(env - 1.17, 0.) * (.35 + .35 * metal);
        c += .38 * rim * env + .09 * paint * env;
        #ifdef HAS_MARK
          vec2 uv = vLocal.xy / 1.2;
          if (vLocal.z < 0.) uv.x *= -1.;
          if (max(abs(uv.x),abs(uv.y)) < .5) {
            c = mix(c, vec3(.91 + .08*key), texture2D(icon, uv + .5).a);
          }
        #endif
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

function solid(shape: Shape, material: ShaderMaterial, depth = .21, bevel = .035) {
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelSegments: 4, bevelSize: bevel, bevelThickness: bevel, curveSegments: 16,
  });
  geometry.translate(0, 0, -depth / 2);
  return new Mesh(geometry, material);
}

function outline(points: number[][]) {
  return new Shape(points.map(([x, y]) => new Vector2(x, y)));
}

function react() {
  const atom = new Group();
  const red = enamel("red");
  const orbit = new CatmullRomCurve3(Array.from({ length: 52 }, (_, i) => {
    const t = i * Math.PI * 2 / 52;
    return new Vector3(1.06 * Math.cos(t), .392 * Math.sin(t), .09 * Math.sin(3 * t));
  }), true);
  const ring = new TubeGeometry(orbit, 100, .072, 14, true);
  for (let i = 0; i < 3; i++) {
    const band = new Mesh(ring, red);
    band.rotation.z = i * Math.PI / 3;
    atom.add(band);
  }
  atom.add(new Mesh(new SphereGeometry(.221, 32, 22), red));
  return atom;
}

function three() {
  // A triangular lattice cut through a single solid sheet.
  const a = new Vector2(-.97, .97);
  const u = new Vector2(1.94, -.56).multiplyScalar(.25);
  const v = new Vector2(.49, -1.94).multiplyScalar(.25);
  const point = (x: number, y: number) => a.clone().addScaledVector(u, x).addScaledVector(v, y);
  const shape = new Shape([a, point(4, 0), point(0, 4)]);
  function punch(points: Vector2[]) {
    const center = points.reduce((sum, p) => sum.add(p), new Vector2()).divideScalar(3);
    shape.holes.push(new Path(points.map(p => p.lerp(center, .22))));
  }
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4 - y; x++) {
      punch([point(x, y), point(x, y + 1), point(x + 1, y)]);
      if (x + y < 3) punch([point(x + 1, y), point(x, y + 1), point(x + 1, y + 1)]);
    }
  }
  return solid(shape, enamel("wine"), .14, .011);
}

function leaf() {
  const group = new Group();
  for (const side of [-1, 1]) {
    const blade = new Shape();
    blade.moveTo(0, 1.13);
    blade.bezierCurveTo(.07 * side, .83, .49 * side, .65, .49 * side, .01);
    blade.bezierCurveTo(.49 * side, -.4, .26 * side, -.67, 0, -.84);
    blade.lineTo(0, 1.13);
    const half = solid(blade, enamel(side < 0 ? "red" : "wine"), .1, .022);
    half.rotation.y = side * .31;
    group.add(half);
  }
  const stem = solid(outline([[-.012, .43], [-.025, -1.08], [.025, -1.08], [.018, -.5]]), enamel("graphite"), .03, .007);
  stem.position.z = .078;
  group.add(stem);
  group.rotation.z = -.15;
  return group;
}

function excel() {
  const sheet = new Group();
  const panels: Finish[] = ["red", "wine", "wine", "graphite"];
  panels.forEach((finish, index) => {
    const panel = new Mesh(new RoundedBoxGeometry(.724, .815, .22, 3, .06), enamel(finish));
    panel.position.set(index % 2 ? .57 : -.18, index < 2 ? .418 : -.418, -.1);
    sheet.add(panel);
  });
  const tile = new Mesh(new RoundedBoxGeometry(1.1, 1.1, .27, 4, .09), enamel("graphite"));
  tile.position.set(-.43, 0, .11);
  const x = solid(outline([
    [-.32, .35], [-.13, .35], [0, .095], [.13, .35], [.31, .35], [.098, .01],
    [.32, -.35], [.13, -.35], [0, -.087], [-.13, -.35], [-.32, -.35], [-.098, 0],
  ]), enamel("pearl"), .04, .008);
  x.position.set(-.43, 0, .254);
  sheet.add(tile, x);
  return sheet;
}

function capCut() {
  const ribbon = new Group();
  const black = enamel("graphite");
  // The two folded bands pass over and under one another.
  for (const side of [-1, 1]) {
    const fold = new Shape();
    fold.moveTo(-1, .30);
    fold.lineTo(-1, .59);
    fold.quadraticCurveTo(-1, .76, -.83, .76);
    fold.lineTo(.43, .76);
    fold.quadraticCurveTo(.61, .76, .61, .56);
    fold.lineTo(.61, .5);
    fold.lineTo(-.74, .5);
    fold.lineTo(1, -.47);
    fold.lineTo(1, -.76);
    const band = solid(fold, black, .15, .02);
    band.scale.y = side;
    band.position.z = side * .084;
    ribbon.add(band);
  }
  return ribbon;
}

function makeModel(name: Tool) {
  switch (name) {
    case "React": return react();
    case "Excel": return excel();
    case "CapCut": return capCut();
    case "Three.js": return three();
    case "MongoDB": return leaf();
    case "Vercel": return solid(outline([[-1, -.745], [1, -.745], [0, .95]]), enamel("graphite"));
    default: {
      const finish = (["wine", "graphite", "red"] as const)[Object.keys(marks).indexOf(name) % 3];
      return new Mesh(new RoundedBoxGeometry(1.66, 1.66, .4, 5, .26), enamel(finish, name));
    }
  }
}

function monogram() {
  const letter = new Shape();
  letter.moveTo(0, 0);
  letter.lineTo(.39, 0);
  letter.bezierCurveTo(1.12, 0, 1.12, 1, .39, 1);
  letter.lineTo(0, 1);
  const hole = new Path();
  hole.moveTo(.27, .24);
  hole.lineTo(.27, .76);
  hole.lineTo(.4, .76);
  hole.bezierCurveTo(.75, .76, .75, .24, .4, .24);
  letter.holes.push(hole);
  const white = enamel("pearl");
  const d = solid(letter, white, .17, .012);
  d.position.set(-.87, -.5, 0);
  const i = new Mesh(new RoundedBoxGeometry(.27, 1.02, .2, 3, .015), white);
  i.position.x = .29;
  const dot = new Mesh(new SphereGeometry(.164, 28, 20), enamel("red"));
  dot.position.set(.69, -.35, .02);
  const logo = new Group();
  logo.add(d, i, dot);
  return logo;
}

// The intro and toolkit use the same models, with separate short-lived render resources.
export function logoScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(30, 1, .1, 65);
  camera.position.z = 10;
  const scene = new Scene();
  const shadows = new Map<Tool, Mesh>();
  function shadow(tool: Tool) {
    let floor = shadows.get(tool);
    if (!floor) {
      floor = new Mesh(new PlaneGeometry(), new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }`,
        fragmentShader: `
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - .5;
            gl_FragColor = vec4(.12, .015, .043, .21 * exp(-dot(p,p)*21.));
          }`,
      }));
      scene.add(floor);
      shadows.set(tool, floor);
    }
    return floor;
  }
  function hideAll() {
    scene.children.forEach(child => { child.visible = false; });
  }
  function signature() {
    const logo = monogram();
    scene.add(logo);
    return logo;
  }
  const models = new Map<Tool, Group>();
  function model(tool: Tool) {
    let group = models.get(tool);
    if (!group) {
      group = new Group();
      group.add(makeModel(tool));
      scene.add(group);
      models.set(tool, group);
    }
    return group;
  }

  function resize(height: number) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(1450000 / (w * h)));
    renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
    camera.aspect = w / h;
    camera.fov = 360 / Math.PI * Math.atan(height / (2 * camera.position.z));
    camera.updateProjectionMatrix();
  }

  function dispose() {
    const materials = new Set<ShaderMaterial>();
    scene.traverse(child => {
      if (child instanceof Mesh) {
        child.geometry.dispose();
        materials.add(child.material);
      }
    });
    materials.forEach(material => {
      material.uniforms.icon?.value?.dispose();
      material.dispose();
    });
    renderer.dispose();
  }
  return { model, signature, shadow, hideAll, resize, dispose, draw: () => renderer.render(scene, camera) };
}

export type LogoScene = NonNullable<ReturnType<typeof logoScene>>;

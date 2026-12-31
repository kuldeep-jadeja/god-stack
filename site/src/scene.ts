import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, DirectionalLight,
  Float32BufferAttribute, Group, HemisphereLight, LatheGeometry, type Material, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Raycaster, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace,
  Vector2, WebGLRenderer,
} from 'three';

// A fluted Doric column in real time. Each [data-pose] element on the page names a pose; the one
// nearest the middle of the screen sets it, and everything eases towards it.
// This file never touches the page, because it normally runs in a worker. stage.ts is the page's side.

/** What the scene needs to know about the page, in CSS pixels from the top of the document. */
export interface View {
  width: number;
  height: number;
  density: number;
  scroll: number;
  /** The reader asked for reduced motion. */
  still: boolean;
  marks: { at: number; pose: string }[];
  /** The solid part of the page. Nothing is drawn while it covers the screen. */
  land: { top: number; bottom: number };
}
export type Change = Partial<View> & { pointer?: { x: number; y: number; dx: number } };
/** `warm` runs from 0 at noon to 1 at dusk. `ready` comes once, with the first frame. */
export type News = { warm: number } | { ready: true };
type Canvas = HTMLCanvasElement | OffscreenCanvas;

const DRUMS = 5;
const REVIEW = 3; // the gilded drum
const DRUM_HEIGHT = 0.96;
const DRUM_GAP = 0.012;

const REST = { y: 2.2, look: 2.75, dist: 13.2, spread: 0, crook: 0, rot: 0.35, side: 0.23, warm: 0, lift: 0 };
type Shape = typeof REST;
/** `out` is the drum pulled towards the reader, or -1 for none. */
type Pose = Shape & { out: number };
const SHAPE_KEYS = Object.keys(REST) as (keyof Shape)[];

const POSES: Record<string, Partial<Pose>> = {
  hero: {},
  crook0: { crook: 0.35, dist: 13.5, rot: 0.8 },
  crook1: { crook: 0.75, dist: 12.5, rot: 1.1 },
  crook2: { crook: 1, dist: 12, rot: 1.4 },
  crook3: { crook: 1.25, dist: 12.5, rot: 1.7, y: 3 },
  open: { spread: 0.42, dist: 17, look: 3.4, y: 4.6, rot: 2.4, lift: 0.5 },
  end: { warm: 1, dist: 13, rot: 6.6, y: 0.9, look: 2.9 },
};
for (let i = 0; i < DRUMS; i++)
  POSES[`phase${i}`] = { spread: 0.34, dist: 7.6, look: 0.55 + i * 1.3, y: 1.7 + i * 1.3, out: i, rot: 3 + i * 0.6, lift: 0.4 };

/** How far each drum slides and tilts when the column is crooked. */
const CROOK = [[0.05, 0.02], [-0.2, -0.05], [0.26, 0.07], [-0.3, -0.09], [0.24, 0.1]];

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

function noise(n: number) {
  const grid = Array.from({ length: n * n }, Math.random);
  const at = (i: number, j: number) => grid[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

function marble(size = 512) {
  const value = noise(64);
  const el = typeof document === 'undefined' ? new OffscreenCanvas(size, size) : Object.assign(document.createElement('canvas'), { width: size, height: size });
  const ctx = el.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let f = 0, a = 0.5, u = (x / size) * 4, v = (y / size) * 4;
    for (let octave = 0; octave < 5; octave++) { f += a * value(u, v); u *= 2; v *= 2; a *= 0.5; }
    const vein = (1 - Math.abs(Math.sin(((x + y) / size) * 6.283 + f * 6))) ** 9;
    const light = 250 - vein * 40 - f * 12, i = (y * size + x) * 4;
    img.data[i] = light - 2; img.data[i + 1] = light; img.data[i + 2] = light + 4; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const texture = new CanvasTexture(el);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Twenty concave flutes that meet in sharp edges, as on a Doric shaft. */
function drumGeometry(r0: number, r1: number, h: number) {
  const F = 20, S = 10, bevel = 0.035, depth = 0.085;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const rows = [[0, r0 - bevel], [bevel, r0], [h - bevel, r1], [h, r1 - bevel]];
  const at = (f: number, s: number, r: number) => {
    const u = s / S, th = ((f + u) / F) * Math.PI * 2, rr = r - depth * (1 - (2 * u - 1) ** 2);
    return [Math.cos(th) * rr, Math.sin(th) * rr];
  };
  for (let f = 0; f < F; f++) for (let k = 0; k < rows.length - 1; k++) {
    const b = pos.length / 3;
    for (const [y, r] of [rows[k], rows[k + 1]]) for (let s = 0; s <= S; s++) {
      const [x, z] = at(f, s, r);
      pos.push(x, y, z);
      uv.push(((f + s / S) / F) * 2, y * 0.35 + r0);
    }
    for (let s = 0; s < S; s++) idx.push(b + s, b + S + 1 + s, b + s + 1, b + s + 1, b + S + 1 + s, b + S + 2 + s);
  }
  for (const [y, r, up] of [[0, r0 - bevel, 0], [h, r1 - bevel, 1]]) {
    const b = pos.length / 3, n = F * (S + 1);
    pos.push(0, y, 0);
    uv.push(0.5, 0.5);
    for (let f = 0; f < F; f++) for (let s = 0; s <= S; s++) {
      const [x, z] = at(f, s, r);
      pos.push(x, y, z);
      uv.push(0.5 + x * 0.4, 0.5 + z * 0.4);
    }
    for (let i = 1; i < n; i++) up ? idx.push(b, b + i + 1, b + i) : idx.push(b, b + i, b + i + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** What the gold and the marble reflect: a blue sky over a pale terrace with a bright sun patch. */
function surroundings(renderer: WebGLRenderer) {
  const env = new Scene();
  const dome = new Mesh(
    new SphereGeometry(10, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;void main(){
        vec3 s=mix(vec3(.55,.72,1.),vec3(.1,.25,.8),clamp(p.y*1.4,0.,1.));
        vec3 c=mix(vec3(.75,.74,.72),s,smoothstep(-.06,.06,p.y));
        c+=vec3(9.,8.,6.2)*smoothstep(.93,.985,dot(p,normalize(vec3(-.6,.65,.55))));
        gl_FragColor=vec4(c,1.);}`,
    }),
  );
  env.add(dome);
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(env, 0.02);
  generator.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  return texture;
}

/** Draws the column on `canvas` and returns the function that tells it what changed. Without WebGL it draws nothing and the page keeps its sky. */
export function createScene(canvas: Canvas, tell: (news: News) => void): (change: Change) => void {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return () => {};
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.1, 100);
  scene.environment = surroundings(renderer);
  scene.environmentIntensity = 0.5;
  const sun = new DirectionalLight('#fff3dc', 3.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8, bottom: -5, near: 1, far: 30 });
  sun.target.position.y = 2;
  scene.add(new HemisphereLight('#86aaff', '#4d78e8', 0.55), sun, sun.target);

  const stone = new MeshStandardMaterial({ map: marble(), roughness: 0.55 });
  const gold = new MeshStandardMaterial({ color: '#ffc13d', metalness: 1, roughness: 0.3, envMapIntensity: 3.4, emissive: '#7a3d00', emissiveIntensity: 0.32 });
  const root = new Group(), cap = new Group();
  scene.add(root);
  const add = (geometry: BufferGeometry, material: Material, y: number, to: Group) => {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.y = y;
    to.add(mesh);
    return mesh;
  };

  const drums = Array.from({ length: DRUMS }, (_, i) => {
    const group = new Group();
    const mesh = add(drumGeometry(1 - i * 0.032, 1 - (i + 1) * 0.032, DRUM_HEIGHT), i === REVIEW ? gold : stone, 0, group);
    root.add(group);
    return { group, mesh, spin: 0, turn: i * 0.7 };
  });
  root.add(cap);
  const profile = [[0.8, 0], [0.83, 0.03], [0.82, 0.06], [0.85, 0.08], [0.84, 0.11], [0.93, 0.17], [1.06, 0.26], [1.16, 0.36], [1.19, 0.43], [1.15, 0.47], [0, 0.47]];
  add(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 96), stone, 0, cap);
  add(new BoxGeometry(2.5, 0.32, 2.5), stone, 0.63, cap);
  let floor = 0;
  for (const [r, h] of [[1.45, 0.2], [1.8, 0.2], [2.2, 0.22]]) {
    add(new CylinderGeometry(r, r, h, 128), stone, floor - h / 2, root);
    floor -= h;
  }

  const view: View = { width: 0, height: 0, density: 1, scroll: 0, still: false, marks: [], land: { top: 0, bottom: 0 } };
  let marks: { at: number; pose: Pose }[] = [];
  let small = false, frame = 0, last = 0, warm = 0, ready = false;
  let now: { shape: Shape; out: number[]; mx: number; my: number; shift: number } | null = null;
  const pointer = new Vector2();

  /** The pose for this scroll position: it holds near each mark and eases between them. */
  function target() {
    const { scroll, height, still } = view, mid = scroll + height / 2;
    const next = marks.findIndex((m) => m.at > mid);
    const b = next < 0 ? marks.length - 1 : next, a = next < 0 ? b : Math.max(0, next - 1);
    const A = marks[a], B = marks[b];
    const t = a === b ? 0 : smooth(clamp(((mid - A.at) / (B.at - A.at) - 0.2) / 0.6, 0, 1));
    const shape = { ...REST };
    for (const k of SHAPE_KEYS) shape[k] = A.pose[k] + (B.pose[k] - A.pose[k]) * t;
    const out = drums.map((_, d) => (A.pose.out === d ? 1 - t : 0) + (B.pose.out === d ? t : 0));
    // The column keeps to the right of the words, or above and below them on a phone.
    const shift = !small ? 0 : scroll < height * 0.8 ? -0.44 : shape.warm > 0.5 ? -0.42 : 0.16;
    return { shape, out, mx: still ? 0 : pointer.x, my: still ? 0 : pointer.y, shift };
  }

  function tick(time: number) {
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    const to = target();
    let busy = false;
    if (!now) now = { ...to, mx: 0, my: 0 };
    else if (view.still) now = to;
    const ease = 1 - Math.exp(-5 * dt);
    const step = (from: number, goal: number) => {
      if (Math.abs(goal - from) <= 0.0008) return goal;
      busy = true;
      return from + (goal - from) * ease;
    };
    for (const k of SHAPE_KEYS) now.shape[k] = step(now.shape[k], to.shape[k]);
    now.out = now.out.map((v, i) => step(v, to.out[i]));
    now.mx = step(now.mx, to.mx);
    now.my = step(now.my, to.my);
    now.shift = step(now.shift, to.shift);
    const { shape, out, mx, my, shift } = now;

    root.rotation.y = shape.rot * 0.35 + mx * 0.22;
    drums.forEach((d, i) => {
      if (Math.abs(d.spin) > 0.002) { d.turn += d.spin * dt; d.spin *= Math.exp(-1.7 * dt); busy = true; }
      const [slide, tilt] = CROOK[i];
      // At rest the gilded drum sits a little out of line.
      const proud = i === REVIEW && !small ? 0.1 * (1 - out[i]) * (1 - Math.min(1, shape.spread * 3)) * (1 - shape.crook * 0.8) : 0;
      d.group.position.set(slide * shape.crook + proud, i * (DRUM_HEIGHT + DRUM_GAP) + shape.spread * i + Math.max(0, shape.crook - 0.6) * i * 0.03, out[i] * 0.35);
      d.group.rotation.set(0, d.turn + out[i] * 1.4, tilt * shape.crook);
    });
    cap.position.set(0.14 * shape.crook, DRUMS * (DRUM_HEIGHT + DRUM_GAP + shape.spread) + shape.lift, 0);
    cap.rotation.z = -0.07 * shape.crook;

    const dist = shape.dist * (small ? 1.42 : Math.max(1, 1.35 / camera.aspect));
    camera.position.set(Math.sin(mx * 0.08) * dist, shape.y + my * 0.5, dist);
    camera.lookAt(0, shape.look, 0);
    const { width, height, scroll, land } = view;
    camera.setViewOffset(width, height, small ? 0 : -shape.side * width, shift * height, width, height);
    sun.color.setRGB(1, 0.95 - shape.warm * 0.24, 0.86 - shape.warm * 0.42);
    sun.position.set(-6 - shape.warm * 3, 9 - shape.warm * 4.5, 7);
    if (shape.warm !== warm) tell({ warm: (warm = shape.warm) });

    const covered = land.top <= scroll && land.bottom >= scroll + height;
    if (!covered) renderer.render(scene, camera);
    if (!ready) tell({ ready: (ready = true) });
    frame = busy && !covered ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  // Moving across a drum spins it, like a hand on a potter's wheel.
  const ray = new Raycaster(), meshes = drums.map((d) => d.mesh);
  function point({ x, y, dx }: { x: number; y: number; dx: number }) {
    pointer.set((x / view.width) * 2 - 1, 1 - (y / view.height) * 2);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(meshes)[0];
    const drum = hit && !view.still && drums.find((d) => d.mesh === hit.object);
    if (drum) drum.spin = clamp(drum.spin + dx * 0.035, -5, 5);
  }

  return ({ pointer: moved, ...change }) => {
    Object.assign(view, change);
    if (change.marks) marks = change.marks.map(({ at, pose }) => ({ at, pose: { ...REST, out: -1, ...POSES[pose] } }));
    if (change.width) {
      small = view.width <= 860;
      renderer.setPixelRatio(view.density);
      renderer.setSize(view.width, view.height, false);
      camera.aspect = view.width / view.height;
    }
    if (moved) point(moved);
    wake();
  };
}

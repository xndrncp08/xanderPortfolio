import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Bake repeated fins, contacts and components into one draw per surface finish and layer.
function batch(layer: THREE.Group) {
  const surfaces = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const part of [...layer.children] as THREE.Mesh[]) {
    part.updateMatrix();
    const geometry = part.geometry.index
      ? part.geometry.toNonIndexed()
      : part.geometry.clone();
    geometry.applyMatrix4(part.matrix);
    const material = part.material as THREE.Material;
    if (!surfaces.has(material)) surfaces.set(material, []);
    surfaces.get(material)!.push(geometry);
    part.geometry.dispose();
    layer.remove(part);
  }
  for (const [material, parts] of surfaces) {
    const geometry = mergeGeometries(parts);
    if (!geometry)
      throw new Error("Incompatible geometry in signal core layer");
    layer.add(new THREE.Mesh(geometry, material));
    parts.forEach((p) => p.dispose());
  }
}

function buildModule() {
  const root = new THREE.Group();
  const layers = Array.from({ length: 4 }, () => new THREE.Group());
  root.add(...layers);
  const [base, board, die, lid] = layers;
  const metal = (color: number, metalness = 0.72, roughness = 0.3) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const silver = metal(0xd3d9ec, 0.9, 0.23),
    edge = metal(0x646b7a),
    dark = metal(0x22262e);
  const black = metal(0x0c1018, 0.35),
    gold = metal(0xe1ad75, 0.83, 0.24),
    blue = metal(0x234bff, 0.62, 0.19);
  const copper = metal(0xc77a43, 0.91, 0.23);
  const silicon = new THREE.MeshPhysicalMaterial({
    color: 0x223a76,
    metalness: 0.68,
    roughness: 0.16,
    clearcoat: 0.85,
    iridescence: 0.45,
    iridescenceIOR: 1.45,
  });
  const pcb = metal(0x123b43, 0.48),
    trace = metal(0xa6bfc1, 0.57);
  const led = new THREE.MeshBasicMaterial({ color: 0x779bff });
  function place(
    layer: THREE.Group,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotation = 0,
  ) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    layer.add(mesh);
  }
  function box(
    layer: THREE.Group,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    bevel = 0,
    rotation = 0,
  ) {
    place(
      layer,
      bevel
        ? new RoundedBoxGeometry(w, h, d, 2, bevel)
        : new THREE.BoxGeometry(w, h, d),
      mat,
      x,
      y,
      z,
      rotation,
    );
  }
  function disc(
    layer: THREE.Group,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    place(layer, new THREE.CylinderGeometry(r, r, h, 24), mat, x, y, z);
  }
  // Socket and two combs of gold-plated contacts.
  box(base, dark, 0, 0, 0, 3.06, 0.16, 2.64, 0.055);
  box(base, edge, 0, 0.105, 0, 2.9, 0.075, 2.48, 0.025);
  box(base, black, 0, 0.16, 0, 2.7, 0.06, 2.24, 0.025);
  box(base, edge, 0, 0.2, 0, 2.19, 0.035, 1.68, 0.035);
  box(base, black, 0, 0.225, 0, 1.98, 0.027, 1.47, 0.022);
  for (let x = -7; x <= 7; x++)
    for (let z = -4; z <= 4; z++) {
      box(base, gold, x * 0.125, 0.245, z * 0.15, 0.032, 0.014, 0.052);
    }
  for (let i = -14; i <= 14; i++)
    for (const side of [-1, 1]) {
      box(base, gold, i * 0.087, -0.08, 1.31 * side, 0.038, 0.15, 0.17);
      box(base, gold, i * 0.087, -0.15, 1.37 * side, 0.038, 0.034, 0.18);
      box(base, gold, 1.53 * side, -0.055, i * 0.076, 0.16, 0.09, 0.036);
    }
  box(board, pcb, 0, 0, 0, 2.97, 0.08, 2.55, 0.026);
  box(board, black, 0, 0.07, 0, 1.23, 0.12, 1.03, 0.04);
  for (let i = 0; i < 15; i++)
    for (const side of [-1, 1]) {
      const x = (i - 7) * 0.103,
        end = 0.77 + (i % 4) * 0.105;
      box(
        board,
        trace,
        x,
        0.045,
        (side * (end + 0.38)) / 2,
        0.013,
        0.006,
        end - 0.38,
      );
      box(board, trace, x + side * 0.07, 0.046, side * end, 0.15, 0.006, 0.013);
      disc(board, gold, x + side * 0.14, 0.049, side * end, 0.027, 0.01);
    }
  for (let i = 0; i < 6; i++)
    for (const side of [-1, 1]) {
      const z = (i - 2.5) * 0.31;
      box(board, black, 1.13 * side, 0.1, z, 0.38, 0.11, 0.18, 0.016);
      for (const end of [-1, 1])
        box(
          board,
          silver,
          (1.13 + 0.16 * end) * side,
          0.1,
          z,
          0.04,
          0.105,
          0.18,
        );
    }
  box(die, edge, 0, 0, 0, 2.58, 0.12, 2.12, 0.04);
  box(die, blue, 0, 0.085, 0, 2.48, 0.1, 2.02, 0.04);
  box(die, black, 0, 0.16, 0, 2.26, 0.075, 1.82, 0.04);
  box(die, copper, 0, 0.22, 0, 1.72, 0.065, 1.32, 0.035);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      box(
        die,
        silicon,
        (col - 1.5) * 0.406,
        0.267,
        (row - 0.5) * 0.613,
        0.39,
        0.03,
        0.59,
        0.01,
      );
    }
  }
  for (let i = -9; i <= 9; i++) {
    box(die, led, i * 0.117, 0.141, 0.965, 0.059, 0.018, 0.037);
    box(die, gold, i * 0.096, 0.201, -0.79, 0.046, 0.01, 0.12);
  }
  box(lid, dark, 0, 0, 0, 3.04, 0.17, 2.62, 0.07);
  box(lid, silver, 0, 0.11, 0, 2.98, 0.115, 2.56, 0.055);
  box(lid, black, -0.24, 0.18, 0, 2.1, 0.06, 2.35, 0.03);
  // A swept fin bank exposes the two copper heat pipes through a milled channel.
  for (let i = 0; i < 26; i++) {
    const x = -1.24 + i * 0.075;
    const crown = 0.23 + 0.2 * Math.sin((Math.PI * i) / 25);
    const cut = 0.25 * Math.sin(i * 0.16 - 1);
    for (const side of [-1, 1]) {
      const end = side * 1.1;
      const start = cut + side * 0.14;
      box(
        lid,
        i % 8 === 0 ? edge : silver,
        x,
        0.2 + crown / 2,
        (end + start) / 2,
        0.047,
        crown,
        Math.abs(end - start),
        0.012,
      );
    }
  }
  for (const offset of [-0.065, 0.065]) {
    const points = Array.from(
      { length: 12 },
      (_, i) =>
        new THREE.Vector3(
          -1.29 + i * 0.181,
          0.29,
          offset + 0.25 * Math.sin(i * 0.36 - 1),
        ),
    );
    const pipe = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      24,
      0.049,
      8,
      false,
    );
    place(lid, pipe, copper, 0, 0, 0);
  }
  box(lid, dark, 1.03, 0.245, 0, 0.63, 0.145, 2.18, 0.04);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      box(
        lid,
        side < 0 ? blue : edge,
        1.03,
        0.32,
        side * (0.55 + i * 0.066),
        0.43,
        0.018,
        0.031,
      );
    for (const x of [-1.36, 1.36]) {
      disc(lid, dark, x, 0.175, side * 1.13, 0.079, 0.02);
      disc(lid, edge, x, 0.19, side * 1.13, 0.054, 0.025);
      box(lid, black, x, 0.204, side * 1.13, 0.072, 0.006, 0.014, 0, 0.6);
      disc(base, copper, x, 0.22, side * 1.13, 0.084, 0.16);
      disc(base, black, x, 0.306, side * 1.13, 0.049, 0.016);
      disc(board, gold, x, 0.047, side * 1.13, 0.064, 0.012);
      disc(board, black, x, 0.057, side * 1.13, 0.034, 0.012);
    }
  }
  const label = document.createElement("canvas");
  label.width = 512;
  label.height = 256;
  const ctx = label.getContext("2d")!;
  ctx.fillStyle = "#262a32";
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#f2f5fb";
  ctx.font = "bold 112px sans-serif";
  ctx.fillText("XR–01", 44, 155);
  ctx.font = "27px monospace";
  ctx.fillText("SIGNAL PROCESSOR", 48, 208);
  const texture = new THREE.CanvasTexture(label);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.45),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
  plate.rotation.order = "YXZ";
  plate.rotation.x = -Math.PI / 2;
  plate.rotation.y = Math.PI / 2;
  plate.position.set(1.03, 0.323, 0);
  layers.forEach(batch);
  lid.add(plate);
  return { root, layers, texture };
}

// The prefiltered RoomEnvironment is baked into a linear RGBA half-float atlas.
export async function loadSignalLighting(signal: AbortSignal) {
  const response = await fetch("/projects/signal-lighting.bin.gz", { signal });
  if (!response.ok || !response.body)
    throw new Error("Signal lighting unavailable");
  const decoded = response.body.pipeThrough(new DecompressionStream("gzip"));
  return new Uint16Array(await new Response(decoded).arrayBuffer());
}

export function createSignalCore(
  canvas: HTMLCanvasElement,
  lightingData: Uint16Array,
) {
  const [width, height] = lightingData;
  if (!width || !height || lightingData.length !== width * height * 4 + 2)
    throw new Error("Invalid signal lighting atlas");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const lighting = new THREE.DataTexture(
    lightingData.subarray(2),
    width,
    height,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
  );
  lighting.mapping = THREE.CubeUVReflectionMapping;
  lighting.colorSpace = THREE.LinearSRGBColorSpace;
  lighting.minFilter = lighting.magFilter = THREE.LinearFilter;
  lighting.needsUpdate = true;
  scene.environment = lighting;
  scene.environmentIntensity = 0.86;
  const key = new THREE.DirectionalLight(0xfff0da, 3.1);
  key.position.set(-3, 7, 2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -3.6,
    right: 3.6,
    top: 3.6,
    bottom: -3.6,
    near: 1,
    far: 16,
  });
  key.shadow.normalBias = 0.012;
  const rim = new THREE.DirectionalLight(0x749fff, 4.2);
  rim.position.set(3, 2, -4);
  const bounce = new THREE.DirectionalLight(0xa6c6ff, 1.35);
  bounce.position.set(-2, -1, 4);
  scene.add(key, rim, bounce);
  const { root, layers, texture } = buildModule();
  root.traverse((part) => {
    if (part instanceof THREE.Mesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  scene.add(root);
  const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 30);
  let angle = 0,
    turn = 0,
    last = 0,
    spread = 1,
    goal = 1,
    frame = 0,
    visible = true,
    inspected = -1,
    closing = false,
    focus = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const raycaster = new THREE.Raycaster();
  function draw(time: number) {
    frame = 0;
    // Ease at the same pace on 60 Hz and 120 Hz screens; a resumed loop starts from one frame.
    const elapsed = time - last > 100 ? 16.7 : time - last;
    last = time;
    if (!visible || document.hidden) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const rect = canvas.getBoundingClientRect();
    const travel = motion.matches
      ? 0
      : THREE.MathUtils.clamp(
          closing ? rect.top / window.innerHeight : (64 - rect.top) / h,
          0,
          1,
        );
    const span = Math.max(closing ? 4.3 : 5.04, (4.85 * h) / w);
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.right = (span * w) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const step = motion.matches ? 1 : 1 - Math.pow(0.84, elapsed / 16.7);
    angle += (turn - angle) * step;
    const targetFocus = !closing && inspected >= 0 ? 1 : 0;
    focus += (targetFocus - focus) * step;
    camera.position.set(
      5.6 - travel * 1.8,
      4.5 + travel * 2.3 + focus * 0.5,
      7.3,
    );
    camera.lookAt(0, 0.1, 0);
    root.rotation.y = closing
      ? 0.42 + travel * 0.35
      : angle - 0.23 + travel * 0.65;
    const targetSpread = closing ? travel * 0.48 : goal * (1 - travel * 0.84);
    spread += (targetSpread - spread) * step;
    layers.forEach((layer, i) => {
      layer.position.y = (i - 1.5) * (0.32 + 0.62 * spread);
      layer.position.x = !closing && i === inspected ? 0.42 * focus : 0;
      layer.rotation.y = (i - 1.5) * spread * (0.028 + travel * 0.09);
    });
    renderer.render(scene, camera);
    if (
      Math.abs(targetSpread - spread) > 0.002 ||
      Math.abs(targetFocus - focus) > 0.002 ||
      Math.abs(turn - angle) > 0.001
    )
      request();
  }
  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  const size = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    request();
  });
  size.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      window.addEventListener("scroll", request, { passive: true });
      request();
    } else {
      window.removeEventListener("scroll", request);
    }
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", request);
  motion.addEventListener("change", request);
  return {
    dock(returning: boolean) {
      closing = returning;
      request();
    },
    pick(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        (2 * (clientX - rect.left)) / rect.width - 1,
        1 - (2 * (clientY - rect.top)) / rect.height,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(layers, true)[0];
      return hit
        ? layers.findIndex((layer) => layer === hit.object.parent)
        : -1;
    },
    inspect(layer: number) {
      inspected = layer;
      request();
    },
    rotate(delta: number) {
      turn += delta;
      request();
    },
    assemble(assembled: boolean) {
      goal = assembled ? 0 : 1;
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      document.removeEventListener("visibilitychange", request);
      motion.removeEventListener("change", request);
      size.disconnect();
      observer.disconnect();
      const materials = new Set<THREE.Material>();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach((m) => m.dispose());
      texture.dispose();
      lighting.dispose();
      key.shadow.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    },
  };
}

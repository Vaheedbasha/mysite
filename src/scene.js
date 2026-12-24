/* The two 3D moments: the hero name and the service objects.
   Both share one studio (light panels reflected in dark metal) and only draw
   frames while they are on screen and something is actually moving. */
import {
  BoxGeometry, CompressedCubeTexture, CylinderGeometry, DataUtils, DirectionalLight, ExtrudeGeometry, Group, HalfFloatType,
  LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, NoToneMapping, PerspectiveCamera, PointLight,
  Path, RGBAFormat, Scene, Shape, TorusGeometry, Vector2, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LETTERS, WORD_WIDTH } from "./letters.js";
import studioUrl from "./studio.webp";

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const ease = (t) => 1 - (1 - t) ** 4;

/* Lets the page scroll and respond between pieces of setup work. */
const breathe = () => new Promise((done) => setTimeout(done, 24));

function createRenderer(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.toneMapping = NoToneMapping;
  return renderer;
}

/* Studio light, reflected by the metal. Calculating it takes over a second on
   some laptops, so tools/bake-studio.js does it once and the result is loaded
   here: one row per blur level (64 to 8 px), one column per cube face. */
const studioPixels = (async () => {
  const blob = await (await fetch(studioUrl)).blob();
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const canvas = Object.assign(document.createElement("canvas"), { width: bitmap.width, height: bitmap.height });
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0);
  const light = Uint16Array.from({ length: 256 }, (_, v) => DataUtils.toHalfFloat((v / 255) ** 2 * 8));
  const read = (x, y, size) => {
    const { data } = ctx.getImageData(x, y, size, size);
    const half = new Uint16Array(data.length);
    for (let i = 0; i < data.length; i++) half[i] = i % 4 === 3 ? 15360 : light[data[i]]; // 15360 is 1.0
    return { data: half, width: size, height: size };
  };
  // The two sharpest levels are for mirrors, which nothing here is.
  const unused = [256, 128].map((size) => ({ data: new Uint16Array(size * size * 4), width: size, height: size }));
  return Array.from({ length: 6 }, (_, face) => {
    let y = 0;
    const mipmaps = [64, 32, 16, 8].map((size) => { y += size; return read(face * size, y - size, size); });
    return { width: 256, height: 256, mipmaps: [...unused, ...mipmaps] };
  });
})();
async function studio() {
  const map = new CompressedCubeTexture(await studioPixels, RGBAFormat, HalfFloatType);
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.isPMREMTexture = true;
  map.isRenderTargetTexture = true; // faces are already the right way round
  map.needsUpdate = true;
  return map;
}

/* Runs step() while visible; step returns true for as long as it needs frames. */
function createLoop(el, step) {
  let frame = 0, visible = false, last = 0;
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    frame = step(dt, now) && visible ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(el);
  return wake;
}

/* ------------------------------- Hero name ------------------------------- */
export async function createHero(hero, canvas, wordmark) {
  const renderer = createRenderer(canvas);
  const scene = new Scene();
  await breathe();
  scene.environment = await studio();
  await breathe();
  const camera = new PerspectiveCamera(24, 1, 10, 9000);
  const material = new MeshStandardMaterial({ color: "#ff9a35", metalness: 0.82, roughness: 0.26, emissive: "#ff4d00", emissiveIntensity: 0.2 });
  const lamp = new PointLight("#ff9f45", 0, 0, 0);
  scene.add(lamp);

  // The scene is measured in CSS pixels, so letters land exactly on the flat ones.
  const word = new Group();
  scene.add(word);
  const letters = [];
  for (const { w, x, outer, holes } of LETTERS) {
    await breathe();
    const shape = new Shape(outer.map(([a, b]) => new Vector2(a - w / 2, b - 50)));
    shape.holes = holes.map((h) => new Path(h.map(([a, b]) => new Vector2(a - w / 2, b - 50))));
    const raw = new ExtrudeGeometry(shape, { depth: 17, bevelSize: 1.1, bevelOffset: -1.1, bevelThickness: 1.4, bevelSegments: 3 });
    raw.translate(0, 0, -17);
    const mesh = new Mesh(toCreasedNormals(raw, 0.2), material);
    mesh.position.set(x + w / 2 - WORD_WIDTH / 2, 0, 0);
    word.add(mesh);
    letters.push(mesh);
  }

  let W = 1, H = 1, scale = 1;
  const resize = () => {
    const h = canvas.getBoundingClientRect();
    const r = wordmark.getBoundingClientRect();
    W = h.width; H = h.height; scale = r.width / WORD_WIDTH;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.updateProjectionMatrix();
    word.scale.setScalar(scale);
    word.position.set(r.left - h.left + r.width / 2 - W / 2, H / 2 - (r.top - h.top + r.height / 2), 0);
    lamp.position.z = 130 * scale;
  };

  // Light position, -1 to 1 on both axes. Rests over the portrait.
  const rest = { x: 0.3, y: 0.3 };
  const target = { ...rest };
  const light = { x: -1.1, y: 0.1 };
  let intro = 0;
  let pointer = false;

  const wake = createLoop(hero, (dt) => {
    intro = Math.min(1, intro + dt / 1.5);
    const k = 1 - Math.exp(-dt * 4.5);
    light.x += (target.x - light.x) * k;
    light.y += (target.y - light.y) * k;

    scene.environmentRotation.set(light.y * 0.22, -light.x * 0.75, 0);
    lamp.position.x = light.x * W * 0.5;
    lamp.position.y = word.position.y + light.y * 60 * scale;
    lamp.intensity = 1.3 * ease(intro);

    let moving = intro < 1 || Math.abs(target.x - light.x) + Math.abs(target.y - light.y) > 0.002;
    const scrolled = clamp(scrollY / innerHeight, 0, 1);
    letters.forEach((mesh, i) => {
      // Letters near the light turn towards it, like someone noticing you.
      const dx = light.x * W * 0.5 - (word.position.x + mesh.position.x * scale);
      const near = pointer && light.y < 1.5 ? Math.exp(-((dx / (120 * scale)) ** 2)) : 0;
      const opening = 1 - ease(clamp(intro * 1.6 - i * 0.1, 0, 1));
      const ry = clamp(dx / (120 * scale), -1, 1) * near * 0.62 + light.x * 0.07;
      const rx = -light.y * near * 0.25 + opening * 1.1 + 0.1 - scrolled * 0.8;
      mesh.rotation.y += (ry - mesh.rotation.y) * k * 1.4;
      mesh.rotation.x += (rx - mesh.rotation.x) * (intro < 1 ? 1 : k * 1.8);
      mesh.position.z = near * 10;
      moving ||= Math.abs(ry - mesh.rotation.y) + Math.abs(rx - mesh.rotation.x) > 0.002;
    });

    hero.style.setProperty("--lx", light.x.toFixed(3));
    hero.style.setProperty("--ly", light.y.toFixed(3));
    renderer.render(scene, camera);
    return moving;
  });

  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer = true;
    target.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.3, 1.3);
    target.y = clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1.6);
    wake();
  };
  const release = () => { pointer = false; Object.assign(target, rest); wake(); };
  hero.addEventListener("pointermove", aim, { passive: true });
  hero.addEventListener("pointerdown", aim, { passive: true });
  hero.addEventListener("pointerleave", release);
  hero.addEventListener("pointercancel", release);
  addEventListener("scroll", wake, { passive: true });
  resize();
  await renderer.compileAsync(scene, camera);
  await breathe();
  new ResizeObserver(() => { resize(); renderer.render(scene, camera); wake(); }).observe(canvas);
  canvas.addEventListener("webglcontextlost", () => hero.classList.remove("is-3d"));
  canvas.addEventListener("webglcontextrestored", () => { hero.classList.add("is-3d"); wake(); });
  hero.classList.add("is-3d");
  wake();
}

/* ----------------------------- Service object ---------------------------- */
function buildObjects() {
  const metal = new MeshStandardMaterial({ color: "#a3978a", metalness: 1, roughness: 0.3 });
  const dark = new MeshStandardMaterial({ color: "#1c1a1b", metalness: 0.4, roughness: 0.45 });
  const pale = new MeshStandardMaterial({ color: "#e9e1d6", metalness: 0, roughness: 0.6 });
  const amber = new MeshStandardMaterial({ color: "#ff8a14", emissive: "#ff6a00", emissiveIntensity: 0.12, roughness: 0.45 });
  const add = (group, geometry, material, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const slab = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, r);

  const site = new Group();
  add(site, slab(3.3, 2.2, 0.16, 0.08), metal);
  add(site, slab(3.1, 2, 0.06, 0.03), dark, 0, 0, 0.08);
  add(site, slab(1.3, 0.22, 0.08, 0.04), pale, -0.72, 0.52, 0.16);
  add(site, slab(0.95, 0.1, 0.06, 0.03), metal, -0.9, 0.2, 0.15);
  add(site, slab(0.7, 0.24, 0.12, 0.05), amber, -1.02, -0.14, 0.2);
  add(site, slab(1.1, 1, 0.1, 0.05), metal, 0.8, 0.2, 0.2);
  for (const x of [-1, 0, 1]) add(site, slab(0.85, 0.36, 0.08, 0.04), metal, x, -0.68, 0.15);

  const data = new Group();
  [0.85, 0, -0.85].forEach((y, i) => {
    add(data, new CylinderGeometry(1.15, 1.15, 0.6, 72), metal, 0, y);
    add(data, new CylinderGeometry(1.17, 1.17, 0.07, 72), i === 1 ? amber : dark, 0, y);
  });

  const phone = new Group();
  add(phone, slab(1.5, 2.9, 0.2, 0.1), metal);
  add(phone, slab(1.36, 2.74, 0.04, 0.02), dark, 0, 0, 0.1);
  add(phone, slab(1.1, 0.95, 0.07, 0.03), metal, 0, 0.72, 0.16);
  add(phone, slab(1.1, 0.14, 0.05, 0.02), pale, 0, 0.02, 0.15);
  add(phone, slab(0.75, 0.1, 0.05, 0.02), metal, -0.17, -0.24, 0.15);
  add(phone, slab(1.1, 0.32, 0.14, 0.06), amber, 0, -0.95, 0.22);

  const gauge = new Group();
  const arc = (length, start, tube, material) => {
    const m = add(gauge, new TorusGeometry(1.25, tube, 24, 90, length), material);
    m.rotation.z = start;
  };
  arc(Math.PI * 1.5, -Math.PI / 4, 0.13, metal);
  arc(Math.PI * 1.22, Math.PI * 0.03, 0.17, amber);
  add(gauge, new CylinderGeometry(0.2, 0.2, 0.28, 40), metal).rotation.x = Math.PI / 2;
  const needle = new Group();
  add(needle, new BoxGeometry(0.07, 1, 0.07), pale, 0, 0.45, 0.1);
  needle.rotation.z = -1.35;
  gauge.add(needle);
  gauge.position.y = -0.15;

  return [site, data, phone, gauge].map((g) => {
    const holder = new Group();
    holder.add(g);
    holder.visible = false;
    return holder;
  });
}

/* One canvas over the whole grid draws an object into each card's slot. */
export async function createObjects(canvas, cards) {
  const renderer = createRenderer(canvas);
  renderer.setScissorTest(true);
  const scene = new Scene();
  await breathe();
  scene.environment = await studio();
  await breathe();
  const key = new DirectionalLight("#fff0dd", 1.4);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.z = 8.6;
  const objects = buildObjects();
  scene.add(...objects);
  await breathe();
  await renderer.compileAsync(scene, camera);
  for (const object of objects) { // draw each once now, so the first look is instant
    await breathe();
    object.visible = true;
    renderer.render(scene, camera);
    object.visible = false;
  }

  const rest = { x: 0.24, y: -0.5 };
  const items = cards.map((card, i) => ({
    card, object: objects[i], slot: card.querySelector(".object-slot"),
    rot: { x: rest.x, y: rest.y - 2.6 }, goal: { ...rest }, box: [0, 0, 1, 1],
  }));

  const wake = createLoop(canvas, (dt) => {
    const k = 1 - Math.exp(-dt * 5);
    let moving = false;
    for (const { object, rot, goal, box } of items) {
      rot.x += (goal.x - rot.x) * k;
      rot.y += (goal.y - rot.y) * k;
      moving ||= Math.abs(goal.x - rot.x) + Math.abs(goal.y - rot.y) > 0.002;
      object.rotation.set(rot.x, rot.y, 0);
      object.visible = true;
      renderer.setViewport(...box);
      renderer.setScissor(...box);
      renderer.render(scene, camera);
      object.visible = false;
    }
    return moving;
  });

  const resize = () => {
    // offset* ignores the 3D tilt of the card, so the slot stays put
    const { offsetWidth: w, offsetHeight: h } = canvas;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
    for (const it of items) {
      const x = it.card.offsetLeft + it.slot.offsetLeft, y = it.card.offsetTop + it.slot.offsetTop;
      it.box = [x, h - y - it.slot.offsetHeight, it.slot.offsetWidth, it.slot.offsetHeight];
    }
    wake();
  };
  new ResizeObserver(resize).observe(canvas);

  for (const it of items) {
    it.card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = it.card.getBoundingClientRect();
      it.goal.y = ((e.clientX - r.left) / r.width - 0.5) * 2.2;
      it.goal.x = ((e.clientY - r.top) / r.height - 0.5) * 0.9 + 0.1;
      wake();
    }, { passive: true });
    it.card.addEventListener("pointerleave", () => { Object.assign(it.goal, rest); wake(); });
  }
}

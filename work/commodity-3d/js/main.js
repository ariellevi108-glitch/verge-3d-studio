import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import gsap from "gsap";
import Lenis from "lenis";

import { createFragranceStudioEnv } from "./studioEnv.js";
import { createCommodityBottle, FRAGRANCES, BRAND_DATA } from "./bottleBuilder.js";

// Hydrate page branding dynamically from ?brand= parameter
document.title = `${BRAND_DATA.brandTitle} — Interactive 3D Experience Concept`;
const preBrandEl = document.querySelector(".pre-brand");
if (preBrandEl) preBrandEl.textContent = BRAND_DATA.spacedTitle;
const topBrandEl = document.querySelector(".brand");
if (topBrandEl) topBrandEl.innerHTML = `${BRAND_DATA.brandTitle} <span>3D CONCEPT</span>`;
const heroEyeEl = document.querySelector("#ch-hero .eyebrow");
if (heroEyeEl) heroEyeEl.textContent = BRAND_DATA.eyebrow;
const heroTitleEl = document.querySelector(".hero-title");
if (heroTitleEl) heroTitleEl.innerHTML = `${BRAND_DATA.heroLine1}<br /><em>${BRAND_DATA.heroEm}</em><br />${BRAND_DATA.heroLine2}`;
const heroLeadEl = document.querySelector("#ch-hero .lead");
if (heroLeadEl) heroLeadEl.textContent = BRAND_DATA.lead;
const heroVolStrong = document.querySelectorAll(".hero-stats strong")[1];
if (heroVolStrong) heroVolStrong.textContent = `${BRAND_DATA.volume} • ${BRAND_DATA.price}`;
const fragBtns = Array.from(document.querySelectorAll("#frag-btns .seg-btn"));
const fragKeys = ["one", "two", "three"];
fragBtns.forEach((btn, i) => {
  const k = fragKeys[i];
  btn.dataset.frag = k;
  btn.textContent = FRAGRANCES[k].name;
});

// Synthesized delicate perfume atomizer "psshhh" sound (Web Audio API)
let audioCtx = null;
function playMistSound() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const duration = 0.42;
    const sampleRate = audioCtx.sampleRate;
    const buf = audioCtx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.12));
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 4600;
    filter.Q.value = 0.7;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.24, audioCtx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
  } catch {
    // Safe fallback if audio blocked
  }
}

// =========================================================================
// 1. RENDERER, CUSTOM STUDIO LIGHTFORMERS & POST-PROCESSING
// =========================================================================
const canvas = document.getElementById("webgl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const envRT = createFragranceStudioEnv(renderer);
scene.environment = envRT.texture;
scene.environmentIntensity = 1.15;

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.2, 9.6);

// Sculptural fragrance studio key/rim lighting
const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.6);
keyLight.position.set(6, 7, 6);
scene.add(keyLight);

const backGlow = new THREE.PointLight(0xe6be84, 24, 18, 2);
backGlow.position.set(0, 0.2, -3.4);
scene.add(backGlow);

const coolRim = new THREE.DirectionalLight(0x9dc2ff, 1.1);
coolRim.position.set(-7, 4, -4);
scene.add(coolRim);

// Custom GLSL atmospheric silk aura backdrop
const bgMat = new THREE.ShaderMaterial({
  depthWrite: false,
  uniforms: {
    uTime: { value: 0 },
    uGlowColor: { value: new THREE.Color(FRAGRANCES.one.glowHex) },
    uScroll: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uGlowColor;
    uniform float uScroll;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      float d = distance(uv, vec2(0.5 + sin(uTime * 0.25) * 0.04, 0.48));
      float halo = exp(-d * 3.0);
      vec3 base = mix(vec3(0.025, 0.026, 0.035), vec3(0.055, 0.058, 0.075), uv.y);
      vec3 col = base + uGlowColor * halo * (0.14 + uScroll * 0.06);
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
});
const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(42, 28), bgMat);
bgPlane.position.z = -10;
scene.add(bgPlane);

// MSAA Post-Processing Composer
const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
    type: THREE.HalfFloatType,
    samples: 4,
  }),
);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.16, 0.4, 1.08));
composer.addPass(new OutputPass());

// =========================================================================
// 2. BUILD COMMODITY 3D BOTTLE & SINGLE MASTER TIMELINE
// =========================================================================
const bottle = createCommodityBottle();
const rig = new THREE.Group();
rig.add(bottle.root);
scene.add(rig);

const targetPose = {
  xFactor: 0.95,
  posY: -0.25,
  posZ: 0.0,
  rotX: 0.08,
  rotY: -0.28,
  rotZ: -0.05,
  camZ: 9.6,
  explode: 0.0,
  hotspotAlpha: 0.0,
};
const smoothPose = { ...targetPose, posX: 0 };

const masterTl = gsap.timeline({ paused: true });

// 0.00 -> 0.30: Hero -> Architectural Glass Macro (Bottle sweeps left)
masterTl.to(
  targetPose,
  {
    xFactor: -0.95,
    posY: -0.1,
    posZ: 0.6,
    rotX: 0.18,
    rotY: 0.55,
    rotZ: 0.08,
    camZ: 8.4,
    explode: 0.0,
    hotspotAlpha: 0.0,
    duration: 0.3,
    ease: "power2.inOut",
  },
  0.0,
);

// 0.30 -> 0.62: Exploded Atomizer Center Stage (Magnetic Cap Lifts Off!)
masterTl.to(
  targetPose,
  {
    xFactor: 0.0,
    posY: -0.65,
    posZ: -0.1,
    rotX: 0.14,
    rotY: -0.42,
    rotZ: 0.0,
    camZ: 10.6,
    explode: 1.0,
    hotspotAlpha: 1.0,
    duration: 0.32,
    ease: "power2.inOut",
  },
  0.3,
);

// 0.62 -> 1.00: Scent Space Studio Configurator (Reassemble & Frame Left)
masterTl.to(
  targetPose,
  {
    xFactor: -0.92,
    posY: -0.25,
    posZ: 0.0,
    rotX: 0.06,
    rotY: 0.18,
    rotZ: 0.0,
    camZ: 9.8,
    explode: 0.0,
    hotspotAlpha: 0.0,
    duration: 0.38,
    ease: "power2.inOut",
  },
  0.62,
);

// =========================================================================
// 3. LENIS SMOOTH SCROLL, SIDE DOTS & INTERACTIVE 360° ORBIT
// =========================================================================
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
let scrollTarget = 0;
let scrollCurrent = 0;

function readScroll() {
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return THREE.MathUtils.clamp(window.scrollY / maxS, 0, 1);
}

lenis.on("scroll", () => {
  scrollTarget = readScroll();
});
window.addEventListener("scroll", () => {
  scrollTarget = readScroll();
}, { passive: true });

function goTo(sel) {
  const el = document.querySelector(sel);
  if (el) lenis.scrollTo(el, { duration: 1.3 });
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    goTo(a.getAttribute("href"));
  });
});

const sideDots = Array.from(document.querySelectorAll(".side-dot"));
sideDots.forEach((d) => d.addEventListener("click", () => goTo(d.dataset.target)));

const CHAPTERS = [
  { el: document.getElementById("ch-hero"), num: "01", label: "SCENT SPACE™", drag: false },
  { el: document.getElementById("ch-craft"), num: "02", label: "ARCHITECTURAL GLASS", drag: false },
  { el: document.getElementById("ch-explode"), num: "03", label: "ATOMIZER", drag: false },
  { el: document.getElementById("ch-studio"), num: "04", label: "LIVE STUDIO", drag: true },
];
const chNum = document.getElementById("ch-num");
const chLabel = document.getElementById("ch-label");
const dragHint = document.getElementById("drag-hint");
let activeChapter = 0;

// Drag Orbit state
let isDragging = false;
let lastX = 0;
let lastY = 0;
let targetOrbitY = 0;
let targetOrbitX = 0;
let orbitY = 0;
let orbitX = 0;
let mouseX = 0.5;
let mouseY = 0.5;
let smoothMX = 0.5;
let smoothMY = 0.5;

window.addEventListener("pointermove", (e) => {
  mouseX = e.clientX / window.innerWidth;
  mouseY = e.clientY / window.innerHeight;
  if (isDragging) {
    targetOrbitY += (e.clientX - lastX) * 0.0085;
    targetOrbitX = THREE.MathUtils.clamp(targetOrbitX + (e.clientY - lastY) * 0.0055, -0.85, 0.85);
    lastX = e.clientX;
    lastY = e.clientY;
  }
});

canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  isDragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
window.addEventListener("pointerup", () => { isDragging = false; });
window.addEventListener("pointercancel", () => { isDragging = false; });

function updateChapterUI() {
  const mid = window.innerHeight * 0.45;
  let best = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (CHAPTERS[i].el.getBoundingClientRect().top <= mid) best = i;
  }
  if (best !== activeChapter) {
    activeChapter = best;
    chNum.textContent = CHAPTERS[best].num;
    chLabel.textContent = CHAPTERS[best].label;
    dragHint.classList.toggle("visible", CHAPTERS[best].drag);
    sideDots.forEach((d, idx) => d.classList.toggle("active", idx === best));
    if (best !== 3) {
      targetOrbitX = 0;
      targetOrbitY = 0;
    }
  }
}

// =========================================================================
// 4. LIVE FRAGRANCE + SCENT SPACE STUDIO CONTROLS
// =========================================================================
let activeFrag = "one";
let activeSpace = "expressive";

const uiTitle = document.getElementById("ui-title");
const uiFamily = document.getElementById("ui-family");
const uiPrice = document.getElementById("ui-price");
const uiRadius = document.getElementById("ui-radius");
const uiNotes = document.getElementById("ui-notes");
const uiDesc = document.getElementById("ui-desc");

function syncEditionUI() {
  const res = bottle.applyEdition(activeFrag, activeSpace);
  if (!res) return;
  const { frag, space } = res;
  const sym = activeSpace === "expressive" ? "" : space.symbol;
  uiTitle.textContent = `${frag.name}${sym} — ${space.label}`;
  uiFamily.textContent = frag.family;
  uiPrice.textContent = `${BRAND_DATA.price} • ${BRAND_DATA.volume}`;
  uiRadius.textContent = space.radius;
  uiDesc.textContent = space.desc;
  uiNotes.innerHTML = space.notes.map((n) => `<span>${n}</span>`).join("");

  bgMat.uniforms.uGlowColor.value.setHex(frag.glowHex);
  backGlow.color.setHex(frag.glowHex);
}

document.querySelectorAll("#frag-btns .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFrag = btn.dataset.frag;
    document.querySelectorAll("#frag-btns .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
    syncEditionUI();
  });
});

document.querySelectorAll("#space-btns .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeSpace = btn.dataset.space;
    document.querySelectorAll("#space-btns .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
    syncEditionUI();
  });
});

document.getElementById("spray-btn").addEventListener("click", () => {
  bottle.triggerSpray();
  playMistSound();
});

document.getElementById("reset-btn").addEventListener("click", () => {
  targetOrbitX = 0;
  targetOrbitY = 0;
});

syncEditionUI();

// =========================================================================
// 5. HOTSPOTS & RENDER LOOP
// =========================================================================
const hsLayer = document.getElementById("hotspots-layer");
const hsEls = {
  cap: document.getElementById("hs-cap"),
  atomizer: document.getElementById("hs-atomizer"),
  liquid: document.getElementById("hs-liquid"),
};
const projVec = new THREE.Vector3();

function updateHotspots(alpha) {
  const show = alpha > 0.45 && window.innerWidth >= 920;
  hsLayer.classList.toggle("visible", show);
  if (!show) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  Object.entries(hsEls).forEach(([k, el]) => {
    const anchor = bottle.anchors[k];
    if (!anchor || !el) return;
    anchor.getWorldPosition(projVec);
    projVec.project(camera);
    const x = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * w, 140, w - 140);
    const y = THREE.MathUtils.clamp((-projVec.y * 0.5 + 0.5) * h, 90, h - 90);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  });
}

const progressEl = document.getElementById("scroll-progress");
const preloaderEl = document.getElementById("preloader");
const timer = new THREE.Timer();
timer.connect(document);

window.addEventListener("resize", () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  scrollTarget = readScroll();
});

scrollTarget = readScroll();
scrollCurrent = scrollTarget;
masterTl.progress(scrollCurrent);
Object.assign(smoothPose, targetPose);
smoothPose.posX = window.innerWidth < 920 ? 0 : targetPose.xFactor * Math.min(2.05, window.innerWidth * 0.00145);

let firstFrame = false;

renderer.setAnimationLoop((timeMs) => {
  lenis.raf(timeMs);
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const elapsed = timer.getElapsed();

  scrollCurrent = THREE.MathUtils.damp(scrollCurrent, scrollTarget, 7.5, dt);
  const clamped = THREE.MathUtils.clamp(scrollCurrent, 0, 1);
  progressEl.style.width = `${(clamped * 100).toFixed(2)}%`;
  updateChapterUI();

  masterTl.progress(clamped);

  const mobile = window.innerWidth < 920;
  const maxOff = Math.min(2.05, window.innerWidth * 0.00145);
  const tx = mobile ? 0 : targetPose.xFactor * maxOff;
  const ty = mobile && activeChapter === 3 ? 0.95 : targetPose.posY;
  const tCamZ = mobile ? targetPose.camZ + 2.0 : targetPose.camZ;

  smoothPose.posX = THREE.MathUtils.damp(smoothPose.posX, tx, 8.0, dt);
  smoothPose.posY = THREE.MathUtils.damp(smoothPose.posY, ty, 8.0, dt);
  smoothPose.posZ = THREE.MathUtils.damp(smoothPose.posZ, targetPose.posZ, 8.0, dt);
  smoothPose.rotX = THREE.MathUtils.damp(smoothPose.rotX, targetPose.rotX, 8.0, dt);
  smoothPose.rotY = THREE.MathUtils.damp(smoothPose.rotY, targetPose.rotY, 8.0, dt);
  smoothPose.rotZ = THREE.MathUtils.damp(smoothPose.rotZ, targetPose.rotZ, 8.0, dt);
  smoothPose.camZ = THREE.MathUtils.damp(smoothPose.camZ, tCamZ, 7.0, dt);
  smoothPose.explode = THREE.MathUtils.damp(smoothPose.explode, targetPose.explode, 8.0, dt);
  smoothPose.hotspotAlpha = THREE.MathUtils.damp(smoothPose.hotspotAlpha, targetPose.hotspotAlpha, 8.0, dt);

  smoothMX = THREE.MathUtils.damp(smoothMX, mouseX, 6.0, dt);
  smoothMY = THREE.MathUtils.damp(smoothMY, mouseY, 6.0, dt);
  orbitX = THREE.MathUtils.damp(orbitX, targetOrbitX, 7.5, dt);
  orbitY = THREE.MathUtils.damp(orbitY, targetOrbitY, 7.5, dt);

  bottle.setExplode(smoothPose.explode);
  bottle.update(dt, elapsed);

  const floatY = Math.sin(elapsed * 1.1) * 0.07;
  rig.position.set(smoothPose.posX, smoothPose.posY + floatY, smoothPose.posZ);
  rig.rotation.set(
    smoothPose.rotX + orbitX + (smoothMY - 0.5) * 0.14,
    smoothPose.rotY + orbitY + (smoothMX - 0.5) * 0.24,
    smoothPose.rotZ,
  );

  camera.position.z = smoothPose.camZ;
  camera.lookAt(0, 0.1, 0);

  bgMat.uniforms.uTime.value = elapsed;
  bgMat.uniforms.uScroll.value = clamped;
  updateHotspots(smoothPose.hotspotAlpha);

  composer.render();

  if (!firstFrame) {
    firstFrame = true;
    preloaderEl.classList.add("done");
  }
});

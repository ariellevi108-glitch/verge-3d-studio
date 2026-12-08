import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import gsap from "gsap";
import Lenis from "lenis";

import { createLuxuryStudioEnv } from "./studioEnv.js";
import { createLuxuryWatch, CASE_PRESETS, DIAL_PRESETS, WATCH_BRAND_DATA } from "./watchBuilder.js";
import { createCinematicBackdrop } from "./shaderBg.js";

// Hydrate dynamic brand pitch copy from ?brand= parameter
document.title = `${WATCH_BRAND_DATA.brand} — ${WATCH_BRAND_DATA.calibre} | Interactive 3D Experience`;
const preB = document.querySelector(".preloader-brand");
if (preB) preB.innerHTML = `${WATCH_BRAND_DATA.brand} <span>${WATCH_BRAND_DATA.origin}</span>`;
const logoEl = document.querySelector(".logo");
if (logoEl) logoEl.innerHTML = `${WATCH_BRAND_DATA.brand}<span>${WATCH_BRAND_DATA.origin}</span>`;
const heroEye = document.querySelector("#chapter-hero .mono-eyebrow");
if (heroEye) heroEye.textContent = WATCH_BRAND_DATA.eyebrow;
const heroH1 = document.querySelector(".display-title");
if (heroH1) heroH1.innerHTML = WATCH_BRAND_DATA.heroTitleHtml;
const heroLead = document.querySelector("#chapter-hero .lead");
if (heroLead) heroLead.textContent = WATCH_BRAND_DATA.lead;
const initPrice = document.getElementById("live-price");
if (initPrice) initPrice.textContent = CASE_PRESETS.titanium.price;

// =========================================================================
// 1. RENDERER, CUSTOM BLACK-STUDIO PMREM & MSAA POST-PROCESSING
// =========================================================================
const canvas = document.getElementById("webgl");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();

// Custom Luxury Dark Studio Softbox Lightformers (zero grey room glare!)
const studioEnvRT = createLuxuryStudioEnv(renderer);
scene.environment = studioEnvRT.texture;
scene.environmentIntensity = 1.05;

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);
camera.position.set(0, 0, 9.8);

// Sculptural 3-Point Dark-Studio Lights
const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.5);
keyLight.position.set(7.5, 6.0, 5.0);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7cb2ff, 1.25);
rimLight.position.set(-7.5, 4.0, -5.0);
scene.add(rimLight);

const warmRim = new THREE.PointLight(0xe6b56c, 12, 18, 2);
warmRim.position.set(3.5, -3.5, 4.0);
scene.add(warmRim);

// MSAA HalfFloat Post-Processing Pipeline
const renderTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
  type: THREE.HalfFloatType,
  samples: 4,
});
const composer = new EffectComposer(renderer, renderTarget);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.14, // ultra-clean micro-glow on metallic specular highlights only
  0.36,
  1.12,
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// =========================================================================
// 2. BUILD 3D WATCH & CUSTOM GLSL BACKDROP
// =========================================================================
const backdrop = createCinematicBackdrop(scene);
const watch = createLuxuryWatch();

const watchRig = new THREE.Group();
watchRig.add(watch.root);
scene.add(watchRig);

// =========================================================================
// 3. SINGLE-SOURCE-OF-TRUTH MASTER TIMELINE (ZERO SCROLL JUMP BUGS!)
// =========================================================================
// targetPose is driven deterministically by a single paused GSAP timeline (0 -> 1).
// smoothPose chases targetPose via frame-rate-independent THREE.MathUtils.damp().
// xFactor (-1..+1) dynamically adapts to ANY screen width on live resize!
const targetPose = {
  xFactor: 1.0,
  posY: -0.05,
  posZ: 0.0,
  rotX: 0.2,
  rotY: -0.44,
  rotZ: -0.12,
  camZ: 9.6,
  explode: 0.0,
  hotspotAlpha: 0.0,
};

const smoothPose = { ...targetPose, posX: 0 };

const masterTl = gsap.timeline({ paused: true });

// 0.00 -> 0.24: Chapter 01 Hero -> Chapter 02 Craftsmanship Macro (Watch sweeps left)
masterTl.to(
  targetPose,
  {
    xFactor: -0.98,
    posY: 0.1,
    posZ: 0.72,
    rotX: -0.32,
    rotY: 0.65,
    rotZ: 0.14,
    camZ: 8.1,
    explode: 0.0,
    hotspotAlpha: 0.0,
    duration: 0.24,
    ease: "power2.inOut",
  },
  0.0,
);

// 0.24 -> 0.48: Chapter 02 -> Chapter 03 EXPLODED VIEW PEAK (Center stage, all 8 layers open!)
masterTl.to(
  targetPose,
  {
    xFactor: 0.0,
    posY: -0.24,
    posZ: -0.15,
    rotX: 0.16,
    rotY: -0.78,
    rotZ: 0.05,
    camZ: 10.2,
    explode: 1.0,
    hotspotAlpha: 1.0,
    duration: 0.24,
    ease: "power2.inOut",
  },
  0.24,
);

// 0.48 -> 0.60: Chapter 03 Hold Exploded with graceful showcase pan
masterTl.to(
  targetPose,
  {
    rotY: -0.58,
    rotX: 0.22,
    duration: 0.12,
    ease: "none",
  },
  0.48,
);

// 0.60 -> 0.82: Chapter 03 -> Chapter 04 Bespoke 3D Configurator (Reassemble & frame left)
masterTl.to(
  targetPose,
  {
    xFactor: -0.94,
    posY: 0.0,
    posZ: 0.05,
    rotX: 0.14,
    rotY: 0.3,
    rotZ: -0.06,
    camZ: 9.5,
    explode: 0.0,
    hotspotAlpha: 0.0,
    duration: 0.22,
    ease: "power2.inOut",
  },
  0.6,
);

// 0.82 -> 1.00: Chapter 04 -> Chapter 05 Majestic Finale
masterTl.to(
  targetPose,
  {
    xFactor: 0.0,
    posY: 0.1,
    posZ: -0.65,
    rotX: 0.22,
    rotY: 0.0,
    rotZ: 0.0,
    camZ: 10.0,
    explode: 0.0,
    hotspotAlpha: 0.0,
    duration: 0.18,
    ease: "power2.inOut",
  },
  0.82,
);

// =========================================================================
// 4. LENIS SMOOTH SCROLL + CHAPTER TRACKING & SIDE NAV DOTS
// =========================================================================
const lenis = new Lenis({
  lerp: 0.09,
  smoothWheel: true,
});

let scrollTarget = 0;
let scrollCurrent = 0;

function readNormalizedScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
}

lenis.on("scroll", () => {
  scrollTarget = readNormalizedScroll();
});
window.addEventListener("scroll", () => {
  scrollTarget = readNormalizedScroll();
}, { passive: true });

// Smooth navigation for header links & vertical chapter dots
function scrollToSelector(selector) {
  const el = document.querySelector(selector);
  if (el) lenis.scrollTo(el, { duration: 1.35 });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    e.preventDefault();
    scrollToSelector(anchor.getAttribute("href"));
  });
});

const sideDots = Array.from(document.querySelectorAll(".side-dot"));
sideDots.forEach((dot) => {
  dot.addEventListener("click", () => scrollToSelector(dot.dataset.target));
});

const CHAPTER_META = [
  { el: document.getElementById("chapter-hero"), num: "01", label: "INTRODUCTION", drag: false },
  { el: document.getElementById("chapter-craft"), num: "02", label: "OPTICS & CASE", drag: false },
  { el: document.getElementById("chapter-explode"), num: "03", label: "CALIBRE A-01", drag: false },
  { el: document.getElementById("chapter-config"), num: "04", label: "BESPOKE STUDIO", drag: true },
  { el: document.getElementById("chapter-finale"), num: "05", label: "ALLOCATION", drag: false },
];

const numEl = document.getElementById("chapter-num");
const labelEl = document.getElementById("chapter-name");
const dragHintEl = document.getElementById("drag-hint");
let activeChapterIdx = 0;

function updateActiveChapter() {
  const mid = window.innerHeight * 0.45;
  let bestIdx = 0;
  for (let i = 0; i < CHAPTER_META.length; i++) {
    const rect = CHAPTER_META[i].el.getBoundingClientRect();
    if (rect.top <= mid) bestIdx = i;
  }
  if (bestIdx !== activeChapterIdx) {
    activeChapterIdx = bestIdx;
    const ch = CHAPTER_META[bestIdx];
    numEl.textContent = ch.num;
    labelEl.textContent = ch.label;
    dragHintEl.classList.toggle("visible", ch.drag);
    sideDots.forEach((d, idx) => d.classList.toggle("active", idx === bestIdx));

    // When leaving Bespoke Studio chapter, smoothly decay manual orbit & explode
    if (bestIdx !== 3) {
      targetOrbitX = 0;
      targetOrbitY = 0;
      if (manualExplode) {
        manualExplode = false;
        explodeToggleBtn.classList.remove("active");
        explodeToggleBtn.textContent = "✦ Explode Layers";
      }
    }
  }
}

// =========================================================================
// 5. INTERACTIVE 360° DRAG ORBIT & PARALLAX (CONFLICT-FREE)
// =========================================================================
let mouseX = 0.5;
let mouseY = 0.5;
let smoothMouseX = 0.5;
let smoothMouseY = 0.5;

let isDragging = false;
let lastPtrX = 0;
let lastPtrY = 0;
let userOrbitY = 0;
let userOrbitX = 0;
let targetOrbitY = 0;
let targetOrbitX = 0;

window.addEventListener("pointermove", (e) => {
  mouseX = e.clientX / window.innerWidth;
  mouseY = e.clientY / window.innerHeight;
  if (isDragging) {
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    targetOrbitY += dx * 0.0085;
    targetOrbitX = THREE.MathUtils.clamp(targetOrbitX + dy * 0.006, -1.05, 1.05);
  }
});

canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  isDragging = true;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});

window.addEventListener("pointerup", () => {
  isDragging = false;
});
window.addEventListener("pointercancel", () => {
  isDragging = false;
});

// =========================================================================
// 6. LIVE 3D CONFIGURATOR & RESERVATION MODAL
// =========================================================================
let activeFinish = "titanium";
let activeDial = "midnight";
let manualExplode = false;
let manualExplodeSmooth = 0;

const finishNameEl = document.getElementById("selected-finish-name");
const dialNameEl = document.getElementById("selected-dial-name");
const priceEl = document.getElementById("live-price");
const explodeToggleBtn = document.getElementById("toggle-explode-btn");
const resetOrbitBtn = document.getElementById("reset-orbit-btn");

document.querySelectorAll("#finish-swatches .swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFinish = btn.dataset.finish;
    document.querySelectorAll("#finish-swatches .swatch").forEach((b) => b.classList.toggle("active", b === btn));
    const preset = watch.applyCaseFinish(activeFinish);
    if (preset) {
      finishNameEl.textContent = preset.name;
      priceEl.textContent = preset.price;
      backdrop.setAccentHex(preset.accentHex);
    }
  });
});

document.querySelectorAll("#dial-swatches .swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeDial = btn.dataset.dial;
    document.querySelectorAll("#dial-swatches .swatch").forEach((b) => b.classList.toggle("active", b === btn));
    const preset = watch.applyDialTheme(activeDial);
    if (preset) dialNameEl.textContent = preset.name;
  });
});

explodeToggleBtn.addEventListener("click", () => {
  manualExplode = !manualExplode;
  explodeToggleBtn.classList.toggle("active", manualExplode);
  explodeToggleBtn.textContent = manualExplode ? "✦ Reassemble Watch" : "✦ Explode Layers";
});

resetOrbitBtn.addEventListener("click", () => {
  targetOrbitX = 0;
  targetOrbitY = 0;
});

// Reservation Modal
const modal = document.getElementById("reserve-modal");
const reserveSummary = document.getElementById("reserve-summary");
const reserveForm = document.getElementById("reserve-form");
const reserveDone = document.getElementById("reserve-done");

function openReserveModal() {
  const f = CASE_PRESETS[activeFinish];
  const d = DIAL_PRESETS[activeDial];
  reserveSummary.textContent = `${f.name} • ${d.name} — ${f.price}`;
  reserveForm.classList.remove("hidden");
  reserveDone.classList.add("hidden");
  modal.classList.remove("hidden");
}

document.getElementById("open-reserve-btn").addEventListener("click", openReserveModal);
document.getElementById("finale-reserve-btn").addEventListener("click", openReserveModal);
document.getElementById("close-reserve").addEventListener("click", () => modal.classList.add("hidden"));
modal.querySelector(".modal-backdrop").addEventListener("click", () => modal.classList.add("hidden"));

reserveForm.addEventListener("submit", (e) => {
  e.preventDefault();
  reserveForm.classList.add("hidden");
  reserveDone.classList.remove("hidden");
});

// =========================================================================
// 7. VIEWPORT-CLAMPED 3D-TO-2D HOTSPOT PROJECTION
// =========================================================================
const hotspotsLayer = document.getElementById("hotspots-layer");
const hsElements = {
  crystal: document.getElementById("hs-crystal"),
  movement: document.getElementById("hs-movement"),
  caseBody: document.getElementById("hs-case"),
};
const projVec = new THREE.Vector3();

function updateHotspots(visibleAlpha) {
  const show = visibleAlpha > 0.45 && window.innerWidth >= 920;
  hotspotsLayer.classList.toggle("visible", show);
  if (!show) return;

  const padX = 140;
  const padY = 90;
  const w = window.innerWidth;
  const h = window.innerHeight;

  Object.entries(hsElements).forEach(([key, el]) => {
    const anchor = watch.anchors[key];
    if (!anchor || !el) return;
    anchor.getWorldPosition(projVec);
    projVec.project(camera);
    const x = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * w, padX, w - padX);
    const y = THREE.MathUtils.clamp((-projVec.y * 0.5 + 0.5) * h, padY, h - padY);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  });
}

// =========================================================================
// 8. UNIFIED RENDER LOOP (SINGLE RAF: LENIS + DAMPING + THREE.JS)
// =========================================================================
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
  scrollTarget = readNormalizedScroll();
});

let firstFrameDone = false;

function animate(timeMs) {
  // Single authoritative RAF drives Lenis cleanly without fighting GSAP
  lenis.raf(timeMs);

  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const elapsed = timer.getElapsed();

  // 1. Frame-rate independent smooth scroll damping
  scrollCurrent = THREE.MathUtils.damp(scrollCurrent, scrollTarget, 7.5, dt);
  const clampedScroll = THREE.MathUtils.clamp(scrollCurrent, 0, 1);

  progressEl.style.width = `${(clampedScroll * 100).toFixed(2)}%`;
  updateActiveChapter();

  // 2. Scrub single master timeline deterministically
  masterTl.progress(clampedScroll);

  // 3. Smoothly damp watch & camera poses (zero jitter, dynamic responsive X!)
  const mobile = window.innerWidth < 920;
  const maxDesktopOffset = Math.min(1.95, window.innerWidth * 0.00142);
  const targetX = mobile ? 0 : targetPose.xFactor * maxDesktopOffset;
  const targetY = mobile && activeChapterIdx === 3 ? 1.15 : targetPose.posY;
  const targetCamZ = mobile ? targetPose.camZ + 1.8 : targetPose.camZ;

  smoothPose.posX = THREE.MathUtils.damp(smoothPose.posX, targetX, 8.5, dt);
  smoothPose.posY = THREE.MathUtils.damp(smoothPose.posY, targetY, 8.5, dt);
  smoothPose.posZ = THREE.MathUtils.damp(smoothPose.posZ, targetPose.posZ, 8.5, dt);
  smoothPose.rotX = THREE.MathUtils.damp(smoothPose.rotX, targetPose.rotX, 8.5, dt);
  smoothPose.rotY = THREE.MathUtils.damp(smoothPose.rotY, targetPose.rotY, 8.5, dt);
  smoothPose.rotZ = THREE.MathUtils.damp(smoothPose.rotZ, targetPose.rotZ, 8.5, dt);
  smoothPose.camZ = THREE.MathUtils.damp(smoothPose.camZ, targetCamZ, 7.0, dt);
  smoothPose.explode = THREE.MathUtils.damp(smoothPose.explode, targetPose.explode, 8.0, dt);
  smoothPose.hotspotAlpha = THREE.MathUtils.damp(smoothPose.hotspotAlpha, targetPose.hotspotAlpha, 8.0, dt);

  // 4. Smooth pointer parallax & 360° drag inertia
  smoothMouseX = THREE.MathUtils.damp(smoothMouseX, mouseX, 6.0, dt);
  smoothMouseY = THREE.MathUtils.damp(smoothMouseY, mouseY, 6.0, dt);
  userOrbitX = THREE.MathUtils.damp(userOrbitX, targetOrbitX, 7.5, dt);
  userOrbitY = THREE.MathUtils.damp(userOrbitY, targetOrbitY, 7.5, dt);

  manualExplodeSmooth = THREE.MathUtils.damp(manualExplodeSmooth, manualExplode ? 1 : 0, 6.5, dt);
  const finalExplode = Math.max(smoothPose.explode, manualExplodeSmooth);

  watch.setExplode(finalExplode);
  watch.update(dt, elapsed);

  // Gentle organic floating breath
  const floatY = Math.sin(elapsed * 1.15) * 0.065;
  const parallaxX = (smoothMouseX - 0.5) * 0.22;
  const parallaxY = (smoothMouseY - 0.5) * 0.16;

  watchRig.position.set(smoothPose.posX, smoothPose.posY + floatY, smoothPose.posZ);
  watchRig.rotation.set(
    smoothPose.rotX + userOrbitX + parallaxY,
    smoothPose.rotY + userOrbitY + parallaxX,
    smoothPose.rotZ,
  );

  camera.position.z = smoothPose.camZ;
  camera.lookAt(0, 0, 0);

  backdrop.update(elapsed, smoothMouseX, smoothMouseY, clampedScroll);
  updateHotspots(Math.max(smoothPose.hotspotAlpha, manualExplodeSmooth));

  composer.render();

  if (!firstFrameDone) {
    firstFrameDone = true;
    preloaderEl.classList.add("done");
  }
}

// Initialize starting scroll position accurately (even if browser restored scroll on reload)
scrollTarget = readNormalizedScroll();
scrollCurrent = scrollTarget;
masterTl.progress(scrollCurrent);
Object.assign(smoothPose, targetPose);
smoothPose.posX = window.innerWidth < 920 ? 0 : targetPose.xFactor * Math.min(1.95, window.innerWidth * 0.00142);

renderer.setAnimationLoop(animate);

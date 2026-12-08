import * as THREE from "three";
import Lenis from "lenis";

// =========================================================================
// 1. HYDRATE AGENCY CONFIG & INQUIRY MODAL
// =========================================================================
const cfg = window.AGENCY_CONFIG || {};
const setText = (id, val) => {
  const el = document.getElementById(id);
  if (el && val) el.textContent = val;
};

setText("brand-name", cfg.studioName);
setText("brand-suffix", cfg.studioSuffix);
setText("availability-text", cfg.availabilityText);
if (cfg.studioName) {
  document.title = `${cfg.studioName} ${cfg.studioSuffix || ""} — Interactive 3D Websites`;
  setText("footer-copy", `© ${new Date().getFullYear()} ${cfg.studioName} ${cfg.studioSuffix || ""}. All rights reserved.`);
}
if (cfg.email) {
  const mailEl = document.getElementById("footer-email");
  if (mailEl) {
    mailEl.textContent = cfg.email;
    mailEl.href = `mailto:${cfg.email}`;
  }
}

// Auto-resolve demo links (supports local /agency-site/, Netlify root /, and GitHub Pages /repo-name/)
const isLocalDevAgency = window.location.pathname.includes("/agency-site");
const demoLinks = isLocalDevAgency
  ? {
      watch: "../track-3-awwwards-3d-site/",
      barber: "../track-1-web-studio/demo-barbershop/",
      game: "../track-2-viral-game/",
      perfume: "../pitch-commodity-3d/",
    }
  : {
      watch: "./work/aurelia-chrono/",
      barber: "./work/crown-blade/",
      game: "./work/sky-stack/",
      perfume: "./work/commodity-3d/",
    };

if (demoLinks) {
  const w = document.getElementById("demo-watch-link");
  const b = document.getElementById("demo-barber-link");
  const g = document.getElementById("demo-game-link");
  const p = document.getElementById("demo-perfume-link");
  if (w && demoLinks.watch) w.href = demoLinks.watch;
  if (b && demoLinks.barber) b.href = demoLinks.barber;
  if (g && demoLinks.game) g.href = demoLinks.game;
  if (p && demoLinks.perfume) p.href = demoLinks.perfume;
}

// Modal Logic
const modal = document.getElementById("inquiry-modal");
const form = document.getElementById("inquiry-form");
const readyBox = document.getElementById("inquiry-ready");
const tierSelect = document.getElementById("inq-tier");
const sendWa = document.getElementById("send-wa");
const sendMail = document.getElementById("send-mail");

document.querySelectorAll(".open-inquiry").forEach((btn) => {
  btn.addEventListener("click", () => {
    form.classList.remove("hidden");
    readyBox.classList.add("hidden");
    if (btn.dataset.tier) {
      const opt = Array.from(tierSelect.options).find((o) => o.textContent.includes(btn.dataset.tier.split("(")[0].trim()));
      if (opt) tierSelect.value = opt.value;
    }
    modal.classList.remove("hidden");
  });
});

const closeModal = () => modal.classList.add("hidden");
document.getElementById("close-modal").addEventListener("click", closeModal);
modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const tier = tierSelect.value;
  const name = document.getElementById("inq-name").value.trim();
  const brand = document.getElementById("inq-brand").value.trim();
  const notes = document.getElementById("inq-notes").value.trim();

  const text = `Hi ${cfg.studioName || "VERGE"} team!\nI'd like a free 48h 3D concept:\n• Package: ${tier}\n• Name: ${name}\n• Brand/URL: ${brand}\n• Product: ${notes}`;
  sendWa.href = `https://wa.me/${cfg.whatsappNumber || "972500000000"}?text=${encodeURIComponent(text)}`;
  sendMail.href = `mailto:${cfg.email || "hello@verge3dstudio.com"}?subject=${encodeURIComponent("3D Website Inquiry — " + brand)}&body=${encodeURIComponent(text)}`;

  form.classList.add("hidden");
  readyBox.classList.remove("hidden");
});

// =========================================================================
// 2. LENIS SMOOTH SCROLL
// =========================================================================
const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute("href"));
    if (target) lenis.scrollTo(target, { duration: 1.25 });
  });
});

// =========================================================================
// 3. INTERACTIVE 3D LIQUID-GOLD SCULPTURE (THREE.JS + CUSTOM GLSL SHADER)
// =========================================================================
const canvas = document.getElementById("agency-webgl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050609);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 7.5);

// Custom GLSL Liquid-Obsidian & Champagne Gold Fresnel Morphing Torus Knot
const sculptureMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uBaseColor: { value: new THREE.Color(0x0b0d14) },
    uGoldColor: { value: new THREE.Color(0xe5bf78) },
    uCoolColor: { value: new THREE.Color(0x5288d9) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uScroll;
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying float vWave;

    void main() {
      vec3 pos = position;
      float wave = sin(pos.x * 2.4 + uTime * 1.1) * cos(pos.y * 2.2 - uTime * 0.9) * sin(pos.z * 2.0 + uTime * 0.7);
      pos += normal * wave * (0.14 + uScroll * 0.08);
      vWave = wave;

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewPos = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uBaseColor;
    uniform vec3 uGoldColor;
    uniform vec3 uCoolColor;
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying float vWave;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(vViewPos);
      float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);

      vec3 L1 = normalize(vec3(0.7, 0.8, 0.5));
      vec3 L2 = normalize(vec3(-0.8, -0.3, 0.4));
      float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 42.0);
      float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 28.0);

      vec3 col = uBaseColor;
      col += uGoldColor * fresnel * (0.95 + 0.25 * vWave);
      col += uGoldColor * spec1 * 1.35;
      col += uCoolColor * spec2 * 0.65;
      col += uCoolColor * pow(fresnel, 4.0) * 0.35;

      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
});

const sculptureGroup = new THREE.Group();
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.55, 0.44, 220, 42, 2, 3), sculptureMat);
sculptureGroup.add(knot);

// Orbiting hairline gold precision rings
const ringMat = new THREE.MeshBasicMaterial({ color: 0xd6b06f, transparent: true, opacity: 0.28 });
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.008, 12, 120), ringMat);
ring1.rotation.x = 1.15;
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.006, 12, 120), new THREE.MeshBasicMaterial({ color: 0x6ea6ff, transparent: true, opacity: 0.18 }));
ring2.rotation.y = 0.85;
sculptureGroup.add(ring1, ring2);
scene.add(sculptureGroup);

// Ambient stardust particles
const pCount = 180;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  pPos[i * 3] = (Math.random() - 0.5) * 18;
  pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
  pPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
}
const pGeom = new THREE.BufferGeometry();
pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
const stars = new THREE.Points(
  pGeom,
  new THREE.PointsMaterial({ color: 0xe6c385, size: 0.032, transparent: true, opacity: 0.45, depthWrite: false }),
);
scene.add(stars);

let mouseX = 0;
let mouseY = 0;
let smoothX = 0;
let smoothY = 0;
let scrollCurrent = 0;

window.addEventListener("pointermove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const timer = new THREE.Timer();
timer.connect(document);

renderer.setAnimationLoop((timeMs) => {
  lenis.raf(timeMs);
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const elapsed = timer.getElapsed();

  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
  scrollCurrent = THREE.MathUtils.damp(scrollCurrent, scrollTarget, 6.0, dt);

  smoothX = THREE.MathUtils.damp(smoothX, mouseX, 5.0, dt);
  smoothY = THREE.MathUtils.damp(smoothY, mouseY, 5.0, dt);

  sculptureMat.uniforms.uTime.value = elapsed;
  sculptureMat.uniforms.uScroll.value = scrollCurrent;
  sculptureMat.uniforms.uMouse.value.set(smoothX, smoothY);

  const mobile = window.innerWidth < 920;
  const targetPosX = mobile ? 0 : THREE.MathUtils.lerp(2.4, -2.2, Math.sin(scrollCurrent * Math.PI));
  const targetPosZ = THREE.MathUtils.lerp(0.2, -1.6, scrollCurrent);

  sculptureGroup.position.x = THREE.MathUtils.damp(sculptureGroup.position.x, targetPosX, 5.5, dt);
  sculptureGroup.position.y = Math.sin(elapsed * 0.7) * 0.16;
  sculptureGroup.position.z = THREE.MathUtils.damp(sculptureGroup.position.z, targetPosZ, 5.5, dt);

  knot.rotation.x = elapsed * 0.16 + smoothY * 0.35 + scrollCurrent * 2.2;
  knot.rotation.y = elapsed * 0.24 + smoothX * 0.45 + scrollCurrent * 3.1;
  ring1.rotation.z = elapsed * 0.14;
  ring2.rotation.z = -elapsed * 0.11;
  stars.rotation.y = elapsed * 0.02 + scrollCurrent * 0.4;

  renderer.render(scene, camera);
});

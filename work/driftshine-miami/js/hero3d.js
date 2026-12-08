import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

/**
 * Interactive 3D Luxury Detailing Bay — Dirty-to-Clean 9H Ceramic Wash Demo
 * Real Ferrari 458 GLB starts covered in procedural 3D mud, road grime & dust.
 * Clicking "Wash & 9H Coat" (or dragging the Wash Slider) sweeps a bubbly
 * white snow-foam & cyan rinse wave from front bumper to rear diffuser,
 * dynamically dissolving dirt & roughness into a liquid-mirror 9H Ceramic finish!
 */

// Subtle Web Audio pressurized rinse + clean sparkle chime
let washAudioCtx = null;
function playWashSound() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!washAudioCtx) washAudioCtx = new AudioCtor();
    if (washAudioCtx.state === "suspended") washAudioCtx.resume();

    // Pressurized water rinse hiss (1.8s smooth fade)
    const dur = 1.9;
    const sr = washAudioCtx.sampleRate;
    const buf = washAudioCtx.createBuffer(1, sr * dur, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const t = i / ch.length;
      const env = Math.sin(t * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = washAudioCtx.createBufferSource();
    src.buffer = buf;

    const filter = washAudioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, washAudioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3600, washAudioCtx.currentTime + dur);
    filter.Q.value = 0.8;

    const gain = washAudioCtx.createGain();
    gain.gain.value = 0.14;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(washAudioCtx.destination);
    src.start();

    // Crisp clean-finish shimmer chord at end of wash
    setTimeout(() => {
      if (!washAudioCtx) return;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = washAudioCtx.createOscillator();
        const g = washAudioCtx.createGain();
        const start = washAudioCtx.currentTime + idx * 0.06;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
        osc.connect(g);
        g.connect(washAudioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.5);
      });
    }, 1750);
  } catch {
    // Audio optional
  }
}

const canvas = document.getElementById("hero-3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06070b);
scene.fog = new THREE.FogExp2(0x06070b, 0.052);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(3.8, 1.65, 6.1);

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
resize();
window.addEventListener("resize", resize);

// 1. Custom Detailing Bay Overhead LED Lightbar PMREM Environment
function createDetailingBayEnv() {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x030407);

  const addBar = (w, h, rgb, pos, look = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(rgb[0], rgb[1], rgb[2]), side: THREE.DoubleSide }),
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(look[0], look[1], look[2]);
    studio.add(m);
  };

  addBar(14, 0.7, [13, 14, 16], [0, 6.5, 2.2]);
  addBar(14, 0.7, [11, 12, 15], [0, 6.5, -2.2]);
  addBar(0.7, 12, [9, 11, 14], [4.5, 6.5, 0]);
  addBar(0.7, 12, [9, 11, 14], [-4.5, 6.5, 0]);
  addBar(1.2, 8, [3.5, 9.5, 14], [9.5, 2.0, 2.5]);
  addBar(1.2, 8, [10, 7.2, 4.5], [-9.5, 1.8, 1.5]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(studio, 0.03);
  studio.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

const envRT = createDetailingBayEnv();
scene.environment = envRT.texture;
scene.environmentIntensity = 1.28;

const keyLight = new THREE.DirectionalLight(0xf0f7ff, 2.2);
keyLight.position.set(6, 9, 6);
scene.add(keyLight);

const cyanAccent = new THREE.PointLight(0x38bdf8, 22, 16, 2);
cyanAccent.position.set(4.2, 1.8, 3.6);
scene.add(cyanAccent);

// 2. Glossy Showroom Floor, Grounding Shadow & Turntable Ring (all inside stageGroup!)
const stageGroup = new THREE.Group();
scene.add(stageGroup);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: 0x07090e, metalness: 0.72, roughness: 0.24, envMapIntensity: 0.75 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0;
stageGroup.add(floor);

const ringGlow = new THREE.Mesh(
  new THREE.RingGeometry(2.55, 2.61, 80),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
);
ringGlow.rotation.x = -Math.PI / 2;
ringGlow.position.y = 0.004;
stageGroup.add(ringGlow);

const shadowCanvas = document.createElement("canvas");
shadowCanvas.width = 256;
shadowCanvas.height = 256;
const sctx = shadowCanvas.getContext("2d");
const sgrad = sctx.createRadialGradient(128, 128, 18, 128, 128, 120);
sgrad.addColorStop(0, "rgba(0,0,0,0.88)");
sgrad.addColorStop(0.55, "rgba(0,0,0,0.52)");
sgrad.addColorStop(1, "rgba(0,0,0,0)");
sctx.fillStyle = sgrad;
sctx.fillRect(0, 0, 256, 256);
const shadowTex = new THREE.CanvasTexture(shadowCanvas);
shadowTex.colorSpace = THREE.SRGBColorSpace;

const carShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 5.6),
  new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
);
carShadow.rotation.x = -Math.PI / 2;
carShadow.position.y = 0.006;
stageGroup.add(carShadow);

// 3. CUSTOM DIRTY-TO-CLEAN FOAM WASH SHADER (onBeforeCompile on Ferrari Body & Glass!)
const washUniforms = {
  uWashProgress: { value: 0.0 }, // 0.0 = Filthy muddy car -> 1.0 = Showroom 9H Ceramic Mirror!
  uTime: { value: 0.0 },
};

function injectDirtWashShader(material, cacheKey, isGlass = false) {
  material.customProgramCacheKey = () => cacheKey;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWashProgress = washUniforms.uWashProgress;
    shader.uniforms.uTime = washUniforms.uTime;

    shader.vertexShader = "varying vec3 vWashPos;\n" + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      vWashPos = position;
      `,
    );

    const dirtHelpers = /* glsl */ `
      uniform float uWashProgress;
      uniform float uTime;
      varying vec3 vWashPos;

      float wHash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float wNoise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(wHash(i + vec3(0,0,0)), wHash(i + vec3(1,0,0)), f.x),
              mix(wHash(i + vec3(0,1,0)), wHash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(wHash(i + vec3(0,0,1)), wHash(i + vec3(1,0,1)), f.x),
              mix(wHash(i + vec3(0,1,1)), wHash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float wFbm(vec3 p) {
        float v = 0.0;
        v += 0.55 * wNoise(p);
        v += 0.30 * wNoise(p * 2.4 + 3.1);
        v += 0.15 * wNoise(p * 5.7 + 7.4);
        return v;
      }
    `;

    shader.fragmentShader = dirtHelpers + "\n" + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
      #include <color_fragment>
      // Wash sweep line moves along car length (-2.6 front bumper -> +2.6 rear bumper)
      float washEdge = mix(-2.75, 2.75, uWashProgress);
      float organicWave = wFbm(vWashPos * 2.2) * 0.45;
      float relZ = (vWashPos.z + organicWave) - washEdge;

      // 1.0 = unwashed dirty zone ahead of wave, 0.0 = spotless cleaned zone behind wave
      float unwashed = smoothstep(-0.18, 0.28, relZ);

      // Realistic layered Miami road grime, dried mud splatter near rocker panels & dusty haze
      float mudPattern = wFbm(vWashPos * 3.8);
      float splatter = smoothstep(0.52, 0.78, wFbm(vWashPos * 9.5));
      float lowerGrime = smoothstep(0.95, 0.25, vWashPos.y);
      float dirtCoverage = clamp(0.42 + mudPattern * 0.52 + splatter * 0.45 + lowerGrime * 0.42, 0.0, 0.96);
      float finalDirt = unwashed * dirtCoverage * ${isGlass ? "0.62" : "1.0"};

      vec3 dryDustCol = vec3(0.30, 0.25, 0.19);
      vec3 darkMudCol = vec3(0.14, 0.10, 0.06);
      vec3 dirtColor = mix(dryDustCol, darkMudCol, smoothstep(0.35, 0.78, splatter + lowerGrime * 0.5));

      diffuseColor.rgb = mix(diffuseColor.rgb, dirtColor, finalDirt);

      // Bubbly white snow-foam & cyan pressurized rinse band right on the moving wave!
      float isWashing = step(0.015, uWashProgress) * step(uWashProgress, 0.985);
      float foamBand = exp(-pow(relZ / 0.26, 2.0)) * isWashing;
      float bubbles = smoothstep(0.32, 0.76, wNoise(vWashPos * 18.0 + vec3(0.0, uTime * 2.2, 0.0)));
      vec3 foamCol = mix(vec3(0.45, 0.88, 1.0), vec3(1.0, 1.0, 1.0), bubbles);
      diffuseColor.rgb = mix(diffuseColor.rgb, foamCol, clamp(foamBand * (0.72 + bubbles * 0.35), 0.0, 0.95));
      `,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      #include <roughnessmap_fragment>
      float wEdgeR = mix(-2.75, 2.75, uWashProgress);
      float unwashedR = smoothstep(-0.18, 0.28, (vWashPos.z + wFbm(vWashPos * 2.2) * 0.45) - wEdgeR);
      // Dirty areas become rough & matte (0.92), cleaned areas snap to 9H Ceramic mirror!
      roughnessFactor = mix(roughnessFactor, 0.92, unwashedR * ${isGlass ? "0.75" : "0.94"});
      `,
    );
  };
}

const bodyMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xb80f1c, // Miami Rosso 9H default
  metalness: 0.72,
  roughness: 0.07,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02,
  envMapIntensity: 1.7,
});
injectDirtWashShader(bodyMaterial, "driftshine_body_wash_v1", false);

const detailsMaterial = new THREE.MeshStandardMaterial({
  color: 0xd6dde8,
  metalness: 1.0,
  roughness: 0.24,
  envMapIntensity: 1.4,
});
injectDirtWashShader(detailsMaterial, "driftshine_rims_wash_v1", false);

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xcbe4ff,
  metalness: 0.15,
  roughness: 0.04,
  transparent: true,
  opacity: 0.78,
  clearcoat: 1.0,
  envMapIntensity: 1.5,
});
injectDirtWashShader(glassMaterial, "driftshine_glass_wash_v1", true);

// 4. 3D Snow-Foam & Water Spray Particle System (follows the moving wash wave!)
const carPivot = new THREE.Group();
stageGroup.add(carPivot);

const sprayCount = 140;
const sprayPos = new Float32Array(sprayCount * 3);
const sprayMeta = [];
for (let i = 0; i < sprayCount; i++) {
  sprayMeta.push({
    x: (Math.random() - 0.5) * 2.2,
    y: 0.25 + Math.random() * 1.15,
    zOff: (Math.random() - 0.5) * 0.55,
    phase: Math.random() * Math.PI * 2,
    speed: 1.8 + Math.random() * 2.6,
  });
}
const sprayGeom = new THREE.BufferGeometry();
sprayGeom.setAttribute("position", new THREE.BufferAttribute(sprayPos, 3));
// Soft circular soap-bubble sprite texture (eliminates square Points pixels!)
const bubbleCanvas = document.createElement("canvas");
bubbleCanvas.width = 64;
bubbleCanvas.height = 64;
const bctx = bubbleCanvas.getContext("2d");
const bgrad = bctx.createRadialGradient(32, 32, 4, 32, 32, 30);
bgrad.addColorStop(0, "rgba(255,255,255,0.95)");
bgrad.addColorStop(0.55, "rgba(186,230,253,0.55)");
bgrad.addColorStop(1, "rgba(186,230,253,0)");
bctx.fillStyle = bgrad;
bctx.fillRect(0, 0, 64, 64);
const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
bubbleTex.colorSpace = THREE.SRGBColorSpace;

const sprayMat = new THREE.PointsMaterial({
  color: 0xe6f7ff,
  map: bubbleTex,
  size: 0.19,
  transparent: true,
  opacity: 0.0,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const sprayPoints = new THREE.Points(sprayGeom, sprayMat);
carPivot.add(sprayPoints);

// 5. Load Real Draco-Compressed Ferrari 458 Supercar Model
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/libs/draco/gltf/");

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

gltfLoader.load(
  "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r186/examples/models/gltf/ferrari.glb",
  (gltf) => {
    const carModel = gltf.scene.children[0];
    const body = carModel.getObjectByName("body");
    if (body) body.material = bodyMaterial;

    ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((name) => {
      const part = carModel.getObjectByName(name);
      if (part) part.material = detailsMaterial;
    });

    const glass = carModel.getObjectByName("glass");
    if (glass) glass.material = glassMaterial;

    carModel.rotation.y = Math.PI * 0.22;
    carPivot.add(carModel);
  },
  undefined,
  (err) => console.error("Failed to load Ferrari GLB:", err),
);

// 6. Wash Animation & Paint Finish Controls
let targetWash = 0.0; // Starts 100% FILTHY so user gets the wow moment!
let currentWash = 0.0;
let autoWashing = false;

const washBtn = document.getElementById("wash-trigger-btn");
const dirtyBtn = document.getElementById("dirty-reset-btn");
const washSlider = document.getElementById("wash-slider");
const washStatusEl = document.getElementById("wash-status-label");
const captionEl = document.getElementById("finish-caption");

function updateWashUI(val) {
  const pct = Math.round(val * 100);
  if (washSlider) washSlider.value = String(pct);
  if (washStatusEl) {
    if (pct <= 5) washStatusEl.textContent = "FILTHY • ROAD GRIME & MUD";
    else if (pct < 95) washStatusEl.textContent = `FOAM WASHING... ${pct}%`;
    else washStatusEl.textContent = "100% SPOTLESS • 9H CERAMIC MIRROR";
  }
  if (washBtn) {
    washBtn.textContent = pct >= 95 ? "✓ Showroom Clean!" : "✦ Wash & 9H Ceramic Coat";
  }
}

if (washBtn) {
  washBtn.addEventListener("click", () => {
    if (currentWash >= 0.95) {
      // Replay full wash from dirty!
      currentWash = 0.0;
      washUniforms.uWashProgress.value = 0.0;
    }
    targetWash = 1.0;
    autoWashing = true;
    playWashSound();
  });
}

if (dirtyBtn) {
  dirtyBtn.addEventListener("click", () => {
    autoWashing = false;
    targetWash = 0.0;
    currentWash = 0.0;
    washUniforms.uWashProgress.value = 0.0;
    updateWashUI(0);
  });
}

if (washSlider) {
  washSlider.addEventListener("input", () => {
    autoWashing = false;
    const v = Number(washSlider.value) / 100;
    targetWash = v;
    currentWash = v;
    washUniforms.uWashProgress.value = v;
    updateWashUI(v);
  });
}

const FINISH_MODES = {
  rosso: {
    color: 0xb80f1c,
    metalness: 0.72,
    roughness: 0.07,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ringColor: 0x38bdf8,
    caption: "<strong>Miami Rosso 9H:</strong> Wet showroom crimson gloss revealed underneath the mud.",
  },
  ceramic: {
    color: 0x091326,
    metalness: 0.92,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ringColor: 0x38bdf8,
    caption: "<strong>9H Ceramic Black:</strong> Liquid-mirror jet black depth with crisp LED bay reflections.",
  },
  stealth: {
    color: 0x1c212b,
    metalness: 0.76,
    roughness: 0.38,
    clearcoat: 0.28,
    clearcoatRoughness: 0.32,
    ringColor: 0x94a3b8,
    caption: "<strong>Stealth Satin PPF:</strong> Smooth frozen satin metallic finish for exotic paint protection.",
  },
};

document.querySelectorAll("#finish-switch .finish-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = FINISH_MODES[btn.dataset.finish];
    if (!mode) return;
    document.querySelectorAll("#finish-switch .finish-btn").forEach((b) => b.classList.toggle("active", b === btn));
    bodyMaterial.color.setHex(mode.color);
    bodyMaterial.metalness = mode.metalness;
    bodyMaterial.roughness = mode.roughness;
    bodyMaterial.clearcoat = mode.clearcoat;
    bodyMaterial.clearcoatRoughness = mode.clearcoatRoughness;
    ringGlow.material.color.setHex(mode.ringColor);
    cyanAccent.color.setHex(mode.ringColor);
    if (captionEl) captionEl.innerHTML = mode.caption;
  });
});

// 7. Interactive 360° Drag Orbit
let isDragging = false;
let lastX = 0;
let targetYaw = 0;
let currentYaw = 0;
let mx = 0;
let smx = 0;

canvas.style.cursor = "grab";
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  isDragging = true;
  lastX = e.clientX;
  canvas.style.cursor = "grabbing";
});
window.addEventListener("pointermove", (e) => {
  mx = (e.clientX / window.innerWidth) * 2 - 1;
  if (isDragging) {
    targetYaw += (e.clientX - lastX) * 0.0085;
    lastX = e.clientX;
  }
});
window.addEventListener("pointerup", () => {
  isDragging = false;
  canvas.style.cursor = "grab";
});

updateWashUI(0);

const timer = new THREE.Timer();
timer.connect(document);

renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();
  washUniforms.uTime.value = t;

  // Smooth foam-cannon sweep progress when auto-washing
  if (autoWashing) {
    currentWash = Math.min(1.0, currentWash + dt * 0.42);
    washUniforms.uWashProgress.value = currentWash;
    updateWashUI(currentWash);
    if (currentWash >= 1.0) autoWashing = false;
  } else {
    currentWash = THREE.MathUtils.damp(currentWash, targetWash, 8.0, dt);
    washUniforms.uWashProgress.value = currentWash;
  }

  // Animate 3D snow-foam / water spray particles along the active wash front!
  const washActive = currentWash > 0.02 && currentWash < 0.98;
  const frontZ = THREE.MathUtils.lerp(-2.5, 2.5, currentWash);
  sprayMat.opacity = THREE.MathUtils.damp(sprayMat.opacity, washActive ? 0.85 : 0.0, 10.0, dt);
  if (sprayMat.opacity > 0.01) {
    const arr = sprayGeom.attributes.position.array;
    for (let i = 0; i < sprayCount; i++) {
      const m = sprayMeta[i];
      const i3 = i * 3;
      const bounce = Math.abs(Math.sin(t * m.speed + m.phase));
      arr[i3] = m.x + Math.sin(t * 2.5 + m.phase) * 0.18;
      arr[i3 + 1] = m.y + bounce * 0.55;
      arr[i3 + 2] = frontZ + m.zOff;
    }
    sprayGeom.attributes.position.needsUpdate = true;
  }

  if (!isDragging) targetYaw += dt * 0.13;
  currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 6.5, dt);
  smx = THREE.MathUtils.damp(smx, mx, 4.5, dt);

  const mobile = window.innerWidth < 920;
  stageGroup.position.x = mobile ? 0 : 1.75;
  stageGroup.position.y = mobile ? 0.15 : 0.25;

  carPivot.rotation.y = currentYaw;

  const camDist = mobile ? 7.2 : 6.15;
  camera.position.x = Math.sin(smx * 0.2) * 1.0 + (mobile ? 0 : 0.55);
  camera.position.y = mobile ? 2.0 : 1.68 + Math.sin(t * 0.6) * 0.05;
  camera.position.z = camDist;
  camera.lookAt(mobile ? 0 : 0.75, 0.45, 0);

  renderer.render(scene, camera);
});

import * as THREE from "three";
import { getActiveWatchBrand } from "./brands.js";

const ACTIVE_WATCH_BRAND = getActiveWatchBrand().data;
export const WATCH_BRAND_DATA = ACTIVE_WATCH_BRAND;

// =========================================================================
// PROCEDURAL LUXURY TEXTURES (Brushed Metal, Engraved Tachymeter, Sunburst Dial)
// =========================================================================

function createBrushedMetalMap() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  ctx.lineWidth = 1;
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 45 + Math.random() * 140;
    const shade = Math.floor(96 + Math.random() * 72);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (Math.random() - 0.5) * 1.4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  return tex;
}

function createTachymeterTexture(bezelHex, inkHex = "#e8cf9d") {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = bezelHex;
  ctx.fillRect(0, 0, size, size);

  // Fine circular brushed grain on bezel
  for (let r = 340; r < 512; r += 2) {
    ctx.strokeStyle = r % 4 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crisp tick marks around bezel perimeter
  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const r0 = isMajor ? 416 : 428;
    const r1 = 446;
    ctx.strokeStyle = inkHex;
    ctx.globalAlpha = isMajor ? 0.92 : 0.45;
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Engraved tachymeter numerals
  const markers = [
    { deg: 0, text: "60" },
    { deg: 35, text: "TACHY" },
    { deg: 60, text: "400" },
    { deg: 90, text: "300" },
    { deg: 120, text: "240" },
    { deg: 150, text: "200" },
    { deg: 180, text: "150" },
    { deg: 215, text: "120" },
    { deg: 250, text: "100" },
    { deg: 285, text: "85" },
    { deg: 320, text: "70" },
  ];

  ctx.globalAlpha = 0.95;
  ctx.fillStyle = inkHex;
  ctx.font = "600 22px 'Space Grotesk', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  markers.forEach(({ deg, text }) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    const r = 468;
    ctx.save();
    ctx.translate(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r);
    ctx.rotate(rad + Math.PI / 2);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createSunburstDialTexture(baseHex, accentHex, inkHex = "#f0d7a2") {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  const rad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size / 2);
  rad.addColorStop(0, accentHex);
  rad.addColorStop(0.58, baseHex);
  rad.addColorStop(1, "#040508");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Radial brushed metallic rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 480; i++) {
    ctx.rotate((Math.PI * 2) / 480);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.032)" : "rgba(0,0,0,0.045)";
    ctx.fillRect(0, -1, size / 2, 1.5);
  }
  ctx.restore();

  // Concentric guilloche micro-rings
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let r = 64; r < size / 2; r += 12) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Printed Horological Brand Signature at 3 & 9 o'clock flanks (clear of apertures)
  ctx.fillStyle = inkHex;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const brandSize = ACTIVE_WATCH_BRAND.brand.length > 9 ? 19 : 26;
  ctx.font = `700 ${brandSize}px Georgia, serif`;
  ctx.fillText(ACTIVE_WATCH_BRAND.brand, cx - 220, cy - 12);
  ctx.font = "600 13px 'Space Grotesk', sans-serif";
  ctx.globalAlpha = 0.78;
  ctx.fillText(ACTIVE_WATCH_BRAND.origin.split("").join(" "), cx - 220, cy + 16);

  ctx.globalAlpha = 0.9;
  ctx.font = "600 15px 'JetBrains Mono', monospace";
  ctx.fillText(ACTIVE_WATCH_BRAND.calibre, cx + 220, cy - 10);
  ctx.globalAlpha = 0.65;
  ctx.font = "500 12px 'Space Grotesk', sans-serif";
  ctx.fillText(ACTIVE_WATCH_BRAND.vph, cx + 220, cy + 14);

  // Bottom origin signature
  ctx.globalAlpha = 0.75;
  ctx.font = "600 13px 'Space Grotesk', sans-serif";
  ctx.fillText(ACTIVE_WATCH_BRAND.bottomMark, cx, size - 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================================
// PROCEDURAL GEOMETRY HELPERS (Gears, Rounded Beveled Bracelet Links, Lugs)
// =========================================================================

function createGearGeometry(teeth, innerRadius, outerRadius, depth, holeRadius = 0.075) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.36;
    const a3 = a0 + step * 0.64;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * innerRadius;
    const p0y = Math.sin(a0) * innerRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * innerRadius, Math.sin(a1) * innerRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * innerRadius, Math.sin(a4) * innerRadius);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  if (innerRadius > 0.34) {
    const spokes = 5;
    const rIn = holeRadius + 0.08;
    const rOut = innerRadius - 0.09;
    for (let s = 0; s < spokes; s++) {
      const start = (s / spokes) * Math.PI * 2 + 0.14;
      const end = ((s + 1) / spokes) * Math.PI * 2 - 0.14;
      const cutout = new THREE.Path();
      cutout.absarc(0, 0, rOut, start, end, false);
      cutout.absarc(0, 0, rIn, end, start, true);
      cutout.closePath();
      shape.holes.push(cutout);
    }
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.011,
    bevelThickness: 0.011,
  });
  geom.center();
  return geom;
}

function createRoundedBoxGeometry(w, h, d, radius = 0.045) {
  const r = Math.min(radius, w * 0.4, h * 0.4);
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.02, d - 0.04),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.022,
  });
  g.center();
  return g;
}

// =========================================================================
// PRESETS
// =========================================================================

export const CASE_PRESETS = {
  titanium: {
    name: "Obsidian Titanium",
    price: ACTIVE_WATCH_BRAND.prices.titanium,
    color: 0x353942,
    metalness: 0.96,
    roughness: 0.28,
    clearcoat: 0.35,
    bezelHex: "#15171e",
    bezelInk: "#e6c98e",
    strapColor: 0x22252c,
    strapRoughness: 0.34,
    accentHex: 0xc89a56,
  },
  rosegold: {
    name: "18K Rose Gold",
    price: ACTIVE_WATCH_BRAND.prices.rosegold,
    color: 0xdca07b,
    metalness: 0.98,
    roughness: 0.19,
    clearcoat: 0.55,
    bezelHex: "#241915",
    bezelInk: "#f5c4a3",
    strapColor: 0x2a1c17,
    strapRoughness: 0.48,
    accentHex: 0xdca07b,
  },
  platinum: {
    name: "Brushed Platinum",
    price: ACTIVE_WATCH_BRAND.prices.platinum,
    color: 0xdbe0ea,
    metalness: 0.98,
    roughness: 0.22,
    clearcoat: 0.5,
    bezelHex: "#191d26",
    bezelInk: "#e5ecf7",
    strapColor: 0xc6ccd6,
    strapRoughness: 0.26,
    accentHex: 0x8fb8ff,
  },
  emerald: {
    name: "Emerald Carbon",
    price: ACTIVE_WATCH_BRAND.prices.emerald,
    color: 0x1a4237,
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.72,
    bezelHex: "#0d241e",
    bezelInk: "#8cf0cb",
    strapColor: 0x131d1a,
    strapRoughness: 0.44,
    accentHex: 0x3ad19e,
  },
};

export const DIAL_PRESETS = {
  midnight: {
    name: "Midnight Sunburst",
    base: "#10141f",
    accent: "#29344f",
    ink: "#efd6a0",
    lume: 0xffe4b0,
    seconds: 0xe6b96c,
  },
  abyssal: {
    name: "Abyssal Blue",
    base: "#081a36",
    accent: "#1b4e8c",
    ink: "#d9efff",
    lume: 0x9be8ff,
    seconds: 0x45d6ff,
  },
  champagne: {
    name: "Champagne Gold",
    base: "#332514",
    accent: "#7c5c2d",
    ink: "#fff1cf",
    lume: 0xfff0cc,
    seconds: 0xffc86b,
  },
  crimson: {
    name: "Racing Crimson",
    base: "#2c0b13",
    accent: "#75192d",
    ink: "#ffdcd2",
    lume: 0xffd7c2,
    seconds: 0xff4662,
  },
};

// =========================================================================
// BUILD LUXURY CHRONOGRAPH WATCH v2.0
// =========================================================================

export function createLuxuryWatch() {
  const root = new THREE.Group();

  const layers = {
    strap: new THREE.Group(),
    backplate: new THREE.Group(),
    caseBody: new THREE.Group(),
    movement: new THREE.Group(),
    dial: new THREE.Group(),
    hands: new THREE.Group(),
    bezel: new THREE.Group(),
    crystal: new THREE.Group(),
  };

  Object.values(layers).forEach((g) => root.add(g));

  const brushedTex = createBrushedMetalMap();

  // Shared PBR Materials
  const caseMat = new THREE.MeshPhysicalMaterial({
    color: CASE_PRESETS.titanium.color,
    metalness: CASE_PRESETS.titanium.metalness,
    roughness: CASE_PRESETS.titanium.roughness,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.004,
    anisotropy: 0.75,
    clearcoat: CASE_PRESETS.titanium.clearcoat,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.35,
  });

  const polishedAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8c074,
    metalness: 0.99,
    roughness: 0.12,
    clearcoat: 0.65,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.45,
  });

  let bezelTex = createTachymeterTexture(CASE_PRESETS.titanium.bezelHex, CASE_PRESETS.titanium.bezelInk);
  const bezelFaceMat = new THREE.MeshPhysicalMaterial({
    map: bezelTex,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.15,
  });

  const strapMat = new THREE.MeshPhysicalMaterial({
    color: CASE_PRESETS.titanium.strapColor,
    metalness: 0.86,
    roughness: CASE_PRESETS.titanium.strapRoughness,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.004,
    clearcoat: 0.22,
    envMapIntensity: 1.2,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcfd6e2,
    metalness: 0.96,
    roughness: 0.2,
    envMapIntensity: 1.3,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe01b52,
    emissive: 0x700824,
    emissiveIntensity: 0.55,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 1,
  });

  const lumeMat = new THREE.MeshStandardMaterial({
    color: 0xfff7e4,
    emissive: DIAL_PRESETS.midnight.lume,
    emissiveIntensity: 0.55,
    roughness: 0.26,
    metalness: 0.1,
  });

  const secondsMat = new THREE.MeshStandardMaterial({
    color: DIAL_PRESETS.midnight.seconds,
    emissive: DIAL_PRESETS.midnight.seconds,
    emissiveIntensity: 0.42,
    metalness: 0.5,
    roughness: 0.2,
  });

  let dialTex = createSunburstDialTexture(
    DIAL_PRESETS.midnight.base,
    DIAL_PRESETS.midnight.accent,
    DIAL_PRESETS.midnight.ink,
  );
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    metalness: 0.58,
    roughness: 0.36,
    envMapIntensity: 0.95,
  });

  // Custom Fresnel Sapphire Crystal Shader (authentic curved AR blue edge reflection, crystal clear center!)
  const crystalMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uRimColor: { value: new THREE.Color(0x98c8ff) },
      uSpecColor: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uRimColor;
      uniform vec3 uSpecColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        // Grazing Fresnel rim reflection (authentic IOR 1.77 AR-coated sapphire feel)
        float fresnel = pow(1.0 - ndotv, 3.4);

        // Delicate diagonal studio highlight streak across curved dome
        vec3 L = normalize(vec3(-0.55, 0.72, 0.42));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 96.0);

        vec3 col = uRimColor * fresnel * 0.75 + uSpecColor * spec * 0.65;
        float alpha = clamp(fresnel * 0.36 + spec * 0.48 + 0.03, 0.0, 0.78);

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  // -------------------------------------------------------
  // 1. EXHIBITION CASEBACK
  // -------------------------------------------------------
  const backRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.14, 24, 72), caseMat);
  backRing.position.z = -0.34;
  layers.backplate.add(backRing);

  const backDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52, 1.46, 0.08, 64),
    new THREE.MeshStandardMaterial({ color: 0x090b0f, metalness: 0.85, roughness: 0.35 }),
  );
  backDisc.rotation.x = Math.PI / 2;
  backDisc.position.z = -0.38;
  layers.backplate.add(backDisc);

  // -------------------------------------------------------
  // 2. ARCHITECTURAL CASE, INTEGRATED LUGS, CROWN & PUSHERS
  // -------------------------------------------------------
  // Stepped architectural case barrel via LatheGeometry
  const caseProfile = [
    new THREE.Vector2(1.58, -0.34),
    new THREE.Vector2(1.68, -0.26),
    new THREE.Vector2(1.71, -0.05),
    new THREE.Vector2(1.68, 0.18),
    new THREE.Vector2(1.61, 0.26),
  ];
  const outerShell = new THREE.Mesh(new THREE.LatheGeometry(caseProfile, 72), caseMat);
  outerShell.rotation.x = Math.PI / 2;
  layers.caseBody.add(outerShell);

  // Sculptural integrated curved lugs (beveled rounded profile)
  const lugGeom = createRoundedBoxGeometry(0.32, 0.86, 0.28, 0.07);
  [
    [-0.78, 1.58],
    [0.78, 1.58],
    [-0.78, -1.58],
    [0.78, -1.58],
  ].forEach(([lx, ly]) => {
    const lug = new THREE.Mesh(lugGeom, caseMat);
    lug.position.set(lx, ly, -0.14);
    lug.rotation.z = lx > 0 ? (ly > 0 ? 0.18 : -0.18) : ly > 0 ? -0.18 : 0.18;
    lug.rotation.x = ly > 0 ? 0.32 : -0.32;
    layers.caseBody.add(lug);
  });

  // Crown guards + Fluted Winding Crown at 3 o'clock
  const crownGuard = new THREE.Mesh(createRoundedBoxGeometry(0.28, 0.62, 0.32, 0.06), caseMat);
  crownGuard.position.set(1.68, 0, -0.04);
  layers.caseBody.add(crownGuard);

  const crownGroup = new THREE.Group();
  crownGroup.position.set(1.88, 0, -0.03);
  const crownStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 24), steelMat);
  crownStem.rotation.z = Math.PI / 2;
  crownGroup.add(crownStem);

  const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.2, 28), polishedAccentMat);
  crownCap.rotation.z = Math.PI / 2;
  crownCap.position.x = 0.09;
  crownGroup.add(crownCap);

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.028), caseMat);
    ridge.position.set(0.09, Math.cos(angle) * 0.22, Math.sin(angle) * 0.22);
    ridge.rotation.x = -angle;
    crownGroup.add(ridge);
  }
  layers.caseBody.add(crownGroup);

  // Two Chronograph Pushers (2 o'clock & 4 o'clock)
  [0.52, -0.52].forEach((ang) => {
    const pusher = new THREE.Group();
    const r = 1.77;
    pusher.position.set(Math.cos(ang) * r, Math.sin(ang) * r, -0.03);
    pusher.rotation.z = ang;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 18), steelMat);
    piston.rotation.z = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.1, 22), caseMat);
    head.rotation.z = Math.PI / 2;
    head.position.x = 0.12;
    pusher.add(piston, head);
    layers.caseBody.add(pusher);
  });

  // -------------------------------------------------------
  // 3. CALIBRE A-01 MECHANICAL MOVEMENT
  // -------------------------------------------------------
  const gears = [];
  const gearSpecs = [
    { x: 0.0, y: -0.44, z: -0.02, teeth: 24, rIn: 0.44, rOut: 0.53, depth: 0.07, mat: polishedAccentMat, speed: 0.55 },
    { x: -0.52, y: 0.34, z: -0.08, teeth: 18, rIn: 0.32, rOut: 0.4, depth: 0.06, mat: steelMat, speed: -0.82 },
    { x: 0.54, y: 0.32, z: -0.06, teeth: 20, rIn: 0.35, rOut: 0.43, depth: 0.06, mat: polishedAccentMat, speed: 0.72 },
    { x: 0.0, y: 0.46, z: -0.04, teeth: 16, rIn: 0.25, rOut: 0.32, depth: 0.06, mat: polishedAccentMat, speed: -1.15 },
    { x: 0.0, y: 0.0, z: -0.14, teeth: 32, rIn: 0.66, rOut: 0.74, depth: 0.05, mat: steelMat, speed: 0.22 },
  ];

  gearSpecs.forEach((spec) => {
    const mesh = new THREE.Mesh(
      createGearGeometry(spec.teeth, spec.rIn, spec.rOut, spec.depth, 0.06),
      spec.mat,
    );
    mesh.position.set(spec.x, spec.y, spec.z);
    layers.movement.add(mesh);
    gears.push({ mesh, speed: spec.speed });

    const ruby = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, spec.depth + 0.045, 18), rubyMat);
    ruby.rotation.x = Math.PI / 2;
    ruby.position.set(spec.x, spec.y, spec.z + 0.01);
    layers.movement.add(ruby);
  });

  // Chamfered Tourbillon Bridge Bar
  const bridge = new THREE.Mesh(createRoundedBoxGeometry(1.68, 0.13, 0.06, 0.04), steelMat);
  bridge.position.set(0, -0.44, 0.045);
  layers.movement.add(bridge);

  // Oscillating Balance Wheel
  const balanceWheel = new THREE.Group();
  balanceWheel.position.set(0, -0.44, 0.075);
  const bwRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.026, 16, 48), polishedAccentMat);
  const bwBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.032, 0.02), polishedAccentMat);
  const bwHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), rubyMat);
  bwHub.rotation.x = Math.PI / 2;
  balanceWheel.add(bwRim, bwBar, bwHub);
  layers.movement.add(balanceWheel);

  // -------------------------------------------------------
  // 4. OPEN-HEART SUNBURST DIAL & LUMINOUS INDICES
  // -------------------------------------------------------
  const dialRingShape = new THREE.Shape();
  dialRingShape.absarc(0, 0, 1.44, 0, Math.PI * 2, false);
  const lowerWin = new THREE.Path();
  lowerWin.absarc(0, -0.44, 0.43, 0, Math.PI * 2, true);
  dialRingShape.holes.push(lowerWin);

  const upperWin = new THREE.Path();
  upperWin.absarc(0, 0.46, 0.33, 0, Math.PI * 2, true);
  dialRingShape.holes.push(upperWin);

  const dialGeom = new THREE.ExtrudeGeometry(dialRingShape, { depth: 0.04, bevelEnabled: false });
  dialGeom.center();
  const posAttr = dialGeom.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = posAttr.getX(i) / 2.88 + 0.5;
    uvArr[i * 2 + 1] = posAttr.getY(i) / 2.88 + 0.5;
  }
  dialGeom.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

  const dialPlate = new THREE.Mesh(dialGeom, dialMat);
  dialPlate.position.z = 0.095;
  layers.dial.add(dialPlate);

  const lowerApertureRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.024, 16, 48), polishedAccentMat);
  lowerApertureRing.position.set(0, -0.44, 0.12);
  const upperApertureRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 16, 48), polishedAccentMat);
  upperApertureRing.position.set(0, 0.46, 0.12);
  layers.dial.add(lowerApertureRing, upperApertureRing);

  // 12 Sculpted Luminous Baton Hour Indices + 60 Minute Track Marks
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const isCardinal = i % 15 === 0;
    const r = isHour ? 1.22 : 1.34;

    if (isHour) {
      const len = isCardinal ? 0.27 : 0.19;
      const wid = isCardinal ? 0.072 : 0.046;
      const holder = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.042), polishedAccentMat);
      holder.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.13);
      holder.rotation.z = -angle;
      layers.dial.add(holder);

      const lumeStrip = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.52, len * 0.76, 0.018), lumeMat);
      lumeStrip.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.153);
      lumeStrip.rotation.z = -angle;
      layers.dial.add(lumeStrip);
    } else {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.055, 0.014), steelMat);
      tick.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.12);
      tick.rotation.z = -angle;
      layers.dial.add(tick);
    }
  }

  // Inner Chapter Ring
  const chapterRing = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.41, 0.15, 64, 1, true), caseMat);
  chapterRing.rotation.x = Math.PI / 2;
  chapterRing.position.z = 0.16;
  layers.dial.add(chapterRing);

  // -------------------------------------------------------
  // 5. DAUPHINE HANDS
  // -------------------------------------------------------
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.2;
  const hourBlade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.76, 0.026), polishedAccentMat);
  hourBlade.position.y = 0.31;
  const hourLume = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.5, 0.015), lumeMat);
  hourLume.position.set(0, 0.35, 0.014);
  hourHandPivot.add(hourBlade, hourLume);
  layers.hands.add(hourHandPivot);

  const minuteHandPivot = new THREE.Group();
  minuteHandPivot.position.z = 0.242;
  const minBlade = new THREE.Mesh(new THREE.BoxGeometry(0.068, 1.12, 0.022), polishedAccentMat);
  minBlade.position.y = 0.47;
  const minLume = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.82, 0.014), lumeMat);
  minLume.position.set(0, 0.53, 0.013);
  minuteHandPivot.add(minBlade, minLume);
  layers.hands.add(minuteHandPivot);

  const secondHandPivot = new THREE.Group();
  secondHandPivot.position.z = 0.28;
  const secNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.44, 0.014), secondsMat);
  secNeedle.position.y = 0.46;
  const secTail = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.017, 12, 24), secondsMat);
  secTail.position.y = -0.25;
  secondHandPivot.add(secNeedle, secTail);
  layers.hands.add(secondHandPivot);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.09, 0.15, 24), polishedAccentMat);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.25;
  layers.hands.add(centerPin);

  // -------------------------------------------------------
  // 6. ENGRAVED TACHYMETER BEZEL WITH 8 GOLD SCREWS
  // -------------------------------------------------------
  // Outer metal bezel collar
  const bezelCollar = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.135, 28, 72), caseMat);
  bezelCollar.scale.set(1, 1, 0.72);
  bezelCollar.position.z = 0.27;
  layers.bezel.add(bezelCollar);

  // Flat engraved tachymeter ceramic/metal insert ring
  const tachyGeom = new THREE.RingGeometry(1.41, 1.66, 72);
  const tPos = tachyGeom.attributes.position;
  const tUv = new Float32Array(tPos.count * 2);
  for (let i = 0; i < tPos.count; i++) {
    tUv[i * 2] = tPos.getX(i) / (1.66 * 2.02) + 0.5;
    tUv[i * 2 + 1] = tPos.getY(i) / (1.66 * 2.02) + 0.5;
  }
  tachyGeom.setAttribute("uv", new THREE.BufferAttribute(tUv, 2));
  const tachyInsert = new THREE.Mesh(tachyGeom, bezelFaceMat);
  tachyInsert.position.z = 0.365;
  layers.bezel.add(tachyInsert);

  // Inner polished gold bezel fillet
  const bezelFillet = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.022, 16, 72), polishedAccentMat);
  bezelFillet.position.z = 0.368;
  layers.bezel.add(bezelFillet);

  // 8 Recessed Hexagonal Gold Screws
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.024, 6), polishedAccentMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(Math.cos(ang) * 1.54, Math.sin(ang) * 1.54, 0.372);
    layers.bezel.add(screw);
  }

  // -------------------------------------------------------
  // 7. DOMED FRESNEL SAPPHIRE CRYSTAL
  // -------------------------------------------------------
  const crystalGeom = new THREE.SphereGeometry(2.6, 64, 28, 0, Math.PI * 2, 0, 0.59);
  const crystal = new THREE.Mesh(crystalGeom, crystalMat);
  crystal.rotation.x = Math.PI / 2;
  crystal.position.z = -1.8;
  layers.crystal.add(crystal);

  const crystalRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.01, 12, 72),
    new THREE.MeshBasicMaterial({ color: 0x99ccff, transparent: true, opacity: 0.32 }),
  );
  crystalRim.position.z = 0.385;
  layers.crystal.add(crystalRim);

  // -------------------------------------------------------
  // 8. CHAMFERED ARTICULATED MULTI-LINK BRACELET
  // -------------------------------------------------------
  const linkCount = 8;
  [-1, 1].forEach((dir) => {
    for (let i = 0; i < linkCount; i++) {
      const t = i / (linkCount - 1);
      const y = dir * (1.84 + i * 0.41);
      const zCurve = -0.2 - Math.pow(t, 1.65) * 1.48;
      const tilt = dir * (0.16 + t * 0.72);
      const width = 1.42 - t * 0.24;

      const linkGroup = new THREE.Group();
      linkGroup.position.set(0, y, zCurve);
      linkGroup.rotation.x = tilt;

      const sideW = width * 0.32;
      const leftGeom = createRoundedBoxGeometry(sideW, 0.36, 0.16, 0.05);
      const midGeom = createRoundedBoxGeometry(width * 0.33, 0.34, 0.18, 0.05);

      const leftLink = new THREE.Mesh(leftGeom, strapMat);
      leftLink.position.x = -(width / 2 - sideW / 2);

      const rightLink = new THREE.Mesh(leftGeom, strapMat);
      rightLink.position.x = width / 2 - sideW / 2;

      const midLink = new THREE.Mesh(midGeom, caseMat);
      linkGroup.add(leftLink, rightLink, midLink);
      layers.strap.add(linkGroup);
    }
  });

  // Hotspot Anchors
  const anchors = {
    crystal: new THREE.Object3D(),
    movement: new THREE.Object3D(),
    caseBody: new THREE.Object3D(),
  };
  anchors.crystal.position.set(1.05, 0.85, 0.42);
  layers.crystal.add(anchors.crystal);

  anchors.movement.position.set(-0.85, -0.44, 0.08);
  layers.movement.add(anchors.movement);

  anchors.caseBody.position.set(1.9, 0.0, 0.0);
  layers.caseBody.add(anchors.caseBody);

  // Animation tick
  function update(dt, elapsed) {
    gears.forEach((g) => {
      g.mesh.rotation.z += g.speed * dt;
    });
    balanceWheel.rotation.z = Math.sin(elapsed * 16.0) * 0.56;

    const now = new Date();
    const ms = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + ms / 60;
    const hrs = (now.getHours() % 12) + mins / 60;

    secondHandPivot.rotation.z = -(ms / 60) * Math.PI * 2;
    minuteHandPivot.rotation.z = -(mins / 60) * Math.PI * 2;
    hourHandPivot.rotation.z = -(hrs / 12) * Math.PI * 2;
  }

  function setExplode(amount) {
    const e = THREE.MathUtils.clamp(amount, 0, 1);
    layers.crystal.position.z = e * 2.1;
    layers.bezel.position.z = e * 1.44;
    layers.hands.position.z = e * 0.92;
    layers.dial.position.z = e * 0.44;
    layers.movement.position.z = -e * 0.14;
    layers.caseBody.position.z = -e * 0.72;
    layers.backplate.position.z = -e * 1.38;
    layers.strap.position.z = -e * 0.82;
  }

  function applyCaseFinish(key) {
    const p = CASE_PRESETS[key];
    if (!p) return null;
    caseMat.color.setHex(p.color);
    caseMat.metalness = p.metalness;
    caseMat.roughness = p.roughness;
    caseMat.clearcoat = p.clearcoat;
    strapMat.color.setHex(p.strapColor);
    strapMat.roughness = p.strapRoughness;

    const nextBezel = createTachymeterTexture(p.bezelHex, p.bezelInk);
    bezelFaceMat.map = nextBezel;
    bezelFaceMat.needsUpdate = true;
    bezelTex.dispose();
    bezelTex = nextBezel;
    return p;
  }

  function applyDialTheme(key) {
    const p = DIAL_PRESETS[key];
    if (!p) return null;
    const nextTex = createSunburstDialTexture(p.base, p.accent, p.ink);
    dialMat.map = nextTex;
    dialMat.needsUpdate = true;
    dialTex.dispose();
    dialTex = nextTex;
    lumeMat.emissive.setHex(p.lume);
    secondsMat.color.setHex(p.seconds);
    secondsMat.emissive.setHex(p.seconds);
    return p;
  }

  return {
    root,
    layers,
    anchors,
    update,
    setExplode,
    applyCaseFinish,
    applyDialTheme,
  };
}

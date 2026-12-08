import * as THREE from "three";
import { getActivePerfumeBrand } from "./brands.js";

const ACTIVE_BRAND = getActivePerfumeBrand().data;
export const BRAND_DATA = ACTIVE_BRAND;
export const FRAGRANCES = ACTIVE_BRAND.fragrances;

export const SPACE_STYLES = {
  personal: {
    bottleColor: 0xedeae4,
    bottleOpacity: 0.92,
    bottleRoughness: 0.36,
    bottleMetalness: 0.05,
    capColor: 0xe6e2da,
    capRoughness: 0.32,
    labelBg: "#f2efe9",
    labelText: "#141416",
    auraScale: 0.72,
    auraOpacity: 0.25,
    particleSpread: 1.45,
  },
  expressive: {
    bottleColor: 0xf7f8fa,
    bottleOpacity: 0.22,
    bottleRoughness: 0.05,
    bottleMetalness: 0.05,
    capColor: 0x16171c,
    capRoughness: 0.22,
    labelBg: "#f6f4ef",
    labelText: "#101114",
    auraScale: 1.15,
    auraOpacity: 0.45,
    particleSpread: 2.35,
  },
  bold: {
    bottleColor: 0x0b0c10,
    bottleOpacity: 0.92,
    bottleRoughness: 0.16,
    bottleMetalness: 0.22,
    capColor: 0x0d0e12,
    capRoughness: 0.14,
    labelBg: "#0d0e12",
    labelText: "#f5f2eb",
    auraScale: 1.65,
    auraOpacity: 0.72,
    particleSpread: 3.4,
  },
};

// High-resolution crisp Swiss minimalist Commodity bottle label texture
function createCommodityLabel(fragranceKey, spaceKey) {
  const frag = FRAGRANCES[fragranceKey];
  const sp = frag.spaces[spaceKey];
  const st = SPACE_STYLES[spaceKey];

  const w = 1024;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = st.labelBg;
  ctx.fillRect(0, 0, w, h);

  // Subtle tactile cotton paper micro-grain
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = spaceKey === "bold" ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.025)";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // Minimalist hairline frame
  ctx.strokeStyle = spaceKey === "bold" ? "rgba(245,242,235,0.22)" : "rgba(18,18,20,0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  ctx.fillStyle = st.labelText;
  ctx.textAlign = "center";

  // Brand top mark
  ctx.font = "600 32px 'Space Grotesk', system-ui, sans-serif";
  ctx.fillText(ACTIVE_BRAND.spacedTitle, w / 2, 165);

  // Divider hairline
  ctx.fillRect(w / 2 - 110, 205, 220, 2);

  // Giant bold Fragrance Name + Scent Space Symbol (auto-sized for longer names)
  const displayName = spaceKey === "expressive" ? frag.name : `${frag.name}${sp.symbol}`;
  const fontSize = displayName.length > 9 ? 76 : displayName.length > 6 ? 98 : 132;
  ctx.font = `700 ${fontSize}px 'Space Grotesk', system-ui, sans-serif`;
  ctx.fillText(displayName, w / 2, 408);

  // Scent Space badge
  ctx.font = "600 34px 'JetBrains Mono', monospace";
  ctx.globalAlpha = 0.85;
  ctx.fillText(sp.label, w / 2, 495);

  // Key notes printed cleanly
  ctx.globalAlpha = 0.65;
  ctx.font = "500 22px 'Space Grotesk', sans-serif";
  ctx.fillText(sp.notes.slice(0, 3).join("  •  ").toUpperCase(), w / 2, 610);

  // Concentration & Volume footer
  ctx.globalAlpha = 0.78;
  ctx.font = "600 24px 'JetBrains Mono', monospace";
  ctx.fillText("EAU DE PARFUM", w / 2, 825);
  ctx.globalAlpha = 0.55;
  ctx.font = "500 22px 'JetBrains Mono', monospace";
  ctx.fillText(ACTIVE_BRAND.volumeFooter, w / 2, 875);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCommodityBottle() {
  const root = new THREE.Group();

  // Separate Z/Y layers for smooth Exploded View + Spray Animation
  const parts = {
    glassBody: new THREE.Group(),
    liquid: new THREE.Group(),
    atomizer: new THREE.Group(),
    cap: new THREE.Group(),
    aura: new THREE.Group(),
  };
  Object.values(parts).forEach((p) => root.add(p));

  // Shared PBR Materials
  const glassOuterMat = new THREE.MeshPhysicalMaterial({
    color: SPACE_STYLES.expressive.bottleColor,
    transparent: true,
    opacity: SPACE_STYLES.expressive.bottleOpacity,
    roughness: SPACE_STYLES.expressive.bottleRoughness,
    metalness: SPACE_STYLES.expressive.bottleMetalness,
    ior: 1.54,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.5,
    depthWrite: false,
  });

  // Heavy solid crystal glass base block (gives authentic luxury weight)
  const glassBaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: FRAGRANCES.one.liquidHex,
    emissive: FRAGRANCES.one.liquidHex,
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.86,
    clearcoat: 0.85,
    envMapIntensity: 1.15,
  });

  const metalCollarMat = new THREE.MeshPhysicalMaterial({
    color: 0xd5dae2,
    metalness: 0.98,
    roughness: 0.16,
    clearcoat: 0.5,
    envMapIntensity: 1.45,
  });

  const capMat = new THREE.MeshPhysicalMaterial({
    color: SPACE_STYLES.expressive.capColor,
    metalness: 0.72,
    roughness: SPACE_STYLES.expressive.capRoughness,
    clearcoat: 0.45,
    envMapIntensity: 1.35,
  });

  let labelTex = createCommodityLabel("one", "expressive");
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.62,
    metalness: 0.04,
  });

  // -------------------------------------------------------
  // 1. ARCHITECTURAL MONOLITHIC CYLINDER FLACON
  // -------------------------------------------------------
  // Heavy thick glass bottom pedestal
  const baseGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.13, 0.48, 64), glassBaseMat);
  baseGlass.position.y = -1.68;
  parts.glassBody.add(baseGlass);

  // Main outer glass cylinder wall
  const bodyGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.16, 2.95, 64), glassOuterMat);
  bodyGlass.position.y = -0.02;
  parts.glassBody.add(bodyGlass);

  // Rounded glass shoulder taper
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 1.17, 0.36, 64), glassOuterMat);
  shoulder.position.y = 1.62;
  parts.glassBody.add(shoulder);

  // Subtle curved specular glass rim rings (accentuate cylinder edges)
  const rimMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 });
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.01, 12, 72), rimMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 1.45;
  const botRim = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.012, 12, 72), rimMat);
  botRim.rotation.x = Math.PI / 2;
  botRim.position.y = -1.91;
  parts.glassBody.add(topRim, botRim);

  // Wrapped front minimalist cotton label (curved segment on front of cylinder)
  const labelGeom = new THREE.CylinderGeometry(1.192, 1.176, 1.92, 48, 1, true, -0.78, 1.56);
  const labelMesh = new THREE.Mesh(labelGeom, labelMat);
  labelMesh.position.y = -0.02;
  parts.glassBody.add(labelMesh);

  // -------------------------------------------------------
  // 2. INTERNAL PERFUME LIQUID & CURVED DIP TUBE
  // -------------------------------------------------------
  const liquidVol = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.04, 2.48, 56), liquidMat);
  liquidVol.position.y = -0.18;
  parts.liquid.add(liquidVol);

  // Luminous liquid surface meniscus
  const meniscus = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.02, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xffe6bd, transparent: true, opacity: 0.45 }),
  );
  meniscus.rotation.x = Math.PI / 2;
  meniscus.position.y = 1.06;
  parts.liquid.add(meniscus);

  // Curved transparent internal dip tube running down to bottom-right corner
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.82, 0),
    new THREE.Vector3(0.02, 0.6, 0.04),
    new THREE.Vector3(0.18, -0.5, 0.14),
    new THREE.Vector3(0.56, -1.38, 0.28),
  ]);
  const dipTube = new THREE.Mesh(
    new THREE.TubeGeometry(tubeCurve, 28, 0.028, 12, false),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1 }),
  );
  parts.liquid.add(dipTube);

  // -------------------------------------------------------
  // 3. MACHINED ALUMINUM ATOMIZER COLLAR & NOZZLE
  // -------------------------------------------------------
  const neckRing = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.24, 48), metalCollarMat);
  neckRing.position.y = 1.88;
  parts.atomizer.add(neckRing);

  const sprayHead = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.38, 40), metalCollarMat);
  sprayHead.position.y = 2.18;
  parts.atomizer.add(sprayHead);

  // Tiny recessed black spray pinhole facing forward
  const orifice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.4 }),
  );
  orifice.rotation.x = Math.PI / 2;
  orifice.position.set(0, 2.22, 0.32);
  parts.atomizer.add(orifice);

  // -------------------------------------------------------
  // 4. WEIGHTED MAGNETIC CAP (Lifts smoothly in Exploded View / Spray!)
  // -------------------------------------------------------
  const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.05, 56), capMat);
  capBody.position.y = 2.32;
  parts.cap.add(capBody);

  // Subtle gold/metallic precision bevel ring at bottom of cap
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 14, 64), metalCollarMat);
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 1.81;
  parts.cap.add(capRing);

  // Top embossed medallion disc on cap
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.75, 0.04, 56), metalCollarMat);
  capTop.position.y = 2.85;
  parts.cap.add(capTop);

  // -------------------------------------------------------
  // 5. SCENT SPACE 3D PROJECTION AURA RINGS & FLOATING NOTES
  // -------------------------------------------------------
  const auraRings = [];
  const auraMat = new THREE.MeshBasicMaterial({
    color: FRAGRANCES.one.glowHex,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  [1.65, 2.2, 2.8].forEach((r, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 10, 96), auraMat);
    ring.rotation.x = Math.PI / 2 + (idx - 1) * 0.22;
    ring.rotation.y = idx * 0.4;
    parts.aura.add(ring);
    auraRings.push(ring);
  });

  // Scent-space ambient aroma cloud around bottle
  const cloudCount = 160;
  const cloudBasePos = new Float32Array(cloudCount * 3);
  const cloudPos = new Float32Array(cloudCount * 3);
  for (let i = 0; i < cloudCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 1.15 + Math.random() * 1.4;
    const y = (Math.random() - 0.45) * 4.2;
    cloudBasePos[i * 3] = Math.cos(ang) * rad;
    cloudBasePos[i * 3 + 1] = y;
    cloudBasePos[i * 3 + 2] = Math.sin(ang) * rad;
    cloudPos[i * 3] = cloudBasePos[i * 3];
    cloudPos[i * 3 + 1] = cloudBasePos[i * 3 + 1];
    cloudPos[i * 3 + 2] = cloudBasePos[i * 3 + 2];
  }
  const cloudGeom = new THREE.BufferGeometry();
  cloudGeom.setAttribute("position", new THREE.BufferAttribute(cloudPos, 3));
  const cloudMat = new THREE.PointsMaterial({
    color: FRAGRANCES.one.glowHex,
    size: 0.048,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const aromaCloud = new THREE.Points(cloudGeom, cloudMat);
  parts.aura.add(aromaCloud);

  // Interactive Atomizer Spray Mist Particles (fires forward from nozzle!)
  const mistCount = 90;
  const mistData = [];
  const mistPos = new Float32Array(mistCount * 3);
  const mistGeom = new THREE.BufferGeometry();
  mistGeom.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
  const mistMat = new THREE.PointsMaterial({
    color: 0xfff5e4,
    size: 0.075,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mistPoints = new THREE.Points(mistGeom, mistMat);
  root.add(mistPoints);

  let sprayTimer = 0;

  function triggerSpray() {
    sprayTimer = 1.65;
    mistData.length = 0;
    for (let i = 0; i < mistCount; i++) {
      const spreadX = (Math.random() - 0.5) * 2.2;
      const spreadY = (Math.random() - 0.35) * 1.8;
      const speedZ = 2.4 + Math.random() * 3.2;
      mistData.push({
        x: 0,
        y: 2.22,
        z: 0.38,
        vx: spreadX,
        vy: spreadY,
        vz: speedZ,
      });
    }
  }

  // Hotspot anchors
  const anchors = {
    cap: new THREE.Object3D(),
    atomizer: new THREE.Object3D(),
    liquid: new THREE.Object3D(),
  };
  anchors.cap.position.set(0.85, 2.35, 0);
  parts.cap.add(anchors.cap);

  anchors.atomizer.position.set(-0.55, 2.15, 0.2);
  parts.atomizer.add(anchors.atomizer);

  anchors.liquid.position.set(1.2, -0.3, 0);
  parts.glassBody.add(anchors.liquid);

  // Smooth target aura scale for Scent Space transitions
  let targetAuraScale = SPACE_STYLES.expressive.auraScale;
  let currentAuraScale = targetAuraScale;
  let targetAuraOpacity = SPACE_STYLES.expressive.auraOpacity;

  function applyEdition(fragranceKey, spaceKey) {
    const frag = FRAGRANCES[fragranceKey];
    const st = SPACE_STYLES[spaceKey];
    if (!frag || !st) return null;

    // Update glass flacon opacity/tint/finish (Personal = matte pearl, Expressive = clear, Bold = obsidian)
    glassOuterMat.color.setHex(st.bottleColor);
    glassOuterMat.opacity = st.bottleOpacity;
    glassOuterMat.roughness = st.bottleRoughness;
    glassOuterMat.metalness = st.bottleMetalness;

    capMat.color.setHex(st.capColor);
    capMat.roughness = st.capRoughness;

    // Update perfume liquid & glowing aroma particles
    liquidMat.color.setHex(frag.liquidHex);
    liquidMat.emissive.setHex(frag.liquidHex);
    auraMat.color.setHex(frag.glowHex);
    cloudMat.color.setHex(frag.glowHex);

    targetAuraScale = st.auraScale;
    targetAuraOpacity = st.auraOpacity;

    // Re-render razor-sharp bottle label
    const nextTex = createCommodityLabel(fragranceKey, spaceKey);
    labelMat.map = nextTex;
    labelMat.needsUpdate = true;
    labelTex.dispose();
    labelTex = nextTex;

    return { frag, space: frag.spaces[spaceKey], style: st };
  }

  function setExplode(amount) {
    const e = THREE.MathUtils.clamp(amount, 0, 1);
    const sprayBoost = sprayTimer > 0.2 ? Math.min(1, sprayTimer * 1.4) : 0;
    const capLift = Math.max(e * 1.45, sprayBoost * 1.25);

    parts.cap.position.y = capLift;
    parts.atomizer.position.y = e * 0.45;
    parts.liquid.position.y = -e * 0.22;
    parts.glassBody.position.y = -e * 0.12;
  }

  function update(dt, elapsed) {
    // Smooth Scent Space aura scale expansion
    currentAuraScale = THREE.MathUtils.damp(currentAuraScale, targetAuraScale, 4.5, dt);
    parts.aura.scale.setScalar(currentAuraScale);
    auraMat.opacity = THREE.MathUtils.damp(auraMat.opacity, targetAuraOpacity, 5.0, dt);

    auraRings.forEach((ring, i) => {
      ring.rotation.z = elapsed * (i % 2 === 0 ? 0.18 : -0.14);
    });

    // Organic rising aroma motes
    const arr = cloudGeom.attributes.position.array;
    for (let i = 0; i < cloudCount; i++) {
      const i3 = i * 3;
      const angle = elapsed * 0.22 + i * 0.13;
      arr[i3] = cloudBasePos[i3] * Math.cos(angle * 0.2) - cloudBasePos[i3 + 2] * Math.sin(angle * 0.2);
      arr[i3 + 1] = ((cloudBasePos[i3 + 1] + elapsed * 0.35 + 2.2) % 4.4) - 2.2;
      arr[i3 + 2] = cloudBasePos[i3] * Math.sin(angle * 0.2) + cloudBasePos[i3 + 2] * Math.cos(angle * 0.2);
    }
    cloudGeom.attributes.position.needsUpdate = true;

    // Update spray mist burst
    if (sprayTimer > 0) {
      sprayTimer = Math.max(0, sprayTimer - dt);
      const mArr = mistGeom.attributes.position.array;
      for (let i = 0; i < mistData.length; i++) {
        const p = mistData[i];
        p.vx *= 1 - dt * 1.5;
        p.vy = p.vy * (1 - dt * 1.4) + 0.35 * dt;
        p.vz *= 1 - dt * 1.8;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        mArr[i * 3] = p.x;
        mArr[i * 3 + 1] = p.y;
        mArr[i * 3 + 2] = p.z;
      }
      mistGeom.attributes.position.needsUpdate = true;
      mistMat.opacity = Math.min(0.82, (sprayTimer / 1.65) * 1.1);
    } else {
      mistMat.opacity = 0;
    }
  }

  return {
    root,
    parts,
    anchors,
    applyEdition,
    setExplode,
    triggerSpray,
    update,
  };
}

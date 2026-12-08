import * as THREE from "three";
import { SoundEngine } from "./audio.js";
import { Monetization } from "./monetization.js";

// Deterministic seeded PRNG for Daily Challenge mode
function createSeededRandom(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getRank(score) {
  if (score >= 60) return "GODLIKE";
  if (score >= 40) return "MASTER";
  if (score >= 25) return "PRO";
  if (score >= 12) return "SHARP";
  return "ROOKIE";
}

// Config constants
const BLOCK_HEIGHT = 0.62;
const BASE_SIZE = 4.2;
const PERFECT_TOLERANCE = 0.22;
const SPAWN_OFFSET = 6.2;
const COMBO_GROW_THRESHOLD = 5;

class SkyStackGame {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.sound = new SoundEngine();

    // DOM elements
    this.ui = {
      bestScore: document.getElementById("best-score"),
      soundBtn: document.getElementById("sound-btn"),
      scoreContainer: document.getElementById("score-container"),
      liveScore: document.getElementById("live-score"),
      comboBadge: document.getElementById("combo-badge"),
      callout: document.getElementById("callout"),
      startScreen: document.getElementById("start-screen"),
      gameoverScreen: document.getElementById("gameover-screen"),
      playBtn: document.getElementById("play-btn"),
      retryBtn: document.getElementById("retry-btn"),
      reviveBtn: document.getElementById("revive-btn"),
      shareBtn: document.getElementById("share-btn"),
      shareFeedback: document.getElementById("share-feedback"),
      finalScore: document.getElementById("final-score"),
      newBestBadge: document.getElementById("new-best-badge"),
      resultTag: document.getElementById("result-tag"),
      statCombo: document.getElementById("stat-combo"),
      statPerfects: document.getElementById("stat-perfects"),
      statRank: document.getElementById("stat-rank"),
      modeBtns: Array.from(document.querySelectorAll(".mode-btn")),
    };

    // Game state
    this.state = "menu"; // menu | playing | gameover
    this.mode = "endless"; // endless | daily
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.revivedThisRun = false;
    this.rng = Math.random;

    // 3D objects
    this.stack = [];
    this.debris = [];
    this.rings = [];
    this.particles = [];
    this.activeBlock = null;
    this.moveAxis = "x";
    this.moveDir = 1;
    this.moveSpeed = 4.6;
    this.hueBase = Math.random();
    this.cameraTargetY = 3.2;
    this.cameraZoom = 1;
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    this.initThree();
    this.initEvents();
    this.loadBestScore();
    this.buildPreviewTower();

    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.renderer.setAnimationLoop(() => this.loop());
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();

    // Orthographic isometric camera
    this.frustumSize = 14.5;
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    this.updateCameraFrustum();
    this.camera.position.set(14, 14, 14);
    this.camera.lookAt(0, 2, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xdff2ff, 0x261645, 1.15);
    this.scene.add(hemi);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.dirLight.position.set(10, 22, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 65;
    const d = 10;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    const rimLight = new THREE.DirectionalLight(0x52d1ff, 0.9);
    rimLight.position.set(-12, 8, -10);
    this.scene.add(rimLight);
  }

  updateCameraFrustum() {
    const aspect = window.innerWidth / window.innerHeight;
    // Slightly widen view on narrow portrait mobile screens so wide swings stay visible
    const portraitBoost = aspect < 0.75 ? 1.25 : 1.0;
    const height = (this.frustumSize * portraitBoost) / this.cameraZoom;
    const width = height * aspect;
    this.camera.left = -width / 2;
    this.camera.right = width / 2;
    this.camera.top = height / 2;
    this.camera.bottom = -height / 2;
    this.camera.updateProjectionMatrix();
  }

  initEvents() {
    window.addEventListener("resize", () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.updateCameraFrustum();
    });

    this.ui.soundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const muted = this.sound.toggleMute();
      this.ui.soundBtn.textContent = muted ? "🔇" : "🔊";
    });

    this.ui.modeBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.mode = btn.dataset.mode;
        this.ui.modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        this.loadBestScore();
      });
    });

    this.ui.playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.startGame();
    });

    this.ui.retryBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.startGame();
    });

    this.ui.reviveBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const granted = await Monetization.requestRewardedRevive();
      if (granted) this.reviveRun();
    });

    this.ui.shareBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.shareScore();
    });

    // Core gameplay tap/click/spacebar
    const handleAction = (e) => {
      if (this.state !== "playing") return;
      if (e.target && e.target.closest("button")) return;
      e.preventDefault();
      this.placeActiveBlock();
    };

    window.addEventListener("pointerdown", handleAction, { passive: false });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "ArrowDown" || e.code === "Enter") {
        e.preventDefault();
        if (this.state === "playing") {
          this.placeActiveBlock();
        } else if (this.state === "menu" || this.state === "gameover") {
          this.startGame();
        }
      }
    });
  }

  getBestKey() {
    return this.mode === "daily" ? `skystack_daily_${getTodayKey()}` : "skystack_endless_best";
  }

  loadBestScore() {
    const val = Number(localStorage.getItem(this.getBestKey()) || 0);
    this.ui.bestScore.textContent = String(val);
    return val;
  }

  saveBestScore(score) {
    const current = this.loadBestScore();
    if (score > current) {
      localStorage.setItem(this.getBestKey(), String(score));
      this.ui.bestScore.textContent = String(score);
      return true;
    }
    return false;
  }

  getBlockColor(level) {
    const hue = (this.hueBase + level * 0.028) % 1;
    const color = new THREE.Color();
    color.setHSL(hue, 0.78, 0.56);
    return color;
  }

  updateSkyBackground(level) {
    const topHue = ((this.hueBase * 360 + level * 4.5 + 215) % 360).toFixed(0);
    const botHue = ((this.hueBase * 360 + level * 4.5 + 265) % 360).toFixed(0);
    document.body.style.background = `linear-gradient(180deg, hsl(${topHue}, 44%, 13%) 0%, hsl(${botHue}, 52%, 23%) 100%)`;
  }

  disposeMesh(mesh) {
    if (!mesh) return;
    this.scene.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    if (typeof mesh.dispose === "function") mesh.dispose();
  }

  clearScene() {
    this.stack.forEach((b) => this.disposeMesh(b.mesh));
    this.debris.forEach((d) => this.disposeMesh(d.mesh));
    this.rings.forEach((r) => this.disposeMesh(r.mesh));
    this.particles.forEach((p) => this.disposeMesh(p.mesh));
    if (this.activeBlock) this.disposeMesh(this.activeBlock.mesh);

    this.stack = [];
    this.debris = [];
    this.rings = [];
    this.particles = [];
    this.activeBlock = null;
  }

  createBlockMesh(w, h, d, color) {
    const geom = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.28,
      metalness: 0.12,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  buildPreviewTower() {
    this.clearScene();
    this.hueBase = 0.88;
    this.updateSkyBackground(0);

    // Tall pedestal base
    const baseHeight = 4.4;
    const baseMesh = this.createBlockMesh(BASE_SIZE, baseHeight, BASE_SIZE, this.getBlockColor(0));
    baseMesh.position.set(0, -baseHeight / 2, 0);
    this.stack.push({ mesh: baseMesh, x: 0, z: 0, w: BASE_SIZE, d: BASE_SIZE, y: 0 });

    // A few decorative blocks for the title screen
    for (let i = 1; i <= 5; i++) {
      const shrink = 1 - i * 0.04;
      const w = BASE_SIZE * shrink;
      const d = BASE_SIZE * shrink;
      const y = (i - 0.5) * BLOCK_HEIGHT;
      const m = this.createBlockMesh(w, BLOCK_HEIGHT, d, this.getBlockColor(i));
      m.position.set(0, y, 0);
      this.stack.push({ mesh: m, x: 0, z: 0, w, d, y });
    }
    this.cameraTargetY = 2.6;
    this.cameraZoom = 1;
    this.updateCameraFrustum();
  }

  startGame() {
    this.sound.init();
    this.clearScene();

    if (this.mode === "daily") {
      this.rng = createSeededRandom(`SKYSTACK-${getTodayKey()}`);
    } else {
      this.rng = Math.random;
    }

    this.hueBase = this.rng();
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.revivedThisRun = false;
    this.cameraZoom = 1;
    this.updateCameraFrustum();

    // Foundation pedestal
    const baseHeight = 5.0;
    const baseMesh = this.createBlockMesh(BASE_SIZE, baseHeight, BASE_SIZE, this.getBlockColor(0));
    baseMesh.position.set(0, -baseHeight / 2, 0);
    this.stack.push({ mesh: baseMesh, x: 0, z: 0, w: BASE_SIZE, d: BASE_SIZE, y: 0 });

    this.state = "playing";
    this.ui.startScreen.classList.add("hidden");
    this.ui.gameoverScreen.classList.add("hidden");
    this.ui.scoreContainer.classList.remove("hidden");
    this.ui.liveScore.textContent = "0";
    this.ui.comboBadge.classList.add("hidden");
    this.ui.callout.classList.add("hidden");
    this.ui.shareFeedback.classList.add("hidden");

    this.updateSkyBackground(0);
    this.spawnNextBlock();
    Monetization.gameplayStart();
  }

  spawnNextBlock() {
    const top = this.stack[this.stack.length - 1];
    const level = this.stack.length;
    this.moveAxis = level % 2 === 1 ? "x" : "z";
    this.moveDir = this.rng() > 0.5 ? 1 : -1;

    // Smooth difficulty curve (gets spicy around floor 20-30!)
    const speedRamp = Math.min(4.6 + level * 0.145, 11.4);
    const dailyJitter = this.mode === "daily" ? (this.rng() - 0.5) * 0.9 : 0;
    this.moveSpeed = Math.max(4.4, speedRamp + dailyJitter);

    const y = (level - 0.5) * BLOCK_HEIGHT;
    const mesh = this.createBlockMesh(top.w, BLOCK_HEIGHT, top.d, this.getBlockColor(level));

    const startX = this.moveAxis === "x" ? top.x - this.moveDir * SPAWN_OFFSET : top.x;
    const startZ = this.moveAxis === "z" ? top.z - this.moveDir * SPAWN_OFFSET : top.z;
    mesh.position.set(startX, y, startZ);

    this.activeBlock = {
      mesh,
      x: startX,
      z: startZ,
      y,
      w: top.w,
      d: top.d,
      level,
    };

    this.cameraTargetY = y + 2.2;
    this.updateSkyBackground(level);
  }

  placeActiveBlock() {
    if (!this.activeBlock) return;

    const curr = this.activeBlock;
    const prev = this.stack[this.stack.length - 1];
    const axis = this.moveAxis;
    const sizeKey = axis === "x" ? "w" : "d";

    const delta = curr[axis] - prev[axis];
    const absDelta = Math.abs(delta);
    const overlap = prev[sizeKey] - absDelta;

    // Complete miss -> game over
    if (overlap <= 0.08) {
      this.spawnDebris(curr.mesh, axis, this.moveDir * 1.4, delta);
      this.activeBlock = null;
      this.sound.playGameOver();
      this.triggerShake(0.28, 0.35);
      this.endGame();
      return;
    }

    // Perfect snap!
    if (absDelta <= PERFECT_TOLERANCE) {
      this.combo += 1;
      this.perfectCount += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;

      curr.x = prev.x;
      curr.z = prev.z;

      let grew = false;
      if (this.combo >= COMBO_GROW_THRESHOLD) {
        const nextW = Math.min(BASE_SIZE, curr.w + 0.28);
        const nextD = Math.min(BASE_SIZE, curr.d + 0.28);
        if (nextW > curr.w + 0.01 || nextD > curr.d + 0.01) {
          curr.w = nextW;
          curr.d = nextD;
          curr.mesh.geometry.dispose();
          curr.mesh.geometry = new THREE.BoxGeometry(curr.w, BLOCK_HEIGHT, curr.d);
          grew = true;
        }
      }

      curr.mesh.position.set(curr.x, curr.y, curr.z);
      this.stack.push(curr);
      this.activeBlock = null;

      this.spawnPerfectRing(curr.x, curr.y - BLOCK_HEIGHT * 0.45, curr.z, curr.w, curr.d);
      this.spawnBurstParticles(curr.x, curr.y, curr.z, curr.mesh.material.color);
      this.triggerShake(0.1, 0.1);

      if (grew) {
        this.sound.playGrow();
        this.showCallout("BLOCK GROWN +SIZE!");
      } else {
        this.sound.playPerfect(this.combo);
      }
      if (this.combo === 5 || this.combo === 10) {
        Monetization.happyTime();
      }
    } else {
      // Partial slice!
      this.combo = 0;

      const newSize = overlap;
      const cutSize = absDelta;
      const newPos = prev[axis] + delta / 2;
      const cutPos = newPos + (delta > 0 ? 1 : -1) * (newSize / 2 + cutSize / 2);

      // Resize placed block
      const color = curr.mesh.material.color.clone();
      this.disposeMesh(curr.mesh);

      const placedW = axis === "x" ? newSize : curr.w;
      const placedD = axis === "z" ? newSize : curr.d;
      const placedX = axis === "x" ? newPos : curr.x;
      const placedZ = axis === "z" ? newPos : curr.z;

      const placedMesh = this.createBlockMesh(placedW, BLOCK_HEIGHT, placedD, color);
      placedMesh.position.set(placedX, curr.y, placedZ);

      this.stack.push({
        mesh: placedMesh,
        x: placedX,
        z: placedZ,
        y: curr.y,
        w: placedW,
        d: placedD,
      });

      // Spawn falling sliced overhang
      const cutW = axis === "x" ? cutSize : curr.w;
      const cutD = axis === "z" ? cutSize : curr.d;
      const cutX = axis === "x" ? cutPos : curr.x;
      const cutZ = axis === "z" ? cutPos : curr.z;

      const cutMesh = this.createBlockMesh(cutW, BLOCK_HEIGHT, cutD, color);
      cutMesh.position.set(cutX, curr.y, cutZ);
      this.spawnDebris(cutMesh, axis, Math.sign(delta) * 1.8, delta);

      this.activeBlock = null;
      this.sound.playPlace(this.score);
      this.sound.playSlice();
      this.triggerShake(0.08, 0.08);
    }

    // Update score UI
    this.score += 1;
    this.ui.liveScore.textContent = String(this.score);
    this.ui.liveScore.classList.remove("pop");
    void this.ui.liveScore.offsetWidth;
    this.ui.liveScore.classList.add("pop");

    if (this.combo >= 2) {
      this.ui.comboBadge.textContent = `PERFECT x${this.combo}`;
      this.ui.comboBadge.classList.remove("hidden");
    } else {
      this.ui.comboBadge.classList.add("hidden");
    }

    this.spawnNextBlock();
  }

  reviveRun() {
    if (this.revivedThisRun || this.stack.length === 0) return;
    this.revivedThisRun = true;
    this.state = "playing";
    this.cameraZoom = 1;
    this.updateCameraFrustum();
    this.ui.gameoverScreen.classList.add("hidden");
    this.ui.scoreContainer.classList.remove("hidden");

    // Slightly restore top block width so revive feels rewarding
    const top = this.stack[this.stack.length - 1];
    top.w = Math.min(BASE_SIZE, Math.max(top.w, BASE_SIZE * 0.65));
    top.d = Math.min(BASE_SIZE, Math.max(top.d, BASE_SIZE * 0.65));
    top.mesh.geometry.dispose();
    top.mesh.geometry = new THREE.BoxGeometry(top.w, BLOCK_HEIGHT, top.d);

    this.sound.playGrow();
    this.showCallout("SECOND CHANCE!");
    this.spawnNextBlock();
    Monetization.gameplayStart();
  }

  endGame() {
    this.state = "gameover";
    Monetization.gameplayStop();

    const isNewBest = this.saveBestScore(this.score);
    this.ui.scoreContainer.classList.add("hidden");
    this.ui.gameoverScreen.classList.remove("hidden");
    this.ui.finalScore.textContent = String(this.score);
    this.ui.statCombo.textContent = `x${this.maxCombo}`;
    this.ui.statPerfects.textContent = String(this.perfectCount);
    this.ui.statRank.textContent = getRank(this.score);
    this.ui.newBestBadge.classList.toggle("hidden", !isNewBest);
    this.ui.resultTag.textContent =
      this.mode === "daily" ? `DAILY CHALLENGE • ${getTodayKey()}` : "TOWER COLLAPSED";

    // Offer 1 revive per run if player reached at least floor 3
    this.ui.reviveBtn.classList.toggle("hidden", this.revivedThisRun || this.score < 3);

    // Zoom out smoothly to show off the whole tower
    const towerHeight = this.stack.length * BLOCK_HEIGHT;
    this.cameraTargetY = Math.max(2.2, towerHeight * 0.5);
    this.cameraZoom = Math.max(0.45, Math.min(0.95, 11 / (towerHeight + 9)));
    this.updateCameraFrustum();
  }

  shareScore() {
    const modeLabel = this.mode === "daily" ? `Daily (${getTodayKey()})` : "Endless";
    const blocksBar = "🟪🟦🟩🟨🟧".slice(0, Math.min(10, Math.max(2, Math.floor(this.score / 5) * 2)));
    const text = `⚡ SKY STACK 3D — ${modeLabel}\n🏆 Score: ${this.score} | Max Combo: x${this.maxCombo} | Rank: ${getRank(this.score)}\n${blocksBar}\nCan you beat my tower?`;

    if (navigator.share) {
      navigator.share({ title: "SKY STACK 3D", text, url: window.location.href }).catch(() => {});
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(`${text}\n${window.location.href}`).then(() => {
        this.ui.shareFeedback.classList.remove("hidden");
      });
    }
  }

  showCallout(text) {
    this.ui.callout.textContent = text;
    this.ui.callout.classList.remove("hidden");
    this.ui.callout.style.animation = "none";
    void this.ui.callout.offsetWidth;
    this.ui.callout.style.animation = "";
  }

  triggerShake(duration, intensity) {
    this.shakeTime = duration;
    this.shakeIntensity = intensity;
  }

  spawnDebris(mesh, axis, lateralSpeed, delta) {
    const vx = axis === "x" ? lateralSpeed : 0;
    const vz = axis === "z" ? lateralSpeed : 0;
    const rx = axis === "z" ? Math.sign(delta) * 3.5 : 0;
    const rz = axis === "x" ? -Math.sign(delta) * 3.5 : 0;
    this.debris.push({ mesh, vx, vy: 0.4, vz, rx, rz, life: 2.2 });
  }

  spawnPerfectRing(x, y, z, w, d) {
    const geom = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.08, 0.05, d + 0.08));
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
    const ring = new THREE.LineSegments(geom, mat);
    ring.position.set(x, y, z);
    this.scene.add(ring);
    this.rings.push({ mesh: ring, age: 0, maxAge: 0.55 });
  }

  spawnBurstParticles(x, y, z, color) {
    for (let i = 0; i < 12; i++) {
      const geom = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffffff : color,
        transparent: true,
        opacity: 1,
      });
      const p = new THREE.Mesh(geom, mat);
      p.position.set(x, y, z);
      this.scene.add(p);
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const speed = 2.5 + Math.random() * 2.8;
      this.particles.push({
        mesh: p,
        vx: Math.cos(angle) * speed,
        vy: 2.2 + Math.random() * 2.5,
        vz: Math.sin(angle) * speed,
        age: 0,
        maxAge: 0.65,
      });
    }
  }

  loop() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);

    // Move active block
    if (this.state === "playing" && this.activeBlock) {
      const b = this.activeBlock;
      const top = this.stack[this.stack.length - 1];
      const delta = this.moveSpeed * this.moveDir * dt;

      if (this.moveAxis === "x") {
        b.x += delta;
        if (b.x > top.x + SPAWN_OFFSET) {
          b.x = top.x + SPAWN_OFFSET;
          this.moveDir = -1;
        } else if (b.x < top.x - SPAWN_OFFSET) {
          b.x = top.x - SPAWN_OFFSET;
          this.moveDir = 1;
        }
        b.mesh.position.x = b.x;
      } else {
        b.z += delta;
        if (b.z > top.z + SPAWN_OFFSET) {
          b.z = top.z + SPAWN_OFFSET;
          this.moveDir = -1;
        } else if (b.z < top.z - SPAWN_OFFSET) {
          b.z = top.z - SPAWN_OFFSET;
          this.moveDir = 1;
        }
        b.mesh.position.z = b.z;
      }
    }

    // Gentle orbital drift in menu/gameover
    const elapsed = this.timer.getElapsed();
    const orbitAngle = this.state === "playing" ? Math.PI / 4 : Math.PI / 4 + Math.sin(elapsed * 0.35) * 0.38;
    const dist = 19.8;
    const desiredCamY = this.cameraTargetY + 11.5;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
    }

    this.camera.position.x += (Math.cos(orbitAngle) * dist + shakeX - this.camera.position.x) * Math.min(1, dt * 6);
    this.camera.position.z += (Math.sin(orbitAngle) * dist - this.camera.position.z) * Math.min(1, dt * 6);
    this.camera.position.y += (desiredCamY + shakeY - this.camera.position.y) * Math.min(1, dt * 5);
    this.camera.lookAt(0, this.camera.position.y - 11.5, 0);

    // Keep shadow frustum following the tower height
    this.dirLight.position.y = this.cameraTargetY + 18;
    this.dirLight.target.position.y = this.cameraTargetY;

    // Update falling debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.vy -= 18 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.z += d.rz * dt;
      d.life -= dt;
      if (d.life <= 0) {
        this.disposeMesh(d.mesh);
        this.debris.splice(i, 1);
      }
    }

    // Update perfect shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dt;
      const p = r.age / r.maxAge;
      const scale = 1 + p * 0.65;
      r.mesh.scale.set(scale, 1, scale);
      r.mesh.material.opacity = Math.max(0, 1 - p);
      if (r.age >= r.maxAge) {
        this.disposeMesh(r.mesh);
        this.rings.splice(i, 1);
      }
    }

    // Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += dt;
      pt.vy -= 12 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += 5 * dt;
      pt.mesh.rotation.y += 4 * dt;
      const p = pt.age / pt.maxAge;
      pt.mesh.scale.setScalar(Math.max(0.01, 1 - p));
      pt.mesh.material.opacity = Math.max(0, 1 - p);
      if (pt.age >= pt.maxAge) {
        this.disposeMesh(pt.mesh);
        this.particles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

new SkyStackGame();

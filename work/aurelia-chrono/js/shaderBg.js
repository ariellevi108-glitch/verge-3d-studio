import * as THREE from "three";

/**
 * Awwwards-style custom GLSL obsidian & champagne silk aura backdrop
 * plus drifting micro-dust 3D particles for depth & parallax.
 */
export function createCinematicBackdrop(scene) {
  const bgMaterial = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uScroll: { value: 0 },
      uColorA: { value: new THREE.Color(0x06070a) },
      uColorB: { value: new THREE.Color(0x141824) },
      uAccent: { value: new THREE.Color(0xc89a56) },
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
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uAccent;
      varying vec2 vUv;

      // Smooth organic wave noise
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 uv = vUv;
        float t = uTime * 0.18;

        // Flowing luxury silk ribbons
        float n1 = noise(uv * 2.8 + vec2(t, uScroll * 1.4));
        float n2 = noise(uv * 4.5 - vec2(t * 0.7, n1 * 1.2));
        float silk = smoothstep(0.25, 0.85, n1 * 0.6 + n2 * 0.4);

        // Soft spotlight tracking mouse slightly
        vec2 lightPos = mix(vec2(0.55, 0.52), uMouse, 0.25);
        float glow = exp(-distance(uv, lightPos) * 3.1);

        // Deep vignette
        float vig = 1.0 - smoothstep(0.32, 0.95, distance(uv, vec2(0.5)));

        vec3 col = mix(uColorA, uColorB, silk * 0.75 + glow * 0.45);
        col += uAccent * glow * 0.14 * (0.65 + 0.35 * sin(uTime * 0.5 + uScroll * 4.0));
        col *= mix(0.62, 1.08, vig);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), bgMaterial);
  bgPlane.position.set(0, 0, -11);
  scene.add(bgPlane);

  // Floating subtle golden champagne dust motes
  const count = 140;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
  }
  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe6c385,
    size: 0.036,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeom, pMat);
  scene.add(particles);

  return {
    update(elapsed, mouseX, mouseY, scrollProgress) {
      bgMaterial.uniforms.uTime.value = elapsed;
      bgMaterial.uniforms.uMouse.value.set(mouseX, 1 - mouseY);
      bgMaterial.uniforms.uScroll.value = scrollProgress;
      particles.rotation.y = elapsed * 0.025 + scrollProgress * 0.6;
      particles.rotation.x = Math.sin(elapsed * 0.15) * 0.08;
    },
    setAccentHex(hex) {
      bgMaterial.uniforms.uAccent.value.setHex(hex);
    },
  };
}

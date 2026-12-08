import * as THREE from "three";

/**
 * Custom Fragrance Photography Studio Environment (PMREM Lightformers)
 * Tall vertical rim softboxes create those iconic razor-sharp vertical white
 * glass reflections running cleanly down cylindrical perfume flacons.
 */
export function createFragranceStudioEnv(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x050507);

  const addStrip = (w, h, rgb, pos, look = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(rgb[0], rgb[1], rgb[2]),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(look[0], look[1], look[2]);
    studio.add(mesh);
  };

  // Classic perfume photography: two tall vertical crisp edge softboxes
  addStrip(1.5, 14, [11, 10.6, 10], [-7.5, 1.5, 4.2]);
  addStrip(1.3, 14, [9.5, 8.2, 6.5], [7.8, 1.0, 3.8]);
  // Overhead diffused ceiling light for magnetic cap bevel highlight
  addStrip(8, 3.2, [8.5, 8.5, 8.5], [0, 9.5, 2.5]);
  // Warm subtle backlight to illuminate internal perfume liquid
  addStrip(4.5, 9, [7.5, 5.2, 2.8], [0, 0.5, -8.5]);
  // Cool architectural floor bounce
  addStrip(9, 4, [2.2, 2.5, 3.2], [0, -9, 3]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(studio, 0.03);

  studio.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return envRT;
}

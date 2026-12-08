import * as THREE from "three";

/**
 * Custom Dark Luxury Studio Environment (PMREM Lightformers)
 * Modeled after real Swiss watch photography: pitch-black studio enclosure
 * with precision HDR softbox strips & halo ring for razor-sharp metallic
 * bevel reflections and zero flat grey glare.
 */
export function createLuxuryStudioEnv(renderer) {
  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color(0x030407);

  const addPanel = (geom, colorTuple, pos, lookTarget, scale = [1, 1, 1]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorTuple[0], colorTuple[1], colorTuple[2]),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.lookAt(lookTarget[0], lookTarget[1], lookTarget[2]);
    studioScene.add(mesh);
    return mesh;
  };

  const plane = new THREE.PlaneGeometry(1, 1);

  // 1. Sculptural Overhead Key Softbox Strip (off-axis to avoid flat crystal glare)
  addPanel(plane, [9.5, 9.0, 8.2], [5.5, 8.5, 4.0], [0, 0, 0], [8.5, 2.4, 1]);

  // 2. Warm Champagne Gold Rim Strip (left edge bevel catchlight)
  addPanel(plane, [10.0, 6.2, 2.8], [-8.5, 2.0, 3.0], [0, 0, 0], [1.4, 11.0, 1]);

  // 3. Cool Sapphire Accent Rim Strip (right-rear metallic separation)
  addPanel(plane, [3.0, 5.8, 10.5], [8.5, -1.5, -4.5], [0, 0, 0], [1.6, 10.5, 1]);

  // 4. Subtle Lower Warm Bounce Card (illuminates underside of lugs & bracelet)
  addPanel(plane, [3.2, 2.4, 1.5], [0, -8.5, 4.5], [0, 0, 0], [9.0, 3.0, 1]);

  // 5. Rear Overhead Halo Ring (creates crisp circular reflection on watch bezel)
  const ring = new THREE.RingGeometry(2.6, 3.15, 64);
  addPanel(ring, [5.5, 5.2, 4.8], [-2.0, 7.5, -6.0], [0, 0, 0], [1.4, 1.4, 1]);

  // 6. Subtle Vertical Softbox behind camera-left (delicate curved sweep across sapphire)
  addPanel(plane, [4.2, 4.4, 5.0], [-5.2, 5.2, 7.5], [0, 0, 0], [1.2, 5.5, 1]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(studioScene, 0.035);

  // Cleanup temporary studio geometry/materials
  studioScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  pmrem.dispose();

  return envRT;
}

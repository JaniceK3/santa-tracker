import * as THREE from 'three';

/**
 * Builds a composite multi-part Santa Sleigh & Lead Reindeer Team group.
 * Local orientation: +Z is forward along the flight path, +Y is outward radial up.
 */
export function buildSantaSleighGroup(glowTexture: THREE.Texture): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials with varied PBR roughness & metalness
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      metalness: 0.92,
      roughness: 0.18,
      emissive: 0x3b2405,
      emissiveIntensity: 0.35,
    })
  );

  const crimsonHullMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb92b32,
      metalness: 0.25,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    })
  );

  const velvetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b1219,
      metalness: 0.05,
      roughness: 0.82,
    })
  );

  const giftGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x246b48,
      metalness: 0.1,
      roughness: 0.55,
    })
  );

  const giftGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2c96b,
      metalness: 0.65,
      roughness: 0.28,
    })
  );

  const lanternEmissiveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe9a3,
      emissive: 0xffc857,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const reindeerCoatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8a5a3c,
      metalness: 0.04,
      roughness: 0.72,
    })
  );

  const antlerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9c2a3,
      metalness: 0.05,
      roughness: 0.65,
    })
  );

  const rubyNoseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff4d4d,
      emissive: 0xff3b3b,
      emissiveIntensity: 2.8,
      roughness: 0.15,
    })
  );

  // 1. Curved Brass Sleigh Runners (Left & Right)
  [-0.028, 0.028].forEach((xOffset) => {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xOffset, 0.004, -0.055),
      new THREE.Vector3(xOffset, 0.002, 0.0),
      new THREE.Vector3(xOffset, 0.005, 0.045),
      new THREE.Vector3(xOffset, 0.024, 0.068),
      new THREE.Vector3(xOffset, 0.036, 0.058),
    ]);
    const runnerGeo = trackGeo(new THREE.TubeGeometry(runnerCurve, 18, 0.0032, 8, false));
    group.add(new THREE.Mesh(runnerGeo, brassMat));

    // Struts connecting runner to hull
    [-0.03, 0.025].forEach((zStrut) => {
      const strutGeo = trackGeo(new THREE.CylinderGeometry(0.0022, 0.0022, 0.016, 6));
      const strut = new THREE.Mesh(strutGeo, brassMat);
      strut.position.set(xOffset, 0.012, zStrut);
      group.add(strut);
    });
  });

  // 2. Sculpted Lacquered Crimson Sleigh Hull (Beveled ExtrudeGeometry)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.046, 0.018);
  hullShape.lineTo(0.034, 0.018);
  hullShape.quadraticCurveTo(0.056, 0.022, 0.052, 0.044);
  hullShape.lineTo(0.034, 0.044);
  hullShape.quadraticCurveTo(0.024, 0.034, 0.004, 0.035);
  hullShape.lineTo(-0.025, 0.042);
  hullShape.quadraticCurveTo(-0.052, 0.052, -0.054, 0.062);
  hullShape.lineTo(-0.058, 0.04);
  hullShape.closePath();

  const hullGeo = trackGeo(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    })
  );
  // Rotate hull so side profile runs along Z and extrude width is centered on X
  hullGeo.rotateY(Math.PI / 2);
  hullGeo.translate(-0.024, 0, 0);
  const hullMesh = new THREE.Mesh(hullGeo, crimsonHullMat);
  group.add(hullMesh);

  // 3. Brass Trim Rail & Interior Cushion
  const seatGeo = trackGeo(new THREE.BoxGeometry(0.042, 0.012, 0.038));
  const seat = new THREE.Mesh(seatGeo, velvetMat);
  seat.position.set(0, 0.036, -0.006);
  group.add(seat);

  // 4. Gift Sack & Wrapped Parcels
  const sackGeo = trackGeo(new THREE.SphereGeometry(0.02, 12, 10));
  sackGeo.scale(1.0, 1.15, 0.9);
  const sack = new THREE.Mesh(sackGeo, velvetMat);
  sack.position.set(-0.006, 0.048, -0.024);
  group.add(sack);

  const parcel1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.015, 0.016)), giftGreenMat);
  parcel1.position.set(0.011, 0.048, -0.02);
  parcel1.rotation.y = 0.35;
  group.add(parcel1);

  const parcel2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.013, 0.013, 0.013)), giftGoldMat);
  parcel2.position.set(0.004, 0.058, -0.014);
  parcel2.rotation.set(0.2, 0.6, 0.1);
  group.add(parcel2);

  // 5. Front Brass Lantern + Warm Glow Sprite
  const lanternGeo = trackGeo(new THREE.SphereGeometry(0.006, 10, 10));
  const lantern = new THREE.Mesh(lanternGeo, lanternEmissiveMat);
  lantern.position.set(0, 0.052, 0.052);
  group.add(lantern);

  const spriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffd275,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const lanternGlow = new THREE.Sprite(spriteMat);
  lanternGlow.scale.set(0.16, 0.16, 1);
  lanternGlow.position.set(0, 0.052, 0.054);
  group.add(lanternGlow);

  // 6. Lead Reindeer Pair + Brass Reins
  const createReindeer = (x: number, z: number, isLead: boolean) => {
    const deer = new THREE.Group();
    deer.position.set(x, 0.024, z);

    const torso = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.0075, 0.022, 4, 8)),
      reindeerCoatMat
    );
    torso.rotation.x = Math.PI / 2;
    deer.add(torso);

    const neck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0042, 0.006, 0.018, 6)),
      reindeerCoatMat
    );
    neck.position.set(0, 0.011, 0.012);
    neck.rotation.x = 0.45;
    deer.add(neck);

    const head = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.006, 8, 8)),
      reindeerCoatMat
    );
    head.scale.set(0.85, 0.85, 1.35);
    head.position.set(0, 0.02, 0.019);
    deer.add(head);

    // Antlers
    [-0.004, 0.004].forEach((ax) => {
      const antler = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.001, 0.0016, 0.014, 5)),
        antlerMat
      );
      antler.position.set(ax, 0.028, 0.016);
      antler.rotation.z = ax < 0 ? 0.38 : -0.38;
      antler.rotation.x = -0.25;
      deer.add(antler);
    });

    if (isLead) {
      const nose = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.003, 8, 8)),
        rubyNoseMat
      );
      nose.position.set(0, 0.02, 0.028);
      deer.add(nose);
    }

    return deer;
  };

  group.add(createReindeer(-0.014, 0.11, false));
  group.add(createReindeer(0.014, 0.11, false));
  group.add(createReindeer(0, 0.155, true));

  // Brass Reins linking sleigh to lead reindeer
  [-0.014, 0.014].forEach((rx) => {
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx * 1.1, 0.044, 0.042),
      new THREE.Vector3(rx, 0.032, 0.09),
      new THREE.Vector3(rx * 0.4, 0.036, 0.145),
    ]);
    const reinGeo = trackGeo(new THREE.TubeGeometry(reinCurve, 12, 0.0011, 5, false));
    group.add(new THREE.Mesh(reinGeo, brassMat));
  });

  // Scale slightly so sleigh reads clearly on the global scale
  group.scale.setScalar(1.35);

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

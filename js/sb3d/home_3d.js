import * as THREE from 'three';

/**
 * Interactive Three.js 3D Library Studio & Floating Book Hologram Showcase (#shelf-view).
 * Features:
 * 1. Architectural 3D reading room (recessed brass gallery arch, overhead warm brass sconces
 *    with soft light cones, side walnut brackets with potted plant & brass armillary globe,
 *    diagonal window sunbeams, golden dust motes, and starry twilight sky + fireflies at night).
 * 2. Live floating 3D miniature "Hologram" showcase that morphs per active book:
 *    - tin-hoc-4: mini PC monitor/tower + orbiting golden Scratch star + mini lens
 *    - tin-hoc-3: mini cycling traffic light + colorful tactile keyboard
 *    - tin-hoc-5: glowing wireframe Internet globe + orbiting data packets + cute mini robot head
 *    - others: warm brass faceted knowledge ornament
 * 3. Smooth mouse parallax, Day/Sunset/Night sync, and cinematic camera glide on book launch.
 */
export function initHome3DScene(canvasEl) {
  const noopApi = {
    setTheme: () => {},
    setPaused: () => {},
    setActiveBook: () => {},
    triggerLaunchZoom: () => {},
    resetLaunchZoom: () => {},
    setGridMode: () => {}
  };
  if (!canvasEl) return noopApi;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 70);
  const BASE_CAM_Z = 9.4;
  camera.position.set(0, 0.35, BASE_CAM_Z);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return noopApi;
  }

  // Detect software WebGL (e.g. SwiftShader) to keep frame rate crisp & responsive
  let isSoftwareGl = false;
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const ren = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(ren);
  } catch (_) {}

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // Handle WebGL context loss/restore gracefully
  let contextLost = false;
  canvasEl.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  });
  canvasEl.addEventListener('webglcontextrestored', () => {
    contextLost = false;
  });

  // ==================== 1. STUDIO THREE-POINT LIGHTING ====================
  const ambient = new THREE.AmbientLight(0xfff6e8, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff0d8, 1.55);
  keyLight.position.set(4.8, 6.8, 6.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 1.1, 20);
  rimLight.position.set(-5.8, 2.8, 3.6);
  scene.add(rimLight);

  const warmGlow = new THREE.PointLight(0xf59e0b, 1.45, 16);
  warmGlow.position.set(0.4, 1.4, 3.2);
  scene.add(warmGlow);

  // ==================== 2. ARCHITECTURAL 3D READING ROOM ====================
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.82, roughness: 0.24 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.65, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc9b394, roughness: 0.72, metalness: 0.04 });

  // Sculpted Gallery Arch Halo centered behind the active book (replaces intrusive vertical slats!)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0.25, -3.5);
  const outerArch = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.036, 16, 80, Math.PI), brassMat);
  outerArch.position.y = -0.55;
  const innerArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.74, 0.015, 12, 72, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf3d48b, metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0.65 })
  );
  innerArch.position.y = -0.55;
  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(2.72, 48), innerGlowMat);
  innerDisc.position.y = -0.55;
  archGroup.add(outerArch, innerArch, innerDisc);
  roomGroup.add(archGroup);

  // Subtle Lower Wainscoting Molding Rail framing the wooden bookshelf edge
  const wainscotRail = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.1, 0.18), trimMat);
  wainscotRail.position.set(0, -1.78, -3.8);
  roomGroup.add(wainscotRail);

  // Overhead Brass Gallery Sconce Lamps (left & right — never collide with header logo or center pills!)
  const sconceBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7d6,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.55,
    roughness: 0.2
  });
  const sconceConeMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  [-4.15, 4.15].forEach((sx) => {
    const sconce = new THREE.Group();
    sconce.position.set(sx, 2.48, -2.5);

    const wallPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 18), brassMat);
    wallPlate.rotation.x = Math.PI / 2;
    wallPlate.position.z = -0.35;

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), brassMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.z = -0.14;

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 22, 1, true), brassMat);
    shade.position.set(0, -0.06, 0.06);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), sconceBulbMat);
    bulb.position.set(0, -0.14, 0.06);

    const lightCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 24, 1, true), sconceConeMat);
    lightCone.position.set(0, -1.55, 0.06);

    sconce.add(wallPlate, arm, shade, bulb, lightCone);
    roomGroup.add(sconce);
  });

  // Far-Left Decorative Potted Plant on Mini Walnut Bracket (elevated cleanly above left spines)
  const leftDecor = new THREE.Group();
  leftDecor.position.set(-5.75, 0.88, -1.75);
  const leftBracket = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.65), walnutMat);
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc26943, roughness: 0.78 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.17, 0.34, 18), potMat);
  pot.position.y = 0.22;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d57, roughness: 0.52 });
  const plantLeaves = new THREE.Group();
  plantLeaves.position.y = 0.42;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), leafMat);
    leaf.scale.set(0.55, 1.35, 0.32);
    leaf.position.set(Math.cos(a) * 0.15, 0.14 + (i % 2) * 0.08, Math.sin(a) * 0.12);
    leaf.rotation.z = -Math.cos(a) * 0.55;
    leaf.rotation.x = Math.sin(a) * 0.35;
    plantLeaves.add(leaf);
  }
  leftDecor.add(leftBracket, pot, plantLeaves);
  roomGroup.add(leftDecor);

  // Far-Right Decorative Brass Armillary Globe on Mini Walnut Bracket (symmetrical with left bracket)
  const rightDecor = new THREE.Group();
  rightDecor.position.set(5.75, 0.88, -1.75);
  const rightBracket = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.65), walnutMat);
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 18), brassMat);
  standBase.position.y = 0.09;
  const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.26, 10), brassMat);
  standStem.position.y = 0.24;
  const armillary = new THREE.Group();
  armillary.position.y = 0.54;
  const armRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 32), brassMat);
  const armRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.014, 10, 32), brassMat);
  armRing2.rotation.y = Math.PI / 2;
  const armCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.2 })
  );
  armillary.add(armRing1, armRing2, armCore);
  rightDecor.add(rightBracket, standBase, standStem, armillary);
  roomGroup.add(rightDecor);

  // Diagonal Volumetric Window Sunbeams (Day & Sunset)
  const beamGroup = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.09,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  [-2.8, 0.1, 2.7].forEach((bx, idx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 11.5), beamMat);
    beam.position.set(bx, 1.3, -2.6 - idx * 0.25);
    beam.rotation.z = -0.44;
    beamGroup.add(beam);
  });
  scene.add(beamGroup);

  // Golden Dust Motes / Night Fireflies
  const pCount = 86;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 15;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 7.2 + 0.4;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 5.5 - 1.5;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfbbf24,
    size: 0.072,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Starry Twilight Backdrop (visible exclusively in Night mode!)
  const starCount = 120;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 20;
    starPos[i * 3 + 1] = Math.random() * 6.5 - 0.5;
    starPos[i * 3 + 2] = -6.2 - Math.random() * 2.5;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.085,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // ==================== 3. FLOATING 3D BOOK HOLOGRAM SHOWCASE ====================
  // Positioned cleanly beside the upper-right shoulder of the center hero book
  const hologramAnchor = new THREE.Group();
  hologramAnchor.position.set(2.45, 1.15, 0.72);
  scene.add(hologramAnchor);

  const holoRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const holoRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.54, 40), holoRingMat);
  holoRing.rotation.x = -Math.PI / 2 + 0.28;
  holoRing.position.y = -0.44;
  hologramAnchor.add(holoRing);

  const holoHaloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const holoHalo = new THREE.Mesh(new THREE.CircleGeometry(0.68, 32), holoHaloMat);
  holoHalo.position.set(0, 0.02, -0.35);
  hologramAnchor.add(holoHalo);

  // --- Miniature A: Tin học 4 (Mini PC Monitor + Tower + Orbiting Scratch Star + Mini Lens) ---
  const modelTin4 = new THREE.Group();
  {
    const darkChassis = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 });
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.18
    });
    const standMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.25 });

    const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.07), darkChassis);
    monitorBody.position.set(-0.08, 0.1, 0);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.36), screenMat);
    screen.position.set(-0.08, 0.1, 0.038);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.05), standMat);
    neck.position.set(-0.08, -0.18, -0.01);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.18), standMat);
    foot.position.set(-0.08, -0.26, 0.01);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.34), darkChassis);
    tower.position.set(0.42, -0.02, -0.04);
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.26, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 })
    );
    ledStrip.position.set(0.42, 0.0, 0.135);

    // Orbiting Scratch golden star & camera lens badge
    const scratchOrbit = new THREE.Group();
    scratchOrbit.name = 'scratchOrbit';
    const starMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13, 0),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.25 })
    );
    starMesh.position.set(0.56, 0.36, 0.16);
    const lensRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.1, 0.032, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.25 })
    );
    lensRing.position.set(-0.52, -0.06, 0.18);
    scratchOrbit.add(starMesh, lensRing);

    modelTin4.add(monitorBody, screen, neck, foot, tower, ledStrip, scratchOrbit);
  }

  // --- Miniature B: Tin học 3 (Cycling Traffic Light + Tactile Mini Keyboard) ---
  const modelTin3 = new THREE.Group();
  const trafficBulbs = [];
  {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.2), poleMat);
    housing.position.set(-0.24, 0.08, 0);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.3, 12), poleMat);
    post.position.set(-0.24, -0.34, 0);

    const bulbSpecs = [
      { y: 0.26, col: 0xef4444 },
      { y: 0.08, col: 0xfacc15 },
      { y: -0.1, col: 0x22c55e }
    ];
    bulbSpecs.forEach((sp) => {
      const mat = new THREE.MeshStandardMaterial({
        color: sp.col,
        emissive: sp.col,
        emissiveIntensity: 0.2,
        roughness: 0.2
      });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), mat);
      b.position.set(-0.24, sp.y, 0.09);
      modelTin3.add(b);
      trafficBulbs.push(mat);
    });

    // Mini colorful tactile keyboard angled cleanly beside the traffic light
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0.28, -0.06, 0.08);
    kbGroup.rotation.set(0.45, -0.35, 0.08);
    const kbBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.06, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    kbGroup.add(kbBase);
    const keyColors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf472b6];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const key = new THREE.Mesh(
          new THREE.BoxGeometry(0.065, 0.035, 0.055),
          new THREE.MeshStandardMaterial({ color: keyColors[(r + c) % keyColors.length], roughness: 0.35 })
        );
        key.position.set(-0.2 + c * 0.08, 0.04, -0.075 + r * 0.075);
        kbGroup.add(key);
      }
    }
    modelTin3.add(housing, post, kbGroup);
  }

  // --- Miniature C: Tin học 5 (Glowing Wireframe Internet Globe + Data Packets + Mini Robot Head) ---
  const modelTin5 = new THREE.Group();
  let tin5Orbit = null;
  {
    const globeCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, emissive: 0x0d9488, emissiveIntensity: 0.45, roughness: 0.3 })
    );
    const globeWire = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true, transparent: true, opacity: 0.55 })
    );
    const globeGroup = new THREE.Group();
    globeGroup.position.set(-0.1, 0.04, 0);
    globeGroup.add(globeCore, globeWire);

    // Orbiting satellite data packets
    tin5Orbit = new THREE.Group();
    tin5Orbit.position.set(-0.1, 0.04, 0);
    const orbitTrack = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.012, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.6 })
    );
    orbitTrack.rotation.x = Math.PI / 2.6;
    const pkt1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    pkt1.position.set(0.48, 0.04, 0);
    const pkt2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    pkt2.position.set(-0.48, -0.04, 0);
    tin5Orbit.add(orbitTrack, pkt1, pkt2);

    // Cute miniature 3D Robot Head floating beside the globe
    const robo = new THREE.Group();
    robo.position.set(0.42, 0.16, 0.14);
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.3 })
    );
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.1, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
    );
    visor.position.set(0, 0.01, 0.115);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), eyeMat);
    eyeL.position.set(-0.055, 0.01, 0.135);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), eyeMat);
    eyeR.position.set(0.055, 0.01, 0.135);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8), brassMat);
    antenna.position.set(0, 0.17, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    tip.position.set(0, 0.23, 0);
    robo.add(head, visor, eyeL, eyeR, antenna, tip);

    modelTin5.add(globeGroup, tin5Orbit, robo);
  }

  // --- Miniature D: Default Upcoming Book Ornament (Warm Brass Polyhedron + Spark Ring) ---
  const modelDefault = new THREE.Group();
  {
    const gem = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.72, roughness: 0.22, emissive: 0xb45309, emissiveIntensity: 0.18 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.022, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.65, roughness: 0.25 })
    );
    ring.rotation.x = Math.PI / 3;
    modelDefault.add(gem, ring);
  }

  const holoModels = {
    'tin-hoc-4': { group: modelTin4, tint: 0x38bdf8 },
    'tin-hoc-3': { group: modelTin3, tint: 0x22c55e },
    'tin-hoc-5': { group: modelTin5, tint: 0x14b8a6 },
    default: { group: modelDefault, tint: 0xe5b84b }
  };

  Object.values(holoModels).forEach(({ group }) => {
    group.visible = false;
    hologramAnchor.add(group);
  });

  let activeHoloKey = 'tin-hoc-4';
  let holoPopScale = 0.01;
  let isGridMode = false;

  const setActiveBook = (bookId) => {
    const nextKey = holoModels[bookId] ? bookId : 'default';
    Object.entries(holoModels).forEach(([k, entry]) => {
      entry.group.visible = k === nextKey;
    });
    const tint = holoModels[nextKey].tint;
    holoRingMat.color.setHex(tint);
    holoHaloMat.color.setHex(tint);
    if (nextKey !== activeHoloKey) {
      holoPopScale = 0.22; // Trigger crisp spring pop-in animation
      activeHoloKey = nextKey;
    }
  };
  setActiveBook('tin-hoc-4');

  const setGridMode = (gridActive) => {
    isGridMode = !!gridActive;
    hologramAnchor.visible = !isGridMode;
  };

  // ==================== 4. PARALLAX, THEME SYNC & CINEMATIC ZOOM ====================
  let targetCamX = 0;
  let targetCamY = 0.35;
  let targetCamZ = BASE_CAM_Z;
  let currentTheme = 'day';

  window.addEventListener(
    'pointermove',
    (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetCamX = nx * 0.42;
      targetCamY = 0.35 - ny * 0.22;
    },
    { passive: true }
  );

  const updateResponsiveLayout = () => {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    // Keep the floating hologram comfortably beside the center book across laptop & wide screens
    const clampedX = Math.min(2.65, Math.max(1.75, aspect * 1.48));
    hologramAnchor.position.x = clampedX;
    hologramAnchor.position.y = window.innerHeight < 780 ? 0.92 : 1.08;
  };
  updateResponsiveLayout();
  window.addEventListener('resize', updateResponsiveLayout);

  const setTheme = (theme) => {
    currentTheme = theme || 'day';
    if (theme === 'night') {
      ambient.color.setHex(0x6366f1); ambient.intensity = 0.58;
      keyLight.color.setHex(0x93c5fd); keyLight.intensity = 1.15;
      warmGlow.color.setHex(0xfbbf24); warmGlow.intensity = 1.95;
      rimLight.color.setHex(0x38bdf8); rimLight.intensity = 1.45;
      beamMat.opacity = 0.0;
      innerGlowMat.color.setHex(0x38bdf8); innerGlowMat.opacity = 0.14;
      sconceBulbMat.emissiveIntensity = 1.75;
      sconceConeMat.color.setHex(0xfbbf24); sconceConeMat.opacity = 0.15;
      pMat.color.setHex(0xfde047); pMat.opacity = 0.85;
      starMat.opacity = 0.85;
      trimMat.color.setHex(0x334155);
      walnutMat.color.setHex(0x3b2517);
    } else if (theme === 'sunset') {
      ambient.color.setHex(0xfed7aa); ambient.intensity = 0.85;
      keyLight.color.setHex(0xfb923c); keyLight.intensity = 1.65;
      warmGlow.color.setHex(0xf97316); warmGlow.intensity = 1.85;
      rimLight.color.setHex(0xfdba74); rimLight.intensity = 1.1;
      beamMat.color.setHex(0xfdba74); beamMat.opacity = 0.13;
      innerGlowMat.color.setHex(0xfed7aa); innerGlowMat.opacity = 0.18;
      sconceBulbMat.emissiveIntensity = 1.25;
      sconceConeMat.color.setHex(0xfdba74); sconceConeMat.opacity = 0.11;
      pMat.color.setHex(0xfde047); pMat.opacity = 0.78;
      starMat.opacity = 0.0;
      trimMat.color.setHex(0xb8865c);
      walnutMat.color.setHex(0x6d3f22);
    } else {
      ambient.color.setHex(0xfff6e8); ambient.intensity = 0.9;
      keyLight.color.setHex(0xfff0d8); keyLight.intensity = 1.55;
      warmGlow.color.setHex(0xf59e0b); warmGlow.intensity = 1.35;
      rimLight.color.setHex(0x38bdf8); rimLight.intensity = 1.05;
      beamMat.color.setHex(0xfff3c4); beamMat.opacity = 0.09;
      innerGlowMat.color.setHex(0xfef3c7); innerGlowMat.opacity = 0.14;
      sconceBulbMat.emissiveIntensity = 0.55;
      sconceConeMat.color.setHex(0xfde68a); sconceConeMat.opacity = 0.055;
      pMat.color.setHex(0xfbbf24); pMat.opacity = 0.58;
      starMat.opacity = 0.0;
      trimMat.color.setHex(0xc9b394);
      walnutMat.color.setHex(0x7c4d2b);
    }
  };

  const triggerLaunchZoom = () => {
    targetCamZ = 6.35;
  };
  const resetLaunchZoom = () => {
    targetCamZ = BASE_CAM_Z;
    camera.position.z = BASE_CAM_Z;
  };

  let paused = false;
  const setPaused = (p) => { paused = !!p; };

  let lastFrameMs = 0;
  const animate = (nowMs) => {
    requestAnimationFrame(animate);
    if (paused || contextLost) return;
    // Gentle 30fps cap on software WebGL so headless verification never stalls
    if (isSoftwareGl && nowMs - lastFrameMs < 33) return;
    lastFrameMs = nowMs;

    const t = nowMs * 0.001;

    camera.position.x += (targetCamX - camera.position.x) * 0.06;
    camera.position.y += (targetCamY - camera.position.y) * 0.06;
    camera.position.z += (targetCamZ - camera.position.z) * 0.09;
    camera.lookAt(0, 0.12, -1.6);

    // Subtle living ambient motion in the library room
    armillary.rotation.y = t * 0.35;
    armRing2.rotation.x = Math.sin(t * 0.6) * 0.35;
    plantLeaves.rotation.y = Math.sin(t * 0.5) * 0.06;
    outerArch.rotation.z = Math.sin(t * 0.35) * 0.018;

    particles.rotation.y = t * 0.025;
    particles.position.y = Math.sin(t * 0.55) * 0.12;
    if (currentTheme === 'night') {
      starField.rotation.z = t * 0.006;
      starMat.opacity = 0.68 + Math.sin(t * 1.4) * 0.18;
    }

    // Floating 3D Book Hologram animation
    if (!isGridMode) {
      holoPopScale += (1 - holoPopScale) * 0.14;
      hologramAnchor.scale.setScalar(holoPopScale);
      hologramAnchor.position.y = (window.innerHeight < 780 ? 0.92 : 1.08) + Math.sin(t * 1.8) * 0.08;
      holoRing.rotation.z = t * 0.6;

      const curGroup = holoModels[activeHoloKey]?.group;
      if (curGroup) {
        curGroup.rotation.y = Math.sin(t * 0.85) * 0.38;
      }
      if (activeHoloKey === 'tin-hoc-4') {
        const orbit = modelTin4.getObjectByName('scratchOrbit');
        if (orbit) orbit.rotation.y = t * 1.1;
      } else if (activeHoloKey === 'tin-hoc-3' && trafficBulbs.length === 3) {
        const activeIdx = Math.floor(t * 0.9) % 3;
        trafficBulbs.forEach((mat, i) => {
          mat.emissiveIntensity = i === activeIdx ? 1.85 : 0.12;
        });
      } else if (activeHoloKey === 'tin-hoc-5' && tin5Orbit) {
        tin5Orbit.rotation.y = t * 1.35;
      } else if (activeHoloKey === 'default') {
        modelDefault.rotation.x = t * 0.35;
        modelDefault.rotation.y = t * 0.6;
      }
    }

    renderer.render(scene, camera);
  };
  requestAnimationFrame(animate);

  return {
    setTheme,
    setPaused,
    setActiveBook,
    triggerLaunchZoom,
    resetLaunchZoom,
    setGridMode
  };
}

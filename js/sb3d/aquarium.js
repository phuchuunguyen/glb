import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeSurface, makeAnimalMotion, makeInsectGroup } from '../../vendor/animajs_071/src/index.js';
import { loadAnimalWorld } from '../../vendor/animajs_071/src/loader.js';
import { pickFishSeekTarget, clampFishToAquarium } from './room_life_math.js?v=72';

/**
 * Builds a realistic articulated 3D swimming fish (Koi/Goldfish, Betta, or Electric Neon Tetra)
 * with sculpted body, iridescent stripe, glossy eyes, dorsal fin, waving pectoral fins,
 * and a flowing forked caudal tail.
 */
function createArticulatedFish(spec) {
  const fish = new THREE.Group();
  const { bodyColor, accentColor, finColor, scale = 1.0, isNeon = false, longFin = false } = spec;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: isNeon ? 0.16 : 0.24,
    metalness: isNeon ? 0.55 : 0.16,
    emissive: isNeon ? bodyColor : 0x000000,
    emissiveIntensity: isNeon ? 0.22 : 0
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.22,
    metalness: isNeon ? 0.62 : 0.10,
    emissive: isNeon ? accentColor : 0x000000,
    emissiveIntensity: isNeon ? 0.45 : 0
  });
  const finMat = new THREE.MeshPhysicalMaterial({
    color: finColor,
    transparent: true,
    opacity: longFin ? 0.80 : 0.72,
    roughness: 0.18,
    side: THREE.DoubleSide
  });

  // Main streamlined torso (elongated along Z, facing +Z)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), bodyMat);
  torso.scale.set(0.54, 0.78, 1.56);
  fish.add(torso);

  // Calico / neon iridescent lateral band
  const stripe = new THREE.Mesh(new THREE.SphereGeometry(0.069, 14, 12), accentMat);
  if (isNeon) {
    stripe.scale.set(0.57, 0.25, 1.48);
    stripe.position.set(0, 0.015, 0.01);
  } else {
    stripe.scale.set(0.56, 0.52, 0.68);
    stripe.position.set(0, 0.022, 0.032);
  }
  fish.add(stripe);

  // Glossy eyes with crisp specular glint
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), eyeMat);
    eye.position.set(side * 0.028, 0.016, 0.072);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), glintMat);
    glint.position.set(side * 0.035, 0.021, 0.079);
    fish.add(eye, glint);
  });

  // Sculpted dorsal fin on top
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.035, longFin ? 0.095 : 0.068, -0.065, longFin ? 0.082 : 0.056);
  dorsalShape.lineTo(-0.082, 0);
  dorsalShape.closePath();
  const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(dorsalShape), finMat);
  dorsal.rotation.y = Math.PI / 2;
  dorsal.position.set(0, 0.044, 0.012);
  fish.add(dorsal);

  // Side pectoral fins (animated flutter!)
  const pecLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.034), finMat);
  pecLeft.position.set(0.036, -0.015, 0.03);
  pecLeft.rotation.set(0.2, 0.6, -0.35);
  const pecRight = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.034), finMat);
  pecRight.position.set(-0.036, -0.015, 0.03);
  pecRight.rotation.set(0.2, -0.6, 0.35);
  fish.add(pecLeft, pecRight);

  // Articulated tail pivot (peduncle + flowing forked caudal fin!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.088);
  const peduncle = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.075, 10), bodyMat);
  peduncle.rotation.x = -Math.PI / 2;
  peduncle.position.z = -0.025;
  tailPivot.add(peduncle);

  const tailLen = longFin ? 0.155 : 0.118;
  const tailSpread = longFin ? 0.115 : 0.084;
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.quadraticCurveTo(-0.05, tailSpread * 0.92, -tailLen, tailSpread);
  tailShape.quadraticCurveTo(-tailLen * 0.65, 0.015, -0.055, 0);
  tailShape.quadraticCurveTo(-tailLen * 0.65, -0.015, -tailLen, -tailSpread);
  tailShape.quadraticCurveTo(-0.05, -tailSpread * 0.92, 0, 0);
  const tailFin = new THREE.Mesh(new THREE.ShapeGeometry(tailShape), finMat);
  tailFin.rotation.y = -Math.PI / 2;
  tailFin.position.z = -0.042;
  tailPivot.add(tailFin);
  fish.add(tailPivot);

  fish.scale.setScalar(scale);
  return { root: fish, tailPivot, pecLeft, pecRight };
}

function makeSubstrateTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  // Rich dark ADA Aqua Soil flanks with a winding sunlit white cosmetic river-sand stream down the middle!
  ctx.fillStyle = '#3b332b';
  ctx.fillRect(0, 0, 512, 256);

  // Winding white sand river path across center
  const pathGrad = ctx.createLinearGradient(0, 0, 512, 256);
  pathGrad.addColorStop(0, '#eadbc0');
  pathGrad.addColorStop(0.5, '#f5ecd9');
  pathGrad.addColorStop(1, '#dfd0b4');
  ctx.fillStyle = pathGrad;
  ctx.beginPath();
  ctx.moveTo(195, 256);
  ctx.bezierCurveTo(210, 175, 275, 115, 295, 0);
  ctx.lineTo(355, 0);
  ctx.bezierCurveTo(335, 115, 285, 180, 292, 256);
  ctx.closePath();
  ctx.fill();

  // Granular soil & river pebbles
  let seed = 9137;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 256;
    const inSand = x > 195 && x < 345;
    ctx.fillStyle = inSand
      ? ['#d4c2a1', '#fdf8ee', '#baa582', '#c8b694'][i % 4]
      : ['#29231d', '#4f4438', '#5c4e3e', '#1f1a16'][i % 4];
    const r = 1.2 + rand() * 2.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBacklightFilmTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(14, 116, 144, 0.72)');
  g.addColorStop(0.35, 'rgba(56, 189, 248, 0.56)');
  g.addColorStop(0.72, 'rgba(186, 230, 253, 0.42)');
  g.addColorStop(1.0, 'rgba(224, 242, 254, 0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Soft sunlit underwater rays
  for (let i = 0; i < 6; i++) {
    const rx = 30 + i * 42;
    const rg = ctx.createLinearGradient(rx, 0, rx + 24, 210);
    rg.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    rg.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx - 8, 0);
    ctx.lineTo(rx + 14, 0);
    ctx.lineTo(rx + 36, 220);
    ctx.lineTo(rx + 4, 220);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeThermoDisplayTexture() {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 80;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 160, 80);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 152, 72);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('26.5°C', 80, 36);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ADA AQUA · CO2 ON', 80, 62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a Luxury ADA-Style Rimless Nature Aquascape 3D Glass Aquarium behind the
 * book spine in front of the sunlit window:
 * - Matte-black & brushed-brass cabinet base with glowing 26.5°C digital thermometer
 * - ADA Aqua Soil terraces + winding white river-sand stream + Seiryu dragon-stone peaks
 * - Twisted Spiderwood Bonsai driftwood tree with lush Java moss canopy & red Rotala stems
 * - Miniature stone lantern pagoda, glowing quartz cluster, Marimo moss balls
 * - Curved brushed-aluminum WRGB LED Arch Light, glass Lily Pipe inflow/outflow & CO2 diffuser
 * - Strictly contained living school: Koi, Goldfish, Flowing Betta, Electric Neon Tetras,
 *   AND real animaJS skinned Three-spined Sticklebacks + Silver Roach (100% clamped inside glass!)
 * - Interactive click-to-feed pellets with water splash rings
 */
export function buildDeskAquarium(stage) {
  const tankGroup = new THREE.Group();
  tankGroup.position.set(0.22, 0, -3.28);
  stage.scene.add(tankGroup);

  const W = 2.42;
  const H = 0.96;
  const D = 0.92;
  const baseH = 0.085;
  const subH = 0.14;
  const waterH = H - subH - 0.11;
  const surfaceY = baseH + subH + waterH;

  // Strict inner glass bounds for ALL fish (procedural + animaJS skinned fish)
  const fishBounds = {
    halfW: W / 2 - 0.22,
    halfD: D / 2 - 0.16,
    minY: baseH + subH + 0.13,
    maxY: surfaceY - 0.09
  };

  // 1. Premium Matte-Black & Brushed-Brass ADA Stand Base + Glowing Digital Thermometer
  const basePad = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.12, baseH, D + 0.12, 3, 0.022),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.28 })
  );
  basePad.position.y = baseH / 2;
  basePad.castShadow = true;
  basePad.receiveShadow = true;
  tankGroup.add(basePad);

  const brassTrimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.85 });
  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(W + 0.126, 0.016, 0.014), brassTrimMat);
  trimFront.position.set(0, baseH - 0.012, (D + 0.12) / 2);
  const trimBack = trimFront.clone();
  trimBack.position.z = -(D + 0.12) / 2;
  tankGroup.add(trimFront, trimBack);

  // Glowing 26.5°C Digital LCD Aquarium Controller Badge mounted on front-right base bevel
  const thermoTex = makeThermoDisplayTexture();
  const thermoScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.068),
    new THREE.MeshBasicMaterial({ map: thermoTex })
  );
  thermoScreen.position.set(W * 0.37, baseH * 0.48, (D + 0.125) / 2 + 0.004);
  tankGroup.add(thermoScreen);

  // 2. Sculpted Aquascape Substrate (Aqua Soil Flanks + Winding White Cosmetic Sand Stream)
  const sandTex = makeSubstrateTexture();
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.05, subH, D - 0.05),
    new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.90 })
  );
  substrate.position.y = baseH + subH / 2;
  substrate.receiveShadow = true;
  tankGroup.add(substrate);

  // Gently sculpted soil mounds on left & right flanks for authentic Iwagumi depth
  const soilMoundMat = new THREE.MeshStandardMaterial({ color: 0x3a3228, roughness: 0.94 });
  [
    [-0.78, baseH + subH - 0.02, -0.14, 0.46, 0.12, 0.30],
    [ 0.78, baseH + subH - 0.02, -0.14, 0.44, 0.10, 0.28]
  ].forEach(([mx, my, mz, sx, sy, sz]) => {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), soilMoundMat);
    mound.scale.set(sx, sy, sz);
    mound.position.set(mx, my, mz);
    tankGroup.add(mound);
  });

  // 2A. Seiryu & Dragon-Stone Mountain Peaks (Golden-Ratio Aquascape Hardscape)
  const seiryuMat1 = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.84, metalness: 0.08 });
  const seiryuMat2 = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.80, metalness: 0.06 });
  const dragonMat = new THREE.MeshStandardMaterial({ color: 0x6b5b47, roughness: 0.88 });
  const rockSpecs = [
    [-0.76, 0.22, -0.16, 0.22, 0.28, 0.18, 0.2, 0.4, -0.18, seiryuMat1],
    [-0.50, 0.16, -0.11, 0.16, 0.18, 0.15, -0.1, 1.1, 0.15, seiryuMat2],
    [-0.96, 0.15, -0.05, 0.14, 0.16, 0.12, 0.3, 0.8, 0.22, dragonMat],
    [ 0.64, 0.20, -0.18, 0.22, 0.24, 0.17, -0.15, 0.5, 0.18, seiryuMat1],
    [ 0.88, 0.15, -0.10, 0.15, 0.16, 0.13, 0.2, 1.4, -0.15, seiryuMat2],
    [ 0.24, 0.13,  0.14, 0.09, 0.06, 0.08, 0.4, 0.3, 0.2, dragonMat],
    [-0.22, 0.13,  0.18, 0.08, 0.05, 0.07, 0.1, 1.8, -0.1, seiryuMat2]
  ];
  rockSpecs.forEach(([x, y, z, sx, sy, sz, rx, ry, rz, mat]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(x, baseH + y, z);
    rock.rotation.set(rx, ry, rz);
    tankGroup.add(rock);
  });

  // 2B. Sculpted Spiderwood Bonsai Driftwood Tree (Curved TubeGeometry Roots + Lush Java Moss Pads!)
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
  const mossLightMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.72 });

  const mainBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, baseH + subH - 0.02, -0.12),
    new THREE.Vector3(-0.52, baseH + subH + 0.18, -0.08),
    new THREE.Vector3(-0.26, baseH + subH + 0.36, -0.05),
    new THREE.Vector3( 0.02, baseH + subH + 0.44, -0.02)
  ]);
  const mainBranch = new THREE.Mesh(new THREE.TubeGeometry(mainBranchCurve, 20, 0.032, 8, false), woodMat);
  tankGroup.add(mainBranch);

  const subBranches = [
    [
      new THREE.Vector3(-0.46, baseH + subH + 0.22, -0.07),
      new THREE.Vector3(-0.42, baseH + subH + 0.40,  0.04),
      new THREE.Vector3(-0.32, baseH + subH + 0.48,  0.08)
    ],
    [
      new THREE.Vector3(-0.22, baseH + subH + 0.37, -0.05),
      new THREE.Vector3(-0.12, baseH + subH + 0.50, -0.14),
      new THREE.Vector3( 0.06, baseH + subH + 0.54, -0.15)
    ],
    [
      new THREE.Vector3(-0.62, baseH + subH + 0.10, -0.10),
      new THREE.Vector3(-0.48, baseH + subH + 0.04,  0.08),
      new THREE.Vector3(-0.36, baseH + subH - 0.01,  0.16)
    ]
  ];
  subBranches.forEach(pts => {
    const c = new THREE.CatmullRomCurve3(pts);
    const b = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.018, 7, false), woodMat);
    tankGroup.add(b);
  });

  // Velvety Java Moss Bonsai Canopy Pads perched on the upper driftwood tips
  [
    [-0.32, baseH + subH + 0.50,  0.08, 0.15, 0.065, 0.12, mossMat],
    [ 0.02, baseH + subH + 0.47, -0.02, 0.16, 0.065, 0.13, mossLightMat],
    [ 0.06, baseH + subH + 0.56, -0.15, 0.14, 0.058, 0.11, mossMat],
    [-0.18, baseH + subH + 0.42, -0.06, 0.12, 0.052, 0.10, mossLightMat]
  ].forEach(([mx, my, mz, sx, sy, sz, mat]) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), mat);
    pad.scale.set(sx, sy, sz);
    pad.position.set(mx, my, mz);
    tankGroup.add(pad);
  });

  // 2C. Miniature Zen Stone Lantern Pagoda + Glowing Crystal Quartz Cluster + Marimo Moss Balls
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0.46, baseH + subH, 0.06);
  const stoneLanternMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 0.04, 6), stoneLanternMat);
  lBase.position.y = 0.02;
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.11, 6), stoneLanternMat);
  lStem.position.y = 0.095;
  const lGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.048, 6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.9, roughness: 0.3 })
  );
  lGlow.position.y = 0.172;
  const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.062, 6), stoneLanternMat);
  lRoof.position.y = 0.222;
  const lCap = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), stoneLanternMat);
  lCap.position.y = 0.26;
  lanternGroup.add(lBase, lStem, lGlow, lRoof, lCap);
  tankGroup.add(lanternGroup);

  // Translucent Aqua Quartz Crystal Cluster nestled near left-front rocks
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 0.38,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.82
  });
  [
    [-0.58, 0.08, 0.16, 0.026, 0.15, 0.18, 0.2],
    [-0.53, 0.06, 0.19, 0.020, 0.11, -0.25, -0.15],
    [-0.62, 0.05, 0.19, 0.018, 0.09, 0.32, -0.28]
  ].forEach(([cx, cy, cz, r, h, rx, rz]) => {
    const cr = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), crystalMat);
    cr.position.set(cx, baseH + subH + cy, cz);
    cr.rotation.set(rx, 0.4, rz);
    tankGroup.add(cr);
  });

  // Velvety Emerald Marimo Moss Balls on foreground sand
  [
    [-0.10, 0.045, 0.22, 0.048],
    [ 0.04, 0.036, 0.26, 0.038],
    [ 0.72, 0.042, 0.18, 0.044]
  ].forEach(([bx, by, bz, r]) => {
    const mb = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mossMat);
    mb.position.set(bx, baseH + subH + by, bz);
    tankGroup.add(mb);
  });

  // 2D. Shimmering Underwater Caustics Overlay + Crawling Snail + Scuttling Red Cherry Shrimp
  const caustCan = document.createElement('canvas');
  caustCan.width = 256; caustCan.height = 128;
  const cCtx = caustCan.getContext('2d');
  cCtx.clearRect(0, 0, 256, 128);
  cCtx.strokeStyle = 'rgba(186, 230, 253, 0.62)';
  cCtx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const cx = (i * 43) % 256;
    const cy = (i * 29) % 128;
    cCtx.beginPath();
    cCtx.ellipse(cx, cy, 18 + (i % 5) * 4, 10 + (i % 3) * 3, (i % 4) * 0.4, 0, Math.PI * 2);
    cCtx.stroke();
  }
  const caustTex = new THREE.CanvasTexture(caustCan);
  caustTex.wrapS = caustTex.wrapT = THREE.RepeatWrapping;
  caustTex.repeat.set(2, 1);
  const causticsMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.10, D - 0.10),
    new THREE.MeshBasicMaterial({ map: caustTex, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  causticsMesh.rotation.x = -Math.PI / 2;
  causticsMesh.position.y = baseH + subH + 0.01;
  tankGroup.add(causticsMesh);

  // Golden Mystery Snail
  const snail = new THREE.Group();
  const sShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32 })
  );
  sShell.scale.set(1.1, 0.9, 0.9);
  sShell.position.y = 0.036;
  const sFoot = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.018, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
  );
  sFoot.position.set(0.015, 0.01, 0);
  snail.add(sShell, sFoot);
  snail.position.set(-0.32, baseH + subH + 0.005, 0.18);
  tankGroup.add(snail);

  // Three vibrant Red Cherry Shrimp scuttling along the substrate
  const shrimpMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.30, roughness: 0.30 });
  const shrimps = [-0.52, 0.28, 0.62].map((sx, idx) => {
    const sh = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.038, 4, 8), shrimpMat);
    sBody.rotation.z = Math.PI / 2;
    sBody.position.y = 0.018;
    const sTail = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.022, 6), shrimpMat);
    sTail.rotation.z = Math.PI / 2;
    sTail.position.set(-0.034, 0.015, 0);
    sh.add(sBody, sTail);
    const bz = idx === 0 ? 0.14 : idx === 1 ? -0.02 : 0.16;
    sh.position.set(sx, baseH + subH + 0.005, bz);
    tankGroup.add(sh);
    return { group: sh, bx: sx, bz, ph: idx * 2.1 };
  });

  // 3. Multi-Species Swaying Aquatic Flora (Tall Vallisneria + Vibrant Crimson Rotala + Foreground Tufts)
  const swayPlants = [];
  const plantMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, side: THREE.DoubleSide });
  const plantMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.40, side: THREE.DoubleSide });
  const rotalaMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x881337, emissiveIntensity: 0.22, roughness: 0.42, side: THREE.DoubleSide });

  const plantClusters = [
    { x: -0.96, z: -0.26, count: 7, h: 0.56, mat: 'green' },
    { x: -0.66, z: -0.30, count: 6, h: 0.48, mat: 'rotala' },
    { x:  0.18, z: -0.31, count: 5, h: 0.44, mat: 'green' },
    { x:  0.62, z: -0.28, count: 6, h: 0.52, mat: 'rotala' },
    { x:  0.94, z: -0.22, count: 7, h: 0.56, mat: 'green' }
  ];
  plantClusters.forEach((cl, ci) => {
    for (let i = 0; i < cl.count; i++) {
      const bladeH = cl.h * (0.72 + (i % 3) * 0.16);
      const bladeW = cl.mat === 'rotala' ? 0.056 : 0.072;
      const bladeGeo = new THREE.PlaneGeometry(bladeW, bladeH, 1, 4);
      bladeGeo.translate(0, bladeH / 2, 0);
      const mat = cl.mat === 'rotala' ? rotalaMat : ((i + ci) % 2 === 0 ? plantMat1 : plantMat2);
      const blade = new THREE.Mesh(bladeGeo, mat);
      blade.position.set(
        cl.x + ((i / cl.count) - 0.5) * 0.16,
        baseH + subH - 0.02,
        cl.z + (((i * 7) % 5) - 2) * 0.028
      );
      blade.rotation.y = (i / cl.count) * Math.PI + ci;
      tankGroup.add(blade);
      swayPlants.push({ mesh: blade, phase: ci * 1.4 + i * 0.7, amp: 0.09 + (i % 3) * 0.03 });
    }
  });

  // 4. Shimmering Water Volume + Subtle Backlit ADA Gradient Film + Animated Rippling Surface
  const backFilm = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.03, H - 0.03),
    new THREE.MeshBasicMaterial({
      map: makeBacklightFilmTexture(),
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  backFilm.position.set(0, baseH + H / 2, -D / 2 + 0.012);
  tankGroup.add(backFilm);

  const waterVol = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.04, waterH, D - 0.04),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      metalness: 0.0,
      depthWrite: false
    })
  );
  waterVol.position.y = baseH + subH + waterH / 2;
  tankGroup.add(waterVol);

  const surfaceGeo = new THREE.PlaneGeometry(W - 0.04, D - 0.04, 18, 8);
  surfaceGeo.rotateX(-Math.PI / 2);
  const surfaceBaseY = Float32Array.from(surfaceGeo.attributes.position.array);
  const waterSurface = new THREE.Mesh(
    surfaceGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.40,
      roughness: 0.06,
      metalness: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  waterSurface.position.y = surfaceY;
  tankGroup.add(waterSurface);

  // 5. Ultra-Clear Starphire Rimless Glass Panels + Crisp Beveled Aqua Glass Edges
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.16,
    roughness: 0.04,
    metalness: 0.12,
    reflectivity: 0.92,
    depthWrite: false
  });
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), glassMat);
  glassBox.position.y = baseH + H / 2;
  tankGroup.add(glassBox);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)),
    new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.62 })
  );
  edgeLines.position.y = baseH + H / 2;
  tankGroup.add(edgeLines);

  // 6. Pro ADA Hardware: Curved Brushed-Aluminum WRGB LED Arch Light + Glass Lily Pipe
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });
  const darkAlumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.22 });

  // Sleek arched stainless mounting arms on both left & right glass rims
  [-1, 1].forEach(side => {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (W / 2 - 0.01), baseH + H - 0.05, 0),
      new THREE.Vector3(side * (W / 2 + 0.03), baseH + H + 0.12, 0),
      new THREE.Vector3(side * (W / 2 - 0.16), baseH + H + 0.24, 0)
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.014, 8, false), chromeMat);
    tankGroup.add(arm);
  });

  // Slim WRGB LED light bar with visible glowing RGB + Cool-White diode strips
  const ledBar = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.90, 0.042, 0.16, 2, 0.012),
    darkAlumMat
  );
  ledBar.position.y = baseH + H + 0.245;
  const ledStripMain = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.84, 0.068),
    new THREE.MeshBasicMaterial({ color: 0xf0f9ff, side: THREE.DoubleSide })
  );
  ledStripMain.rotation.x = Math.PI / 2;
  ledStripMain.position.set(0, baseH + H + 0.222, 0);
  const ledStripRgb = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.84, 0.022),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  ledStripRgb.rotation.x = Math.PI / 2;
  ledStripRgb.position.set(0, baseH + H + 0.222, -0.048);
  tankGroup.add(ledBar, ledStripMain, ledStripRgb);

  const tankLight = new THREE.PointLight(0x7dd3fc, 1.65, 3.6);
  tankLight.position.set(0, baseH + H + 0.10, 0.06);
  tankGroup.add(tankLight);

  // Hand-blown Glass Lily Pipe Outflow hung over the left glass rim!
  const lilyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.48, roughness: 0.05, metalness: 0.15
  });
  const lilyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 - 0.04, baseH + H - 0.22, -0.18),
    new THREE.Vector3(-W / 2 - 0.04, baseH + H + 0.06, -0.18),
    new THREE.Vector3(-W / 2 + 0.06, baseH + H + 0.06, -0.18),
    new THREE.Vector3(-W / 2 + 0.09, surfaceY - 0.08, -0.18),
    new THREE.Vector3(-W / 2 + 0.20, surfaceY - 0.05, -0.14)
  ]);
  const lilyPipe = new THREE.Mesh(new THREE.TubeGeometry(lilyCurve, 20, 0.018, 8, false), lilyGlassMat);
  const lilyBell = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.065, 12, 1, true), lilyGlassMat);
  lilyBell.position.set(-W / 2 + 0.22, surfaceY - 0.048, -0.13);
  lilyBell.rotation.z = -Math.PI / 2 + 0.15;
  tankGroup.add(lilyPipe, lilyBell);

  // 7. Ceramic Glass CO2 Diffuser + Continuous Micro-Bubble Stream (back-right corner)
  const airStone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.052, 0.042, 14),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
  );
  airStone.position.set(0.94, baseH + subH + 0.024, -0.24);
  tankGroup.add(airStone);

  const bubbles = [];
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: 0.68, roughness: 0.04, metalness: 0.12
  });
  for (let i = 0; i < 24; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.010 + (i % 3) * 0.0055, 8, 8), bubbleMat);
    const startY = baseH + subH + 0.04 + (i / 24) * (waterH - 0.08);
    b.position.set(0.94 + ((i % 5) - 2) * 0.018, startY, -0.24 + ((i % 3) - 1) * 0.02);
    tankGroup.add(b);
    bubbles.push({ mesh: b, speed: 0.24 + (i % 4) * 0.05, phase: i * 0.65 });
  }

  // 8. Vibrant Articulated 3D Fish School (Koi, Flowing Betta, Goldfish & 4 Electric Neon Tetras!)
  const fishSpecs = [
    { bodyColor: 0xf97316, accentColor: 0xffffff, finColor: 0xfdba74, scale: 1.18, rx: 0.80, rz: 0.23, yBase: 0.56, yAmp: 0.07, speed: 0.58, phase: 0.0,  isNeon: false, longFin: false },
    { bodyColor: 0xe11d48, accentColor: 0x38bdf8, finColor: 0xfb7185, scale: 1.06, rx: 0.66, rz: 0.20, yBase: 0.46, yAmp: 0.06, speed: 0.52, phase: 2.6,  isNeon: false, longFin: true },
    { bodyColor: 0xf59e0b, accentColor: 0xfef08a, finColor: 0xfef3c7, scale: 0.96, rx: 0.72, rz: 0.19, yBase: 0.42, yAmp: 0.06, speed: 0.70, phase: 4.5,  isNeon: false, longFin: false },
    { bodyColor: 0x0284c7, accentColor: 0x38bdf8, finColor: 0xbae6fd, scale: 0.60, rx: 0.84, rz: 0.24, yBase: 0.66, yAmp: 0.05, speed: 0.96, phase: 1.0,  isNeon: true,  longFin: false },
    { bodyColor: 0x0284c7, accentColor: 0x38bdf8, finColor: 0xbae6fd, scale: 0.58, rx: 0.80, rz: 0.22, yBase: 0.62, yAmp: 0.05, speed: 0.96, phase: 1.32, isNeon: true,  longFin: false },
    { bodyColor: 0x0284c7, accentColor: 0xf43f5e, finColor: 0xfecdd3, scale: 0.56, rx: 0.82, rz: 0.21, yBase: 0.58, yAmp: 0.05, speed: 0.96, phase: 1.66, isNeon: true,  longFin: false },
    { bodyColor: 0x06b6d4, accentColor: 0x67e8f9, finColor: 0xcffafe, scale: 0.55, rx: 0.78, rz: 0.20, yBase: 0.64, yAmp: 0.05, speed: 0.96, phase: 1.98, isNeon: true,  longFin: false }
  ];

  const swimmers = fishSpecs.map(sp => {
    const f = createArticulatedFish(sp);
    tankGroup.add(f.root);
    return { ...f, ...sp };
  });

  // 8b. REAL animaJS 0.7.1 Skinned Freshwater Fish (2 Three-spined Sticklebacks + 1 Silver Roach)
  // Positioned in WORLD space via pose.position + pose.scale and STRICTLY clamped inside tankGroup bounds!
  (async () => {
    try {
      const fwLib = await loadAnimalWorld(
        new URL('../../vendor/animajs/assets/animals-freshwater.glb', import.meta.url)
      );
      const freshwaterConfigs = [
        { key: 'stickleback', scale: 3.1, rx: 0.72, rz: 0.18, yBase: 0.56, yAmp: 0.06, speed: 0.54, phase: 0.8 },
        { key: 'stickleback', scale: 2.5, rx: 0.66, rz: 0.16, yBase: 0.44, yAmp: 0.05, speed: 0.62, phase: 3.9 },
        { key: 'roach',       scale: 2.1, rx: 0.76, rz: 0.19, yBase: 0.62, yAmp: 0.06, speed: 0.48, phase: 2.1 }
      ];

      const grouped = new Map();
      for (const cfg of freshwaterConfigs) {
        const model = fwLib.get(cfg.key);
        if (!model) continue;
        if (!grouped.has(cfg.key)) grouped.set(cfg.key, { model, items: [] });
        grouped.get(cfg.key).items.push(cfg);
      }

      const wind = new THREE.Vector3(0.05, 0, 0.02);
      const tankWorldPos = new THREE.Vector3();

      for (const [, entry] of grouped) {
        const fishRoot = new THREE.Group();
        tankGroup.add(fishRoot);
        const batch = makeInsectGroup(fishRoot, entry.model, entry.items.length);
        for (const p of batch.parts) p.mesh.frustumCulled = false;

        const waterSurfaceRef = makeSurface({ origin: new THREE.Vector3(0, 0, 0) });
        const motions = entry.items.map(cfg => ({
          cfg,
          motion: makeAnimalMotion({ model: entry.model, water: waterSurfaceRef, phase: cfg.phase })
        }));

        stage.deskAnimCallbacks.push((t) => {
          tankGroup.getWorldPosition(tankWorldPos);
          batch.reset();
          for (const item of motions) {
            const { cfg, motion } = item;
            const pose = motion({ seconds: t, wind });
            if (!pose || !pose.position) continue;

            const speedMult = feedTimer > 0 ? 1.45 : 1.0;
            const a = t * cfg.speed * speedMult + cfg.phase;
            const rawLocal = {
              x: Math.sin(a) * cfg.rx,
              y: feedTimer > 0
                ? surfaceY - 0.11 + Math.sin(a * 3.0) * 0.025
                : cfg.yBase + Math.sin(a * 1.4 + cfg.phase) * cfg.yAmp,
              z: Math.sin(a * 2.0) * cfg.rz
            };
            const cl = clampFishToAquarium(rawLocal, fishBounds);

            const da = 0.05;
            const fx = Math.sin(a + da) * cfg.rx;
            const fz = Math.sin((a + da) * 2.0) * cfg.rz;
            const dx = fx - rawLocal.x;
            const dz = fz - rawLocal.z;
            const dLen = Math.hypot(dx, dz) || 1;

            // Place strictly inside aquarium world-space water volume & scale cleanly around fish body!
            pose.position.set(
              tankWorldPos.x + cl.x,
              tankWorldPos.y + cl.y,
              tankWorldPos.z + cl.z
            );
            pose.forward.set(dx / dLen, 0, dz / dLen);
            pose.up.set(0, 1, 0);
            pose.across.crossVectors(pose.forward, pose.up).normalize();
            pose.scale = cfg.scale;

            batch.place(pose);
          }
          batch.finish();
        });
      }
    } catch (err) {
      console.warn('animaJS freshwater fish skipped:', err);
    }
  })();

  // 9. Interactive Click-to-Feed Fish Pellets + Water Surface Splash Rings!
  const pellets = [];
  const splashRings = [];
  const pelletMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
  let feedTimer = 0;

  const triggerAquariumFeed = () => {
    feedTimer = 4.4;
    for (let i = 0; i < 9; i++) {
      const px = (Math.random() - 0.5) * 1.35;
      const pz = (Math.random() - 0.5) * 0.42;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pelletMat);
      p.position.set(px, surfaceY + 0.01, pz);
      tankGroup.add(p);
      pellets.push({ mesh: p, life: 4.2 + Math.random() * 1.2, sinkSpeed: 0.055 + Math.random() * 0.045 });

      if (i < 4) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.015, 0.028, 16),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(px, surfaceY + 0.014, pz);
        tankGroup.add(ring);
        splashRings.push({ mesh: ring, age: 0 });
      }
    }
    if (window.superbookShowToast) {
      window.superbookShowToast('🐠 Đã rắc thức ăn vào bể thủy sinh ADA! Đàn cá đang bơi lên ăn kìa!');
    }
  };
  stage.feedAquariumFish = triggerAquariumFeed;

  stage.registerDeskClick(tankGroup, triggerAquariumFeed);

  // Unlockable glowing Paradise Neon Fish (unlocked at 4 stars!)
  const bonusFish = createArticulatedFish({
    bodyColor: 0x0ea5e9,
    accentColor: 0x22d3ee,
    finColor: 0xfacc15,
    scale: 1.18,
    isNeon: true,
    longFin: true
  });
  bonusFish.root.visible = false;
  tankGroup.add(bonusFish.root);

  // Live animation loop for water shimmer, swaying plants, rising bubbles, swimming fish & feeding!
  let prevT = 0;
  stage.deskAnimCallbacks = stage.deskAnimCallbacks || [];
  stage.deskAnimCallbacks.push((t) => {
    const dt = prevT ? Math.min(0.05, t - prevT) : 0.016;
    prevT = t;
    if (feedTimer > 0) feedTimer = Math.max(0, feedTimer - dt);

    // Gentle rippling water surface
    const sPos = waterSurface.geometry.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const bx = surfaceBaseY[i * 3];
      const bz = surfaceBaseY[i * 3 + 2];
      const wave = Math.sin(bx * 5.2 + t * 2.8) * 0.008 + Math.cos(bz * 6.0 + t * 2.3) * 0.006;
      sPos.setY(i, wave);
    }
    sPos.needsUpdate = true;

    // Expanding surface splash rings when fed
    for (let i = splashRings.length - 1; i >= 0; i--) {
      const sr = splashRings[i];
      sr.age += dt;
      const sc = 1 + sr.age * 4.5;
      sr.mesh.scale.setScalar(sc);
      sr.mesh.material.opacity = Math.max(0, 0.78 * (1 - sr.age / 0.85));
      if (sr.age >= 0.85) {
        tankGroup.remove(sr.mesh);
        sr.mesh.geometry.dispose();
        sr.mesh.material.dispose();
        splashRings.splice(i, 1);
      }
    }

    // Swaying aquatic plants
    for (const pl of swayPlants) {
      pl.mesh.rotation.z = Math.sin(t * 1.65 + pl.phase) * pl.amp;
    }

    // Rising wobbling CO2 micro-bubbles
    for (const b of bubbles) {
      b.mesh.position.y += b.speed * dt;
      b.mesh.position.x = 0.94 + Math.sin(t * 3.8 + b.phase) * 0.048;
      if (b.mesh.position.y >= surfaceY - 0.02) {
        b.mesh.position.y = baseH + subH + 0.04;
      }
    }

    // Animate underwater caustics shimmer, crawling snail & scuttling cherry shrimp
    caustTex.offset.x = (t * 0.08) % 1;
    caustTex.offset.y = Math.sin(t * 0.5) * 0.18;
    snail.position.x = -0.25 + Math.sin(t * 0.09) * 0.48;
    snail.rotation.y = Math.cos(t * 0.09) >= 0 ? 0 : Math.PI;
    shrimps.forEach((sh) => {
      const x = sh.bx + Math.sin(t * 0.42 + sh.ph) * 0.22;
      const z = sh.bz + Math.cos(t * 0.35 + sh.ph) * 0.08;
      sh.group.position.set(x, baseH + subH + 0.005 + Math.abs(Math.sin(t * 4.5 + sh.ph)) * 0.006, z);
      sh.group.rotation.y = Math.cos(t * 0.42 + sh.ph) >= 0 ? 0 : Math.PI;
    });

    // Sinking fish food pellets
    const pelletCoords = pellets.map((p) => ({
      x: p.mesh.position.x,
      y: p.mesh.position.y,
      z: p.mesh.position.z,
      eaten: Boolean(p.eaten)
    }));
    for (let i = pellets.length - 1; i >= 0; i--) {
      const p = pellets[i];
      p.life -= dt;
      p.mesh.position.y = Math.max(baseH + subH + 0.03, p.mesh.position.y - p.sinkSpeed * dt);
      if (p.life <= 0 || p.eaten) {
        tankGroup.remove(p.mesh);
        pellets.splice(i, 1);
      }
    }

    // Smooth swimming + food-seeking AI (every fish strictly clamped inside tank bounds!)
    for (const sw of swimmers) {
      const speedMult = feedTimer > 0 ? 1.55 : 1.0;
      const a = t * sw.speed * speedMult + sw.phase;
      const defX = Math.sin(a) * sw.rx;
      const defZ = Math.sin(a * 2.0) * sw.rz * 0.55;
      const defY = sw.yBase + Math.sin(a * 1.5 + sw.phase) * sw.yAmp;

      const seek = pickFishSeekTarget(sw.root.position, pelletCoords, { x: defX, y: defY, z: defZ });
      if (seek.chasing) {
        const dx = seek.targetX - sw.root.position.x;
        const dy = seek.targetY - sw.root.position.y;
        const dz = seek.targetZ - sw.root.position.z;
        const dist = Math.hypot(dx, dy, dz) || 0.001;
        const moveStep = Math.min(dist, dt * 0.92);
        const nextPos = clampFishToAquarium({
          x: sw.root.position.x + (dx / dist) * moveStep,
          y: sw.root.position.y + (dy / dist) * moveStep,
          z: sw.root.position.z + (dz / dist) * moveStep
        }, fishBounds);
        sw.root.position.set(nextPos.x, nextPos.y, nextPos.z);
        sw.root.rotation.y = Math.atan2(dx, dz);
        if (dist < 0.095 && pellets[seek.pelletIndex]) {
          pellets[seek.pelletIndex].eaten = true;
          pelletCoords[seek.pelletIndex].eaten = true;
        }
      } else {
        const da = 0.04;
        const fx = Math.sin(a + da) * sw.rx;
        const fz = Math.sin((a + da) * 2.0) * sw.rz * 0.55;
        const nextPos = clampFishToAquarium({
          x: sw.root.position.x + (defX - sw.root.position.x) * Math.min(1, dt * 4.5),
          y: sw.root.position.y + (defY - sw.root.position.y) * Math.min(1, dt * 3.5),
          z: sw.root.position.z + (defZ - sw.root.position.z) * Math.min(1, dt * 4.5)
        }, fishBounds);
        sw.root.position.set(nextPos.x, nextPos.y, nextPos.z);
        sw.root.rotation.y = Math.atan2(fx - defX, fz - defZ);
      }

      const wagFreq = seek.chasing ? 16.5 : 9.5;
      const wag = Math.sin(t * wagFreq + sw.phase * 2.0);
      sw.tailPivot.rotation.y = wag * 0.42;
      sw.root.rotation.z = wag * 0.06;
      sw.pecLeft.rotation.y = 0.6 + wag * 0.25;
      sw.pecRight.rotation.y = -0.6 - wag * 0.25;
    }

    if (bonusFish.root.visible) {
      const ba = t * 0.82 + 2.1;
      const cl = clampFishToAquarium({
        x: Math.sin(ba) * 0.72,
        y: 0.60 + Math.sin(ba * 2.0) * 0.07,
        z: Math.cos(ba * 1.5) * 0.17
      }, fishBounds);
      const fx = Math.sin(ba + 0.04) * 0.72;
      const fz = Math.cos((ba + 0.04) * 1.5) * 0.17;
      bonusFish.root.position.set(cl.x, cl.y, cl.z);
      bonusFish.root.rotation.y = Math.atan2(fx - cl.x, fz - cl.z);
      const bwag = Math.sin(t * 11.5);
      bonusFish.tailPivot.rotation.y = bwag * 0.42;
      bonusFish.pecLeft.rotation.y = 0.6 + bwag * 0.24;
      bonusFish.pecRight.rotation.y = -0.6 - bwag * 0.24;
    }
  });

  stage._aquariumCtrl = {
    setBonusFishVisible: (visible) => {
      bonusFish.root.visible = Boolean(visible);
    },
    setTimeOfDay: (mode) => {
      const isNight = mode === 'night';
      waterSurface.material.opacity = isNight ? 0.46 : 0.34;
      waterSurface.material.color.setHex(isNight ? 0x38bdf8 : 0xbae6fd);
      tankLight.intensity = isNight ? 2.65 : 1.65;
      backFilm.material.opacity = isNight ? 0.72 : 0.52;
    }
  };
}

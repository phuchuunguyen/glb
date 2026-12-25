import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { loadBlenderGLB } from './blender_assets.js?v=83';
import {
  sampleGiaLaiElevation,
  sampleHighlandRoadFrame,
  sampleTrafficPose,
  stepTrafficFleet,
} from './gialai_terrain_math.js?v=83';

const GROUND_Y = -0.35;

// ================= PROCEDURAL LIGHT, PLATE & VEHICLE TEXTURES =================

function makeLightPoolTexture(innerRgba, midRgba) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
  g.addColorStop(0.0, innerRgba);
  g.addColorStop(0.42, midRgba);
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoftConeBeamTexture(topRgba, midRgba) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, topRgba);
  g.addColorStop(0.35, midRgba);
  g.addColorStop(0.82, 'rgba(255, 240, 180, 0.04)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVehicleShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 64, 4, 32, 64, 52);
  g.addColorStop(0.0, 'rgba(15, 23, 42, 0.56)');
  g.addColorStop(0.65, 'rgba(15, 23, 42, 0.26)');
  g.addColorStop(1.0, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function makeLicensePlateTexture(codeText, isCommercial = false) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 48;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isCommercial ? '#facc15' : '#f8fafc';
  ctx.fillRect(0, 0, 128, 48);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 122, 42);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 22px system-ui, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(codeText, 64, 25);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTruckLogoTexture(text, subText, bgHex, stripeHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 8; x < 256; x += 14) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(x, 0, 4, 128);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(x + 4, 0, 2, 128);
  }
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 88, 256, 18);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 129, 51);
  ctx.fillStyle = '#15803d';
  ctx.fillText(text, 128, 50);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText(subText, 128, 102);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBusSideTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, 192);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.58, '#f1f5f9');
  bodyGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, 512, 192);

  // Sleek highland express red & gold curved wave livery
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(0, 114);
  ctx.quadraticCurveTo(240, 96, 512, 118);
  ctx.lineTo(512, 156);
  ctx.lineTo(0, 156);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 104, 512, 7);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 156, 512, 36);

  // Luggage compartment seams
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  for (let lx = 120; lx <= 380; lx += 86) {
    ctx.strokeRect(lx, 160, 80, 26);
  }

  // Panoramic dark-tinted passenger windows with sky reflection streak
  for (let wx = 22; wx < 476; wx += 74) {
    ctx.fillStyle = '#09111f';
    ctx.fillRect(wx, 18, 64, 72);
    const glint = ctx.createLinearGradient(wx, 18, wx + 46, 70);
    glint.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
    glint.addColorStop(0.5, 'rgba(186, 230, 253, 0.08)');
    glint.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = glint;
    ctx.fillRect(wx + 3, 21, 58, 66);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GIA LAI EXPRESS · PLEIKU - IA GRAI', 256, 141);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ================= AUTOMOTIVE PBR MATERIALS & SCULPTED WHEEL HELPERS =================

function makeAutomotivePaintMat(hex, metalness = 0.42, roughness = 0.20) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness,
    metalness,
    clearcoat: 0.92,
    clearcoatRoughness: 0.11,
    fog: false,
  });
}

function makeCabinGlassMat() {
  return new THREE.MeshPhysicalMaterial({
    color: 0x0b1628,
    roughness: 0.06,
    metalness: 0.62,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    fog: false,
  });
}

/**
 * Sculpted realistic multi-spoke wheel with rounded tire sidewalls, deep-dish alloy rim,
 * 5 metallic spokes, and center hub (outer radius = `radius`, so placing at y = radius sits flush at y = 0).
 */
function createSculptedWheel(radius, width, tireMat, rimMat, accentHex = 0x334155) {
  const w = new THREE.Group();
  const tubeR = Math.min(radius * 0.28, width * 0.48);
  const majorR = radius - tubeR;

  // Rounded tire tread + sidewall profile
  const tireTorus = new THREE.Mesh(new THREE.TorusGeometry(majorR, tubeR, 10, 18), tireMat);
  tireTorus.rotation.y = Math.PI / 2;
  const tireCore = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, Math.max(0.02, width - tubeR * 0.5), 16),
    tireMat
  );
  tireCore.rotation.z = Math.PI / 2;

  // Deep alloy rim barrel + recessed brake disc backing
  const rimDish = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.86, 14),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.48, metalness: 0.65, fog: false })
  );
  rimDish.rotation.z = Math.PI / 2;

  const rimLip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.60, radius * 0.055, 8, 16), rimMat);
  rimLip.rotation.y = Math.PI / 2;
  rimLip.position.x = width * 0.44;
  const rimLipIn = rimLip.clone();
  rimLipIn.position.x = -width * 0.44;

  // 5-spoke metallic star on outer face
  const spokeGeo = new THREE.BoxGeometry(0.018, radius * 1.12, radius * 0.13);
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(spokeGeo, rimMat);
    sp.rotation.x = (i * Math.PI) / 3;
    sp.position.x = width * 0.45;
    w.add(sp);
  }

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.016, 10),
    rimMat
  );
  hub.rotation.z = Math.PI / 2;

  w.add(tireTorus, tireCore, rimDish, rimLip, rimLipIn, hub);
  return w;
}

function addWheelArch(group, x, y, z, radius, trimMat) {
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.045, 0.032, 6, 12, Math.PI),
    trimMat
  );
  arch.rotation.y = Math.PI / 2;
  arch.position.set(x, y, z);
  group.add(arch);
}

function addContactShadow(group, w, len, shadowTex) {
  const s = new THREE.Mesh(
    new THREE.PlaneGeometry(w, len),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      fog: false,
    })
  );
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.014;
  group.add(s);
}

// ================= 1. SCULPTED VIETNAMESE MOTORBIKE ("XE MÁY") =================

function buildMotorbike(bodyHex, jacketHex, helmetHex, headBeamTex, shadowTex) {
  const g = new THREE.Group();
  const bodyMat = makeAutomotivePaintMat(bodyHex, 0.45, 0.18);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.86, fog: false });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, fog: false });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92, fog: false });
  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketHex, roughness: 0.62, fog: false });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.78, fog: false });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c298, roughness: 0.72, fog: false });
  const helmetMat = makeAutomotivePaintMat(helmetHex, 0.25, 0.16);
  const visorMat = makeCabinGlassMat();
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.28, roughness: 0.12, fog: false,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.38, roughness: 0.18, fog: false,
  });
  const plateMat = new THREE.MeshBasicMaterial({ map: makeLicensePlateTexture('81B1', false), fog: false });

  addContactShadow(g, 0.58, 1.54, shadowTex);

  // Wheels resting strictly at y = radius (bottom of tire = 0.0 -> ZERO sinking!)
  const wheelR = 0.23;
  const frontWheel = createSculptedWheel(wheelR, 0.088, tireMat, chromeMat);
  frontWheel.position.set(0, wheelR, 0.50);
  const rearWheel = createSculptedWheel(wheelR, 0.098, tireMat, chromeMat);
  rearWheel.position.set(0, wheelR, -0.45);
  g.add(frontWheel, rearWheel);

  // Dual telescopic chrome front forks + curved mudguard + sleek aerodynamic fairing
  [-0.065, 0.065].forEach((fx) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.54, 7), chromeMat);
    fork.position.set(fx, 0.48, 0.42);
    fork.rotation.x = -0.28;
    const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.30, 7), chromeMat);
    shock.position.set(fx * 1.4, 0.36, -0.34);
    shock.rotation.x = 0.24;
    g.add(fork, shock);
  });

  const fender = new THREE.Mesh(new THREE.TorusGeometry(wheelR + 0.03, 0.032, 6, 12, Math.PI * 0.72), bodyMat);
  fender.rotation.y = Math.PI / 2;
  fender.rotation.z = 0.42;
  fender.position.set(0, wheelR + 0.01, 0.50);

  const engineBlock = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.18, 0.32, 2, 0.04), darkMat);
  engineBlock.position.set(0, 0.30, 0.04);
  const frameBody = new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.22, 0.90, 3, 0.07), bodyMat);
  frameBody.position.set(0, 0.44, -0.06);
  const legShield = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.44, 0.16, 3, 0.06), bodyMat);
  legShield.position.set(0, 0.57, 0.34);
  legShield.rotation.x = -0.26;
  const frontNose = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.34, 0.12, 2, 0.05), darkMat);
  frontNose.position.set(0, 0.58, 0.41);
  frontNose.rotation.x = -0.26;
  const headCowl = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.15, 0.20, 3, 0.05), bodyMat);
  headCowl.position.set(0, 0.80, 0.36);
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.095, 0.62, 3, 0.04), darkMat);
  seat.position.set(0, 0.59, -0.17);
  const rearGrab = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 12, Math.PI), chromeMat);
  rearGrab.rotation.x = Math.PI / 2;
  rearGrab.rotation.z = Math.PI;
  rearGrab.position.set(0, 0.61, -0.46);
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.58, 8), chromeMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 0.83, 0.32);

  // Twin rear-view mirrors on angled stalks
  [-0.22, 0.22].forEach((mx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), chromeMat);
    stalk.position.set(mx, 0.90, 0.33);
    stalk.rotation.z = mx > 0 ? -0.32 : 0.32;
    const mir = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.055, 0.025, 2, 0.015), darkMat);
    mir.position.set(mx * 1.18, 0.97, 0.33);
    g.add(stalk, mir);
  });

  // Angled chrome exhaust muffler with dark heat shield
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.60, 10), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.15;
  exhaust.position.set(0.16, 0.29, -0.32);
  g.add(fender, engineBlock, frameBody, legShield, frontNose, headCowl, seat, rearGrab, handleBar, exhaust);

  // Sculpted Headlight + amber turn blinkers + red taillight + Gia Lai 81 license plate
  const headlight = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.085, 0.05, 2, 0.02), headMat);
  headlight.position.set(0, 0.80, 0.455);
  const taillight = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.075, 0.04, 2, 0.02), tailMat);
  taillight.position.set(0, 0.54, -0.53);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.015), plateMat);
  plate.position.set(0, 0.41, -0.54);
  g.add(headlight, taillight, plate);

  // Anatomically sculpted Vietnamese rider (Capsule limbs + elbows/knees + aerodynamic visor helmet)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.24, 6, 10), jacketMat);
  torso.scale.set(1.18, 1.0, 0.82);
  torso.position.set(0, 0.88, -0.07);
  torso.rotation.x = 0.22;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.08, 8), skinMat);
  neck.position.set(0, 1.09, 0.0);

  [-1, 1].forEach((side) => {
    // Upper arm + bent forearm reaching cleanly to handlebar grip
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 5, 8), jacketMat);
    upperArm.position.set(side * 0.175, 0.94, 0.04);
    upperArm.rotation.x = 0.82;
    upperArm.rotation.z = side * -0.18;
    const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 5, 8), jacketMat);
    foreArm.position.set(side * 0.215, 0.86, 0.20);
    foreArm.rotation.x = 1.38;
    foreArm.rotation.z = side * 0.22;
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 6), darkMat);
    glove.position.set(side * 0.245, 0.83, 0.31);

    // Bent thigh + shin resting on footpeg + sneaker
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.18, 5, 8), pantsMat);
    thigh.position.set(side * 0.145, 0.60, 0.02);
    thigh.rotation.x = 1.15;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.18, 5, 8), pantsMat);
    shin.position.set(side * 0.155, 0.43, 0.10);
    shin.rotation.x = -0.18;
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.06, 0.16, 2, 0.02), darkMat);
    shoe.position.set(side * 0.155, 0.28, 0.13);
    g.add(upperArm, foreArm, glove, thigh, shin, shoe);
  });

  const headFace = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), skinMat);
  headFace.position.set(0, 1.18, 0.03);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.138, 12, 10), helmetMat);
  helmet.scale.set(0.96, 1.0, 1.10);
  helmet.position.set(0, 1.21, 0.01);
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.136, 0.085, 12, 1, true, -0.85, 1.7),
    visorMat
  );
  visor.position.set(0, 1.20, 0.04);
  g.add(torso, neck, headFace, helmet, visor);

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.8), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.045, 1.9);
  g.add(beamPlane);

  return { group: g, wheels: [frontWheel, rearWheel], headMat, tailMat, beamMat };
}

// ================= 2. SCULPTED SEDAN / SUV / PICKUP ("Ô TÔ & XE BÁN TẢI") =================

function buildHighlandCar(bodyHex, style, headBeamTex, shadowTex) {
  const g = new THREE.Group();
  const bodyMat = makeAutomotivePaintMat(bodyHex, 0.46, 0.18);
  const glassMat = makeCabinGlassMat();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.86, fog: false });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.90, fog: false });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.35, fog: false });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.15, metalness: 0.94, fog: false });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8, emissive: 0xfef08a, emissiveIntensity: 0.28, roughness: 0.10, fog: false,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.38, roughness: 0.16, fog: false,
  });
  const blinkerMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.22, roughness: 0.2, fog: false,
  });
  const plateMat = new THREE.MeshBasicMaterial({
    map: makeLicensePlateTexture(style === 'pickup' ? '81C-289' : style === 'suv' ? '81A-168' : '81A-452', false),
    fog: false,
  });

  const isPickup = style === 'pickup';
  const isSuv = style === 'suv';
  const len = isPickup ? 2.60 : isSuv ? 2.42 : 2.34;
  const width = isPickup || isSuv ? 1.10 : 1.04;
  const wheelR = isPickup || isSuv ? 0.265 : 0.235;

  addContactShadow(g, width + 0.34, len + 0.40, shadowTex);

  // Sculpted lower body + tapered sloped hood + front air dam + rocker skirts
  const lowerH = isPickup || isSuv ? 0.44 : 0.38;
  const lower = new THREE.Mesh(new RoundedBoxGeometry(width, lowerH, len, 4, 0.10), bodyMat);
  lower.position.set(0, wheelR + lowerH * 0.46, 0);

  // Sleek tapered hood sloping cleanly toward front grille
  const hoodLen = isPickup ? 0.80 : isSuv ? 0.72 : 0.78;
  const hood = new THREE.Mesh(new RoundedBoxGeometry(width - 0.08, 0.12, hoodLen, 3, 0.05), bodyMat);
  hood.position.set(0, wheelR + lowerH * 0.86, len * 0.5 - hoodLen * 0.52);
  hood.rotation.x = 0.09;

  // Front & rear sculpted bumpers + chrome lower skid trim + side rocker bars
  const bumperF = new THREE.Mesh(new RoundedBoxGeometry(width + 0.03, 0.15, 0.14, 3, 0.04), trimMat);
  bumperF.position.set(0, wheelR + 0.05, len / 2 + 0.01);
  const bumperR = new THREE.Mesh(new RoundedBoxGeometry(width + 0.03, 0.15, 0.14, 3, 0.04), trimMat);
  bumperR.position.set(0, wheelR + 0.05, -len / 2 - 0.01);
  const skidF = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.045, 0.06), chromeMat);
  skidF.position.set(0, wheelR - 0.01, len / 2 + 0.065);

  // Multi-slat chrome grille + front & rear Gia Lai 81A plates
  const grilleBox = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.17, 0.05, 2, 0.02), trimMat);
  grilleBox.position.set(0, wheelR + 0.23, len / 2 + 0.01);
  [-0.045, 0, 0.045].forEach((gy) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.018, 0.06), chromeMat);
    slat.position.set(0, wheelR + 0.23 + gy, len / 2 + 0.015);
    g.add(slat);
  });
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.02), plateMat);
  plateF.position.set(0, wheelR + 0.07, len / 2 + 0.082);
  const plateR = plateF.clone();
  plateR.position.set(0, wheelR + 0.12, -len / 2 - 0.082);

  // Side chrome door handles + rocker moldings
  [-width / 2 - 0.008, width / 2 + 0.008].forEach((sx) => {
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, len * 0.46), trimMat);
    rocker.position.set(sx, wheelR + 0.02, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.025, 0.12), chromeMat);
    handle.position.set(sx, wheelR + lowerH * 0.68, 0.10);
    g.add(rocker, handle);
  });
  g.add(lower, hood, bumperF, bumperR, skidF, grilleBox, plateF, plateR);

  // Sculpted cabin greenhouse with angled windshield, B-pillars, wipers & shark-fin antenna
  const cabBaseY = wheelR + lowerH * 0.84;
  const cabW = width - 0.12;
  if (isPickup) {
    const cab = new THREE.Mesh(new RoundedBoxGeometry(cabW, 0.45, 1.00, 3, 0.09), bodyMat);
    cab.position.set(0, cabBaseY + 0.19, 0.20);
    const windF = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.08, 0.31, 0.05), glassMat);
    windF.position.set(0, cabBaseY + 0.21, 0.69);
    windF.rotation.x = -0.32;
    const windS = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.02, 0.27, 0.76), glassMat);
    windS.position.set(0, cabBaseY + 0.21, 0.20);
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.032, 0.28, 0.06), trimMat);
    bPillar.position.set(0, cabBaseY + 0.21, 0.18);

    // Chrome sport roll-bar + dark lined pickup bed + heaped burlap coffee sacks
    const rollL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.45, 8), chromeMat);
    rollL.position.set(-0.42, cabBaseY + 0.19, -0.35);
    const rollR = rollL.clone();
    rollR.position.x = 0.42;
    const rollTop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 8), chromeMat);
    rollTop.rotation.z = Math.PI / 2;
    rollTop.position.set(0, cabBaseY + 0.40, -0.35);
    const bedLiner = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.08, 0.94), trimMat);
    bedLiner.position.set(0, cabBaseY + 0.02, -0.82);
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xb4824c, roughness: 0.9, fog: false });
    [[-0.22, -0.64], [0.22, -0.64], [0.0, -0.98]].forEach(([sx, sz]) => {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), sackMat);
      sack.scale.set(1.0, 0.66, 1.25);
      sack.position.set(sx, cabBaseY + 0.09, sz);
      g.add(sack);
    });
    g.add(cab, windF, windS, bPillar, rollL, rollR, rollTop, bedLiner);
  } else if (isSuv) {
    const cabin = new THREE.Mesh(new RoundedBoxGeometry(cabW, 0.47, 1.48, 3, 0.10), bodyMat);
    cabin.position.set(0, cabBaseY + 0.19, -0.24);
    const windF = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.08, 0.31, 0.05), glassMat);
    windF.position.set(0, cabBaseY + 0.21, 0.48);
    windF.rotation.x = -0.35;
    const windR = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.10, 0.29, 0.05), glassMat);
    windR.position.set(0, cabBaseY + 0.21, -0.97);
    windR.rotation.x = 0.20;
    const windS = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.02, 0.27, 1.24), glassMat);
    windS.position.set(0, cabBaseY + 0.21, -0.24);
    // B-pillar & C-pillar framing side windows
    [-0.12, -0.58].forEach((pz) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.03, 0.28, 0.065), trimMat);
      pil.position.set(0, cabBaseY + 0.21, pz);
      g.add(pil);
    });
    // Silver roof luggage rails + rear roof spoiler + shark fin
    [-0.36, 0.36].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.048, 1.14), chromeMat);
      rail.position.set(rx, cabBaseY + 0.44, -0.26);
      g.add(rail);
    });
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 4), bodyMat);
    fin.rotation.x = -0.4;
    fin.position.set(0, cabBaseY + 0.45, -0.78);
    g.add(cabin, windF, windR, windS, fin);
  } else {
    const cabin = new THREE.Mesh(new RoundedBoxGeometry(cabW, 0.39, 1.22, 3, 0.11), bodyMat);
    cabin.position.set(0, cabBaseY + 0.15, -0.08);
    const windF = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.08, 0.27, 0.05), glassMat);
    windF.position.set(0, cabBaseY + 0.17, 0.51);
    windF.rotation.x = -0.42;
    const windR = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.08, 0.25, 0.05), glassMat);
    windR.position.set(0, cabBaseY + 0.17, -0.68);
    windR.rotation.x = 0.40;
    const windS = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.02, 0.24, 0.94), glassMat);
    windS.position.set(0, cabBaseY + 0.17, -0.08);
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.03, 0.25, 0.06), trimMat);
    bPillar.position.set(0, cabBaseY + 0.17, -0.06);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 4), bodyMat);
    fin.rotation.x = -0.45;
    fin.position.set(0, cabBaseY + 0.37, -0.52);
    g.add(cabin, windF, windR, windS, bPillar, fin);
  }

  // Sculpted side mirrors on stalks
  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.035), trimMat);
    stalk.position.set(side * (width / 2 + 0.01), cabBaseY + 0.07, 0.40);
    const mir = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.065, 0.075, 2, 0.02), bodyMat);
    mir.position.set(side * (width / 2 + 0.06), cabBaseY + 0.08, 0.39);
    g.add(stalk, mir);
  });

  // 4 Sculpted 5-Spoke Alloy Wheels + Flared Wheel-Arch Eyebrows (tire bottom at exact y = 0.0!)
  const wheels = [];
  const wxOff = width * 0.5 - 0.025;
  [[-wxOff, len * 0.31], [wxOff, len * 0.31], [-wxOff, -len * 0.31], [wxOff, -len * 0.31]].forEach(([wx, wz]) => {
    const w = createSculptedWheel(wheelR, 0.17, tireMat, rimMat);
    w.position.set(wx, wheelR, wz);
    g.add(w);
    wheels.push(w);
    addWheelArch(g, wx > 0 ? width * 0.50 : -width * 0.50, wheelR, wz, wheelR, trimMat);
  });

  // Contoured Projector Headlights + Amber Side Markers + Wrap-around Taillights
  [-1, 1].forEach((side) => {
    const lx = side * width * 0.35;
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.095, 0.06, 2, 0.02), headMat);
    hl.position.set(lx, wheelR + 0.25, len / 2 + 0.008);
    const blink = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.05), blinkerMat);
    blink.position.set(side * (width * 0.45), wheelR + 0.25, len / 2 - 0.01);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.095, 0.06, 2, 0.02), tailMat);
    tl.position.set(lx, wheelR + 0.27, -len / 2 - 0.008);
    g.add(hl, blink, tl);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xfef9c3,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 4.4), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.045, len / 2 + 2.15);
  g.add(beamPlane);

  return { group: g, wheels, headMat, tailMat, beamMat };
}

// ================= 3. SCULPTED VIETNAMESE HIGHLAND CARGO TRUCKS =================

function buildCargoTruck(cabHex, variant, headBeamTex, shadowTex) {
  const g = new THREE.Group();
  const cabMat = makeAutomotivePaintMat(cabHex, 0.38, 0.22);
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.70, metalness: 0.45, fog: false });
  const glassMat = makeCabinGlassMat();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, fog: false });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88, fog: false });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.16, metalness: 0.92, fog: false });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8, emissive: 0xfef08a, emissiveIntensity: 0.28, roughness: 0.10, fog: false,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.38, roughness: 0.18, fog: false,
  });
  const markerMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.2, fog: false,
  });
  const plateMat = new THREE.MeshBasicMaterial({
    map: makeLicensePlateTexture(variant === 'box' ? '81C-145' : '81C-379', true),
    fog: false,
  });

  const truckW = 1.16;
  const truckLen = 3.58;
  const wheelR = 0.295;
  addContactShadow(g, truckW + 0.40, truckLen + 0.48, shadowTex);

  // Heavy steel ladder chassis + side safety guardrails + cylindrical diesel tank + bumpers
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 3.38), chassisMat);
  frame.position.set(0, wheelR + 0.16, -0.05);
  const bumperF = new THREE.Mesh(new RoundedBoxGeometry(truckW + 0.04, 0.20, 0.16, 3, 0.04), chromeMat);
  bumperF.position.set(0, wheelR + 0.09, 1.74);
  const bumperR = new THREE.Mesh(new THREE.BoxGeometry(truckW, 0.14, 0.10), chassisMat);
  bumperR.position.set(0, wheelR + 0.08, -1.80);
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.66, 12), chromeMat);
  fuelTank.rotation.x = Math.PI / 2;
  fuelTank.position.set(0.49, wheelR + 0.11, 0.12);
  // Side underrun safety rails
  [-0.56, 0.56].forEach((sx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.075, 1.12), chromeMat);
    rail.position.set(sx, wheelR + 0.05, -0.02);
    g.add(rail);
  });
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.02), plateMat);
  plateF.position.set(0, wheelR + 0.09, 1.825);
  const plateR = plateF.clone();
  plateR.position.set(0, wheelR + 0.12, -1.855);
  g.add(frame, bumperF, bumperR, fuelTank, plateF, plateR);

  // Sculpted Hyundai/Isuzu aerodynamic cab with beveled corners, angled windshield, wipers & multi-bar grille
  const cab = new THREE.Mesh(new RoundedBoxGeometry(truckW, 1.04, 1.08, 4, 0.11), cabMat);
  cab.position.set(0, wheelR + 0.69, 1.18);
  const windF = new THREE.Mesh(new THREE.BoxGeometry(truckW - 0.12, 0.44, 0.05), glassMat);
  windF.position.set(0, wheelR + 0.88, 1.70);
  windF.rotation.x = -0.10;
  // Twin windshield wipers
  [-0.24, 0.18].forEach((wx) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.018, 0.02), chassisMat);
    wiper.position.set(wx, wheelR + 0.69, 1.73);
    wiper.rotation.z = 0.14;
    g.add(wiper);
  });
  const windS = new THREE.Mesh(new THREE.BoxGeometry(truckW + 0.02, 0.39, 0.58), glassMat);
  windS.position.set(0, wheelR + 0.88, 1.25);

  // Multi-bar front radiator grille + chrome emblem bar
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.80, 0.25, 0.05, 2, 0.02), chassisMat);
  grille.position.set(0, wheelR + 0.47, 1.72);
  [-0.06, 0, 0.06].forEach((gy) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.022, 0.06), chromeMat);
    bar.position.set(0, wheelR + 0.47 + gy, 1.725);
    g.add(bar);
  });

  // Aerodynamic roof fairing deflector + amber roof clearance markers
  const roofCap = new THREE.Mesh(new RoundedBoxGeometry(truckW - 0.10, 0.20, 0.78, 3, 0.08), cabMat);
  roofCap.position.set(0, wheelR + 1.27, 1.05);
  [-0.42, 0, 0.42].forEach((mx) => {
    const ml = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.04), markerMat);
    ml.position.set(mx, wheelR + 1.24, 1.69);
    g.add(ml);
  });

  // Heavy-duty dual-arm truck mirrors + cab step cutouts
  [-1, 1].forEach((side) => {
    const mx = side * (truckW / 2 + 0.09);
    const mPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), chassisMat);
    mPost.position.set(mx, wheelR + 0.88, 1.58);
    const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.02), chassisMat);
    armTop.position.set(side * (truckW / 2 + 0.04), wheelR + 1.03, 1.58);
    const mGlass = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.24, 0.11, 2, 0.02), chassisMat);
    mGlass.position.set(mx, wheelR + 0.88, 1.58);
    g.add(mPost, armTop, mGlass);
  });
  g.add(cab, windF, windS, grille, roofCap);

  // Cargo Body
  if (variant === 'box') {
    const sideTex = makeTruckLogoTexture('CÀ PHÊ GIA LAI', 'ĐẶC SẢN TÂY NGUYÊN', '#f8fafc', '#15803d');
    const boxSideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.36, metalness: 0.22, fog: false });
    const boxRoofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.26, fog: false });
    const boxRearMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.40, metalness: 0.22, fog: false });
    const cargoBox = new THREE.Mesh(
      new THREE.BoxGeometry(truckW + 0.08, 1.30, 2.36),
      [boxSideMat, boxSideMat, boxRoofMat, chassisMat, boxRearMat, boxRearMat]
    );
    cargoBox.position.set(0, wheelR + 0.91, -0.58);
    // Metallic corner aluminum framing + green top trim
    const topBand = new THREE.Mesh(
      new THREE.BoxGeometry(truckW + 0.10, 0.12, 2.38),
      makeAutomotivePaintMat(0x15803d, 0.25, 0.32)
    );
    topBand.position.set(0, wheelR + 1.54, -0.58);
    g.add(cargoBox, topBand);
  } else {
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.38, fog: false });
    const woodSlatMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82, fog: false });
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(truckW + 0.06, 0.14, 2.34), bedMat);
    bedFloor.position.set(0, wheelR + 0.32, -0.58);
    const sideL = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.52, 2.34, 2, 0.02), cabMat);
    sideL.position.set(-truckW / 2, wheelR + 0.61, -0.58);
    const sideR = sideL.clone();
    sideR.position.x = truckW / 2;
    const tailGate = new THREE.Mesh(new RoundedBoxGeometry(truckW + 0.04, 0.52, 0.08, 2, 0.02), cabMat);
    tailGate.position.set(0, wheelR + 0.61, -1.73);
    // Vertical steel reinforcement stakes + upper hardwood rails
    [-truckW / 2, truckW / 2].forEach((sx) => {
      const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.09, 2.30), woodSlatMat);
      upperRail.position.set(sx, wheelR + 1.04, -0.58);
      g.add(upperRail);
      for (const rz of [-1.58, -0.92, -0.26, 0.42]) {
        const stake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.05), chassisMat);
        stake.position.set(sx, wheelR + 0.74, rz);
        g.add(stake);
      }
    });
    // Stacked burlap coffee bean sacks + harvest crates!
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xb9854e, roughness: 0.92, fog: false });
    const cratePurple = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.48, fog: false });
    const crateGreen = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.48, fog: false });
    [
      [-0.26, 0.65, -0.10], [0.26, 0.65, -0.10], [0.0, 0.98, -0.15],
      [-0.26, 0.65, -0.78], [0.26, 0.65, -0.78], [0.0, 0.98, -0.78],
    ].forEach(([sx, sy, sz]) => {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), sackMat);
      sack.scale.set(1.0, 0.72, 1.32);
      sack.position.set(sx, wheelR + sy, sz);
      g.add(sack);
    });
    [[-0.27, -1.40, cratePurple], [0.27, -1.40, crateGreen], [0.0, -1.40, cratePurple]].forEach(([cx, cz, cMat], idx) => {
      const crate = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.34, 0.48, 2, 0.03), cMat);
      crate.position.set(cx, wheelR + (idx === 2 ? 0.96 : 0.62), cz);
      g.add(crate);
    });
    g.add(bedFloor, sideL, sideR, tailGate);
  }

  // 6 Heavy Sculpted Truck Wheels + wheel arches + mudflaps (tire bottom at exact y = 0.0!)
  const wheels = [];
  const wheelCoords = [
    [-0.56, 1.16, 0.19], [0.56, 1.16, 0.19],
    [-0.54, -0.78, 0.25], [0.54, -0.78, 0.25],
    [-0.54, -1.38, 0.25], [0.54, -1.38, 0.25],
  ];
  wheelCoords.forEach(([wx, wz, ww]) => {
    const w = createSculptedWheel(wheelR, ww, tireMat, rimMat);
    w.position.set(wx, wheelR, wz);
    g.add(w);
    wheels.push(w);
  });
  [-0.58, 0.58].forEach((ax) => addWheelArch(g, ax, wheelR, 1.16, wheelR, chassisMat));

  // Contoured Headlights + amber corner blinkers + rear taillights
  [-1, 1].forEach((side) => {
    const lx = side * 0.43;
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.23, 0.12, 0.06, 2, 0.02), headMat);
    hl.position.set(lx, wheelR + 0.34, 1.72);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.12, 0.06, 2, 0.02), tailMat);
    tl.position.set(lx, wheelR + 0.32, -1.80);
    g.add(hl, tl);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xfef9c3,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.0), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.045, 4.15);
  g.add(beamPlane);

  return { group: g, wheels, headMat, tailMat, beamMat };
}

// ================= 4. SCULPTED HIGHLAND EXPRESS BUS ("XE KHÁCH PLEIKU - IA GRAI") =================

function buildHighlandBus(headBeamTex, shadowTex) {
  const g = new THREE.Group();
  const busW = 1.18;
  const busLen = 3.88;
  const wheelR = 0.295;
  addContactShadow(g, busW + 0.42, busLen + 0.48, shadowTex);

  const sideTex = makeBusSideTexture();
  const sideMat = new THREE.MeshPhysicalMaterial({
    map: sideTex, roughness: 0.24, metalness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.14, fog: false,
  });
  const bodyMat = makeAutomotivePaintMat(0xf8fafc, 0.22, 0.22);
  const redStripeMat = makeAutomotivePaintMat(0xdc2626, 0.28, 0.22);
  const glassMat = makeCabinGlassMat();
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.35, fog: false });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, fog: false });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.90, fog: false });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8, emissive: 0xfef08a, emissiveIntensity: 0.30, roughness: 0.10, fog: false,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.38, roughness: 0.18, fog: false,
  });
  const plateMat = new THREE.MeshBasicMaterial({ map: makeLicensePlateTexture('81B-019', true), fog: false });

  const busBody = new THREE.Mesh(
    new THREE.BoxGeometry(busW, 1.38, busLen),
    [sideMat, sideMat, bodyMat, trimMat, bodyMat, bodyMat]
  );
  busBody.position.set(0, wheelR + 0.78, 0);

  // Aerodynamic rounded roof crown + front bumper + panoramic curved-feel windshield + twin wipers
  const roofCrown = new THREE.Mesh(new RoundedBoxGeometry(busW - 0.04, 0.14, busLen - 0.06, 3, 0.06), bodyMat);
  roofCrown.position.set(0, wheelR + 1.48, 0);
  const windF = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.08, 0.58, 0.05), glassMat);
  windF.position.set(0, wheelR + 1.05, busLen / 2 + 0.01);
  windF.rotation.x = -0.05;
  const frontStripe = new THREE.Mesh(new RoundedBoxGeometry(busW + 0.03, 0.25, 0.08, 2, 0.03), redStripeMat);
  frontStripe.position.set(0, wheelR + 0.42, busLen / 2 + 0.01);
  const bumperF = new THREE.Mesh(new RoundedBoxGeometry(busW + 0.04, 0.16, 0.12, 2, 0.04), trimMat);
  bumperF.position.set(0, wheelR + 0.12, busLen / 2 + 0.02);
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.02), plateMat);
  plateF.position.set(0, wheelR + 0.13, busLen / 2 + 0.085);

  const roofAc = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.18, 1.72, 3, 0.07), bodyMat);
  roofAc.position.set(0, wheelR + 1.60, -0.10);
  const destLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.12, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.90, fog: false })
  );
  destLed.position.set(0, wheelR + 1.39, busLen / 2 + 0.018);

  // Swan-neck coach side mirrors
  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.16), trimMat);
    stalk.position.set(side * (busW / 2 + 0.04), wheelR + 1.18, busLen / 2 + 0.06);
    const mir = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.22, 0.10, 2, 0.02), trimMat);
    mir.position.set(side * (busW / 2 + 0.10), wheelR + 1.07, busLen / 2 + 0.12);
    g.add(stalk, mir);
  });
  g.add(busBody, roofCrown, windF, frontStripe, bumperF, plateF, roofAc, destLed);

  const wheels = [];
  [[-0.56, 1.25], [0.56, 1.25], [-0.56, -0.92], [0.56, -0.92], [-0.56, -1.48], [0.56, -1.48]].forEach(([wx, wz]) => {
    const w = createSculptedWheel(wheelR, 0.21, tireMat, rimMat);
    w.position.set(wx, wheelR, wz);
    g.add(w);
    wheels.push(w);
  });

  [-0.43, 0.43].forEach((lx) => {
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.12, 0.06, 2, 0.02), headMat);
    hl.position.set(lx, wheelR + 0.25, busLen / 2 + 0.02);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.18, 0.06, 2, 0.02), tailMat);
    tl.position.set(lx, wheelR + 0.38, -busLen / 2 - 0.015);
    g.add(hl, tl);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xfef9c3,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.2), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.045, busLen / 2 + 2.55);
  g.add(beamPlane);

  return { group: g, wheels, headMat, tailMat, beamMat };
}

// ================= 5. ICONIC GIA LAI "XE CÔNG NÔNG ĐẦU NGANG" =================

function buildCongNong(headBeamTex, shadowTex) {
  const g = new THREE.Group();
  const engineMat = makeAutomotivePaintMat(0x0f766e, 0.52, 0.34);
  const flywheelMat = makeAutomotivePaintMat(0xdc2626, 0.56, 0.28);
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.50, fog: false });
  const bedBlueMat = makeAutomotivePaintMat(0x0284c7, 0.30, 0.38);
  const redTrimMat = makeAutomotivePaintMat(0xb91c1c, 0.28, 0.38);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85, fog: false });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.90, fog: false });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.60, fog: false });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.20, metalness: 0.90, fog: false });
  const pithHelmetMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.62, fog: false });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.72, fog: false });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80, fog: false });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.68, fog: false });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.28, roughness: 0.14, fog: false,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.38, roughness: 0.2, fog: false,
  });

  const frontR = 0.245;
  const rearR = 0.345;
  addContactShadow(g, 1.48, 3.68, shadowTex);

  // Heavy welded steel chassis rails + front guard bar
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 3.16), chassisMat);
  railL.position.set(-0.34, 0.34, 0.02);
  const railR = railL.clone();
  railR.position.x = 0.34;
  const frontBumper = new THREE.Mesh(new RoundedBoxGeometry(1.02, 0.13, 0.11, 2, 0.03), redTrimMat);
  frontBumper.position.set(0, 0.34, 1.63);
  g.add(railL, railR, frontBumper);

  // Exposed horizontal D24 diesel engine + radiator fins + drive belt + red spinning flywheel + vertical exhaust stack!
  const engineBlock = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.46, 0.92, 3, 0.06), engineMat);
  engineBlock.position.set(0, 0.60, 1.06);
  const hopper = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.20, 0.42, 2, 0.04), engineMat);
  hopper.position.set(0, 0.90, 1.18);
  const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), chromeMat);
  fuelCap.position.set(0.12, 1.02, 1.24);
  const crankNose = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12), chromeMat);
  crankNose.rotation.x = Math.PI / 2;
  crankNose.position.set(0, 0.56, 1.56);
  // Rubber V-belt linking engine flywheel to rear gearbox pulley
  const driveBelt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.72), tireMat);
  driveBelt.position.set(0.32, 0.49, 0.64);
  driveBelt.rotation.x = 0.16;
  const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.76, 8), chassisMat);
  exhaustPipe.position.set(-0.24, 1.06, 1.18);
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.24, 10), chassisMat);
  muffler.position.set(-0.24, 1.24, 1.18);
  const airFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.12, 10), redTrimMat);
  airFilter.position.set(0.20, 0.96, 1.04);

  // Spinning red cast-iron flywheel on right side of diesel engine!
  const flywheel = new THREE.Group();
  const fwDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.08, 16), flywheelMat);
  fwDisk.rotation.z = Math.PI / 2;
  const fwSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.40, 0.06), chassisMat);
  const fwSpoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.06, 0.40), chassisMat);
  flywheel.add(fwDisk, fwSpoke, fwSpoke2);
  flywheel.position.set(0.34, 0.58, 0.96);
  g.add(engineBlock, hopper, fuelCap, crankNose, driveBelt, exhaustPipe, muffler, airFilter, flywheel);

  // Open Driver Cockpit: Steering column, spoked wheel, wooden bench & anatomical Gia Lai farmer!
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.68), chassisMat);
  cabFloor.position.set(0, 0.42, 0.24);
  const bench = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.10, 0.34, 2, 0.03), woodMat);
  bench.position.set(0, 0.72, 0.10);
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.64, 8), chassisMat);
  steerCol.position.set(0, 0.78, 0.48);
  steerCol.rotation.x = -0.45;
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 18), chassisMat);
  steerWheel.position.set(0, 1.04, 0.36);
  steerWheel.rotation.x = Math.PI / 2 - 0.45;
  g.add(cabFloor, bench, steerCol, steerWheel);

  // Anatomically sculpted Gia Lai Farmer Driver with Capsule limbs & classic green pith helmet ("mũ cối")!
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 6, 10), shirtMat);
  torso.scale.set(1.18, 1.0, 0.80);
  torso.position.set(0, 1.01, 0.08);
  torso.rotation.x = 0.12;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.05, 0.08, 8), skinMat);
  neck.position.set(0, 1.22, 0.09);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.24, 5, 8), shirtMat);
    arm.position.set(side * 0.175, 1.05, 0.23);
    arm.rotation.x = 1.22;
    arm.rotation.z = side * -0.14;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 6), skinMat);
    hand.position.set(side * 0.14, 1.05, 0.36);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 5, 8), pantsMat);
    leg.position.set(side * 0.12, 0.68, 0.26);
    leg.rotation.x = 0.95;
    g.add(arm, hand, leg);
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 10), skinMat);
  head.position.set(0, 1.32, 0.10);
  const helmetDome = new THREE.Mesh(new THREE.SphereGeometry(0.148, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), pithHelmetMat);
  helmetDome.position.set(0, 1.35, 0.10);
  const helmetBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.026, 14), pithHelmetMat);
  helmetBrim.position.set(0, 1.36, 0.10);
  g.add(torso, neck, head, helmetDome, helmetBrim);

  // Classic Gia Lai Blue-Steel & Red-Trim Corrugated Trailer Bed loaded with coffee sacks & ripe cherries!
  const bedW = 1.14;
  const bedLen = 1.74;
  const bedZ = -0.88;
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.10, bedLen), chassisMat);
  bedFloor.position.set(0, 0.48, bedZ);
  const wallL = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.56, bedLen, 2, 0.015), bedBlueMat);
  wallL.position.set(-bedW / 2 + 0.035, 0.80, bedZ);
  const wallR = wallL.clone();
  wallR.position.x = bedW / 2 - 0.035;
  const wallFront = new THREE.Mesh(new RoundedBoxGeometry(bedW, 0.62, 0.07, 2, 0.015), bedBlueMat);
  wallFront.position.set(0, 0.82, bedZ + bedLen / 2 - 0.035);
  const wallBack = new THREE.Mesh(new RoundedBoxGeometry(bedW, 0.56, 0.07, 2, 0.015), bedBlueMat);
  wallBack.position.set(0, 0.80, bedZ - bedLen / 2 + 0.035);
  [-bedW / 2 + 0.035, bedW / 2 - 0.035].forEach((sx) => {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.075, bedLen + 0.02), redTrimMat);
    rim.position.set(sx, 1.09, bedZ);
    g.add(rim);
    for (const rz of [-1.45, -0.88, -0.32]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.54, 0.045), redTrimMat);
      rib.position.set(sx, 0.80, rz);
      g.add(rib);
    }
  });
  g.add(bedFloor, wallL, wallR, wallFront, wallBack);

  const sackMat = new THREE.MeshStandardMaterial({ color: 0xb9854e, roughness: 0.92, fog: false });
  const cherryMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, fog: false });
  [
    [-0.25, 0.78, -0.45], [0.25, 0.78, -0.45], [0.0, 1.06, -0.52],
    [-0.25, 0.78, -1.08], [0.25, 0.78, -1.08], [0.0, 1.06, -1.12],
  ].forEach(([sx, sy, sz]) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), sackMat);
    sack.scale.set(1.0, 0.72, 1.25);
    sack.position.set(sx, sy, sz);
    g.add(sack);
  });
  [-0.24, 0.24].forEach((bx) => {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.30, 10), woodMat);
    basket.position.set(bx, 0.74, -1.52);
    const cherries = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), cherryMat);
    cherries.scale.set(1, 0.55, 1);
    cherries.position.set(bx, 0.90, -1.52);
    g.add(basket, cherries);
  });

  // Authentic mismatched tractor wheels (sculpted yellow rims + chunky rear drive tires, ALL bottoms at y=0.0!)
  const wheels = [];
  [[-0.50, 1.18, frontR, 0.155], [0.50, 1.18, frontR, 0.155], [-0.57, -0.92, rearR, 0.245], [0.57, -0.92, rearR, 0.245]].forEach(
    ([wx, wz, r, ww]) => {
      const w = createSculptedWheel(r, ww, tireMat, rimMat, 0x713f12);
      w.position.set(wx, r, wz);
      g.add(w);
      wheels.push(w);
    }
  );
  wheels.push(flywheel);

  // Twin classic round headlamps on steel brackets + rear red taillights
  [-0.36, 0.36].forEach((lx) => {
    const lampCase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.10, 10), chassisMat);
    lampCase.rotation.x = Math.PI / 2;
    lampCase.position.set(lx, 0.66, 1.54);
    const lampLens = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 10), headMat);
    lampLens.rotation.x = Math.PI / 2;
    lampLens.position.set(lx, 0.66, 1.595);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.05), tailMat);
    tl.position.set(lx, 0.46, -1.78);
    g.add(lampCase, lampLens, tl);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.045, 3.65);
  g.add(beamPlane);

  return { group: g, wheels, headMat, tailMat, beamMat };
}

// ================= MAIN ROADSIDE STREETLIGHTS & ANTI-COLLISION TRAFFIC RIG =================

export function buildGiaLaiRoadLightsAndTraffic(parentGroup) {
  const rigGroup = new THREE.Group();
  parentGroup.add(rigGroup);

  const warmPoolTex = makeLightPoolTexture('rgba(255, 240, 175, 0.90)', 'rgba(251, 191, 36, 0.36)');
  const headBeamTex = makeLightPoolTexture('rgba(254, 249, 195, 0.85)', 'rgba(254, 240, 138, 0.30)');
  const softConeTex = makeSoftConeBeamTexture('rgba(254, 243, 199, 0.65)', 'rgba(251, 191, 36, 0.22)');
  const shadowTex = makeVehicleShadowTexture();

  // ---------- 1. 7 ROAD-DECK-ALIGNED CURVED STREETLIGHTS (ZERO ROAD CLIPPING, ZERO GATE OBSTRUCTION!) ----------
  const poleSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.72, fog: false });
  const plinthConcreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, fog: false });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.58, fog: false });
  const streetLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xffd166,
    emissiveIntensity: 0.08,
    roughness: 0.15,
    fog: false,
  });
  const haloConeMat = new THREE.MeshBasicMaterial({
    map: softConeTex,
    color: 0xfde68a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const roadPoolMat = new THREE.MeshBasicMaterial({
    map: warmPoolTex,
    color: 0xffd166,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });

  // Spaced cleanly clear of Cổng Trường gateway (u ≈ 0.145) so no pole blocks the school entrance!
  const lightTs = [0.04, 0.22, 0.34, 0.47, 0.60, 0.74, 0.88];
  const haloCones = [];
  const roadPools = [];
  const roadPointLights = [];

  lightTs.forEach((lt, idx) => {
    const f = sampleHighlandRoadFrame(lt, GROUND_Y);

    // Anchor pole cleanly at outer road shoulder (-rx * 2.48) with height strictly measured
    // above f.deckY so the cobra-head arm ALWAYS arches 3.72m OVER the highway and NEVER clips the road!
    const px = f.x - f.rx * 2.48;
    const pz = f.z - f.rz * 2.48;
    const terrainY = GROUND_Y + sampleGiaLaiElevation(px, pz);
    const footingDrop = Math.max(0.42, (f.deckY - terrainY) + 0.38);

    const lampG = new THREE.Group();
    lampG.position.set(px, f.deckY, pz);
    lampG.rotation.y = Math.atan2(f.rx, f.rz);

    // Deep concrete foundation extending seamlessly down into the graded embankment slope
    const foundation = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.19, footingDrop + 0.16, 8),
      plinthConcreteMat
    );
    foundation.position.y = -(footingDrop - 0.16) * 0.5;

    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.155, 0.24, 8), poleSteelMat);
    basePlinth.position.y = 0.14;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.082, 3.40, 8), poleSteelMat);
    mast.position.y = 1.80;

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.38, 0),
      new THREE.Vector3(0, 3.70, 0.56),
      new THREE.Vector3(0, 3.76, 1.58),
    ]);
    const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.032, 6, false), poleSteelMat);

    const head = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.09, 0.44, 2, 0.03), housingMat);
    head.position.set(0, 3.76, 1.70);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.04, 0.34), streetLampBulbMat);
    lens.position.set(0, 3.70, 1.70);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.55, 16, 1, true), haloConeMat);
    cone.position.set(0, 1.94, 1.70);
    cone.visible = false;
    haloCones.push(cone);

    const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), roadPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(f.x, f.deckY + 0.025, f.z);
    pool.visible = false;
    roadPools.push(pool);
    rigGroup.add(pool);

    lampG.add(foundation, basePlinth, mast, armMesh, head, lens, cone);
    rigGroup.add(lampG);

    if (idx === 1 || idx === 3) {
      const pl = new THREE.PointLight(0xffcb6b, 0, 24, 1.45);
      pl.position.set(f.x, f.deckY + 3.55, f.z);
      rigGroup.add(pl);
      roadPointLights.push(pl);
    }
  });

  // ---------- 2. DIVERSE COLORFUL 9-VEHICLE GIA LAI FLEET ON WIDE 2-LANE HIGHWAY (±0.98m) ----------
  const upgradeVehicleWithBlenderGLB = (v, glbUrl, tintMap = {}) => {
    loadBlenderGLB(glbUrl).then((src) => {
      if (!src) return;
      const glb = src.clone(true);
      const newWheels = [];
      const headMats = [];
      const tailMats = [];

      glb.traverse((o) => {
        if (/^Wheel_/.test(o.name)) {
          newWheels.push(o);
        }
        if (o.isMesh && o.material) {
          const mat = o.material.clone();
          if (tintMap[mat.name] !== undefined) {
            mat.color.setHex(tintMap[mat.name]);
          }
          if (mat.name === 'M_Headlight') headMats.push(mat);
          if (mat.name === 'M_Taillight') tailMats.push(mat);
          mat.fog = false;
          o.material = mat;
        }
      });

      // Keep ground shadow & headlight cone beams (userData.keepOnGlbSwap), replace procedural body/wheels
      for (let i = v.group.children.length - 1; i >= 0; i--) {
        const ch = v.group.children[i];
        const isBeamOrShadow = ch.material && (ch.material === v.beamMat || ch.material.map === shadowTex);
        if (!isBeamOrShadow) v.group.remove(ch);
      }
      v.group.add(glb);
      if (newWheels.length > 0) v.wheels = newWheels;
      if (headMats.length > 0) v.headMats = headMats;
      if (tailMats.length > 0) v.tailMats = tailMats;
    });
  };

  const vehicles = [
    // Forward Lane (+0.98) — Mostly 81 Gia Lai, plus occasional 82 Kon Tum!
    {
      ...buildCargoTruck(0x1d4ed8, 'box', headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_truck_81c.glb?v=83', glbTint: {},
      u: 0.08, speed: 0.024, desiredSpeed: 0.024, lane: 0.98, reverse: false,
      lengthT: 0.088, wheelbaseU: 0.022, wheelMult: 8.5,
    },
    {
      ...buildCongNong(headBeamTex, shadowTex),
      glbUrl: 'assets/models/vehicle_congnong.glb?v=83', glbTint: {},
      u: 0.31, speed: 0.019, desiredSpeed: 0.019, lane: 0.98, reverse: false,
      lengthT: 0.084, wheelbaseU: 0.020, wheelMult: 9.5,
    },
    {
      ...buildHighlandCar(0xb91c1c, 'suv', headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_car_81a.glb?v=83', glbTint: {},
      u: 0.54, speed: 0.032, desiredSpeed: 0.032, lane: 0.98, reverse: false,
      lengthT: 0.060, wheelbaseU: 0.015, wheelMult: 11.0,
    },
    {
      ...buildMotorbike(0xdc2626, 0x1d4ed8, 0xf8fafc, headBeamTex, shadowTex),
      glbUrl: 'assets/models/vehicle_motorbike.glb?v=83', glbTint: { M_BikePaint: 0xdc2626, M_RiderJacket: 0x1d4ed8, M_Helmet: 0xf8fafc },
      u: 0.72, speed: 0.044, desiredSpeed: 0.044, lane: 0.98, reverse: false,
      lengthT: 0.036, wheelbaseU: 0.010, wheelMult: 15.0,
    },
    {
      ...buildHighlandCar(0xfacc15, 'sedan', headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_taxi_81e.glb?v=83', glbTint: {},
      u: 0.89, speed: 0.035, desiredSpeed: 0.035, lane: 0.98, reverse: false,
      lengthT: 0.058, wheelbaseU: 0.014, wheelMult: 12.0,
    },
    // Opposite Lane (-0.98) — Gia Lai Express 81B + Kon Tum 82C & 82A!
    {
      ...buildCargoTruck(0xea580c, 'farm', headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_truck_82c.glb?v=83', glbTint: {},
      u: 0.16, speed: 0.025, desiredSpeed: 0.025, lane: -0.98, reverse: true,
      lengthT: 0.088, wheelbaseU: 0.022, wheelMult: 8.5,
    },
    {
      ...buildHighlandBus(headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_bus_81b.glb?v=83', glbTint: {},
      u: 0.48, speed: 0.026, desiredSpeed: 0.026, lane: -0.98, reverse: true,
      lengthT: 0.094, wheelbaseU: 0.024, wheelMult: 8.5,
    },
    {
      ...buildHighlandCar(0x0f766e, 'pickup', headBeamTex, shadowTex),
      glbUrl: 'assets/models/veh_car_82a.glb?v=83', glbTint: {},
      u: 0.75, speed: 0.034, desiredSpeed: 0.034, lane: -0.98, reverse: true,
      lengthT: 0.064, wheelbaseU: 0.016, wheelMult: 11.0,
    },
    {
      ...buildMotorbike(0x0284c7, 0x15803d, 0xfacc15, headBeamTex, shadowTex),
      glbUrl: 'assets/models/vehicle_motorbike.glb?v=83', glbTint: { M_BikePaint: 0x0284c7, M_RiderJacket: 0x15803d, M_Helmet: 0xfacc15 },
      u: 0.94, speed: 0.045, desiredSpeed: 0.045, lane: -0.98, reverse: true,
      lengthT: 0.036, wheelbaseU: 0.010, wheelMult: 15.0,
    },
  ];
  vehicles.forEach((v) => {
    rigGroup.add(v.group);
    if (v.glbUrl) upgradeVehicleWithBlenderGLB(v, v.glbUrl, v.glbTint);
  });

  let lastT = null;

  return {
    group: rigGroup,
    update(t, isNight, isSunset) {
      const dt = lastT === null ? 0.016 : Math.max(0.001, Math.min(0.06, t - lastT));
      lastT = t;

      // Advance all vehicles with strict anti-collision headway braking!
      stepTrafficFleet(vehicles, dt, 0.062);

      for (const v of vehicles) {
        const pose = sampleTrafficPose(v.u, v.lane, v.reverse, GROUND_Y, v.wheelbaseU);
        v.group.position.set(pose.x, pose.y, pose.z);
        v.group.rotation.order = 'YXZ';
        v.group.rotation.y = pose.yaw;
        v.group.rotation.x = -pose.pitch;
        const spinRate = v.wheelMult * (v.speed / Math.max(0.005, v.desiredSpeed));
        for (const w of v.wheels) {
          w.rotation.x += dt * spinRate;
        }
        const headGlow = isNight ? 3.0 : isSunset ? 1.45 : 0.28;
        const tailGlow = isNight ? 2.6 : isSunset ? 1.25 : 0.34;
        v.headMat.emissiveIntensity = headGlow;
        v.tailMat.emissiveIntensity = tailGlow;
        if (v.headMats) for (const hm of v.headMats) hm.emissiveIntensity = headGlow;
        if (v.tailMats) for (const tm of v.tailMats) tm.emissiveIntensity = tailGlow;
        v.beamMat.opacity = isNight ? 0.72 : isSunset ? 0.34 : 0.0;
      }

      const showStreetLights = isNight || isSunset;
      streetLampBulbMat.emissiveIntensity = isNight ? 3.4 : isSunset ? 1.5 : 0.08;
      haloConeMat.opacity = isNight ? 0.22 : isSunset ? 0.09 : 0.0;
      roadPoolMat.opacity = isNight ? 0.82 : isSunset ? 0.36 : 0.0;
      for (let i = 0; i < haloCones.length; i++) {
        haloCones[i].visible = showStreetLights;
        roadPools[i].visible = showStreetLights;
      }
      for (const pl of roadPointLights) {
        pl.intensity = isNight ? 5.8 : isSunset ? 2.2 : 0.0;
      }
    },
  };
}

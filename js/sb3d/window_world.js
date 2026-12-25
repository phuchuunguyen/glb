import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createDetailedBarkTextures,
  createBotanicalFoliageTexture,
  createPlanterBrickTexture,
  createCurvedFrondClusterGeometry,
  createBotanicalTree,
  createWindowFramingBranch,
} from './trees_botanical.js?v=60';
import {
  buildClassroomFacadeDetails,
  buildCampusSportsAndPool,
} from './campus_facilities.js?v=81';
import { buildGiaLaiHighlands } from './gialai_landscape.js?v=88';
import { buildSchoolClassroomWings } from './school_wings.js?v=89';
import { buildOutdoorAnimaAnimals } from './outdoor_animals.js?v=86';
import { buildCampusLandmarks } from './campus_landmarks.js?v=80';
import { buildCourtyardStudents } from './campus_life_3d.js?v=81';
import {
  createRecessState,
  triggerSchoolDrum,
  stepRecessState,
} from './campus_life_math.js?v=77';

// ================= PROCEDURAL STUDIO TEXTURES =================

function makeSunbeamTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(255, 245, 200, 0.34)');
  g.addColorStop(0.55, 'rgba(255, 236, 170, 0.13)');
  g.addColorStop(1, 'rgba(255, 236, 170, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const mask = ctx.createLinearGradient(0, 0, 128, 0);
  mask.addColorStop(0, 'rgba(0,0,0,1)');
  mask.addColorStop(0.24, 'rgba(0,0,0,0)');
  mask.addColorStop(0.76, 'rgba(0,0,0,0)');
  mask.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyGradientTexture(mode) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  if (mode === 'rain') {
    g.addColorStop(0, '#1e293b');
    g.addColorStop(0.32, '#475569');
    g.addColorStop(0.68, '#64748b');
    g.addColorStop(1, '#94a3b8');
  } else if (mode === 'sunset') {
    g.addColorStop(0, '#0f172a');
    g.addColorStop(0.22, '#4c1d95');
    g.addColorStop(0.42, '#9d174d');
    g.addColorStop(0.62, '#ea580c');
    g.addColorStop(0.80, '#fb923c');
    g.addColorStop(1, '#fef08a');
  } else if (mode === 'night') {
    g.addColorStop(0, '#020617');
    g.addColorStop(0.35, '#0b1120');
    g.addColorStop(0.68, '#172554');
    g.addColorStop(1, '#312e81');
  } else {
    g.addColorStop(0, '#1d4ed8');
    g.addColorStop(0.22, '#0284c7');
    g.addColorStop(0.46, '#38bdf8');
    g.addColorStop(0.70, '#bae6fd');
    g.addColorStop(0.88, '#e0f2fe');
    g.addColorStop(1, '#fef3c7');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Delicate high-altitude sunlit cirrus cloud wisps in Day & Sunset skies
  if (mode === 'day' || mode === 'sunset') {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const cx = (i * 71 + 40) % 1024;
      const cy = 110 + (i % 5) * 34;
      const rw = 90 + (i % 4) * 38;
      const rh = 10 + (i % 3) * 6;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw);
      if (mode === 'sunset') {
        cg.addColorStop(0, 'rgba(254, 215, 170, 0.34)');
        cg.addColorStop(1, 'rgba(254, 215, 170, 0)');
      } else {
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, -0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp twinkling starfield + soft Milky Way band on night sky dome
  if (mode === 'night') {
    const mw = ctx.createLinearGradient(120, 40, 880, 320);
    mw.addColorStop(0, 'rgba(147, 197, 253, 0)');
    mw.addColorStop(0.5, 'rgba(191, 219, 254, 0.14)');
    mw.addColorStop(1, 'rgba(147, 197, 253, 0)');
    ctx.fillStyle = mw;
    ctx.fillRect(0, 40, 1024, 240);

    let seed = 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 280; i++) {
      const sx = rand() * 1024;
      const sy = rand() * 320;
      const r = 0.6 + rand() * 1.9;
      const alpha = 0.42 + rand() * 0.58;
      ctx.fillStyle = i % 8 === 0 ? `rgba(254, 240, 138, ${alpha})` : `rgba(241, 245, 249, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoftCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  const puffs = [
    [130, 152, 76, 0.72],
    [195, 118, 92, 0.85],
    [275, 108, 104, 0.92],
    [352, 134, 82, 0.80],
    [408, 160, 56, 0.65],
    [235, 158, 112, 0.78],
    [315, 156, 98, 0.75]
  ];
  for (const [px, py, r, alpha] of puffs) {
    const grad = ctx.createRadialGradient(px, py - r * 0.18, r * 0.12, px, py, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.58, `rgba(248, 250, 252, ${alpha * 0.62})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRainbowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'];
  colors.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 254, 232 - i * 10, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Bark and botanical foliage textures are generated at high resolution in trees_botanical.js

function makeRoofTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b93815';
  ctx.fillRect(0, 0, 512, 256);

  const cols = 16;
  const rows = 8;
  const cw = 512 / cols;
  const rh = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = r * rh;
      const shade = ((r * 7 + col * 13) % 5) * 6 - 12;
      const g = ctx.createLinearGradient(x, y, x + cw, y);
      g.addColorStop(0, `rgb(${155 + shade}, ${44 + Math.round(shade * 0.4)}, 16)`);
      g.addColorStop(0.45, `rgb(${216 + shade}, ${78 + Math.round(shade * 0.4)}, 32)`);
      g.addColorStop(1, `rgb(${140 + shade}, ${38 + Math.round(shade * 0.4)}, 14)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, rh);

      // Scalloped bottom lip shadow
      ctx.fillStyle = 'rgba(65, 16, 4, 0.42)';
      ctx.fillRect(x, y + rh - 4, cw, 4);
      ctx.strokeStyle = 'rgba(255, 185, 130, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + cw * 0.45, y); ctx.lineTo(x + cw * 0.45, y + rh - 4); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 1.8);
  return tex;
}

function makeStuccoWallTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#f6d887');
  g.addColorStop(0.75, '#efd078');
  g.addColorStop(1, '#dfc06a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(130,90,30,0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

function makeShutterTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 64, 128);
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 60, 124);
  for (let y = 10; y < 118; y += 7) {
    ctx.fillStyle = '#0f5c2d';
    ctx.fillRect(8, y, 48, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(8, y + 3, 48, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCourtyardTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d6c3a5';
  ctx.fillRect(0, 0, 512, 512);
  const n = 8;
  const sz = 512 / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const tint = ((r + col) % 2 === 0) ? '#dfd0b8' : '#d2bfa1';
      ctx.fillStyle = tint;
      ctx.fillRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
      ctx.strokeStyle = 'rgba(120, 96, 68, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * sz + 1, r * sz + 1, sz - 2, sz - 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  return tex;
}

function makeSchoolSignTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 192;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, '#dc2626');
  g.addColorStop(0.55, '#b91c1c');
  g.addColorStop(1, '#881313');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 192);

  // Crisp double gold border frame
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 172);
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(22, 22, 980, 148);

  // High-contrast bold Vietnamese typography
  ctx.font = '800 58px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(69, 10, 10, 0.72)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fef08a';
  ctx.fillText('TRƯỜNG TH&THCS IA GRAI', 512, 100, 930);
  ctx.shadowColor = 'transparent';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeVietnamFlagTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 170;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#da251d';
  ctx.fillRect(0, 0, 256, 170);
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  const cx = 128, cy = 85, rOut = 44, rIn = 17;
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? rOut : rIn;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Botanical 3D trees are constructed via createBotanicalTree() in trees_botanical.js

function createStoneBench() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  const seat = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.09, 0.44, 2, 0.02), stoneMat);
  seat.position.set(0, 0.42, 0);
  const back = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.36, 0.07, 2, 0.02), stoneMat);
  back.position.set(0, 0.68, -0.20);
  back.rotation.x = -0.15;
  [-0.52, 0.52].forEach(lx => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 0.38), darkStone);
    leg.position.set(lx, 0.21, 0);
    g.add(leg);
  });
  g.add(seat, back);
  return g;
}

/**
 * Builds:
 * 1) Real 4-panel Back Wall with a genuine hollow 3D Window opening (x: -5.0..-0.8, y: 1.2..4.3)
 * 2) Studio-grade 3D Vietnamese Schoolyard & Garden outside (z = -5.8 to -18):
 *    - Detailed 2-story Primary School with wave-tiled terracotta roof, recessed corridor, white balustrade,
 *      green louvered shutters, entrance stairs, gable pediment & "TRƯỜNG TIỂU HỌC" sign
 *    - 3-tier stepped Flagpole pedestal with flower bed & waving Vietnam flag
 *    - Botanical Phượng Vĩ trees & shade trees (curved TubeGeometry trunks + Alpha-cutout foliage cards + falling red petals!)
 *    - Courtyard tile paving, stone benches, brick tree planters & distant school fence
 *    - Multi-depth 3D outdoor rain streaks + wet glass droplets + sunbeams
 */
export function buildReal3DWindowAndSchoolyard(stage) {
  const scene = stage.scene;

  // ================= 1. REAL HOLLOW-OPENING BACK WALL OF LỚP 4A (CLAMPED TO CLASSROOM BOUNDS!) =================
  // Eliminates the old 34m×12m sky-blocking wall! Clamped strictly to x ∈ [-7.28, +7.28], y ∈ [-0.38, +4.88]
  // with TWO genuine hollow portals:
  //   • Window Opening: x ∈ [-5.00, -0.80], y ∈ [1.20, 4.30]
  //   • Walkthrough Classroom Doorway: x ∈ [+4.92, +6.72], y ∈ [0.00, 3.50]
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6d7bf, roughness: 0.92 });
  const wallZ = -5.2;
  const wallD = 0.34;

  const addWallSeg = (x0, x1, y0, y1) => {
    const w = x1 - x0;
    const h = y1 - y0;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallD), wallMat);
    m.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, wallZ);
    m.receiveShadow = true;
    scene.add(m);
  };
  addWallSeg(-7.28, -5.00, -0.38, 4.88); // Left pier
  addWallSeg(-5.00, -0.80, -0.38, 1.20); // Under window sill
  addWallSeg(-5.00, -0.80,  4.30, 4.88); // Over window lintel
  addWallSeg(-0.80,  4.92, -0.38, 4.88); // Center-right wall (clock, corkboard & shelf)
  addWallSeg( 4.92,  6.72, -0.38, 0.00); // Under door threshold
  addWallSeg( 4.92,  6.72,  3.50, 4.88); // Over door transom
  addWallSeg( 6.72,  7.28, -0.38, 4.88); // Far-right pier

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.72 });
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(12.16, 0.32, 0.38), trimMat);
  trimL.position.set(-1.16, 0.16, -5.10);
  const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.38), trimMat);
  trimR.position.set(6.98, 0.16, -5.10);
  scene.add(trimL, trimR);

  // ================= 2. DEEP 3D RECESSED WINDOW FRAME & SILL =================
  const winGroup = new THREE.Group();
  winGroup.position.set(-2.9, 2.75, -5.08);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.45 });

  const topFrame = new THREE.Mesh(new RoundedBoxGeometry(4.52, 0.18, 0.46, 2, 0.025), frameMat);
  topFrame.position.set(0, 1.58, 0);
  const leftFrame = new THREE.Mesh(new RoundedBoxGeometry(0.18, 3.25, 0.46, 2, 0.025), frameMat);
  leftFrame.position.set(-2.16, 0, 0);
  const rightFrame = new THREE.Mesh(new RoundedBoxGeometry(0.18, 3.25, 0.46, 2, 0.025), frameMat);
  rightFrame.position.set(2.16, 0, 0);

  const sill = new THREE.Mesh(new RoundedBoxGeometry(4.72, 0.18, 0.56, 2, 0.03), frameMat);
  sill.position.set(0, -1.58, 0.12);
  sill.castShadow = true;
  sill.receiveShadow = true;

  // Hinged Double Casement Sashes (swing open outward in Scenic Window View or on click!)
  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.11, roughness: 0.06, metalness: 0.08, depthWrite: false, side: THREE.DoubleSide
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4a043, metalness: 0.85, roughness: 0.25 });

  const buildCasementSash = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 2.07, 0, -0.02);
    const dx = -side * 1.035;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.07, 0.08, 0.09), frameMat);
    topRail.position.set(dx, 1.48, 0);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(2.07, 0.08, 0.09), frameMat);
    botRail.position.set(dx, -1.48, 0);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 0.08), frameMat);
    midRail.position.set(dx, 0.15, 0);
    const outerStile = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.04, 0.09), frameMat);
    outerStile.position.set(-side * 0.04, 0, 0);
    const innerStile = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.04, 0.09), frameMat);
    innerStile.position.set(-side * 2.03, 0, 0);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.94), glassPaneMat);
    glass.position.set(dx, 0, -0.01);
    const handle = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.20, 0.07, 2, 0.015), handleMat);
    handle.position.set(-side * 1.96, -0.14, 0.06);
    pivot.add(topRail, botRail, midRail, outerStile, innerStile, glass, handle);
    return pivot;
  };

  const sashLeftPivot = buildCasementSash(-1);
  const sashRightPivot = buildCasementSash(1);

  const sunbeamGroup = new THREE.Group();
  const beamTex = makeSunbeamTexture();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex, transparent: true, opacity: 0.54,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
  });
  [-1.05, 0.05, 1.15].forEach((bx, i) => {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 5.2), beamMat);
    shaft.position.set(bx + 0.55, -0.55, 2.25);
    shaft.rotation.set(-0.78, 0.16, -0.24 - i * 0.03);
    sunbeamGroup.add(shaft);
  });

  const dropCan = document.createElement('canvas');
  dropCan.width = 256; dropCan.height = 192;
  const dropCtx = dropCan.getContext('2d');
  const glassDrops = Array.from({ length: 42 }, () => ({
    x: Math.random() * 256,
    y: Math.random() * 192,
    r: 1.8 + Math.random() * 2.4,
    vy: 16 + Math.random() * 28
  }));
  const dropTex = new THREE.CanvasTexture(dropCan);
  const rainGlassOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(4.16, 3.04),
    new THREE.MeshBasicMaterial({ map: dropTex, transparent: true, opacity: 0.85, depthWrite: false })
  );
  rainGlassOverlay.position.z = 0.01;
  rainGlassOverlay.visible = false;

  // ================= 2B. SHEER FLUTTERING CURTAINS, SILL CACTUS, BAMBOO WIND CHIME & LADYBUG =================
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xc9963b, metalness: 0.82, roughness: 0.24 });
  const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 5.25, 14), rodMat);
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(0, 1.80, 0.28);
  const finialL = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), rodMat);
  finialL.position.set(-2.66, 1.80, 0.28);
  const finialR = finialL.clone();
  finialR.position.x = 2.66;
  winGroup.add(curtainRod, finialL, finialR);

  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0, transparent: true, opacity: 0.72, roughness: 0.92, side: THREE.DoubleSide
  });
  const makeCurtainMesh = (xPos) => {
    const geo = new THREE.PlaneGeometry(0.92, 3.35, 8, 18);
    const basePos = Float32Array.from(geo.attributes.position.array);
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.position.set(xPos, 0.12, 0.27);
    winGroup.add(mesh);
    return { mesh, basePos };
  };
  const curtainL = makeCurtainMesh(-2.12);
  const curtainR = makeCurtainMesh(2.12);

  // Mini terracotta succulent on left window sill
  const sillPotGroup = new THREE.Group();
  sillPotGroup.position.set(-1.58, -1.49, 0.18);
  const spPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.09, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0xc25b36, roughness: 0.78 })
  );
  spPot.position.y = 0.08;
  const spCactus = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 })
  );
  spCactus.scale.set(0.85, 1.32, 0.85);
  spCactus.position.y = 0.23;
  const spBloom = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.25, roughness: 0.4 })
  );
  spBloom.position.y = 0.35;
  sillPotGroup.add(spPot, spCactus, spBloom);
  winGroup.add(sillPotGroup);

  // Interactive Bamboo Wind Chime hanging at upper-right window opening
  const chimePivot = new THREE.Group();
  chimePivot.position.set(1.52, 1.46, 0.05);
  const chimeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.05, 14),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68 })
  );
  chimeCap.position.y = -0.05;
  chimePivot.add(chimeCap);
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xd6b072, roughness: 0.55 });
  const chimeTubes = [];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const len = 0.28 + (i % 3) * 0.07;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 8), bambooMat);
    tube.position.set(Math.cos(ang) * 0.075, -0.10 - len / 2, Math.sin(ang) * 0.075);
    chimePivot.add(tube);
    chimeTubes.push(tube);
  }
  const chimeSail = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.16, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 })
  );
  chimeSail.position.y = -0.58;
  chimePivot.add(chimeSail);
  winGroup.add(chimePivot);

  let chimeSwingBoost = 0;
  if (stage.registerDeskClick) {
    stage.registerDeskClick(chimePivot, () => {
      chimeSwingBoost = 0.52;
      if (window.superbookSound && window.superbookSound.playWindChime) {
        window.superbookSound.playWindChime();
      }
    });
  }

  // Cute Red Ladybug crawling slowly along the sunlit window sill!
  const ladybug = new THREE.Group();
  ladybug.position.set(0.35, -1.48, 0.28);
  const lbShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.034, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.1 })
  );
  lbShell.scale.set(1.22, 0.72, 0.92);
  const lbHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 })
  );
  lbHead.position.set(0.036, -0.004, 0);
  const lbDotMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  [[-0.012, 0.018, 0.016], [0.008, 0.020, -0.015], [-0.014, 0.016, -0.014]].forEach(([dx, dy, dz]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 6), lbDotMat);
    dot.position.set(dx, dy, dz);
    ladybug.add(dot);
  });
  ladybug.add(lbShell, lbHead);
  winGroup.add(ladybug);

  winGroup.add(topFrame, leftFrame, rightFrame, sill, sashLeftPivot, sashRightPivot, sunbeamGroup, rainGlassOverlay);
  scene.add(winGroup);

  let windowOpen = false;
  let targetSashAngle = 0;
  stage.setWindowOpen = (open) => {
    windowOpen = Boolean(open);
    targetSashAngle = windowOpen ? 1.44 : 0;
    if (window.superbookSound && window.superbookSound.playWindowSash) {
      window.superbookSound.playWindowSash(windowOpen);
    }
  };
  stage.isWindowOpen = () => windowOpen;
  if (stage.registerDeskClick) {
    stage.registerDeskClick(sashLeftPivot, () => stage.setWindowOpen(!windowOpen));
    stage.registerDeskClick(sashRightPivot, () => stage.setWindowOpen(!windowOpen));
  }

  // ================= 3. REAL 3D OUTDOOR VIETNAMESE SCHOOLYARD WORLD =================
  const outdoorGroup = new THREE.Group();
  outdoorGroup.position.y = -1.95;
  scene.add(outdoorGroup);

  const sunnySkyTex = makeSkyGradientTexture('day');
  const sunsetSkyTex = makeSkyGradientTexture('sunset');
  const nightSkyTex = makeSkyGradientTexture('night');
  const rainySkyTex = makeSkyGradientTexture('rain');
  const skyMat = new THREE.MeshBasicMaterial({ map: sunnySkyTex, side: THREE.BackSide, fog: false });
  // Seamless 360° Atmospheric Sky Dome enclosing the entire Gia Lai highland valley, town & sky zenith!
  const skyBackdrop = new THREE.Mesh(new THREE.SphereGeometry(76, 40, 24), skyMat);
  skyBackdrop.position.set(6.0, 2.0, -16.0);
  outdoorGroup.add(skyBackdrop);

  const flashMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide, fog: false });
  const flashBackdrop = new THREE.Mesh(new THREE.SphereGeometry(74.5, 24, 16), flashMat);
  flashBackdrop.position.set(6.0, 2.0, -16.0);
  outdoorGroup.add(flashBackdrop);

  // Glowing 3D Sun + soft halo
  const sunOrb = new THREE.Group();
  sunOrb.position.set(-0.7, 5.15, -16.2);
  const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const sunHaloMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.25 });
  sunOrb.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), sunCoreMat));
  sunOrb.add(new THREE.Mesh(new THREE.SphereGeometry(0.92, 18, 14), sunHaloMat));
  outdoorGroup.add(sunOrb);

  // Glowing 3D Moon + soft indigo-silver halo (visible at Night!)
  const moonOrb = new THREE.Group();
  moonOrb.position.set(-4.35, 5.35, -16.1);
  moonOrb.add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfefce8 })));
  moonOrb.add(new THREE.Mesh(new THREE.SphereGeometry(0.84, 18, 14), new THREE.MeshBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.22 })));
  moonOrb.visible = false;
  outdoorGroup.add(moonOrb);

  // Authentic 3D Gia Lai / Ia Grai Basalt Rolling Hills, Winding Highway, Red-Dirt Track & Real Coffee Plantations!
  const giaLaiAniso = stage.renderer?.capabilities?.getMaxAnisotropy?.() || 8;
  const giaLaiRig = buildGiaLaiHighlands(outdoorGroup, stage, giaLaiAniso);

  // Magic Post-Rain Rainbow (fades in gracefully when rain stops!)
  const rainbowMat = new THREE.MeshBasicMaterial({
    map: makeRainbowTexture(), transparent: true, opacity: 0, depthWrite: false, fog: false
  });
  const rainbowMesh = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 5.8), rainbowMat);
  rainbowMesh.position.set(-2.6, 3.9, -16.4);
  outdoorGroup.add(rainbowMesh);
  let rainbowTimer = 0;

  // Volumetric 3D Soft Drifting Cumulus Clouds spanning both the schoolyard & town street sky!
  const softCloudTex = makeSoftCloudTexture();
  const cloudMat = new THREE.MeshBasicMaterial({
    map: softCloudTex, color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide, fog: false
  });
  const clouds = [];
  const cloudSpecs = [
    { x: -7.5, y: 6.2,  z: -16.8, w: 5.2, h: 2.35, spd: 0.14 },
    { x: -1.8, y: 7.4,  z: -19.0, w: 6.4, h: 2.85, spd: 0.10 },
    { x:  5.2, y: 6.5,  z: -17.6, w: 5.8, h: 2.55, spd: 0.08 },
    { x: 14.5, y: 7.8,  z: -18.5, w: 6.8, h: 2.95, spd: 0.11 },
    { x: 24.0, y: 8.6,  z: -14.0, w: 7.2, h: 3.10, spd: 0.09 },
    { x: 28.5, y: 9.2,  z: -24.0, w: 7.6, h: 3.25, spd: 0.12 },
    { x: -9.5, y: 5.6,  z: -22.5, w: 5.0, h: 2.25, spd: 0.13 }
  ];
  cloudSpecs.forEach(cs => {
    const cg = new THREE.Group();
    cg.position.set(cs.x, cs.y, cs.z);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(cs.w, cs.h), cloudMat);
    const cross = new THREE.Mesh(new THREE.PlaneGeometry(cs.w * 0.85, cs.h * 0.92), cloudMat);
    cross.rotation.y = Math.PI * 0.42;
    cg.add(front, cross);
    outdoorGroup.add(cg);
    clouds.push({ group: cg, spd: cs.spd });
  });

  // Courtyard Tile Paving sits cleanly on top of the flat campus pad of the Gia Lai highland terrain!

  const yardPaving = new THREE.Mesh(
    new THREE.PlaneGeometry(17.5, 7.4),
    new THREE.MeshStandardMaterial({ map: makeCourtyardTileTexture(), roughness: 0.86 })
  );
  yardPaving.rotation.x = -Math.PI / 2;
  yardPaving.position.set(-2.2, -0.32, -9.35);
  outdoorGroup.add(yardPaving);

  // ================= 4. DETAILED VIETNAMESE SCHOOL BUILDING (TRƯỜNG TH&THCS IA GRAI) =================
  const schoolGroup = new THREE.Group();
  schoolGroup.position.set(-2.85, -0.32, -13.2);
  outdoorGroup.add(schoolGroup);

  const stuccoTex = makeStuccoWallTexture();
  const roofTex = makeRoofTileTexture();
  const shutterTex = makeShutterTexture();

  const schoolWallMat = new THREE.MeshStandardMaterial({ map: stuccoTex, roughness: 0.84 });
  const schoolTrimMat = new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 0.62 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: roofTex, bumpMap: roofTex, bumpScale: 0.08, roughness: 0.65 });
  const shutterMat = new THREE.MeshStandardMaterial({ map: shutterTex, roughness: 0.58 });
  const glassReflMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f, roughness: 0.16, metalness: 0.55,
    emissive: 0xffc864, emissiveIntensity: 0.0
  });

  // Recessed main classroom block (leaving a real 0.72-deep corridor!)
  const schoolBody = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.65, 2.2), schoolWallMat);
  schoolBody.position.set(0, 1.825, -0.35);
  schoolGroup.add(schoolBody);

  // Ground plinth & 3-step entrance stairs (bậc tam cấp)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.34, 3.1), plinthMat);
  plinth.position.set(0, 0.17, 0.05);
  schoolGroup.add(plinth);
  [0, 1, 2].forEach(st => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.4 + st * 0.25, 0.11, 0.34), schoolTrimMat);
    step.position.set(0, 0.28 - st * 0.11, 1.68 + st * 0.26);
    schoolGroup.add(step);
  });

  // 2nd-Floor Corridor Slab + White Balustrade Railings (lan can con tiện!)
  const corridorFloor2 = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 0.92), schoolTrimMat);
  corridorFloor2.position.set(0, 1.92, 1.18);
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.22, 1.02), schoolTrimMat);
  topCornice.position.set(0, 3.66, 1.16);
  schoolGroup.add(corridorFloor2, topCornice);

  // Corridor Columns (cột hiên vuông 2 tầng)
  const colXs = [-4.65, -2.55, -0.95, 0.95, 2.55, 4.65];
  colXs.forEach(cx => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.55, 0.24), schoolTrimMat);
    col.position.set(cx, 1.92, 1.48);
    schoolGroup.add(col);
  });

  // 2nd-floor balustrade handrail + vertical balusters between columns
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.08, 0.10), schoolTrimMat);
  railTop.position.set(0, 2.54, 1.50);
  schoolGroup.add(railTop);
  for (let bx = -4.45; bx <= 4.45; bx += 0.24) {
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.06), schoolTrimMat);
    bal.position.set(bx, 2.24, 1.50);
    schoolGroup.add(bal);
  }

  // Sloped Wave-Tiled Terracotta Roof + Overhanging Eaves + Central Gable Pediment!
  const roofFront = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.18, 2.65), roofTileMat);
  roofFront.position.set(0, 4.30, 0.72);
  roofFront.rotation.x = 0.50;
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.18, 2.65), roofTileMat);
  roofBack.position.set(0, 4.30, -1.02);
  roofBack.rotation.x = -0.50;
  const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 10.75, 10), roofTileMat);
  roofRidge.rotation.z = Math.PI / 2;
  roofRidge.position.set(0, 4.90, -0.15);
  schoolGroup.add(roofFront, roofBack, roofRidge);

  // Central Porch Triangular Gable Pediment (raised cleanly above the signboard!)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.35, 0); gableShape.lineTo(1.35, 0); gableShape.lineTo(0, 0.85); gableShape.closePath();
  const gableMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false }), schoolWallMat);
  gableMesh.position.set(0, 3.98, 1.48);
  const gableTrimL = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 0.34), roofTileMat);
  gableTrimL.position.set(-0.68, 4.42, 1.59); gableTrimL.rotation.z = 0.56;
  const gableTrimR = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 0.34), roofTileMat);
  gableTrimR.position.set(0.68, 4.42, 1.59); gableTrimR.rotation.z = -0.56;
  schoolGroup.add(gableMesh, gableTrimL, gableTrimR);

  // Authentic Vietnamese 2-story Classroom Windows (visible chalkboards, desks, lights, room plates & open lobby!)
  const signAniso = stage.renderer?.capabilities?.getMaxAnisotropy?.() || 8;
  const classroomRig = buildClassroomFacadeDetails(schoolGroup, schoolTrimMat, shutterMat, signAniso);

  // Full 2-Story, 9-Bay South School Wing wrapping Lớp 4A + Walkthrough Classroom Doors + Veranda & Stairs!
  const southWingRig = buildSchoolClassroomWings({
    scene,
    outdoorGroup,
    stage,
    schoolWallMat,
    schoolTrimMat,
    plinthMat,
    roofTileMat,
    shutterMat,
    maxAniso: signAniso,
  });
  const outdoorAnimalsRig = buildOutdoorAnimaAnimals(outdoorGroup, stage);

  // Classic Red-Gold School Banner Sign ("TRƯỜNG TH&THCS IA GRAI") mounted proud in front of roof eave (zero clipping!)
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.15, 0.74, 0.12),
    new THREE.MeshBasicMaterial({ map: makeSchoolSignTexture(signAniso), fog: false })
  );
  signMesh.position.set(0, 3.62, 2.02);
  // Subtle dark-bronze mounting brackets anchoring signboard to porch fascia
  const bracketMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55, metalness: 0.4 });
  [-1.95, 0, 1.95].forEach(bx => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.42), bracketMat);
    strut.position.set(bx, 3.62, 1.80);
    schoolGroup.add(strut);
  });
  schoolGroup.add(signMesh);

  // Outdoor Warm Glowing String Lanterns across the school porch (draped neatly below the school sign!)
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7, emissive: 0xffb703, emissiveIntensity: 0.05, roughness: 0.3
  });
  const lanternCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.5, 3.12, 1.56),
    new THREE.Vector3(-2.3, 2.86, 1.56),
    new THREE.Vector3( 0.0, 2.94, 1.60),
    new THREE.Vector3( 2.3, 2.86, 1.56),
    new THREE.Vector3( 4.5, 3.12, 1.56)
  ]);
  const lanternWire = new THREE.Mesh(
    new THREE.TubeGeometry(lanternCurve, 28, 0.012, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x1e293b })
  );
  schoolGroup.add(lanternWire);
  for (let i = 1; i <= 11; i++) {
    const pt = lanternCurve.getPoint(i / 12);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), lanternBulbMat);
    bulb.position.set(pt.x, pt.y - 0.06, pt.z);
    schoolGroup.add(bulb);
  }

  // ================= 5. DETAILED FLAGPOLE (3-TIER PEDESTAL + FLOWER BED + WAVING FLAG) =================
  const poleGroup = new THREE.Group();
  poleGroup.position.set(-0.05, -0.32, -10.55);

  // 3-tier stepped stone/terracotta pedestal (bục tam cấp cột cờ!)
  const pStep1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.18), plinthMat);
  pStep1.position.y = 0.07;
  const pStep2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), schoolTrimMat);
  pStep2.position.y = 0.21;
  const pStep3 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.54), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 }));
  pStep3.position.y = 0.39;

  // Tapered metallic mast + brass finial sphere + subtle halyard line
  const poleShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.052, 3.65, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.84, roughness: 0.18 })
  );
  poleShaft.position.y = 2.22;
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.18 })
  );
  finial.position.y = 4.08;

  // Softly rippling Vietnam Flag (16x6 grid + subtle sunlit translucency!)
  const flagGeo = new THREE.PlaneGeometry(1.06, 0.72, 16, 6);
  flagGeo.translate(0.53, 0, 0);
  const flagBaseZ = Float32Array.from(flagGeo.attributes.position.array);
  const flagMat = new THREE.MeshStandardMaterial({
    map: makeVietnamFlagTexture(), side: THREE.DoubleSide, roughness: 0.55,
    emissive: 0x450a0a, emissiveIntensity: 0.22
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.03, 3.66, 0);

  poleGroup.add(pStep1, pStep2, pStep3, poleShaft, finial, flagMesh);
  outdoorGroup.add(poleGroup);

  // ================= 6. HIGH-DPI BOTANICAL 3D TREES, STONE BENCHES & FALLING PHƯỢNG PETALS =================
  const maxAniso = stage.renderer?.capabilities?.getMaxAnisotropy?.() || 8;

  // Species-specific paired bark textures (albedo + bump) with fog:false for razor-sharp outdoor clarity
  const phuongBarkTex = createDetailedBarkTextures('phuong', maxAniso);
  const bangBarkTex = createDetailedBarkTextures('bang', maxAniso);
  const xacuBarkTex = createDetailedBarkTextures('xacu', maxAniso);

  const phuongBarkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: phuongBarkTex.map,
    bumpMap: phuongBarkTex.bumpMap,
    bumpScale: 0.065,
    roughness: 0.90,
    fog: false,
  });
  const bangBarkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bangBarkTex.map,
    bumpMap: bangBarkTex.bumpMap,
    bumpScale: 0.075,
    roughness: 0.92,
    fog: false,
  });
  const xacuBarkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: xacuBarkTex.map,
    bumpMap: xacuBarkTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.94,
    fog: false,
  });

  // 1024x1024 high-DPI alpha-cutout botanical foliage materials
  const phuongLeafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBotanicalFoliageTexture('phuong-leaf', maxAniso),
    alphaTest: 0.44,
    side: THREE.DoubleSide,
    roughness: 0.64,
    emissive: 0x1a3a14,
    emissiveIntensity: 0.14,
    fog: false,
  });
  const phuongBlossomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBotanicalFoliageTexture('phuong-blossom', maxAniso),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.54,
    emissive: 0x6b1409,
    emissiveIntensity: 0.22,
    fog: false,
  });
  const bangLeafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBotanicalFoliageTexture('bang', maxAniso),
    alphaTest: 0.44,
    side: THREE.DoubleSide,
    roughness: 0.48,
    emissive: 0x163814,
    emissiveIntensity: 0.12,
    fog: false,
  });
  const xacuLeafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBotanicalFoliageTexture('xacu', maxAniso),
    alphaTest: 0.44,
    side: THREE.DoubleSide,
    roughness: 0.56,
    emissive: 0x0f2e18,
    emissiveIntensity: 0.12,
    fog: false,
  });
  const podMat = new THREE.MeshStandardMaterial({
    color: 0x4a2f1d,
    roughness: 0.82,
    fog: false,
  });

  const planterMaterials = {
    brickMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createPlanterBrickTexture(maxAniso),
      roughness: 0.80,
      fog: false,
    }),
    rimMat: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.62, fog: false }),
    soilMat: new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: 0.96, fog: false }),
    tuftMat: new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.82, fog: false }),
    fallenPetalMat: new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, fog: false }),
  };

  // Shared curved 3D crossed-frond geometry (used across all instanced tree crowns)
  const sharedFrondGeo = createCurvedFrondClusterGeometry(1.10, 0.15);

  const speciesMaterials = {
    phuong: { barkMat: phuongBarkMat, leafMat: phuongLeafMat, blossomMat: phuongBlossomMat, podMat },
    bang:   { barkMat: bangBarkMat,   leafMat: bangLeafMat },
    xacu:   { barkMat: xacuBarkMat,   leafMat: xacuLeafMat },
  };

  const outdoorTrees = [];
  const treePlacements = [
    // Hero Phượng Vĩ trees framing left and right edges of the courtyard with wide unobstructed sightline to TRƯỜNG TH&THCS IA GRAI!
    { x: -7.15, z: -8.65, s: 1.04, species: 'phuong', planter: true,  rotY: 0.42,  density: 0.92, seed: 101 },
    { x:  1.95, z: -8.75, s: 1.00, species: 'phuong', planter: true,  rotY: 2.15,  density: 0.90, seed: 207 },
    // Distinct Vietnamese schoolyard shade trees flanking outer courtyard & sports campus perimeter
    { x: -6.35, z: -11.6, s: 0.92, species: 'bang',   planter: true,  rotY: 1.10,  density: 0.88, seed: 313 },
    { x:  2.55, z: -16.8, s: 0.96, species: 'xacu',   planter: false, rotY: 3.40,  density: 0.86, seed: 419 },
    // Background lush schoolyard perimeter trees for natural depth (around school + behind soccer & pool!)
    { x: -8.15, z: -12.4, s: 1.14, species: 'phuong', planter: false, rotY: 4.10,  density: 0.80, seed: 521 },
    { x: -8.85, z: -14.8, s: 1.30, species: 'xacu',   planter: false, rotY: 0.85,  density: 0.75, seed: 631 },
    { x: 12.65, z: -16.8, s: 1.18, species: 'bang',   planter: false, rotY: 2.75,  density: 0.75, seed: 743 },
    { x: -10.2, z: -13.8, s: 1.08, species: 'phuong', planter: false, rotY: 1.65,  density: 0.78, seed: 857 },
  ];
  treePlacements.forEach((tp, idx) => {
    const tr = createBotanicalTree({
      species: tp.species,
      materials: speciesMaterials[tp.species],
      frondGeo: sharedFrondGeo,
      hasPlanter: tp.planter,
      planterMaterials,
      seed: tp.seed,
      density: tp.density,
    });
    tr.root.position.set(tp.x, -0.32, tp.z);
    tr.root.scale.setScalar(tp.s);
    tr.root.rotation.y = tp.rotY;
    outdoorGroup.add(tr.root);
    outdoorTrees.push({ canopy: tr.canopy, phase: idx * 1.45, ampMul: 1.0 });
  });

  // Subtle upper-left foreground Phượng Vĩ bough accent tucked high at corner (never blocks the school sign!)
  const windowBranch = createWindowFramingBranch({
    barkMat: phuongBarkMat,
    leafMat: phuongLeafMat,
    blossomMat: phuongBlossomMat,
    frondGeo: sharedFrondGeo,
  });
  windowBranch.position.set(-6.05, 6.85, -5.85);
  windowBranch.rotation.set(0.05, 0.14, -0.06);
  outdoorGroup.add(windowBranch);
  outdoorTrees.push({ canopy: windowBranch, phase: 0.6, ampMul: 0.55, baseRotZ: -0.06, baseRotX: 0.05 });

  // Classic Vietnamese Stone Benches (ghế đá sân trường) under the Phượng Vĩ trees!
  const benchL = createStoneBench();
  benchL.position.set(-4.15, -0.32, -8.8);
  benchL.rotation.y = 0.25;
  const benchR = createStoneBench();
  benchR.position.set(-0.95, -0.32, -9.1);
  benchR.rotation.y = -0.22;
  outdoorGroup.add(benchL, benchR);

  // Playful Painted Courtyard Hopscotch Grid ("Ô Nhảy Lò Cò 1–10")!
  {
    const hc = document.createElement('canvas');
    hc.width = 256; hc.height = 512;
    const hctx = hc.getContext('2d');
    hctx.clearRect(0, 0, 256, 512);
    const cells = [
      [1, 88, 420], [2, 88, 355], [3, 88, 290],
      [4, 48, 225], [5, 128, 225], [6, 88, 160],
      [7, 48, 95],  [8, 128, 95],  [9, 88, 30],
    ];
    const palette = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    cells.forEach(([num, cx, cy], idx) => {
      hctx.fillStyle = palette[idx % palette.length] + '38';
      hctx.strokeStyle = '#ffffff';
      hctx.lineWidth = 6;
      hctx.fillRect(cx, cy, 80, 62);
      hctx.strokeRect(cx, cy, 80, 62);
      hctx.fillStyle = '#ffffff';
      hctx.font = '900 34px system-ui, sans-serif';
      hctx.textAlign = 'center';
      hctx.textBaseline = 'middle';
      hctx.fillText(String(num), cx + 40, cy + 32);
    });
    const hopTex = new THREE.CanvasTexture(hc);
    hopTex.colorSpace = THREE.SRGBColorSpace;
    const hopMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 2.90),
      new THREE.MeshBasicMaterial({ map: hopTex, transparent: true, depthWrite: false, fog: false })
    );
    hopMesh.rotation.x = -Math.PI / 2;
    hopMesh.position.set(-1.35, -0.305, -10.85);
    outdoorGroup.add(hopMesh);
  }

  // Eco Sorting Trash Bins ("Thùng rác phân loại Xanh - Vàng") & Student Handwashing Station!
  {
    const ecoGroup = new THREE.Group();
    const binSpecs = [
      { x: -5.35, z: -9.15, col: 0x16a34a, lid: 0x15803d }, // Hữu cơ (Xanh)
      { x: -4.92, z: -9.15, col: 0xeab308, lid: 0xca8a04 }, // Tái chế (Vàng)
    ];
    binSpecs.forEach((b) => {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.13, 0.54, 12),
        new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.45 })
      );
      body.position.set(b.x, -0.05, b.z);
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: b.lid, roughness: 0.42 })
      );
      lid.position.set(b.x, 0.21, b.z);
      ecoGroup.add(body, lid);
    });

    // Tiled School Handwashing Sink ("Bồn rửa tay Xanh - Sạch - Đẹp") beside left school wing
    const sinkG = new THREE.Group();
    sinkG.position.set(-7.65, -0.32, -13.15);
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.32 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
    const basin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.68, 0.48), tileMat);
    basin.position.y = 0.34;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 0.08), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
    back.position.set(0, 0.92, -0.20);
    sinkG.add(basin, back);
    [-0.40, 0, 0.40].forEach((tx) => {
      const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), chromeMat);
      tap.rotation.x = Math.PI / 2;
      tap.position.set(tx, 0.84, -0.10);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 8), chromeMat);
      spout.position.set(tx, 0.80, -0.03);
      sinkG.add(tap, spout);
    });
    ecoGroup.add(sinkG);
    outdoorGroup.add(ecoGroup);
  }

  // Right-Wing Sports Complex: Mini Soccer Pitch (3v3 live match!) + Student Teaching Swimming Pool (4 live swimmers!)
  const sportsRig = buildCampusSportsAndPool(outdoorGroup, stage, maxAniso);

  // School Landmarks: Main Gate, Guardhouse, Bike Shed, Flag Stage, Interactive Drum Pavilion, Notice Board, Green Library & Student Garden!
  const recessState = createRecessState();
  stage.triggerSchoolDrum = () => {
    triggerSchoolDrum(recessState);
    if (window.superbookSound && window.superbookSound.playSchoolBell) {
      window.superbookSound.playSchoolBell();
    }
    if (window.superbookShowToast) {
      window.superbookShowToast('🥁 Tùng! Tùng! Tùng! Giờ ra chơi Trường TH&THCS Ia Grai — các bạn ùa ra sân đá cầu, nhảy dây và đá bóng thật vui!');
    }
  };
  const landmarksRig = buildCampusLandmarks(outdoorGroup, schoolGroup, stage, maxAniso);
  const courtyardStudentsRig = buildCourtyardStudents(outdoorGroup);

  // Drifting Red-Orange Phượng Vĩ Petals in Sunny Breeze (InstancedMesh, varied petal hues!)
  const petalGroup = new THREE.Group();
  const petalGeo = new THREE.PlaneGeometry(0.095, 0.058, 2, 1);
  const pPos = petalGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    pPos.setZ(i, -px * px * 2.2);
  }
  petalGeo.computeVertexNormals();
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
  const petalCount = 48;
  const petalInst = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  const petalHues = [0xdc2626, 0xef4444, 0xf97316, 0xe11d48, 0xfb923c];
  const petalColor = new THREE.Color();
  const petalDummy = new THREE.Object3D();
  const petals = [];
  for (let i = 0; i < petalCount; i++) {
    const pt = {
      x: -5.8 + Math.random() * 6.5,
      y: 0.4 + Math.random() * 4.6,
      z: -6.4 - Math.random() * 4.8,
      rx: Math.random() * 6.28,
      ry: Math.random() * 6.28,
      rz: Math.random() * 6.28,
      s: 0.78 + Math.random() * 0.52,
      vy: 0.26 + Math.random() * 0.24,
      vx: 0.14 + Math.random() * 0.22,
      ph: Math.random() * 6.28,
    };
    petals.push(pt);
    petalDummy.position.set(pt.x, pt.y, pt.z);
    petalDummy.rotation.set(pt.rx, pt.ry, pt.rz);
    petalDummy.scale.setScalar(pt.s);
    petalDummy.updateMatrix();
    petalInst.setMatrixAt(i, petalDummy.matrix);
    petalColor.setHex(petalHues[i % petalHues.length]);
    petalInst.setColorAt(i, petalColor);
  }
  petalInst.instanceMatrix.needsUpdate = true;
  if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true;
  petalInst.frustumCulled = false;
  petalGroup.add(petalInst);
  outdoorGroup.add(petalGroup);

  // ================= 7. MULTI-DEPTH 3D OUTDOOR RAIN STREAKS =================
  const rainGroup = new THREE.Group();
  rainGroup.visible = false;
  const dropCount = 300;
  const rainPos = new Float32Array(dropCount * 6);
  const rainSpeeds = new Float32Array(dropCount);
  for (let i = 0; i < dropCount; i++) {
    const rx = -2.9 + (Math.random() - 0.5) * 9.5;
    const ry = 0.2 + Math.random() * 6.5;
    const rz = -5.6 - Math.random() * 6.5;
    const len = 0.34 + Math.random() * 0.28;
    rainPos[i * 6]     = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.10;
    rainPos[i * 6 + 4] = ry - len;
    rainPos[i * 6 + 5] = rz;
    rainSpeeds[i] = 5.2 + Math.random() * 3.4;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 })
  );
  rainGroup.add(rainLines);
  outdoorGroup.add(rainGroup);

  // ================= 7B. GLOWING NIGHT FIREFLIES (ĐOM ĐÓM SÂN TRƯỜNG) =================
  const fireflyCount = 42;
  const fireflyGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const fireflyMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a, transparent: true, opacity: 0.92, fog: false, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const fireflyInst = new THREE.InstancedMesh(fireflyGeo, fireflyMat, fireflyCount);
  const ffDummy = new THREE.Object3D();
  const fireflies = Array.from({ length: fireflyCount }, (_, i) => ({
    bx: -6.2 + ((i * 1.73) % 7.2),
    by: 0.65 + ((i * 0.91) % 3.4),
    bz: -6.3 - ((i * 1.19) % 4.6),
    spd: 0.55 + (i % 7) * 0.12,
    ph: i * 1.37
  }));
  fireflyInst.visible = false;
  fireflyInst.frustumCulled = false;
  outdoorGroup.add(fireflyInst);

  // ================= 7C. LIVING COURTYARD: PAPER AIRPLANE, KITE, V-FLOCK BIRDS, PIGEONS & RAIN PUDDLES =================
  // 1. White Origami Paper Airplane gliding gently across the schoolyard
  const paperPlane = new THREE.Group();
  const planeGeo = new THREE.BufferGeometry();
  planeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 0.34,   -0.24, 0.02, -0.22,   0, 0.03, -0.14,
    0, 0, 0.34,    0, 0.03, -0.14,      0.24, 0.02, -0.22,
    0, 0, 0.34,    0, -0.07, -0.14,     0, 0.03, -0.14
  ]), 3));
  planeGeo.computeVertexNormals();
  const planeMesh = new THREE.Mesh(
    planeGeo,
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide, roughness: 0.45 })
  );
  paperPlane.add(planeMesh);
  outdoorGroup.add(paperPlane);

  // 2. Colorful Soaring Vietnamese Kite in upper sky (Day & Sunset)
  const kiteGroup = new THREE.Group();
  const kiteShape = new THREE.Shape();
  kiteShape.moveTo(0, 0.38);
  kiteShape.lineTo(0.24, 0.04);
  kiteShape.lineTo(0, -0.32);
  kiteShape.lineTo(-0.24, 0.04);
  kiteShape.closePath();
  const kiteBody = new THREE.Mesh(
    new THREE.ShapeGeometry(kiteShape),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, fog: false })
  );
  const kiteAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, fog: false })
  );
  kiteAccent.rotation.z = Math.PI / 4;
  kiteAccent.position.set(0, 0.04, 0.01);
  const kiteTailSegs = [];
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 0.13),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xef4444 : 0xfef08a, side: THREE.DoubleSide, fog: false })
    );
    seg.position.set(0, -0.38 - i * 0.14, 0);
    kiteGroup.add(seg);
    kiteTailSegs.push(seg);
  }
  kiteGroup.add(kiteBody, kiteAccent);
  kiteGroup.position.set(-4.6, 5.2, -13.6);
  outdoorGroup.add(kiteGroup);

  // 3. Distant V-Formation Bird Flock gliding smoothly across sky
  const vFlock = new THREE.Group();
  const flockBirds = [];
  const flockMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide, fog: false });
  [
    [0, 0, 0], [-0.42, 0.08, -0.2], [0.42, 0.06, -0.22],
    [-0.84, 0.16, -0.4], [0.86, 0.14, -0.44]
  ].forEach(([bx, by, bz], idx) => {
    const bg = new THREE.Group();
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.045), flockMat);
    wL.position.x = -0.09;
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.045), flockMat);
    wR.position.x = 0.09;
    bg.add(wL, wR);
    bg.position.set(bx, by, bz);
    vFlock.add(bg);
    flockBirds.push({ wL, wR, ph: idx * 0.7 });
  });
  vFlock.position.set(-7.5, 5.1, -14.2);
  outdoorGroup.add(vFlock);

  // 4. Three Courtyard Pigeons pecking & hopping on the schoolyard tiles
  const pigeons = [];
  const pigeonBodyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const pigeonWingMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 });
  const pigeonBeakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
  [
    { x: -3.25, z: -8.6, ph: 0.0, rot: 0.6 },
    { x: -2.65, z: -8.9, ph: 2.1, rot: -0.9 },
    { x: -1.95, z: -8.4, ph: 4.0, rot: 2.2 }
  ].forEach((ps) => {
    const pg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), pigeonBodyMat);
    body.scale.set(0.85, 0.78, 1.35);
    body.position.y = 0.09;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pigeonWingMat);
    head.position.set(0, 0.16, 0.09);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.045, 6), pigeonBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.155, 0.145);
    pg.add(body, head, beak);
    pg.position.set(ps.x, -0.32, ps.z);
    pg.rotation.y = ps.rot;
    outdoorGroup.add(pg);
    pigeons.push({ group: pg, bx: ps.x, bz: ps.z, ph: ps.ph, baseRot: ps.rot });
  });

  // 5. Rain Puddle Ripples on Courtyard Tiles (visible during Rain!)
  const puddleGroup = new THREE.Group();
  puddleGroup.visible = false;
  const puddleMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false
  });
  const puddleRings = [];
  [[-3.8, -8.7], [-2.5, -9.2], [-1.5, -8.5], [-3.1, -9.8], [-1.9, -9.9]].forEach(([px, pz], idx) => {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.38, 18), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(px, -0.308, pz);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.11, 18),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(px, -0.304, pz);
    puddleGroup.add(puddle, ring);
    puddleRings.push({ ring, ph: idx * 1.25 });
  });
  outdoorGroup.add(puddleGroup);

  // ================= 8. LIVE WEATHER + TIME-OF-DAY CONTROLLER & ANIMATION LOOP =================
  let currentWeather = 'sun';
  let currentTimeOfDay = 'day'; // 'day' | 'sunset' | 'night'
  let birdGroupRef = null;

  const setBirdGroup = (grp) => {
    birdGroupRef = grp;
    if (birdGroupRef) birdGroupRef.visible = currentWeather === 'sun' && currentTimeOfDay !== 'night';
  };

  function applyAtmosphere() {
    const isRain = currentWeather === 'rain';
    const isNight = currentTimeOfDay === 'night';
    const isSunset = currentTimeOfDay === 'sunset';

    // Sky texture selection
    if (isRain) {
      skyMat.map = isNight ? nightSkyTex : rainySkyTex;
    } else if (isNight) {
      skyMat.map = nightSkyTex;
    } else if (isSunset) {
      skyMat.map = sunsetSkyTex;
    } else {
      skyMat.map = sunnySkyTex;
    }
    skyMat.needsUpdate = true;

    // Celestial bodies
    sunOrb.visible = !isRain && !isNight;
    if (isSunset) {
      sunOrb.position.set(-1.35, 3.15, -16.2);
      sunCoreMat.color.setHex(0xfb923c);
      sunHaloMat.color.setHex(0xea580c);
      sunHaloMat.opacity = 0.38;
    } else {
      sunOrb.position.set(-0.7, 5.15, -16.2);
      sunCoreMat.color.setHex(0xfef9c3);
      sunHaloMat.color.setHex(0xfde047);
      sunHaloMat.opacity = 0.25;
    }
    moonOrb.visible = isNight && !isRain;

    // Clouds, distant hills, rainbow & outdoor particles
    cloudMat.color.setHex(
      isRain ? 0x64748b : isNight ? 0x334155 : isSunset ? 0xfed7aa : 0xffffff
    );
    cloudMat.opacity = isNight ? 0.42 : isRain ? 0.82 : 0.92;
    giaLaiRig.update(isNight, isSunset, isRain);
    sunbeamGroup.visible = !isRain && !isNight;
    beamMat.color.setHex(isSunset ? 0xfdba74 : 0xffffff);
    petalGroup.visible = !isRain && !isNight;
    fireflyInst.visible = isNight && !isRain;
    rainGroup.visible = isRain;
    puddleGroup.visible = isRain;
    rainGlassOverlay.visible = isRain && !windowOpen;
    kiteGroup.visible = !isRain && !isNight;
    paperPlane.visible = !isRain && !isNight;
    vFlock.visible = !isRain && !isNight;
    pigeons.forEach(p => { p.group.visible = !isRain && !isNight; });
    courtyardStudentsRig.setVisible(!isRain && !isNight);
    if (isRain || isNight) {
      rainbowTimer = 0;
      rainbowMat.opacity = 0;
    }

    // Schoolhouse glowing classroom windows & porch string lanterns at sunset & night!
    glassReflMat.emissiveIntensity = isNight ? 1.18 : isSunset ? 0.58 : 0.0;
    glassReflMat.color.setHex(isNight ? 0xffe08a : isSunset ? 0x92400e : 0x1e3a5f);
    lanternBulbMat.emissiveIntensity = isNight ? 2.2 : isSunset ? 0.95 : 0.05;
    lanternBulbMat.color.setHex(isNight ? 0xfef08a : isSunset ? 0xfde68a : 0xe2e8f0);

    // Botanical emissive balance
    const dayScale = isRain ? 0.25 : isNight ? 0.14 : isSunset ? 0.72 : 1.0;
    flagMat.emissiveIntensity = 0.22 * dayScale;
    phuongLeafMat.emissiveIntensity = 0.14 * dayScale;
    phuongBlossomMat.emissiveIntensity = 0.22 * dayScale;
    bangLeafMat.emissiveIntensity = 0.12 * dayScale;
    xacuLeafMat.emissiveIntensity = 0.12 * dayScale;

    if (birdGroupRef) birdGroupRef.visible = !isRain && !isNight;

    // Indoor study room & desk lights
    if (stage.sunLight) {
      if (isNight) {
        stage.sunLight.color.setHex(0x3b5998);
        stage.sunLight.intensity = isRain ? 0.14 : 0.20;
      } else if (isSunset) {
        stage.sunLight.color.setHex(0xff8e47);
        stage.sunLight.intensity = isRain ? 0.90 : 1.78;
      } else {
        stage.sunLight.color.setHex(isRain ? 0x94a3b8 : 0xffebd0);
        stage.sunLight.intensity = isRain ? 1.15 : 2.3;
      }
    }
    if (stage.hemiLight) {
      if (isNight) {
        stage.hemiLight.color.setHex(0x1e2e52);
        stage.hemiLight.groundColor.setHex(0x160f1a);
        stage.hemiLight.intensity = 0.24;
      } else if (isSunset) {
        stage.hemiLight.color.setHex(0xffba85);
        stage.hemiLight.groundColor.setHex(0x693418);
        stage.hemiLight.intensity = 0.62;
      } else {
        stage.hemiLight.color.setHex(isRain ? 0xb8cde0 : 0xfff4df);
        stage.hemiLight.groundColor.setHex(0x7c4d28);
        stage.hemiLight.intensity = isRain ? 0.52 : 0.75;
      }
    }
    if (stage.fillLampLight) {
      stage.fillLampLight.intensity = isNight ? 3.8 : isSunset ? 2.75 : 2.2;
      stage.fillLampLight.color.setHex(isNight ? 0xffaa44 : 0xffb45c);
    }
    if (stage.rimLight) {
      stage.rimLight.color.setHex(isNight ? 0x60a5fa : isSunset ? 0xfdba74 : 0xdbeafe);
      stage.rimLight.intensity = isNight ? 0.42 : 0.45;
    }
    if (stage.renderer) {
      stage.renderer.toneMappingExposure = isNight ? 0.84 : isSunset ? 0.98 : 1.06;
    }

    // Room wall tint & fog atmosphere
    const bgHex = isNight ? 0x101628 : isSunset ? 0x7c4a35 : isRain ? 0x8b6a4e : 0xc48b55;
    scene.background.setHex(bgHex);
    if (scene.fog) scene.fog.color.setHex(bgHex);
    wallMat.color.setHex(isNight ? 0x3b4057 : isSunset ? 0xd8ae88 : 0xe6d7bf);

    if (stage._deskLampCtrl) stage._deskLampCtrl.setTimeOfDay(currentTimeOfDay);
    if (stage._aquariumCtrl) stage._aquariumCtrl.setTimeOfDay(currentTimeOfDay);
    if (stage._roomPropsCtrl) stage._roomPropsCtrl.setTimeOfDay(currentTimeOfDay);
  }

  stage.setWeather = (mode) => {
    const nextW = mode === 'rain' ? 'rain' : 'sun';
    if (currentWeather === 'rain' && nextW === 'sun') {
      rainbowTimer = 18.0; // Magic rainbow after rain clears!
    } else if (nextW === 'rain') {
      rainbowTimer = 0;
    }
    currentWeather = nextW;
    applyAtmosphere();
  };

  stage.setTimeOfDay = (mode) => {
    currentTimeOfDay = (mode === 'sunset' || mode === 'night') ? mode : 'day';
    applyAtmosphere();
  };

  let prevT = 0;
  let dropRedrawAcc = 0;
  stage.deskAnimCallbacks.push((t) => {
    const rawDt = prevT ? Math.max(0.016, t - prevT) : 0.016;
    const dt = Math.min(0.05, rawDt);
    prevT = t;
    const isRain = currentWeather === 'rain';
    const isNight = currentTimeOfDay === 'night';
    const isSunset = currentTimeOfDay === 'sunset';

    const drumFrame = stepRecessState(recessState, dt);
    classroomRig.update(t, isNight, isSunset);
    southWingRig.update(t, isNight, isSunset);
    outdoorAnimalsRig.update(t, dt, isRain, isNight);
    sportsRig.update(t, dt, isNight, isSunset, drumFrame.energyBoost);
    landmarksRig.update(t, dt, isNight, isSunset, drumFrame);
    courtyardStudentsRig.update(t, dt, drumFrame.energyBoost);
    giaLaiRig.tick(t, isNight, isSunset);

    // Smoothly swing hinged casement sashes wide OUTWARD into courtyard
    const sashDt = Math.min(0.35, rawDt);
    const lerpK = 1 - Math.exp(-sashDt * 9.5);
    sashLeftPivot.rotation.y += (targetSashAngle - sashLeftPivot.rotation.y) * lerpK;
    sashRightPivot.rotation.y += (-targetSashAngle - sashRightPivot.rotation.y) * lerpK;
    rainGlassOverlay.visible = isRain && Math.abs(sashLeftPivot.rotation.y) < 0.08;

    // Gently sway botanical canopies & foreground window branch in layered wind gusts
    const windAmp = isRain ? 0.068 : 0.024;
    const windFreq = isRain ? 2.4 : 1.15;
    for (const tr of outdoorTrees) {
      const mul = tr.ampMul ?? 1.0;
      const gust = Math.sin(t * windFreq + tr.phase) + Math.sin(t * windFreq * 2.3 + tr.phase * 1.7) * 0.25;
      tr.canopy.rotation.z = (tr.baseRotZ || 0) + gust * windAmp * mul;
      tr.canopy.rotation.x = (tr.baseRotX || 0) + Math.cos(t * windFreq * 0.82 + tr.phase) * windAmp * 0.52 * mul;
    }

    // Wave Vietnamese flag smoothly
    const fPos = flagGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const bx = flagBaseZ[i * 3];
      const by = flagBaseZ[i * 3 + 1];
      const wave = Math.sin(bx * 5.2 - t * (isRain ? 7.8 : 4.2) + by * 1.4) * 0.085 * (bx / 1.18);
      fPos.setZ(i, wave);
    }
    fPos.needsUpdate = true;

    // Drift painted clouds smoothly
    for (const cl of clouds) {
      cl.group.position.x += cl.spd * (isRain ? 2.2 : 1.0) * dt;
      if (cl.group.position.x > 5.5) cl.group.position.x = -10.5;
    }

    // Sheer fluttering curtains (stronger billow when window is open or raining!)
    const curtainAmp = (windowOpen ? 0.11 : 0.032) * (isRain ? 1.55 : 1.0);
    const curtainSpd = windowOpen ? 3.2 : 1.65;
    [curtainL, curtainR].forEach((ct, sideIdx) => {
      const pos = ct.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = ct.basePos[i * 3];
        const by = ct.basePos[i * 3 + 1];
        const dropFactor = Math.max(0, (1.68 - by) / 3.35);
        const wave = Math.sin(by * 2.8 - t * curtainSpd + sideIdx * 1.7 + bx * 2.0) * curtainAmp * dropFactor;
        pos.setZ(i, wave);
        pos.setX(i, bx + wave * (sideIdx === 0 ? 0.35 : -0.35));
      }
      pos.needsUpdate = true;
    });

    // Bamboo wind chime gentle breeze + click swing
    chimeSwingBoost *= Math.exp(-dt * 2.2);
    const chimeAmp = (windowOpen ? 0.14 : 0.04) + chimeSwingBoost;
    chimePivot.rotation.z = Math.sin(t * 3.8) * chimeAmp;
    chimePivot.rotation.x = Math.cos(t * 2.9) * chimeAmp * 0.45;

    // Ladybug crawling peacefully back & forth along window sill
    const lbX = Math.sin(t * 0.24) * 1.05;
    const lbDir = Math.cos(t * 0.24) >= 0 ? 0 : Math.PI;
    ladybug.position.x = lbX;
    ladybug.rotation.y = lbDir;

    // Post-rain rainbow fade
    if (rainbowTimer > 0 && !isRain && !isNight) {
      rainbowTimer = Math.max(0, rainbowTimer - dt);
      rainbowMat.opacity = Math.min(0.68, rainbowTimer * 0.18);
    } else {
      rainbowMat.opacity = Math.max(0, rainbowMat.opacity - dt * 0.5);
    }

    // Living courtyard animations (paper airplane, kite, V-flock, pecking pigeons)
    if (paperPlane.visible) {
      const pa = t * 0.46;
      const px = -2.6 + Math.sin(pa) * 3.1;
      const py = 2.05 + Math.sin(pa * 2.0) * 0.42;
      const pz = -8.2 + Math.cos(pa) * 1.15;
      const nx = -2.6 + Math.sin(pa + 0.08) * 3.1;
      const ny = 2.05 + Math.sin((pa + 0.08) * 2.0) * 0.42;
      const nz = -8.2 + Math.cos(pa + 0.08) * 1.15;
      paperPlane.position.set(px, py, pz);
      paperPlane.lookAt(nx, ny, nz);
    }
    if (kiteGroup.visible) {
      kiteGroup.position.x = -4.55 + Math.sin(t * 0.65) * 0.55;
      kiteGroup.position.y = 5.15 + Math.cos(t * 0.92) * 0.28;
      kiteGroup.rotation.z = -0.18 + Math.sin(t * 1.3) * 0.16;
      kiteTailSegs.forEach((seg, idx) => {
        seg.position.x = Math.sin(t * 4.5 - idx * 0.65) * (0.045 + idx * 0.022);
      });
    }
    if (vFlock.visible) {
      vFlock.position.x += dt * 0.68;
      vFlock.position.y = 5.15 + Math.sin(t * 0.9) * 0.18;
      if (vFlock.position.x > 5.5) vFlock.position.x = -10.5;
      flockBirds.forEach((fb) => {
        const flap = Math.sin(t * 7.8 + fb.ph) * 0.48;
        fb.wL.rotation.z = flap;
        fb.wR.rotation.z = -flap;
      });
    }
    pigeons.forEach((pg) => {
      if (!pg.group.visible) return;
      const peck = Math.max(0, Math.sin(t * 2.6 + pg.ph));
      pg.group.rotation.x = peck > 0.72 ? (peck - 0.72) * 1.6 : 0;
      pg.group.position.x = pg.bx + Math.sin(t * 0.45 + pg.ph) * 0.22;
      pg.group.rotation.y = pg.baseRot + Math.sin(t * 0.45 + pg.ph) * 0.35;
    });
    if (puddleGroup.visible) {
      puddleRings.forEach((pr) => {
        const cyc = (t * 0.85 + pr.ph) % 1;
        pr.ring.scale.setScalar(0.35 + cyc * 2.4);
        pr.ring.material.opacity = (1 - cyc) * 0.65;
      });
    }

    // Night fireflies drifting & blinking around Phượng Vĩ trees
    if (fireflyInst.visible) {
      for (let i = 0; i < fireflyCount; i++) {
        const f = fireflies[i];
        const fx = f.bx + Math.sin(t * f.spd + f.ph) * 0.55;
        const fy = f.by + Math.sin(t * f.spd * 1.4 + f.ph * 1.7) * 0.32;
        const fz = f.bz + Math.cos(t * f.spd * 0.8 + f.ph) * 0.45;
        const pulse = 0.55 + Math.max(0, Math.sin(t * 3.1 + f.ph * 2.3)) * 0.95;
        ffDummy.position.set(fx, fy, fz);
        ffDummy.scale.setScalar(pulse);
        ffDummy.updateMatrix();
        fireflyInst.setMatrixAt(i, ffDummy.matrix);
      }
      fireflyInst.instanceMatrix.needsUpdate = true;
    }

    if (!isRain && !isNight) {
      beamMat.opacity = (currentTimeOfDay === 'sunset' ? 0.36 : 0.50) + Math.sin(t * 0.9) * 0.07;
      // Gently drift Phượng Vĩ petals down in the summer breeze
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        pt.y -= pt.vy * dt;
        pt.x += (pt.vx + Math.sin(t * 1.8 + pt.ph) * 0.14) * dt;
        pt.rx += 1.4 * dt;
        pt.rz += 1.9 * dt;
        if (pt.y < -0.25) {
          pt.y = 3.9 + (i % 7) * 0.18;
          pt.x = -5.8 + ((i * 1.37) % 6.0);
        }
        petalDummy.position.set(pt.x, pt.y, pt.z);
        petalDummy.rotation.set(pt.rx, pt.ry, pt.rz);
        petalDummy.scale.setScalar(pt.s);
        petalDummy.updateMatrix();
        petalInst.setMatrixAt(i, petalDummy.matrix);
      }
      petalInst.instanceMatrix.needsUpdate = true;
    } else if (isRain) {
      const posArr = rainGeo.attributes.position.array;
      for (let i = 0; i < dropCount; i++) {
        const dy = rainSpeeds[i] * dt;
        const dx = dy * 0.22;
        posArr[i * 6]     -= dx;
        posArr[i * 6 + 1] -= dy;
        posArr[i * 6 + 3] -= dx;
        posArr[i * 6 + 4] -= dy;
        if (posArr[i * 6 + 1] < -0.2) {
          const rx = -2.9 + (Math.random() - 0.5) * 9.5 + 0.6;
          const ry = 6.5;
          const rz = -5.6 - Math.random() * 6.5;
          const len = 0.34 + Math.random() * 0.28;
          posArr[i * 6]     = rx;
          posArr[i * 6 + 1] = ry;
          posArr[i * 6 + 2] = rz;
          posArr[i * 6 + 3] = rx - 0.10;
          posArr[i * 6 + 4] = ry - len;
          posArr[i * 6 + 5] = rz;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;

      dropRedrawAcc += dt;
      if (dropRedrawAcc >= 0.05) {
        dropRedrawAcc = 0;
        dropCtx.clearRect(0, 0, 256, 192);
        for (const d of glassDrops) {
          d.y += d.vy * 0.05;
          d.x += Math.sin(d.y * 0.08) * 0.35;
          if (d.y > 194) { d.y = -4; d.x = Math.random() * 256; }
          dropCtx.strokeStyle = 'rgba(224, 242, 254, 0.24)';
          dropCtx.lineWidth = d.r * 0.65;
          dropCtx.beginPath(); dropCtx.moveTo(d.x, Math.max(0, d.y - 15)); dropCtx.lineTo(d.x, d.y); dropCtx.stroke();
          dropCtx.fillStyle = 'rgba(240, 249, 255, 0.74)';
          dropCtx.beginPath(); dropCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2); dropCtx.fill();
        }
        dropTex.needsUpdate = true;
      }

      const lCyc = t % 14.0;
      flashMat.opacity = (lCyc > 9.0 && lCyc < 9.18) ? 0.34 : (lCyc > 9.25 && lCyc < 9.36) ? 0.18 : 0;
    }
  });

  return {
    getWeather: () => currentWeather,
    getTimeOfDay: () => currentTimeOfDay,
    setBirdGroup
  };
}

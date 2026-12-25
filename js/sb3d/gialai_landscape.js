import * as THREE from 'three';
import {
  distanceOutsideCampus,
  sampleGiaLaiElevation,
  sampleHighlandRoadPoint,
  sampleHighlandRoadFrame,
  sampleRedDirtTrackPoint,
  distanceToHighlandRoad,
  distanceToRedDirtTrack,
  HIGHLAND_ROAD_WIDTH,
} from './gialai_terrain_math.js?v=83';
import { buildGiaLaiRoadLightsAndTraffic } from './gialai_traffic_lights.js?v=83';
import { buildGiaLaiTownStreet } from './town_street.js?v=88';

const GROUND_Y = -0.35;

// ================= GEOMETRY MERGE UTILITY =================

function mergeIndexedGeometries(geos) {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const idx = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (const g of geos) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const u = g.attributes.uv.array;
    pos.set(p, vOff * 3);
    norm.set(n, vOff * 3);
    uv.set(u, vOff * 2);
    if (g.index) {
      const gi = g.index.array;
      for (let k = 0; k < gi.length; k++) idx[iOff + k] = gi[k] + vOff;
      iOff += gi.length;
    } else {
      const vc = g.attributes.position.count;
      for (let k = 0; k < vc; k++) idx[iOff + k] = vOff + k;
      iOff += vc;
    }
    vOff += g.attributes.position.count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  return merged;
}

// ================= HIGH-DPI BOTANICAL ALPHA-CUTOUT TEXTURES =================

/**
 * High-DPI Alpha-Cutout Robusta Coffee Branch Frond Texture ("Cành Cà Phê Vối Gia Lai"):
 * Draws real horizontal woody twig with opposite pairs of glossy dark-emerald veined leaves
 * AND tight node clusters of ripe crimson-red & golden-orange coffee cherries!
 */
function makeBotanicalCoffeeBranchTexture(withBlossoms = false, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Rich glossy sunlit-emerald Robusta coffee leaf with wavy margin & bright lateral veins
  const drawCoffeeLeaf = (x, y, len, wid, angle, shadeIdx) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const palette = [
      ['#155d27', '#208b3a', '#38b051'],
      ['#1a7230', '#279e43', '#49c362'],
      ['#114b20', '#1b7a32', '#2f9e48'],
    ];
    const [darkC, midC, hiC] = palette[shadeIdx % palette.length];
    const grad = ctx.createLinearGradient(0, -wid, len, wid);
    grad.addColorStop(0, darkC);
    grad.addColorStop(0.55, midC);
    grad.addColorStop(1, hiC);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.25, -wid * 1.18, len * 0.72, -wid * 0.96, len, 0);
    ctx.bezierCurveTo(len * 0.72, wid * 0.96, len * 0.25, wid * 1.18, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlit midrib & lateral veins
    ctx.strokeStyle = 'rgba(220, 252, 231, 0.58)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(len * 0.92, 0);
    ctx.stroke();

    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(187, 247, 208, 0.42)';
    for (let v = 1; v <= 5; v++) {
      const vx = len * (v * 0.16);
      const vw = wid * (0.72 - Math.abs(v - 3) * 0.13);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.quadraticCurveTo(vx + 8, -vw * 0.6, vx + 16, -vw);
      ctx.moveTo(vx, 0);
      ctx.quadraticCurveTo(vx + 8, vw * 0.6, vx + 16, vw);
      ctx.stroke();
    }
    ctx.restore();
  };

  // 5 lush radiating woody plagiotropic Robusta coffee shoots filling the entire frond!
  const branches = [
    { x0: 256, y0: 476, x1: 62,  y1: 248, cpx: 136, cpy: 376 },
    { x0: 256, y0: 476, x1: 126, y1: 102, cpx: 172, cpy: 292 },
    { x0: 256, y0: 476, x1: 256, y1: 42,  cpx: 262, cpy: 256 },
    { x0: 256, y0: 476, x1: 386, y1: 102, cpx: 340, cpy: 292 },
    { x0: 256, y0: 476, x1: 450, y1: 248, cpx: 376, cpy: 376 },
  ];

  ctx.lineCap = 'round';
  branches.forEach((b) => {
    ctx.strokeStyle = '#6b4226';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(b.x0, b.y0);
    ctx.quadraticCurveTo(b.cpx, b.cpy, b.x1, b.y1);
    ctx.stroke();
  });

  // Dense opposite pairs of glossy leaves + big vivid red coffee cherry clusters!
  branches.forEach((b, bi) => {
    for (let s = 1; s <= 5; s++) {
      const t = s / 5.2;
      const omt = 1 - t;
      const nx = omt * omt * b.x0 + 2 * omt * t * b.cpx + t * t * b.x1;
      const ny = omt * omt * b.y0 + 2 * omt * t * b.cpy + t * t * b.y1;
      const dx = 2 * omt * (b.cpx - b.x0) + 2 * t * (b.x1 - b.cpx);
      const dy = 2 * omt * (b.cpy - b.y0) + 2 * t * (b.y1 - b.cpy);
      const baseAng = Math.atan2(dy, dx);
      const leafLen = (112 - s * 7) * (bi === 2 ? 1.06 : 0.94);
      const leafWid = leafLen * 0.39;

      drawCoffeeLeaf(nx, ny, leafLen, leafWid, baseAng - 0.80, s + bi);
      drawCoffeeLeaf(nx, ny, leafLen, leafWid, baseAng + 0.80, s + bi + 1);
      if (s === 5) {
        drawCoffeeLeaf(nx, ny, leafLen * 0.94, leafWid * 0.92, baseAng, bi);
      }

      // Bright glossy crimson-red Robusta coffee cherries clustered right along the branch nodes!
      if (s >= 1 && s <= 4) {
        for (let k = 0; k < 8; k++) {
          const ca = (k / 8) * Math.PI * 2 + s;
          const cr = 7 + (k % 3) * 5.5;
          const cx = nx + Math.cos(ca) * cr;
          const cy = ny + Math.sin(ca) * cr;
          const rad = 8.4 + (k % 2) * 1.8;
          const cg = ctx.createRadialGradient(cx - 2.5, cy - 2.5, 1.2, cx, cy, rad);
          if (k === 7) {
            cg.addColorStop(0, '#fde047');
            cg.addColorStop(0.5, '#f97316');
            cg.addColorStop(1, '#c2410c');
          } else {
            cg.addColorStop(0, '#fca5a5');
            cg.addColorStop(0.35, '#ef4444');
            cg.addColorStop(0.85, '#b91c1c');
            cg.addColorStop(1, '#7f1d1d');
          }
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Snowy white Gia Lai coffee star blossoms!
      if (withBlossoms && s >= 2 && s <= 4) {
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2 + s * 0.4;
          const bx = nx + Math.cos(pa) * 15;
          const by = ny + Math.sin(pa) * 15;
          ctx.fillStyle = '#ffffff';
          for (let pet = 0; pet < 5; pet++) {
            const pAng = (pet / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(bx + Math.cos(pAng) * 5.5, by + Math.sin(pAng) * 5.5, 6.2, 2.4, pAng, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * High-DPI Alpha-Cutout Tây Nguyên Three-Needle Pine Bough Texture ("Tán Thông Ba Lá Gia Lai"):
 * Feathery radiating tufts of fine slender pine needles on woody twigs (ZERO solid cartoon triangles!).
 */
function makeBotanicalPineBoughTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  let seed = 55109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.strokeStyle = '#6b3e22';
  ctx.lineCap = 'round';
  const twigs = [
    [256, 470, 256, 72, 13],
    [256, 378, 72, 232, 9],
    [256, 378, 440, 232, 9],
    [256, 268, 96, 132, 8],
    [256, 268, 416, 132, 8],
    [256, 168, 162, 74, 6],
    [256, 168, 350, 74, 6],
  ];
  twigs.forEach(([x0, y0, x1, y1, w]) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  });

  // Rich feathery multi-needle Tây Nguyên pine clusters (thick enough to survive alphaTest crisply!)
  const needlePalette = ['#144d2a', '#1b6336', '#237a43', '#2e9152', '#39a660', '#113f22'];
  const drawNeedleTuft = (cx, cy, radius, count) => {
    // Soft deep-pine core under the feathery needles so silhouette reads full & botanical
    ctx.fillStyle = 'rgba(20, 77, 42, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const len = radius * (0.62 + rand() * 0.50);
      ctx.strokeStyle = needlePalette[Math.floor(rand() * needlePalette.length)];
      ctx.lineWidth = 3.2 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
      ctx.stroke();
    }
  };

  twigs.forEach(([x0, y0, x1, y1]) => {
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t + (rand() - 0.5) * 16;
      const py = y0 + (y1 - y0) * t + (rand() - 0.5) * 16;
      drawNeedleTuft(px, py, 44 + rand() * 24, 32);
    }
  });

  ctx.fillStyle = '#784421';
  [[230, 274], [284, 240], [186, 190], [326, 194]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.ellipse(px, py, 8, 12, 0.35, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * High-DPI Alpha-Cutout Passion Fruit Vine Canopy Texture ("Lá Chanh Dây Gia Lai"):
 * Dense 3-lobed vibrant emerald passion-fruit vine leaves weaving across the galvanized trellis wires!
 */
function makePassionFruitCanopyTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Subtle galvanized trellis wire mesh underneath the climbing vines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 2;
  for (let p = 32; p < 512; p += 64) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }

  let seed = 91823;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Winding green passion-fruit vine runners
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 4;
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    const y0 = rand() * 512;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + (rand() - 0.5) * 140, 340, y0 + (rand() - 0.5) * 140, 512, rand() * 512);
    ctx.stroke();
  }

  // Dense lush clusters of characteristic 3-lobed emerald passion-fruit leaves + star flowers!
  const greens = ['#14532d', '#15803d', '#16a34a', '#22c55e', '#166534'];
  for (let i = 0; i < 480; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const sc = 14 + rand() * 15;
    const rot = rand() * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = greens[i % greens.length];
    [-0.72, 0, 0.72].forEach((a, li) => {
      const lLen = li === 1 ? sc * 1.18 : sc * 0.88;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * lLen * 0.55, Math.sin(a) * lLen * 0.55, lLen * 0.68, sc * 0.38, a, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
  // Delicate white-and-violet passion-fruit blossoms peeking through the vine roof!
  for (let f = 0; f < 18; f++) {
    const fx = rand() * 512;
    const fy = rand() * 512;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

// ================= CUSTOM BOTANICAL MULTI-FROND GEOMETRIES =================

/**
 * Computes smooth outward-and-upward blended foliage normals so multi-frond
 * botanical cards shade like cohesive sun-dappled 3D shrubs/crowns with ZERO harsh black seams!
 */
function applyBotanicalCanopyNormals(geo, centerY) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), (pos.getY(i) - centerY) * 0.65 + 0.85, pos.getZ(i)).normalize();
    norm.setXYZ(i, v.x, v.y, v.z);
  }
  norm.needsUpdate = true;
}

/**
 * Lush bushy 4-tier Gia Lai Robusta Coffee Tree canopy geometry (18 overlapping
 * horizontally-splayed & drooping cherry-laden branch cards — unmistakable real coffee shrub!).
 */
function createBotanicalCoffeeBushGeometry() {
  const parts = [];
  const tiers = [
    { y: 0.34, count: 6, r: 0.24, w: 1.32, h: 1.18, tilt: 1.28 }, // Wide lush lower skirt
    { y: 0.78, count: 5, r: 0.20, w: 1.22, h: 1.12, tilt: 1.06 }, // Full mid-lower cherry tier
    { y: 1.20, count: 4, r: 0.14, w: 1.02, h: 0.96, tilt: 0.80 }, // Upper spreading branches
    { y: 1.54, count: 3, r: 0.06, w: 0.76, h: 0.74, tilt: 0.44 }, // Sunlit rounded top shoots
  ];
  tiers.forEach((tier, ti) => {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + ti * 0.58;
      const g = new THREE.PlaneGeometry(tier.w, tier.h, 2, 2);
      const p = g.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const vx = p.getX(v);
        const vy = p.getY(v) + tier.h * 0.42;
        const droop = -0.22 * ((vy / tier.h) ** 2) - 0.12 * ((vx / (tier.w * 0.5)) ** 2);
        p.setXYZ(v, vx, vy, droop);
      }
      g.rotateX(tier.tilt);
      g.rotateY(ang);
      g.translate(Math.sin(ang) * tier.r, tier.y, Math.cos(ang) * tier.r);
      g.computeVertexNormals();
      parts.push(g);
    }
  });
  const merged = mergeIndexedGeometries(parts);
  applyBotanicalCanopyNormals(merged, 0.95);
  return merged;
}

/**
 * Authentic Tây Nguyên Three-Needle Pine ("Thông Ba Lá") umbrella canopy geometry:
 * 22 layered feathery horizontal/drooping pine boughs across 5 natural tiers!
 */
function createBotanicalPineCrownGeometry() {
  const parts = [];
  const tiers = [
    { y: 2.65, count: 5, r: 0.46, w: 2.55, h: 2.15, tilt: 1.24 },
    { y: 3.45, count: 5, r: 0.38, w: 2.38, h: 2.02, tilt: 1.12 },
    { y: 4.22, count: 5, r: 0.28, w: 2.05, h: 1.82, tilt: 0.98 },
    { y: 4.92, count: 4, r: 0.16, w: 1.65, h: 1.52, tilt: 0.78 },
    { y: 5.48, count: 3, r: 0.06, w: 1.24, h: 1.18, tilt: 0.46 },
  ];
  tiers.forEach((tier, ti) => {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + ti * 0.74;
      const g = new THREE.PlaneGeometry(tier.w, tier.h, 2, 2);
      const p = g.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const vx = p.getX(v);
        const vy = p.getY(v) + tier.h * 0.36;
        const arch = -0.26 * ((vy / tier.h) ** 2) - 0.10 * ((vx / (tier.w * 0.5)) ** 2);
        p.setXYZ(v, vx, vy, arch);
      }
      g.rotateX(tier.tilt);
      g.rotateY(ang);
      g.translate(Math.sin(ang) * tier.r, tier.y, Math.cos(ang) * tier.r);
      g.computeVertexNormals();
      parts.push(g);
    }
  });
  const merged = mergeIndexedGeometries(parts);
  applyBotanicalCanopyNormals(merged, 4.1);
  return merged;
}

// ================= TERRAIN, ROAD & SIGNBOARD TEXTURES =================

function makeHighlandTerrainDetailTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 31337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 8 + rand() * 26;
    const shade = Math.floor(208 + rand() * 44);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.24)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = rand() > 0.5 ? 255 : 178;
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.16)`;
    ctx.fillRect(x, y, 2, 4 + rand() * 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 14);
  tex.anisotropy = maxAniso;
  return tex;
}

function makeHighlandAsphaltTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9f4a2a';
  ctx.fillRect(0, 0, 512, 512);

  const g = ctx.createLinearGradient(34, 0, 478, 0);
  g.addColorStop(0.0, '#4b5563');
  g.addColorStop(0.10, '#374151');
  g.addColorStop(0.5, '#3f4856');
  g.addColorStop(0.90, '#374151');
  g.addColorStop(1.0, '#4b5563');
  ctx.fillStyle = g;
  ctx.fillRect(34, 0, 444, 512);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    if (x < 38 || x > 474) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 52, 24, 0.45)' : 'rgba(196, 102, 62, 0.35)';
    } else {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.12)';
    }
    ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
  }

  // Crisp outer white shoulder edge lines framing two spacious lanes!
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  ctx.fillRect(48, 0, 9, 512);
  ctx.fillRect(455, 0, 9, 512);

  // Dashed yellow centerline dividing the two lanes clearly
  ctx.fillStyle = '#facc15';
  for (let y = 16; y < 512; y += 96) {
    ctx.fillRect(250, y, 12, 54);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.anisotropy = maxAniso;
  return tex;
}

function makeRedBasaltTrackTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.0, '#6a7a36');
  g.addColorStop(0.14, '#a64d2b');
  g.addColorStop(0.32, '#8c3d20');
  g.addColorStop(0.50, '#b85a34');
  g.addColorStop(0.68, '#8c3d20');
  g.addColorStop(0.86, '#a64d2b');
  g.addColorStop(1.0, '#6a7a36');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  let seed = 4451;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 34, 14, 0.35)' : 'rgba(217, 125, 78, 0.25)';
    ctx.fillRect(16 + rand() * 224, rand() * 512, 3 + rand() * 4, 3 + rand() * 5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

function makeRusticSignTexture(title, line2, line3, bgTop, bgBot, borderCol, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 240;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 240);
  bg.addColorStop(0, bgTop);
  bg.addColorStop(1, bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 240);

  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 744, 216);

  ctx.fillStyle = '#fef3c7';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 384, 84);

  ctx.fillStyle = '#fde047';
  ctx.font = '800 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(line2, 384, 148);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(line3, 384, 196);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeMilestoneTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 192, 256);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 192, 68);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QL14C', 96, 44);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 30px sans-serif';
  ctx.fillText('IA GRAI', 96, 122);
  ctx.font = '800 26px sans-serif';
  ctx.fillText('GIA LAI', 96, 166);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 32px sans-serif';
  ctx.fillText('4 KM', 96, 218);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeCoffeeTarpTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(18, 18, 220, 220);

  let seed = 6213;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const cherryColors = ['#b91c1c', '#dc2626', '#991b1b', '#7c2d12', '#5c240e', '#ef4444'];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = cherryColors[i % cherryColors.length];
    ctx.beginPath();
    ctx.arc(22 + rand() * 212, 22 + rand() * 212, 2.5 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// ================= RIBBON ROAD BUILDER =================

/**
 * Builds the main Gia Lai asphalt highway using the exact authoritative `sampleHighlandRoadFrame`
 * (flat level cross-section deck + earthen shoulder skirts down into the hillside so ZERO
 * terrain bumps poke through and EVERY vehicle tire sits 100% flush ON TOP of the asphalt!).
 */
function buildLevelHighlandHighway(steps, mat, skirtMat) {
  const deckPos = [];
  const deckUvs = [];
  const deckIdx = [];
  const skirtPos = [];
  const skirtIdx = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const f = sampleHighlandRoadFrame(t, GROUND_Y, HIGHLAND_ROAD_WIDTH);

    deckPos.push(f.lx, f.deckY, f.lz, f.rxp, f.deckY, f.rzp);
    deckUvs.push(0, t, 1, t);

    // Terrain-anchored shoulder embankment skirts: outer edge sinks cleanly BELOW actual terrain
    // at every single station so it is 100% impossible to float or expose gaps underneath!
    const outLx = f.lx - f.rx * 0.58;
    const outLz = f.lz - f.rz * 0.58;
    const outRx = f.rxp + f.rx * 0.58;
    const outRz = f.rzp + f.rz * 0.58;
    const botLy = Math.min(f.deckY - 0.28, GROUND_Y + sampleGiaLaiElevation(outLx, outLz) - 0.42);
    const botRy = Math.min(f.deckY - 0.28, GROUND_Y + sampleGiaLaiElevation(outRx, outRz) - 0.42);

    skirtPos.push(
      f.lx, f.deckY - 0.005, f.lz,
      outLx, botLy, outLz,
      f.rxp, f.deckY - 0.005, f.rzp,
      outRx, botRy, outRz
    );

    if (i < steps) {
      const b = i * 2;
      deckIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      const sb = i * 4;
      // Left embankment
      skirtIdx.push(sb, sb + 4, sb + 1, sb + 1, sb + 4, sb + 5);
      // Right embankment
      skirtIdx.push(sb + 2, sb + 3, sb + 6, sb + 3, sb + 7, sb + 6);
    }
  }

  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3));
  deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(deckUvs, 2));
  deckGeo.setIndex(deckIdx);
  deckGeo.computeVertexNormals();

  const skirtGeo = new THREE.BufferGeometry();
  skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPos, 3));
  skirtGeo.setIndex(skirtIdx);
  skirtGeo.computeVertexNormals();

  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(skirtGeo, skirtMat), new THREE.Mesh(deckGeo, mat));
  return grp;
}

function buildTerrainRibbonRoad(sampleFn, width, steps, yOffset, mat) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = sampleFn(t);
    const pPrev = sampleFn(Math.max(0, t - 0.01));
    const pNext = sampleFn(Math.min(1, t + 0.01));
    let tx = pNext.x - pPrev.x;
    let tz = pNext.z - pPrev.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    const rx = -tz;
    const rz = tx;

    const lx = p.x - rx * (width * 0.5);
    const lz = p.z - rz * (width * 0.5);
    const rxp = p.x + rx * (width * 0.5);
    const rzp = p.z + rz * (width * 0.5);

    // Follow the hillside contour smoothly per edge so narrow red-dirt track hugs the slope without hovering!
    const yL = GROUND_Y + sampleGiaLaiElevation(lx, lz) + yOffset;
    const yR = GROUND_Y + sampleGiaLaiElevation(rxp, rzp) + yOffset;

    positions.push(lx, yL, lz, rxp, yR, rzp);
    uvs.push(0, t, 1, t);

    if (i < steps) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// ================= PASSION FRUIT TRELLIS FARM ("DÀN CHANH DÂY GIA LAI") =================

function buildPassionFruitTrellisFarm(parentGroup, stage, maxAniso) {
  const pfGroup = new THREE.Group();
  parentGroup.add(pfGroup);

  // Placed clearly on the scenic rolling northern-east highland slope behind the winding highway!
  // Spans x ∈ [5.0 .. 18.0], z ∈ [-33.5 .. -26.5] (clearly visible from BOTH Sports/Pool and Coffee Hills views!)
  const cols = 5; // 5 columns along X -> 4 spans
  const rows = 4; // 4 rows along Z -> 3 spans
  const xStart = 5.6;
  const xStep = 3.0;
  const zStart = -26.4;
  const zStep = -2.6;
  const trellisH = 1.95;

  const postMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.84, fog: false });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, fog: false });
  const vineStemMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85, fog: false });

  const postCoords = [];
  for (let r = 0; r < rows; r++) {
    const rowArr = [];
    for (let c = 0; c < cols; c++) {
      const px = xStart + c * xStep;
      const pz = zStart + r * zStep;
      const py = GROUND_Y + sampleGiaLaiElevation(px, pz);
      rowArr.push({ x: px, y: py, z: pz });

      // Deep-anchored concrete agricultural trellis post (buried 0.65m into slope so zero floating!)
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, trellisH + 0.65, 0.14), postMat);
      post.position.set(px, py + (trellisH - 0.65) * 0.5, pz);
      pfGroup.add(post);

      // Climbing passion-fruit vine wrapping around the concrete post up to the canopy!
      const climbCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(px + 0.08, py + 0.05, pz),
        new THREE.Vector3(px, py + trellisH * 0.35, pz + 0.10),
        new THREE.Vector3(px - 0.09, py + trellisH * 0.68, pz),
        new THREE.Vector3(px, py + trellisH, pz - 0.08),
      ]);
      pfGroup.add(new THREE.Mesh(new THREE.TubeGeometry(climbCurve, 10, 0.032, 5, false), vineStemMat));
    }
    postCoords.push(rowArr);
  }

  // Timber perimeter beams & lush draping side vine curtains along front/right edges of pergola
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86, fog: false });
  const curtainLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.72, fog: false });
  for (let c = 0; c < cols - 1; c++) {
    for (const rIdx of [0, rows - 1]) {
      const a = postCoords[rIdx][c];
      const b = postCoords[rIdx][c + 1];
      const pA = new THREE.Vector3(a.x, a.y + trellisH, a.z);
      const pB = new THREE.Vector3(b.x, b.y + trellisH, b.z);
      pfGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pA, pB), 2, 0.055, 6, false), beamMat));
      // Draping vine tendrils hanging along front eave
      if (rIdx === 0) {
        for (let k = 1; k <= 3; k++) {
          const f = k / 4;
          const vx = a.x + (b.x - a.x) * f;
          const vz = a.z + (b.z - a.z) * f;
          const vy = (a.y + (b.y - a.y) * f) + trellisH;
          const tendril = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 6), curtainLeafMat);
          tendril.rotation.x = Math.PI;
          tendril.position.set(vx, vy - 0.24, vz + 0.08);
          pfGroup.add(tendril);
        }
      }
    }
  }

  // Overhead galvanized wire grid + contoured lush 3-lobed passion fruit vine canopy roof!
  const canopyTex = makePassionFruitCanopyTexture(maxAniso);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: canopyTex,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    roughness: 0.68,
    fog: false,
  });

  // Build contoured canopy grid following the sloping hillside cleanly at y = ground + trellisH!
  const cW = (cols - 1) * xStep + 0.5;
  const cD = (rows - 1) * Math.abs(zStep) + 0.5;
  const cGeo = new THREE.PlaneGeometry(cW, cD, 16, 12);
  cGeo.rotateX(-Math.PI / 2);
  const cPos = cGeo.attributes.position;
  const cxMid = xStart + ((cols - 1) * xStep) * 0.5;
  const czMid = zStart + ((rows - 1) * zStep) * 0.5;
  for (let i = 0; i < cPos.count; i++) {
    const wx = cPos.getX(i) + cxMid;
    const wz = cPos.getZ(i) + czMid;
    const sag = Math.sin(wx * 1.1) * Math.cos(wz * 1.2) * 0.08;
    const wy = GROUND_Y + sampleGiaLaiElevation(wx, wz) + trellisH + sag;
    cPos.setXYZ(i, wx, wy, wz);
  }
  cGeo.computeVertexNormals();
  const canopyMesh = new THREE.Mesh(cGeo, canopyMat);
  pfGroup.add(canopyMesh);

  // Horizontal tension wires connecting post tops along X and Z
  for (let r = 0; r < rows; r++) {
    const pts = postCoords[r].map((p) => new THREE.Vector3(p.x, p.y + trellisH, p.z));
    pfGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.015, 4, false), wireMat));
  }
  for (let c = 0; c < cols; c++) {
    const pts = postCoords.map((row) => new THREE.Vector3(row[c].x, row[c].y + trellisH, row[c].z));
    pfGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.015, 4, false), wireMat));
  }

  // Hanging Glossy Deep-Purple & Burgundy Passion Fruits ("Quả chanh dây tím rủ dưới dàn")!
  let seed = 40411;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const fruitCount = 84;
  const fruitInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.145, 9, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.20, metalness: 0.14, fog: false }),
    fruitCount
  );
  const dummy = new THREE.Object3D();
  const fCol = new THREE.Color();
  for (let i = 0; i < fruitCount; i++) {
    const fx = xStart + 0.35 + rand() * ((cols - 1) * xStep - 0.7);
    const fz = zStart - 0.35 + rand() * ((rows - 1) * zStep + 0.7);
    const fy = GROUND_Y + sampleGiaLaiElevation(fx, fz) + trellisH - 0.22 - rand() * 0.22;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, rand() * 6.28, 0);
    dummy.scale.set(0.92, 1.18, 0.92);
    dummy.updateMatrix();
    fruitInst.setMatrixAt(i, dummy.matrix);
    // Authentic Gia Lai glossy deep-purple & wine-burgundy passion fruits (+ occasional green unripe)
    fCol.setHex(i % 7 === 0 ? 0x65a30d : i % 2 === 0 ? 0x7e22ce : 0x9f1239);
    fruitInst.setColorAt(i, fCol);
  }
  fruitInst.instanceMatrix.needsUpdate = true;
  fruitInst.instanceColor.needsUpdate = true;
  fruitInst.computeBoundingSphere();
  fruitInst.frustumCulled = false;
  pfGroup.add(fruitInst);

  // Farm signboard at the front-right edge of the passion fruit pergola
  const sX = xStart + (cols - 1) * xStep + 0.4;
  const sZ = zStart + 0.5;
  const sY = GROUND_Y + sampleGiaLaiElevation(sX, sZ);
  const signG = new THREE.Group();
  signG.position.set(sX, sY, sZ);
  signG.rotation.y = 0.28;
  const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.88, fog: false });
  [-0.95, 0.95].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.9, 7), postWoodMat);
    leg.position.set(px, 0.95, 0);
    signG.add(leg);
  });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.74, 0.09),
    new THREE.MeshBasicMaterial({
      map: makeRusticSignTexture(
        '🟣 DÀN CHANH DÂY IA GRAI',
        'ĐẶC SẢN CAO NGUYÊN GIA LAI',
        'TRÁI TÍM CHÍN MỌNG · DÀN LEO CÔNG NGHỆ CAO',
        '#581c87',
        '#3b0764',
        '#e879f9',
        maxAniso
      ),
      fog: false,
    })
  );
  signBoard.position.set(0, 1.56, 0);
  signG.add(signBoard);
  pfGroup.add(signG);

  if (stage.registerDeskClick) {
    stage.registerDeskClick(signG, () => {
      if (window.superbookShowToast) {
        window.superbookShowToast('🟣 Dàn Chanh Dây Ia Grai – Gia Lai! Những chùm chanh dây tím chín mọng rủ dưới giàn xanh mát!');
      }
    });
  }
}

// ================= MAIN GIA LAI HIGHLAND WORLD BUILDER =================

export function buildGiaLaiHighlands(outdoorGroup, stage, maxAniso = 8) {
  const highlandGroup = new THREE.Group();
  outdoorGroup.add(highlandGroup);

  // ---------- 1. SCULPTED 3D GIA LAI BASALT HILLS TERRAIN (High-Res Graded Embankment Mesh) ----------
  const terrainW = 120;
  const terrainD = 106;
  const segX = 116;
  const segZ = 104;
  const centerX = 4.0;
  const centerZ = -22.0;

  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  const colCampusGrass = new THREE.Color(0x3f914b);
  const colBasaltRed = new THREE.Color(0x9e4b2c);
  const colCoffeeSlope = new THREE.Color(0x4b7738);
  const colHighlandForest = new THREE.Color(0x2c6443);
  const colFarRidge = new THREE.Color(0x46796d);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const wx = posAttr.getX(i) + centerX;
    const wz = posAttr.getZ(i) + centerZ;
    const elev = sampleGiaLaiElevation(wx, wz);
    posAttr.setXYZ(i, wx, GROUND_Y + elev, wz);

    const dOut = distanceOutsideCampus(wx, wz);
    const dRoad = distanceToHighlandRoad(wx, wz);
    const dDirt = distanceToRedDirtTrack(wx, wz);

    if (dOut <= 0.15) {
      tmpCol.copy(colCampusGrass);
    } else {
      const forestMix = Math.min(1, elev / 5.5);
      tmpCol.copy(colCoffeeSlope).lerp(colHighlandForest, forestMix);
      if (elev > 5.0) {
        tmpCol.lerp(colFarRidge, Math.min(0.85, (elev - 5.0) / 7.5));
      }

      const inCoffeeZone =
        (wx > 18.8 && wx < 36.5 && wz < -5.8 && wz > -26.5) ||
        (wx > -12.0 && wx < 18.5 && wz < -23.5 && wz > -35.0) ||
        (wx < -13.0 && wx > -26.5 && wz < -9.0 && wz > -26.0);

      let redMix = 0;
      if (dRoad < 3.4) redMix = Math.max(redMix, (1 - dRoad / 3.4) * 0.78);
      if (dDirt < 2.8) redMix = Math.max(redMix, (1 - dDirt / 2.8) * 0.88);
      if (inCoffeeZone) {
        const furrow = 0.5 + 0.5 * Math.sin(wx * 1.4 + wz * 0.45);
        redMix = Math.max(redMix, 0.34 + furrow * 0.30);
      }
      if (redMix > 0) {
        tmpCol.lerp(colBasaltRed, Math.min(0.86, redMix));
      }
      if (dOut < 2.0) {
        tmpCol.lerp(colCampusGrass, 1 - dOut / 2.0);
      }
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeHighlandTerrainDetailTexture(maxAniso),
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    fog: false,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  highlandGroup.add(terrainMesh);

  // ---------- 2. 360° DISTANT TÂY NGUYÊN MOUNTAIN RANGE SILHOUETTE RING ----------
  const ridgeSegs = 96;
  const ridgeGeo = new THREE.CylinderGeometry(52, 55, 16, ridgeSegs, 1, true);
  const rPos = ridgeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const py = rPos.getY(i);
    if (py > 0) {
      const ang = Math.atan2(rPos.getZ(i), rPos.getX(i));
      const peakH =
        4.2 +
        Math.sin(ang * 4.0 + 0.6) * 2.4 +
        Math.cos(ang * 7.0 - 1.1) * 1.6 +
        Math.sin(ang * 13.0 + 0.2) * 0.85;
      rPos.setY(i, peakH);
    } else {
      rPos.setY(i, -4.5);
    }
  }
  ridgeGeo.computeVertexNormals();
  const ridgeMat = new THREE.MeshBasicMaterial({
    color: 0x5f8f85,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.72,
    fog: false,
  });
  const mountainRing = new THREE.Mesh(ridgeGeo, ridgeMat);
  mountainRing.position.set(4.0, 2.2, -16.0);
  highlandGroup.add(mountainRing);

  // ---------- 3. WINDING GIA LAI HIGHLAND ASPHALT ROAD & RED-DIRT PLANTATION TRACK ----------
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeHighlandAsphaltTexture(maxAniso),
    roughness: 0.86,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    fog: false,
  });
  const roadSkirtMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.94, side: THREE.DoubleSide, fog: false });
  const highlandRoad = buildLevelHighlandHighway(96, asphaltMat, roadSkirtMat);
  highlandGroup.add(highlandRoad);

  const redTrackMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeRedBasaltTrackTexture(maxAniso),
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    fog: false,
  });
  const redDirtTrack = buildTerrainRibbonRoad(sampleRedDirtTrackPoint, 1.85, 36, 0.08, redTrackMat);
  highlandGroup.add(redDirtTrack);

  // QL14C Ia Grai Kilometer Milestone seated cleanly outside the wider 4.4m highway shoulder
  const mileFrame = sampleHighlandRoadFrame(0.24, GROUND_Y);
  const mileX = mileFrame.x - mileFrame.rx * 2.68;
  const mileZ = mileFrame.z - mileFrame.rz * 2.68;
  const mileY = GROUND_Y + sampleGiaLaiElevation(mileX, mileZ);
  const milestone = new THREE.Group();
  milestone.position.set(mileX, mileY, mileZ);
  milestone.rotation.y = -0.75;
  const mileBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.72, 0.18),
    new THREE.MeshStandardMaterial({ map: makeMilestoneTexture(maxAniso), roughness: 0.72, fog: false })
  );
  mileBody.position.y = 0.36;
  const mileCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.18, 12, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65, fog: false })
  );
  mileCap.rotation.z = Math.PI / 2;
  mileCap.rotation.y = Math.PI / 2;
  mileCap.position.y = 0.72;
  milestone.add(mileBody, mileCap);
  highlandGroup.add(milestone);

  // ---------- 3A. SCHOOL ZONE SAFETY ON QL14C: ZEBRA CROSSING, SPEED BUMPS & WARNING SIGNS ----------
  {
    const gateFrame = sampleHighlandRoadFrame(0.145, GROUND_Y);
    const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, fog: false });
    const zebraGrp = new THREE.Group();
    zebraGrp.position.set(gateFrame.x, gateFrame.deckY + 0.018, gateFrame.z);
    zebraGrp.rotation.y = Math.atan2(gateFrame.tx, gateFrame.tz);
    for (let s = -3; s <= 3; s++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.35), zebraMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(s * 0.56, 0, 0);
      zebraGrp.add(stripe);
    }
    highlandGroup.add(zebraGrp);

    // Yellow-black speed bumps & triangular "Trường học / Học sinh qua đường" warning signs on both approaches
    const bumpYelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55, fog: false });
    const bumpBlkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, fog: false });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.45, roughness: 0.4, fog: false });

    const signCanvas = document.createElement('canvas');
    signCanvas.width = 128; signCanvas.height = 128;
    const sctx = signCanvas.getContext('2d');
    sctx.fillStyle = '#facc15';
    sctx.beginPath(); sctx.moveTo(64, 10); sctx.lineTo(118, 114); sctx.lineTo(10, 114); sctx.closePath(); sctx.fill();
    sctx.strokeStyle = '#dc2626'; sctx.lineWidth = 10; sctx.stroke();
    sctx.fillStyle = '#0f172a';
    sctx.beginPath(); sctx.arc(54, 58, 7, 0, Math.PI * 2); sctx.arc(74, 62, 6, 0, Math.PI * 2); sctx.fill();
    sctx.fillRect(49, 68, 10, 26); sctx.fillRect(69, 71, 9, 23);
    const schoolSignTex = new THREE.CanvasTexture(signCanvas);
    schoolSignTex.colorSpace = THREE.SRGBColorSpace;
    const schoolSignMat = new THREE.MeshBasicMaterial({ map: schoolSignTex, transparent: true, side: THREE.DoubleSide, fog: false });

    for (const uApproach of [0.088, 0.205]) {
      const af = sampleHighlandRoadFrame(uApproach, GROUND_Y);
      const bumpG = new THREE.Group();
      bumpG.position.set(af.x, af.deckY + 0.025, af.z);
      bumpG.rotation.y = Math.atan2(af.tx, af.tz);
      for (let b = -4; b <= 4; b++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.05, 0.22),
          Math.abs(b) % 2 === 0 ? bumpYelMat : bumpBlkMat
        );
        seg.position.x = b * 0.45;
        bumpG.add(seg);
      }
      highlandGroup.add(bumpG);

      // Triangular warning sign on road shoulder
      const sx = af.x - af.rx * 2.42;
      const sz = af.z - af.rz * 2.42;
      const sy = af.deckY;
      const sg = new THREE.Group();
      sg.position.set(sx, sy, sz);
      sg.rotation.y = Math.atan2(af.tx, af.tz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 2.25, 8), poleMat);
      pole.position.y = 0.85;
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), schoolSignMat);
      plate.position.set(0, 1.98, 0);
      sg.add(pole, plate);
      highlandGroup.add(sg);
    }
  }

  // ---------- 3B. AUTO-LIT ROADSIDE STREETLIGHTS & MOVING MOTORBIKES / CARS / TRUCKS / CONG NONG ----------
  const trafficAndLights = buildGiaLaiRoadLightsAndTraffic(highlandGroup);

  // ---------- 3C. GIA LAI TOWN STREET: SHOPHOUSES, PHO KHO, BANH MI, CAFE & BOOKSTORE ----------
  const townStreet = buildGiaLaiTownStreet(highlandGroup, stage, maxAniso);

  // ---------- 4. BOTANICAL MULTI-FROND ROBUSTA COFFEE PLANTATIONS ("VƯỜN CÀ PHÊ THẬT") ----------
  const coffeePlacements = [];
  let seed = 20261;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const tryAddCoffee = (x, z) => {
    if (distanceOutsideCampus(x, z) < 1.8) return;
    if (distanceToHighlandRoad(x, z) < 3.05) return;
    if (distanceToRedDirtTrack(x, z) < 1.70) return;
    // Keep roadside town street + residential villa neighborhood clear of coffee bushes!
    if (x > 20.6 && x < 31.6 && z > -23.0 && z < -3.6) return;
    if (Math.hypot(x - 32.4, z + 13.6) < 2.8) return; // Harvest vignette clearance
    // Leave clean zone for the distant Passion Fruit Trellis Farm (x ∈ [4.8..19.2], z ∈ [-35..-25.2])
    if (x > 4.6 && x < 19.2 && z < -25.0 && z > -35.2) return;
    const elev = sampleGiaLaiElevation(x, z);
    coffeePlacements.push({
      x,
      y: GROUND_Y + elev,
      z,
      scale: 0.88 + rand() * 0.28,
      rotY: rand() * Math.PI * 2,
      shade: rand(),
      bloom: rand() > 0.68,
    });
  };

  // Zone A: Hero Right-Side Gia Lai Coffee Hillside
  for (let rx = 20.5; rx <= 35.5; rx += 1.95) {
    for (let rz = -7.4; rz >= -25.0; rz -= 1.95) {
      const jx = rx + (rand() - 0.5) * 0.30;
      const jz = rz + Math.sin(rx * 0.24) * 0.45 + (rand() - 0.5) * 0.30;
      tryAddCoffee(jx, jz);
    }
  }
  // Zone B: Northern-West Coffee Terrace behind the highway (beside the passion fruit trellis!)
  for (let rx = -10.5; rx <= 3.8; rx += 2.15) {
    for (let rz = -25.4; rz >= -33.6; rz -= 2.1) {
      tryAddCoffee(rx + (rand() - 0.5) * 0.32, rz + (rand() - 0.5) * 0.32);
    }
  }
  // Zone C: Western Coffee Slope
  for (let rx = -14.2; rx >= -24.0; rx -= 2.2) {
    for (let rz = -10.5; rz >= -24.0; rz -= 2.15) {
      tryAddCoffee(rx + (rand() - 0.5) * 0.3, rz + (rand() - 0.5) * 0.3);
    }
  }

  const N = coffeePlacements.length;
  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();

  // Slender buried woody root trunk (plunged -0.55m underground so steep 35° slopes NEVER show a chunky floating pot!)
  const coffeeTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.045, 0.088, 1.85, 7),
    new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.92, fog: false }),
    N
  );
  // Lush volumetric 3D dark-emerald foliage core inside every coffee bush so hillsides look rich & full from every angle!
  const coffeeCoreInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.56, 1),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78, fog: false }),
    N
  );

  // Authentic botanical multi-frond Robusta coffee bushes with subtle sunlit leaf subsurface glow!
  const coffeeBushGeo = createBotanicalCoffeeBushGeometry();
  const coffeeFruitMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeBotanicalCoffeeBranchTexture(false, maxAniso),
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    roughness: 0.46,
    metalness: 0.04,
    emissive: 0x0d3317,
    emissiveIntensity: 0.24,
    fog: false,
  });
  const coffeeBloomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeBotanicalCoffeeBranchTexture(true, maxAniso),
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    roughness: 0.44,
    metalness: 0.04,
    emissive: 0x0d3317,
    emissiveIntensity: 0.24,
    fog: false,
  });

  const fruitItems = coffeePlacements.filter((p) => !p.bloom);
  const bloomItems = coffeePlacements.filter((p) => p.bloom);
  const coffeeFruitInst = new THREE.InstancedMesh(coffeeBushGeo, coffeeFruitMat, Math.max(1, fruitItems.length));
  const coffeeBloomInst = new THREE.InstancedMesh(coffeeBushGeo, coffeeBloomMat, Math.max(1, bloomItems.length));

  for (let i = 0; i < N; i++) {
    const p = coffeePlacements[i];
    const s = p.scale;
    dummy.position.set(p.x, p.y + 0.16 * s, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    coffeeTrunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 0.82 * s, p.z);
    dummy.rotation.set(0.1 * (p.shade - 0.5), p.rotY, 0.1 * (0.5 - p.shade));
    dummy.scale.set(s * 1.08, s * 0.84, s * 1.08);
    dummy.updateMatrix();
    coffeeCoreInst.setMatrixAt(i, dummy.matrix);
    cColor.setHSL(0.35, 0.56, 0.20 + p.shade * 0.10);
    coffeeCoreInst.setColorAt(i, cColor);
  }

  fruitItems.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    coffeeFruitInst.setMatrixAt(idx, dummy.matrix);
    cColor.setHSL(0.32, 0.08, 0.90 + p.shade * 0.14);
    coffeeFruitInst.setColorAt(idx, cColor);
  });

  bloomItems.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    coffeeBloomInst.setMatrixAt(idx, dummy.matrix);
    cColor.setHSL(0.32, 0.06, 0.92 + p.shade * 0.12);
    coffeeBloomInst.setColorAt(idx, cColor);
  });

  [coffeeTrunkInst, coffeeCoreInst, coffeeFruitInst, coffeeBloomInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.frustumCulled = false;
    highlandGroup.add(inst);
  });

  // ---------- 4B. DISTANT PASSION FRUIT TRELLIS FARM ("DÀN CHANH DÂY GIA LAI") ----------
  buildPassionFruitTrellisFarm(highlandGroup, stage, maxAniso);

  // ---------- 5. BOTANICAL TÂY NGUYÊN THREE-NEEDLE PINE TREES ("THÔNG BA LÁ GIA LAI") ----------
  const pineCoords = [];
  const pineRegions = [
    [-22, -32], [-17, -34], [-11, -35], [-4, -36], [2, -37], [8, -37], [14, -36], [20, -35], [26, -33], [33, -30],
    [-25, -26], [-21, -28], [-15, -30], [23, -28], [29, -27], [36, -24], [38, -18], [39, -12], [37, -7],
    // Tall shade pines rising gracefully along the upper coffee ridges (never blocking close foreground!)
    [26.8, -10.8], [30.8, -12.6], [25.6, -20.8], [31.5, -21.8], [34.5, -16.2],
    [1.8, -31.8], [-5.8, -29.4], [-17.5, -16.8], [-21.5, -20.4], [20.2, -25.4],
  ];
  pineRegions.forEach(([px, pz]) => {
    if (distanceToHighlandRoad(px, pz) < 3.05) return;
    if (px > 4.6 && px < 19.2 && pz < -25.0 && pz > -35.2) return; // Keep passion fruit pergola clear
    pineCoords.push({
      x: px,
      y: GROUND_Y + sampleGiaLaiElevation(px, pz),
      z: pz,
      s: 0.88 + rand() * 0.44,
      rot: rand() * Math.PI * 2,
      shade: rand(),
    });
  });

  const P = pineCoords.length;
  // Tall slender reddish-brown furrowed Pinus kesiya trunks deeply rooted (-0.45m) into slopes
  const pineTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.085, 0.20, 5.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x6e3f24, roughness: 0.92, fog: false }),
    P
  );
  const pineCrownGeo = createBotanicalPineCrownGeometry();
  const pineCrownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeBotanicalPineBoughTexture(maxAniso),
    alphaTest: 0.30,
    side: THREE.DoubleSide,
    roughness: 0.68,
    emissive: 0x0a2614,
    emissiveIntensity: 0.22,
    fog: false,
  });
  const pineCrownInst = new THREE.InstancedMesh(pineCrownGeo, pineCrownMat, P);

  for (let i = 0; i < P; i++) {
    const p = pineCoords[i];
    dummy.position.set(p.x, p.y + 2.35 * p.s, p.z);
    dummy.rotation.set((p.shade - 0.5) * 0.05, p.rot, (0.5 - p.shade) * 0.04);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    pineTrunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    pineCrownInst.setMatrixAt(i, dummy.matrix);
    cColor.setHSL(0.36, 0.08, 0.88 + p.shade * 0.16);
    pineCrownInst.setColorAt(i, cColor);
  }
  pineTrunkInst.instanceMatrix.needsUpdate = true;
  pineCrownInst.instanceMatrix.needsUpdate = true;
  pineCrownInst.instanceColor.needsUpdate = true;
  pineTrunkInst.computeBoundingSphere();
  pineCrownInst.computeBoundingSphere();
  pineTrunkInst.frustumCulled = false;
  pineCrownInst.frustumCulled = false;
  highlandGroup.add(pineTrunkInst, pineCrownInst);

  // ---------- 6. ICONIC TÂY NGUYÊN NHÀ RÔNG ON SCENIC RIDGE (WOVEN BAMBOO, THỔ CẨM & CARVED STAIRS) ----------
  const nrX = 27.6;
  const nrZ = -26.8;
  const nrY = GROUND_Y + sampleGiaLaiElevation(nrX, nrZ);
  const nhaRong = new THREE.Group();
  nhaRong.position.set(nrX, nrY, nrZ);
  nhaRong.rotation.y = -0.58;

  // Woven bamboo + Tây Nguyên brocade (thổ cẩm) texture for Nhà Rông walls
  const nrWallC = document.createElement('canvas');
  nrWallC.width = 256; nrWallC.height = 128;
  const nwCtx = nrWallC.getContext('2d');
  nwCtx.fillStyle = '#9a6b3e';
  nwCtx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 8) {
    nwCtx.fillStyle = y % 16 === 0 ? 'rgba(69,26,3,0.22)' : 'rgba(254,243,199,0.12)';
    nwCtx.fillRect(0, y, 256, 4);
  }
  for (let x = 0; x < 256; x += 12) {
    nwCtx.fillStyle = 'rgba(69,26,3,0.18)';
    nwCtx.fillRect(x, 0, 2, 128);
  }
  // Traditional red-black-gold brocade frieze band across top & bottom
  nwCtx.fillStyle = '#1c1917'; nwCtx.fillRect(0, 6, 256, 18);
  nwCtx.fillStyle = '#dc2626'; nwCtx.fillRect(0, 10, 256, 10);
  nwCtx.fillStyle = '#facc15';
  for (let x = 8; x < 256; x += 20) {
    nwCtx.beginPath(); nwCtx.moveTo(x, 10); nwCtx.lineTo(x + 6, 15); nwCtx.lineTo(x, 20); nwCtx.lineTo(x - 6, 15); nwCtx.closePath(); nwCtx.fill();
  }
  const nrWallTex = new THREE.CanvasTexture(nrWallC);
  nrWallTex.colorSpace = THREE.SRGBColorSpace;

  const nrThatchC = document.createElement('canvas');
  nrThatchC.width = 128; nrThatchC.height = 256;
  const ntCtx = nrThatchC.getContext('2d');
  ntCtx.fillStyle = '#8b5a2b'; ntCtx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 12) {
    ntCtx.fillStyle = 'rgba(42,22,8,0.28)'; ntCtx.fillRect(0, y, 128, 3);
    ntCtx.fillStyle = 'rgba(217,168,108,0.22)'; ntCtx.fillRect(0, y + 3, 128, 4);
  }
  const nrThatchTex = new THREE.CanvasTexture(nrThatchC);
  nrThatchTex.colorSpace = THREE.SRGBColorSpace;
  nrThatchTex.wrapS = nrThatchTex.wrapT = THREE.RepeatWrapping;
  nrThatchTex.repeat.set(3, 4);

  const timberMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.88, fog: false });
  const bambooWallMat = new THREE.MeshStandardMaterial({ map: nrWallTex, roughness: 0.85, fog: false });
  const thatchMat = new THREE.MeshStandardMaterial({ map: nrThatchTex, roughness: 0.94, fog: false });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    fog: false,
  });

  // Deep-seated wooden stilts extending -0.8m into the ridge slope
  [[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85], [0, -0.85], [0, 0.85]].forEach(([sx, sz]) => {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 2.35, 8), timberMat);
    stilt.position.set(sx, 0.38, sz);
    nhaRong.add(stilt);
  });
  const nrDeck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 2.45), timberMat);
  nrDeck.position.y = 1.48;
  const nrHall = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.35, 1.72), bambooWallMat);
  nrHall.position.y = 2.22;
  // Front doorway & wooden notched staircase
  const nrDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.08), new THREE.MeshStandardMaterial({ color: 0x2a1408, roughness: 0.9, fog: false }));
  nrDoor.position.set(0, 2.08, 0.86);
  const stairGroup = new THREE.Group();
  for (const sx of [-0.22, 0.22]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.08), timberMat);
    rail.position.set(sx, 0.72, 1.52);
    rail.rotation.x = -0.56;
    stairGroup.add(rail);
  }
  for (let step = 0; step < 6; step++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.14), timberMat);
    rung.position.set(0, 0.18 + step * 0.24, 1.98 - step * 0.16);
    stairGroup.add(rung);
  }
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.22, 0);
  roofShape.quadraticCurveTo(-1.12, 2.3, -0.18, 5.15);
  roofShape.lineTo(0.18, 5.15);
  roofShape.quadraticCurveTo(1.12, 2.3, 2.22, 0);
  roofShape.closePath();
  const nrRoof = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roofShape, { depth: 2.65, bevelEnabled: false }),
    thatchMat
  );
  nrRoof.position.set(0, 2.65, -1.325);
  // Iconic carved ridge pole & twin curved Tây Nguyên roof finials
  const ridgePole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.1, 8), timberMat);
  ridgePole.rotation.x = Math.PI / 2;
  ridgePole.position.set(0, 7.82, 0);
  for (const fz of [-1.45, 1.45]) {
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 6), timberMat);
    finial.position.set(0, 8.05, fz);
    finial.rotation.x = fz < 0 ? -0.35 : 0.35;
    nhaRong.add(finial);
  }
  const nrLamp = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), lanternGlowMat);
  nrLamp.position.set(0, 2.48, 1.02);
  nhaRong.add(nrDeck, nrHall, nrDoor, stairGroup, nrRoof, ridgePole, nrLamp);
  highlandGroup.add(nhaRong);

  // ---------- 7. COFFEE PLANTATION SIGNBOARD & HARVEST VIGNETTE ----------
  // Seated cleanly on the gentle east coffee slope behind the residential villas!
  const vigX = 32.4;
  const vigZ = -13.6;
  const vigY = GROUND_Y + sampleGiaLaiElevation(vigX, vigZ);
  const coffeeVignette = new THREE.Group();
  coffeeVignette.position.set(vigX, vigY, vigZ);
  coffeeVignette.rotation.y = -0.62;
  highlandGroup.add(coffeeVignette);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.88, fog: false });
  [-1.05, 1.05].forEach((px) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 2.55, 8), postMat);
    p.position.set(px, 0.82, 0);
    coffeeVignette.add(p);
  });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.82, 0.09),
    new THREE.MeshBasicMaterial({
      map: makeRusticSignTexture(
        '☕ VƯỜN CÀ PHÊ IA GRAI',
        'ĐẤT ĐỎ BAZAN · GIA LAI - TÂY NGUYÊN',
        'ROBUSTA ĐẶC SẢN · MÙA QUẢ CHÍN ĐỎ',
        '#5c2d16',
        '#361709',
        '#fbbf24',
        maxAniso
      ),
      fog: false,
    })
  );
  signBoard.position.set(0, 1.65, 0);
  const signEave = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.07, 0.42), thatchMat);
  signEave.position.set(0, 2.12, 0.04);
  signEave.rotation.x = 0.22;
  coffeeVignette.add(signBoard, signEave);

  const tarpMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 1.65),
    new THREE.MeshStandardMaterial({ map: makeCoffeeTarpTexture(maxAniso), roughness: 0.88, fog: false })
  );
  tarpMesh.rotation.x = -Math.PI / 2;
  tarpMesh.position.set(0.35, 0.06, 1.45);
  coffeeVignette.add(tarpMesh);

  const basketMat = new THREE.MeshStandardMaterial({ color: 0xb47b43, roughness: 0.86, fog: false });
  const cherryPileMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, fog: false });
  [
    [-0.95, 1.15, 1.05],
    [-0.42, 1.45, 0.92],
    [-1.25, 1.55, 0.86],
  ].forEach(([bx, bz, sc]) => {
    const bGrp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.16 * sc, 0.44 * sc, 10), basketMat);
    body.position.y = 0.22 * sc;
    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.23 * sc, 10, 8), cherryPileMat);
    pile.scale.set(1, 0.55, 1);
    pile.position.y = 0.44 * sc;
    bGrp.add(body, pile);
    bGrp.position.set(bx, 0.02, bz);
    coffeeVignette.add(bGrp);
  });

  if (stage.registerDeskClick) {
    stage.registerDeskClick(coffeeVignette, () => {
      if (window.superbookShowToast) {
        window.superbookShowToast('☕ Vườn cà phê đất đỏ bazan Ia Grai – Gia Lai! Cành lá xanh mướt trĩu quả chín đỏ!');
      }
    });
  }

  return {
    group: highlandGroup,
    update(isNight, isSunset, isRain) {
      ridgeMat.color.setHex(
        isNight ? 0x1e293b : isSunset ? 0x865668 : isRain ? 0x526576 : 0x5f8f85
      );
      ridgeMat.opacity = isNight ? 0.88 : 0.72;
      lanternGlowMat.emissiveIntensity = isNight ? 2.6 : isSunset ? 1.2 : 0.25;
      // Gently dim foliage in Night mode while letting streetlights & traffic headlights shine!
      const foliageDim = isNight ? 0.46 : isSunset ? 0.86 : 1.0;
      coffeeFruitMat.color.setRGB(foliageDim, foliageDim, foliageDim * (isNight ? 1.12 : 1.0));
      coffeeBloomMat.color.setRGB(foliageDim, foliageDim, foliageDim * (isNight ? 1.12 : 1.0));
      pineCrownMat.color.setRGB(foliageDim, foliageDim, foliageDim * (isNight ? 1.12 : 1.0));
    },
    tick(t, isNight, isSunset) {
      trafficAndLights.update(t, isNight, isSunset);
      townStreet.update(t, isNight, isSunset);
    },
  };
}

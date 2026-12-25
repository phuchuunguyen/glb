import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import {
  mulberry32,
  computeTaperRadius,
  computeCrownShadeFactor,
  computeFrondArchZ,
} from './trees_math.js';

// ================= HIGH-DPI PROCEDURAL BOTANICAL TEXTURES =================

/**
 * Generates paired high-resolution 512x512 bark albedo + grayscale bump textures
 * with fissures, plates, lenticels, and subtle root moss.
 */
export function createDetailedBarkTextures(species = 'phuong', maxAniso = 8) {
  const W = 512;
  const H = 512;
  const rng = mulberry32(species === 'phuong' ? 4011 : species === 'bang' ? 7723 : 9187);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const ctx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d');

  // Species-specific authentic Vietnamese tree bark tones:
  // Phượng Vĩ: warm greyish-umber smooth-fissured bark with pale lenticels
  // Bàng: deep warm brown ruggedly fissured bark
  // Xà Cừ: cool dark slate-brown deeply grooved bark
  const palette =
    species === 'phuong'
      ? { base: '#6e5c4d', ridge: '#9e8a78', furrow: '#2d2219', lenticel: 'rgba(215,202,184,0.48)' }
      : species === 'bang'
      ? { base: '#5c412f', ridge: '#8a664b', furrow: '#26170e', lenticel: 'rgba(170,136,106,0.38)' }
      : { base: '#504941', ridge: '#7a7065', furrow: '#201b17', lenticel: 'rgba(175,166,152,0.34)' };

  ctx.fillStyle = palette.base;
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, W, H);

  // Broad vertical bark plates & ridges
  for (let i = 0; i < 140; i++) {
    const x = rng() * W;
    const w = 4 + rng() * 14;
    const y = rng() * H;
    const h = 48 + rng() * 180;
    const isLight = rng() > 0.46;
    ctx.fillStyle = isLight ? palette.ridge : palette.furrow;
    ctx.globalAlpha = 0.22 + rng() * 0.32;
    ctx.fillRect(x, y, w, h);
    ctx.fillRect(x, y - H, w, h); // seamless vertical wrap

    bCtx.fillStyle = isLight ? '#c8c8c8' : '#3a3a3a';
    bCtx.globalAlpha = 0.26 + rng() * 0.28;
    bCtx.fillRect(x, y, w, h);
    bCtx.fillRect(x, y - H, w, h);
  }
  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  // Deep undulating vertical bark furrows (crisp dark crevices + highlighted lip)
  for (let i = 0; i < 110; i++) {
    const startX = rng() * W;
    const startY = rng() * H;
    const segs = 6 + Math.floor(rng() * 8);
    const stepY = 18 + rng() * 26;
    const lw = 1.4 + rng() * 3.0;

    const pts = [];
    let cx = startX;
    let cy = startY;
    for (let s = 0; s <= segs; s++) {
      pts.push([cx, cy]);
      cx += (rng() - 0.5) * 9;
      cy += stepY;
    }

    // Highlighted ridge edge
    ctx.strokeStyle = palette.ridge;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = lw + 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px + 2, py) : ctx.lineTo(px + 2, py)));
    ctx.stroke();

    // Dark furrow groove
    ctx.strokeStyle = palette.furrow;
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = lw;
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();

    // Matching bump crevice
    bCtx.strokeStyle = '#181818';
    bCtx.globalAlpha = 0.72;
    bCtx.lineWidth = lw + 0.8;
    bCtx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? bCtx.moveTo(px, py) : bCtx.lineTo(px, py)));
    bCtx.stroke();
  }
  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  // Horizontal lenticels & lichen flecks (gives real close-up photographic crispness!)
  for (let i = 0; i < 160; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const w = 5 + rng() * 14;
    const h = 1.5 + rng() * 2.2;
    ctx.fillStyle = palette.lenticel;
    ctx.fillRect(x, y, w, h);
    bCtx.fillStyle = '#dcdcdc';
    bCtx.globalAlpha = 0.35;
    bCtx.fillRect(x, y, w, h);
  }
  bCtx.globalAlpha = 1;

  // Subtle organic moss hints
  for (let i = 0; i < 24; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const rx = 8 + rng() * 18;
    const ry = 12 + rng() * 28;
    const mg = ctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
    mg.addColorStop(0, 'rgba(74, 118, 56, 0.28)');
    mg.addColorStop(1, 'rgba(74, 118, 56, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

/**
 * Draws a single razor-sharp authentic Vietnamese Hoa Phượng Vĩ (Delonix regia) blossom:
 * 4 vivid scarlet-orange ruffled petals + 1 iconic white/gold red-speckled upright banner petal
 * + long graceful curved crimson stamens with golden anthers.
 */
function drawPhuongBlossom(ctx, fx, fy, size, rot, rng) {
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(rot);

  // Subtle dark green calyx behind petals for contrast
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fill();

  for (let p = 0; p < 5; p++) {
    const pa = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(pa);

    const pLen = size * (p === 0 ? 1.12 : 0.96 + rng() * 0.14);
    const pWid = size * (p === 0 ? 0.56 : 0.50);

    // Narrow petal claw + broad ruffled blade
    const grad = ctx.createLinearGradient(0, 0, pLen, 0);
    if (p === 0) {
      // Iconic white-yellow speckled banner petal (cánh cờ hoa phượng)
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.55, '#fffbeb');
      grad.addColorStop(0.88, '#fb923c');
      grad.addColorStop(1, '#ef4444');
    } else {
      const vivid = rng() > 0.45;
      grad.addColorStop(0, '#b91c1c');
      grad.addColorStop(0.32, vivid ? '#dc2626' : '#ea580c');
      grad.addColorStop(0.76, vivid ? '#ef4444' : '#f97316');
      grad.addColorStop(1, '#fde047');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(pLen * 0.28, -pWid * 0.18, pLen * 0.45, -pWid * 0.95, pLen * 0.88, -pWid * 0.55);
    ctx.quadraticCurveTo(pLen * 1.08, 0, pLen * 0.88, pWid * 0.55);
    ctx.bezierCurveTo(pLen * 0.45, pWid * 0.95, pLen * 0.28, pWid * 0.18, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp rim outline & delicate radial veins
    ctx.strokeStyle = p === 0 ? 'rgba(220,38,38,0.45)' : 'rgba(127,29,29,0.34)';
    ctx.lineWidth = Math.max(0.9, size * 0.045);
    ctx.stroke();

    // Red speckles on the upright banner petal!
    if (p === 0) {
      ctx.fillStyle = '#dc2626';
      for (let d = 0; d < 6; d++) {
        ctx.beginPath();
        ctx.arc(pLen * (0.34 + d * 0.085), (rng() - 0.5) * pWid * 0.65, size * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // Graceful curving crimson stamens & golden pollen tips
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = Math.max(1.0, size * 0.055);
  for (let s = 0; s < 5; s++) {
    const sa = -0.7 + s * 0.35;
    const sl = size * (0.72 + rng() * 0.28);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(sa) * sl * 0.5, Math.sin(sa) * sl * 0.5 - size * 0.16, Math.cos(sa) * sl, Math.sin(sa) * sl);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(Math.cos(sa) * sl, Math.sin(sa) * sl, Math.max(1.4, size * 0.075), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws a crisp bipinnate fern-like Phượng Vĩ frond branch onto a 1024x1024 canvas.
 */
function drawBipinnateFrond(ctx, x0, y0, angle, length, rng, brightnessBoost = 0) {
  const ex = x0 + Math.cos(angle) * length;
  const ey = y0 + Math.sin(angle) * length;
  const bend = (rng() - 0.5) * length * 0.22;
  const cx = (x0 + ex) * 0.5 - Math.sin(angle) * bend;
  const cy = (y0 + ey) * 0.5 + Math.cos(angle) * bend;

  // Main woody-green rachis
  ctx.strokeStyle = '#3f6212';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, ex, ey);
  ctx.stroke();

  const pinnaPairs = 9;
  const greenPalette =
    brightnessBoost > 0
      ? ['#15803d', '#16a34a', '#22c55e', '#4ade80', '#65a30d', '#84cc16']
      : ['#14532d', '#166534', '#15803d', '#16a34a', '#22c55e', '#4d7c0f'];

  for (let p = 1; p <= pinnaPairs; p++) {
    const t = 0.16 + (p / (pinnaPairs + 0.4)) * 0.82;
    const inv = 1 - t;
    const px = inv * inv * x0 + 2 * inv * t * cx + t * t * ex;
    const py = inv * inv * y0 + 2 * inv * t * cy + t * t * ey;
    // Tangent along quadratic curve
    const tx = 2 * inv * (cx - x0) + 2 * t * (ex - cx);
    const ty = 2 * inv * (cy - y0) + 2 * t * (ey - cy);
    const tangAng = Math.atan2(ty, tx);

    // Bell-shaped frond silhouette (longest pinnae in middle, tapering cleanly to tip)
    const env = Math.sin(t * Math.PI * 0.92);
    const pinnaLen = (34 + env * 74) * (length / 360);

    for (const side of [-1, 1]) {
      const pAng = tangAng + side * (1.02 - t * 0.24) + (rng() - 0.5) * 0.08;
      const pex = px + Math.cos(pAng) * pinnaLen;
      const pey = py + Math.sin(pAng) * pinnaLen;

      // Fine pinna mid-stalk
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(pex, pey);
      ctx.stroke();

      // Opposite pairs of razor-sharp tiny oblong leaflets
      const leaflets = Math.max(5, Math.round(pinnaLen / 10));
      for (let k = 1; k <= leaflets; k++) {
        const kt = k / (leaflets + 0.3);
        const lx = px + (pex - px) * kt;
        const ly = py + (pey - py) * kt;
        const lSize = (1 - Math.abs(kt - 0.45) * 0.45) * 11.5;

        for (const lSide of [-1, 1]) {
          const lAng = pAng + lSide * 0.88;
          ctx.save();
          ctx.translate(lx + Math.cos(lAng) * 4.5, ly + Math.sin(lAng) * 4.5);
          ctx.rotate(lAng);

          const baseCol = greenPalette[(p + k + (lSide > 0 ? 1 : 0)) % greenPalette.length];
          const lg = ctx.createLinearGradient(-lSize, 0, lSize, 0);
          lg.addColorStop(0, '#14532d');
          lg.addColorStop(0.55, baseCol);
          lg.addColorStop(1, '#a3e635');
          ctx.fillStyle = lg;

          ctx.beginPath();
          ctx.moveTo(-lSize * 0.65, 0);
          ctx.quadraticCurveTo(0, -lSize * 0.42, lSize * 0.85, 0);
          ctx.quadraticCurveTo(0, lSize * 0.42, -lSize * 0.65, 0);
          ctx.closePath();
          ctx.fill();

          // Crisp sunlit midrib highlight
          ctx.strokeStyle = 'rgba(236, 252, 203, 0.38)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-lSize * 0.45, 0);
          ctx.lineTo(lSize * 0.65, 0);
          ctx.stroke();

          ctx.restore();
        }
      }
    }
  }
}

/**
 * 1024x1024 High-DPI Foliage Texture Generator:
 * - 'phuong-leaf': crisp bipinnate Phượng Vĩ fern fronds + scattered scarlet buds
 * - 'phuong-blossom': radiant crown-top Hoa Phượng Vĩ 5-petal blossom clusters + crisp frond backing
 * - 'bang': Vietnamese Cây Bàng broad obovate veined leaf rosettes with warm crimson accents
 * - 'xacu': Vietnamese Cây Xà Cừ dense glossy compound emerald leaf sprays
 */
export function createBotanicalFoliageTexture(variant = 'phuong-leaf', maxAniso = 8) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const seedMap = {
    'phuong-leaf': 10293,
    'phuong-blossom': 29411,
    bang: 44821,
    xacu: 61519,
  };
  const rng = mulberry32(seedMap[variant] || 10293);

  if (variant === 'phuong-leaf' || variant === 'phuong-blossom') {
    const isBlossom = variant === 'phuong-blossom';

    // Layer 1: Woody central radiating twigs (airy fern-like silhouette so sky breathes through!)
    ctx.strokeStyle = '#4a3525';
    ctx.lineCap = 'round';
    const frondCount = isBlossom ? 7 : 9;
    for (let i = 0; i < frondCount; i++) {
      const ang = (i / frondCount) * Math.PI * 2 + (rng() - 0.5) * 0.24;
      const len = (isBlossom ? 285 : 345) + rng() * 110;
      drawBipinnateFrond(ctx, 512, 524, ang, len, rng, isBlossom ? 1 : 0);
    }

    // Layer 2: Shorter inner filling fronds for crisp center depth
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4 + (rng() - 0.5) * 0.25;
      drawBipinnateFrond(ctx, 512, 520, ang, 175 + rng() * 60, rng, 1);
    }

    // Layer 3: Radiant 5-petal Hoa Phượng Vĩ blossoms (bold, crisp focal blooms!)
    const flowerCount = isBlossom ? 42 : 8;
    for (let f = 0; f < flowerCount; f++) {
      const a = (f / flowerCount) * Math.PI * 2 + (rng() - 0.5) * 0.42;
      const r = isBlossom ? 34 + Math.pow(rng(), 0.65) * 365 : 140 + rng() * 260;
      const fx = 512 + Math.cos(a) * r;
      const fy = 512 + Math.sin(a) * r;
      const size = (isBlossom ? 40 : 26) + rng() * (isBlossom ? 24 : 14);
      drawPhuongBlossom(ctx, fx, fy, size, rng() * Math.PI * 2, rng);
    }

    // Crisp unopened scarlet-lime flower buds along outer tips
    if (isBlossom) {
      for (let b = 0; b < 28; b++) {
        const a = rng() * Math.PI * 2;
        const r = 180 + rng() * 250;
        const bx = 512 + Math.cos(a) * r;
        const by = 512 + Math.sin(a) * r;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(a);
        ctx.fillStyle = b % 2 === 0 ? '#dc2626' : '#f97316';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4d7c0f';
        ctx.beginPath();
        ctx.ellipse(-8, 0, 6, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (variant === 'bang') {
    // Authentic Vietnamese Cây Bàng (Terminalia catappa): radial rosettes of crisp broad veined leaves
    const rosetteCenters = [
      [512, 512, 1.05],
      [340, 390, 0.88],
      [690, 410, 0.86],
      [370, 665, 0.84],
      [660, 650, 0.86],
      [515, 290, 0.80],
    ];

    // Twigs connecting rosettes
    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (const [rx, ry] of rosetteCenters) {
      ctx.beginPath();
      ctx.moveTo(512, 540);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }

    rosetteCenters.forEach(([rx, ry, sc], rIdx) => {
      const leaves = 7;
      for (let l = 0; l < leaves; l++) {
        const ang = (l / leaves) * Math.PI * 2 + rIdx * 0.55 + (rng() - 0.5) * 0.22;
        const len = (135 + rng() * 55) * sc;
        const wid = (62 + rng() * 22) * sc;
        // Occasional warm crimson-rust mature Bàng leaf for unmistakable Vietnamese character!
        const isAutumn = (rIdx + l) % 13 === 0;

        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(ang);

        const g = ctx.createLinearGradient(0, 0, len, 0);
        if (isAutumn) {
          g.addColorStop(0, '#991b1b');
          g.addColorStop(0.55, '#dc2626');
          g.addColorStop(1, '#f97316');
        } else {
          const dark = l % 2 === 0;
          g.addColorStop(0, dark ? '#14532d' : '#166534');
          g.addColorStop(0.5, dark ? '#15803d' : '#16a34a');
          g.addColorStop(0.85, '#22c55e');
          g.addColorStop(1, '#84cc16');
        }

        // Broad obovate leaf silhouette (wider near outer 2/3, rounded tip)
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.bezierCurveTo(len * 0.25, -wid * 0.45, len * 0.68, -wid * 0.82, len * 0.94, -wid * 0.26);
        ctx.quadraticCurveTo(len * 1.04, 0, len * 0.94, wid * 0.26);
        ctx.bezierCurveTo(len * 0.68, wid * 0.82, len * 0.25, wid * 0.45, 6, 0);
        ctx.closePath();
        ctx.fill();

        // Crisp darker leaf edge
        ctx.strokeStyle = isAutumn ? 'rgba(127,29,29,0.5)' : 'rgba(20,83,45,0.45)';
        ctx.lineWidth = 2.0;
        ctx.stroke();

        // Crisp midrib & curved lateral pinnate veins
        ctx.strokeStyle = isAutumn ? 'rgba(254,240,138,0.55)' : 'rgba(217,249,157,0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(len * 0.92, 0);
        ctx.stroke();

        ctx.lineWidth = 1.3;
        for (let v = 1; v <= 5; v++) {
          const vt = v / 6;
          const vx = len * vt;
          const vw = wid * Math.sin(vt * Math.PI * 0.9) * 0.62;
          ctx.beginPath();
          ctx.moveTo(vx, 0);
          ctx.quadraticCurveTo(vx + len * 0.08, -vw * 0.55, vx + len * 0.14, -vw);
          ctx.moveTo(vx, 0);
          ctx.quadraticCurveTo(vx + len * 0.08, vw * 0.55, vx + len * 0.14, vw);
          ctx.stroke();
        }

        ctx.restore();
      }
    });
  } else {
    // Cây Xà Cừ: lush glossy pointed compound leaflets with crisp venation
    const sprays = 10;
    for (let s = 0; s < sprays; s++) {
      const ang = (s / sprays) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const len = 290 + rng() * 140;
      const ex = 512 + Math.cos(ang) * len;
      const ey = 512 + Math.sin(ang) * len;

      ctx.strokeStyle = '#3f2d1e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(512, 512);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const pairs = 6;
      for (let k = 1; k <= pairs; k++) {
        const t = 0.22 + (k / pairs) * 0.78;
        const px = 512 + (ex - 512) * t;
        const py = 512 + (ey - 512) * t;
        for (const side of [-1, 1]) {
          const la = ang + side * 0.72 + (rng() - 0.5) * 0.22;
          const lLen = 68 + rng() * 34;
          const lWid = 24 + rng() * 10;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(la);

          const g = ctx.createLinearGradient(0, 0, lLen, 0);
          g.addColorStop(0, '#064e3b');
          g.addColorStop(0.45, k % 2 === 0 ? '#15803d' : '#047857');
          g.addColorStop(0.85, '#16a34a');
          g.addColorStop(1, '#4ade80');
          ctx.fillStyle = g;

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(lLen * 0.28, -lWid, lLen * 0.72, -lWid * 0.8, lLen, 0);
          ctx.bezierCurveTo(lLen * 0.72, lWid * 0.8, lLen * 0.28, lWid, 0, 0);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(187,247,208,0.45)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(4, 0);
          ctx.lineTo(lLen * 0.9, 0);
          ctx.stroke();

          ctx.restore();
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Generates crisp painted Vietnamese schoolyard brick-planter texture (bồn cây gạch viền trắng).
 */
export function createPlanterBrickTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 128);

  const rows = 4;
  const cols = 12;
  const rh = 128 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const shade = 240 + ((r * 7 + col * 11) % 12) - 6;
      ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 6})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
    }
  }
  // Subtle soil splash near bottom edge
  const g = ctx.createLinearGradient(0, 92, 0, 128);
  g.addColorStop(0, 'rgba(92, 64, 51, 0)');
  g.addColorStop(1, 'rgba(92, 64, 51, 0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 92, 512, 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

// ================= PROCEDURAL TAPERED BRANCH & CURVED FROND GEOMETRY =================

/**
 * Builds a smooth, organically tapered tube BufferGeometry along a 3D spline.
 * Far sharper and more lifelike than constant-radius TubeGeometry!
 */
export function createTaperedTubeGeometry(
  curve,
  tubularSegments = 14,
  rStart = 0.18,
  rEnd = 0.08,
  radialSegments = 9,
  flareStrength = 0,
  gnarlAmp = 0.04
) {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const totalLen = Math.max(0.01, curve.getLength());

  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    const baseR = computeTaperRadius(t, rStart, rEnd, flareStrength);
    const vCoord = (t * totalLen) / Math.max(0.25, rStart * 4.5);

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      // Subtle organic bark ribbing / buttress fluting near root base
      const flute =
        flareStrength > 0 && t < 0.28
          ? Math.cos(theta * 5) * (1 - t / 0.28) * rStart * 0.16
          : 0;
      const gnarl = Math.sin(theta * 3 + t * 8.0) * baseR * gnarlAmp;
      const r = Math.max(0.003, baseR + flute + gnarl);

      normal.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      ).normalize();

      vertex.set(
        P.x + r * normal.x,
        P.y + r * normal.y,
        P.z + r * normal.z
      );

      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(normal.x, normal.y, normal.z);
      uvs.push(u, vCoord);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a gently arched, 3D crossed-pair botanical frond cluster geometry.
 * Curving the planes and crossing two sprays at an organic angle eliminates
 * the flat cardboard-billboard look from every camera angle!
 */
export function createCurvedFrondClusterGeometry(size = 1.24, archDepth = 0.15) {
  const buildCurvedPlane = (rotY, rotX, tiltZ, offsetY) => {
    const plane = new THREE.PlaneGeometry(size, size, 3, 3);
    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / size;
      const v = y / size;
      pos.setZ(i, computeFrondArchZ(u, v, archDepth));
    }
    plane.rotateX(rotX);
    plane.rotateY(rotY);
    plane.rotateZ(tiltZ);
    plane.translate(0, offsetY, 0);
    plane.computeVertexNormals();

    // Gently bias normals upward/outward for soft, sunlit volumetric crown shading
    const norm = plane.attributes.normal;
    const vPos = new THREE.Vector3();
    const vNorm = new THREE.Vector3();
    for (let i = 0; i < norm.count; i++) {
      vPos.fromBufferAttribute(pos, i);
      vNorm.fromBufferAttribute(norm, i);
      vNorm.lerp(new THREE.Vector3(vPos.x, vPos.y + 0.65, vPos.z).normalize(), 0.45).normalize();
      norm.setXYZ(i, vNorm.x, vNorm.y, vNorm.z);
    }
    return plane;
  };

  const p1 = buildCurvedPlane(0, -0.22, 0.08, 0.04);
  const p2 = buildCurvedPlane(Math.PI * 0.48, 0.24, -0.10, -0.03);
  const merged = BufferGeometryUtils.mergeGeometries([p1, p2], false);
  p1.dispose();
  p2.dispose();
  return merged;
}

// ================= BOTANICAL TREE BUILDER =================

/**
 * Creates a studio-grade procedural Vietnamese schoolyard tree:
 * - species: 'phuong' (Phượng Vĩ umbrella canopy + scarlet blossom crown + hanging seed pods)
 *          | 'bang'   (Cây Bàng tiered horizontal whorls + glossy veined rosettes)
 *          | 'xacu'   (Cây Xà Cừ tall dense emerald shade canopy)
 * - Uses merged tapered 3-tier branches + InstancedMesh curved 3D foliage clusters!
 */
export function createBotanicalTree({
  species = 'phuong',
  materials,
  frondGeo,
  hasPlanter = true,
  planterMaterials = null,
  seed = 101,
  density = 1.0,
}) {
  const rng = mulberry32(seed);
  const tree = new THREE.Group();

  // 1. Optional Vietnamese Painted Brick Tree Planter (bồn cây sân trường)
  if (hasPlanter && planterMaterials) {
    const planterBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.76, 0.28, 20),
      planterMaterials.brickMat
    );
    planterBase.position.y = 0.14;
    const planterRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.058, 10, 24),
      planterMaterials.rimMat
    );
    planterRim.rotation.x = Math.PI / 2;
    planterRim.position.y = 0.28;

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.67, 0.24, 18),
      planterMaterials.soilMat
    );
    soil.position.y = 0.13;

    // Gentle dark soil mound right around root flare
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      planterMaterials.soilMat
    );
    mound.scale.set(1.25, 0.36, 1.25);
    mound.position.y = 0.20;
    tree.add(planterBase, planterRim, soil, mound);

    // Tiny grass tufts & fallen red petals on the soil for Phượng Vĩ!
    const tuftMat = planterMaterials.tuftMat;
    for (let g = 0; g < 6; g++) {
      const a = (g / 6) * Math.PI * 2 + rng() * 0.5;
      const rad = 0.34 + rng() * 0.22;
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 5), tuftMat);
      tuft.position.set(Math.cos(a) * rad, 0.28, Math.sin(a) * rad);
      tuft.rotation.set((rng() - 0.5) * 0.4, a, (rng() - 0.5) * 0.4);
      tree.add(tuft);
    }
    if (species === 'phuong' && planterMaterials.fallenPetalMat) {
      for (let p = 0; p < 12; p++) {
        const a = rng() * Math.PI * 2;
        const rad = 0.24 + rng() * 0.42;
        const fp = new THREE.Mesh(new THREE.CircleGeometry(0.032 + rng() * 0.018, 6), planterMaterials.fallenPetalMat);
        fp.rotation.x = -Math.PI / 2;
        fp.position.set(Math.cos(a) * rad, 0.265, Math.sin(a) * rad);
        tree.add(fp);
      }
    }
  }

  // 2. Merged 3-Tier Tapered Wood Architecture (Trunk + Buttress Roots + Primary Boughs + Secondary Forks + Twigs)
  const woodGeos = [];
  const isPhuong = species === 'phuong';
  const isBang = species === 'bang';

  const trunkH = isPhuong ? 2.75 : isBang ? 3.20 : 3.00;
  const trunkTopX = (rng() - 0.5) * 0.14;
  const trunkTopZ = (rng() - 0.5) * 0.14;

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06 - rng() * 0.04, trunkH * 0.34, 0.04 - rng() * 0.04),
    new THREE.Vector3(-0.05 + rng() * 0.05, trunkH * 0.68, -0.03 + rng() * 0.04),
    new THREE.Vector3(trunkTopX, trunkH, trunkTopZ),
  ]);
  woodGeos.push(
    createTaperedTubeGeometry(trunkCurve, 14, isPhuong ? 0.22 : 0.19, 0.13, 10, 0.38, 0.05)
  );

  // 5 organic curved buttress roots gripping the soil
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + rng() * 0.35;
    const reach = 0.34 + rng() * 0.16;
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.10, 0.58 + rng() * 0.14, Math.sin(a) * 0.10),
      new THREE.Vector3(Math.cos(a) * reach * 0.62, 0.26, Math.sin(a) * reach * 0.62),
      new THREE.Vector3(Math.cos(a) * reach, 0.04, Math.sin(a) * reach),
    ]);
    woodGeos.push(createTaperedTubeGeometry(rCurve, 6, 0.082, 0.024, 6, 0, 0.04));
  }

  // Primary & Secondary Branch Specs -> also collect foliage anchor points!
  const foliageAnchors = [];
  const blossomAnchors = [];
  const podAnchors = [];

  if (isBang) {
    // Cây Bàng: iconic tiered horizontal pagoda whorls (2 distinct tiers + crown cap)
    const tiers = [
      { y: 2.05, count: 5, len: 1.48, lift: 0.22 },
      { y: 2.95, count: 5, len: 1.18, lift: 0.32 },
    ];
    tiers.forEach((tier, ti) => {
      for (let b = 0; b < tier.count; b++) {
        const a = (b / tier.count) * Math.PI * 2 + ti * 0.62 + (rng() - 0.5) * 0.22;
        const p0 = trunkCurve.getPointAt(Math.min(0.95, tier.y / trunkH));
        const p1 = new THREE.Vector3(
          p0.x + Math.cos(a) * tier.len * 0.55,
          tier.y + tier.lift * 0.55,
          p0.z + Math.sin(a) * tier.len * 0.55
        );
        const p2 = new THREE.Vector3(
          p0.x + Math.cos(a) * tier.len,
          tier.y + tier.lift,
          p0.z + Math.sin(a) * tier.len
        );
        const bCurve = new THREE.CatmullRomCurve3([p0, p1, p2]);
        woodGeos.push(createTaperedTubeGeometry(bCurve, 8, 0.068 - ti * 0.012, 0.022, 7, 0, 0.04));

        foliageAnchors.push({ pos: p2.clone(), scale: 1.05 - ti * 0.1 });
        foliageAnchors.push({ pos: p1.clone().lerp(p2, 0.45), scale: 0.92 });

        // Forked secondary twig pair
        for (const side of [-1, 1]) {
          const sa = a + side * 0.55;
          const sLen = 0.52 + rng() * 0.22;
          const sp0 = bCurve.getPointAt(0.58);
          const sp1 = new THREE.Vector3(
            sp0.x + Math.cos(sa) * sLen,
            sp0.y + 0.14 + rng() * 0.12,
            sp0.z + Math.sin(sa) * sLen
          );
          const sCurve = new THREE.CatmullRomCurve3([
            sp0,
            sp0.clone().lerp(sp1, 0.5).add(new THREE.Vector3(0, 0.06, 0)),
            sp1,
          ]);
          woodGeos.push(createTaperedTubeGeometry(sCurve, 5, 0.028, 0.011, 5, 0, 0.03));
          foliageAnchors.push({ pos: sp1.clone(), scale: 0.85 });
        }
      }
    });
    // Crown apex cluster
    foliageAnchors.push({ pos: new THREE.Vector3(trunkTopX, trunkH + 0.48, trunkTopZ), scale: 1.05 });
  } else {
    // Phượng Vĩ (wide graceful umbrella canopy with visible dark forked boughs) or Xà Cừ
    const boughCount = isPhuong ? 5 : 5;
    const spread = isPhuong ? 1.32 : 1.08;
    const crownLift = isPhuong ? 1.12 : 1.32;

    for (let b = 0; b < boughCount; b++) {
      const a = (b / boughCount) * Math.PI * 2 + (rng() - 0.5) * 0.24;
      const startT = 0.72 + (b % 3) * 0.09;
      const p0 = trunkCurve.getPointAt(Math.min(0.98, startT));
      const len = (0.92 + rng() * 0.32) * spread;
      const h1 = 0.58 + rng() * 0.22;
      const h2 = crownLift + rng() * 0.30;

      const p1 = new THREE.Vector3(
        p0.x + Math.cos(a) * len * 0.52,
        p0.y + h1,
        p0.z + Math.sin(a) * len * 0.52
      );
      const p2 = new THREE.Vector3(
        p0.x + Math.cos(a) * len,
        p0.y + h2,
        p0.z + Math.sin(a) * len
      );
      const bCurve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      woodGeos.push(createTaperedTubeGeometry(bCurve, 9, 0.092, 0.032, 7, 0, 0.05));

      foliageAnchors.push({ pos: p2.clone(), scale: 1.02 });
      if (isPhuong) {
        blossomAnchors.push({ pos: p2.clone().add(new THREE.Vector3(0, 0.24, 0)), scale: 0.94 });
        if (b % 2 === 0) podAnchors.push(bCurve.getPointAt(0.65));
      }

      // 2 secondary forked limbs + fine twigs per primary bough
      for (const side of [-1, 1]) {
        const sa = a + side * (0.48 + rng() * 0.25);
        const sLen = (0.58 + rng() * 0.30) * (isPhuong ? 1.1 : 0.9);
        const sp0 = bCurve.getPointAt(0.48 + rng() * 0.16);
        const sp1 = new THREE.Vector3(
          sp0.x + Math.cos(sa) * sLen * 0.55,
          sp0.y + 0.24 + rng() * 0.14,
          sp0.z + Math.sin(sa) * sLen * 0.55
        );
        const sp2 = new THREE.Vector3(
          sp0.x + Math.cos(sa) * sLen,
          sp0.y + 0.38 + rng() * 0.22,
          sp0.z + Math.sin(sa) * sLen
        );
        const sCurve = new THREE.CatmullRomCurve3([sp0, sp1, sp2]);
        woodGeos.push(createTaperedTubeGeometry(sCurve, 6, 0.036, 0.012, 6, 0, 0.04));

        foliageAnchors.push({ pos: sp2.clone(), scale: 0.92 });
        if (isPhuong) {
          blossomAnchors.push({ pos: sp2.clone().add(new THREE.Vector3(0, 0.16, 0)), scale: 0.84 });
        }

        // Terminal fine twig reaching up into outer crown edge
        const ta = sa + (rng() - 0.5) * 0.6;
        const tp1 = new THREE.Vector3(
          sp2.x + Math.cos(ta) * 0.36,
          sp2.y + 0.20 + rng() * 0.14,
          sp2.z + Math.sin(ta) * 0.36
        );
        const tCurve = new THREE.CatmullRomCurve3([sp2, sp2.clone().lerp(tp1, 0.5), tp1]);
        woodGeos.push(createTaperedTubeGeometry(tCurve, 4, 0.013, 0.005, 5, 0, 0.02));
        foliageAnchors.push({ pos: tp1.clone(), scale: 0.78 });
      }
    }

    // Central ascending leader bough for fullness at crown apex
    const leaderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(trunkTopX, trunkH - 0.12, trunkTopZ),
      new THREE.Vector3(trunkTopX + 0.08, trunkH + 0.58, trunkTopZ - 0.06),
      new THREE.Vector3(trunkTopX - 0.06, trunkH + 1.15, trunkTopZ + 0.05),
    ]);
    woodGeos.push(createTaperedTubeGeometry(leaderCurve, 7, 0.075, 0.022, 7, 0, 0.04));
    const apex = leaderCurve.getPointAt(1);
    foliageAnchors.push({ pos: apex.clone(), scale: 1.12 });
    foliageAnchors.push({ pos: leaderCurve.getPointAt(0.65), scale: 1.02 });
    if (isPhuong) {
      blossomAnchors.push({ pos: apex.clone().add(new THREE.Vector3(0, 0.18, 0)), scale: 1.05 });
    }
  }

  // Merge all trunk/root/branch/twig geometries into ONE single sharp draw call!
  const mergedWoodGeo = BufferGeometryUtils.mergeGeometries(woodGeos, false);
  woodGeos.forEach((g) => g.dispose());
  const woodMesh = new THREE.Mesh(mergedWoodGeo, materials.barkMat);
  tree.add(woodMesh);

  // 3. Swaying Canopy Group with InstancedMesh Curved 3D Foliage Clusters!
  const canopyPivotY = trunkH * 0.92;
  const canopy = new THREE.Group();
  canopy.position.set(0, canopyPivotY, 0);

  // Compute crown bounding center & radius for volumetric sun-to-shade color gradient
  const crownCenter = new THREE.Vector3(0, 0.95, 0);
  const crownRadius = isPhuong ? 2.15 : 1.75;

  const leafInstances = [];
  const spraysPerAnchor = Math.max(1, Math.round(2 * density));
  foliageAnchors.forEach((anchor, ai) => {
    const baseLocal = anchor.pos.clone();
    baseLocal.y -= canopyPivotY;
    for (let k = 0; k < spraysPerAnchor; k++) {
      const a = (k / spraysPerAnchor) * Math.PI * 2 + ai * 0.85 + rng() * 0.5;
      const rad = k === 0 ? 0.06 : 0.20 + rng() * 0.22;
      const px = baseLocal.x + Math.cos(a) * rad;
      const py = baseLocal.y + (k === 0 ? 0.14 : (rng() - 0.35) * 0.22);
      const pz = baseLocal.z + Math.sin(a) * rad;
      const sc = anchor.scale * (0.78 + rng() * 0.30);

      const shade = computeCrownShadeFactor(
        px - crownCenter.x,
        py - crownCenter.y,
        pz - crownCenter.z,
        crownRadius
      );
      leafInstances.push({
        pos: [px, py, pz],
        rot: [(rng() - 0.5) * 0.55, a + (rng() - 0.5) * 0.8, (rng() - 0.5) * 0.48],
        scale: sc,
        shade,
      });
    }
  });

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const leafMesh = new THREE.InstancedMesh(frondGeo, materials.leafMat, leafInstances.length);
  leafInstances.forEach((inst, i) => {
    dummy.position.set(inst.pos[0], inst.pos[1], inst.pos[2]);
    dummy.rotation.set(inst.rot[0], inst.rot[1], inst.rot[2]);
    dummy.scale.setScalar(inst.scale);
    dummy.updateMatrix();
    leafMesh.setMatrixAt(i, dummy.matrix);

    // Subtle warm-sunlit vs cool-shadow tint variation
    color.setRGB(
      Math.min(1.15, inst.shade * (0.96 + (i % 3) * 0.03)),
      Math.min(1.16, inst.shade * 1.02),
      Math.min(1.10, inst.shade * 0.92)
    );
    leafMesh.setColorAt(i, color);
  });
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  leafMesh.computeBoundingSphere();
  leafMesh.frustumCulled = false;
  canopy.add(leafMesh);

  // 4. Dedicated Vivid Hoa Phượng Blossom Crown Layer (for Phượng Vĩ trees!)
  if (isPhuong && materials.blossomMat && blossomAnchors.length > 0) {
    const blossomInstances = [];
    const blossomsPerAnchor = Math.max(2, Math.round(2.4 * density));
    blossomAnchors.forEach((anchor, ai) => {
      const baseLocal = anchor.pos.clone();
      baseLocal.y -= canopyPivotY;
      for (let k = 0; k < blossomsPerAnchor; k++) {
        const a = (k / blossomsPerAnchor) * Math.PI * 2 + ai * 1.1 + rng() * 0.4;
        const rad = 0.14 + rng() * 0.30;
        const px = baseLocal.x + Math.cos(a) * rad;
        const py = baseLocal.y + 0.08 + rng() * 0.24;
        const pz = baseLocal.z + Math.sin(a) * rad;
        const sc = anchor.scale * (0.76 + rng() * 0.32);
        const shade = computeCrownShadeFactor(
          px - crownCenter.x,
          py - crownCenter.y,
          pz - crownCenter.z,
          crownRadius
        );
        blossomInstances.push({
          pos: [px, py, pz],
          rot: [(rng() - 0.5) * 0.45, a, (rng() - 0.5) * 0.4],
          scale: sc,
          shade: Math.max(0.86, Math.min(1.16, shade * 1.06)),
        });
      }
    });

    const blossomMesh = new THREE.InstancedMesh(
      frondGeo,
      materials.blossomMat,
      blossomInstances.length
    );
    blossomInstances.forEach((inst, i) => {
      dummy.position.set(inst.pos[0], inst.pos[1], inst.pos[2]);
      dummy.rotation.set(inst.rot[0], inst.rot[1], inst.rot[2]);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      blossomMesh.setMatrixAt(i, dummy.matrix);
      color.setRGB(inst.shade, inst.shade * 0.98, inst.shade * 0.96);
      blossomMesh.setColorAt(i, color);
    });
    blossomMesh.instanceMatrix.needsUpdate = true;
    if (blossomMesh.instanceColor) blossomMesh.instanceColor.needsUpdate = true;
    blossomMesh.computeBoundingSphere();
    blossomMesh.frustumCulled = false;
    canopy.add(blossomMesh);
  }

  // 5. Iconic Dangling Phượng Vĩ Seed Pods (quả phượng vĩ) beneath main boughs
  if (isPhuong && materials.podMat && podAnchors.length > 0) {
    const podGeo = new THREE.BoxGeometry(0.032, 0.34, 0.012);
    podGeo.translate(0, -0.17, 0);
    podAnchors.forEach((pt, idx) => {
      const pod = new THREE.Mesh(podGeo, materials.podMat);
      pod.position.set(pt.x, pt.y - canopyPivotY - 0.04, pt.z);
      pod.rotation.set((rng() - 0.5) * 0.18, idx * 0.9, (rng() - 0.5) * 0.22);
      canopy.add(pod);
    });
  }

  tree.add(canopy);
  return { root: tree, canopy };
}

/**
 * Creates a crisp close-up foreground Phượng Vĩ bough arching just outside
 * the top-left of the study window for cinematic parallax & unmistakable foliage sharpness!
 */
export function createWindowFramingBranch({ barkMat, leafMat, blossomMat, frondGeo }) {
  const group = new THREE.Group();
  const rng = mulberry32(88421);

  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.15, 0),
    new THREE.Vector3(0.58, -0.05, 0.12),
    new THREE.Vector3(1.18, -0.22, 0.04),
    new THREE.Vector3(1.62, -0.14, -0.06),
  ]);
  const twigCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.62, -0.06, 0.11),
    new THREE.Vector3(0.95, 0.16, 0.16),
    new THREE.Vector3(1.32, 0.24, 0.10),
  ]);

  const g1 = createTaperedTubeGeometry(mainCurve, 10, 0.042, 0.010, 7, 0, 0.04);
  const g2 = createTaperedTubeGeometry(twigCurve, 7, 0.022, 0.007, 6, 0, 0.03);
  const merged = BufferGeometryUtils.mergeGeometries([g1, g2], false);
  g1.dispose();
  g2.dispose();

  group.add(new THREE.Mesh(merged, barkMat));

  // Crisp close-up frond sprays & blossoms along the arching upper-corner branch
  const leafSpots = [
    [0.48, -0.02, 0.14, 0.46],
    [0.92, -0.14, 0.10, 0.52],
    [1.36, -0.10, 0.02, 0.44],
    [1.06, 0.16, 0.14, 0.42],
  ];
  leafSpots.forEach(([x, y, z, s], idx) => {
    const m = new THREE.Mesh(frondGeo, leafMat);
    m.position.set(x, y, z);
    m.rotation.set(-0.22 + rng() * 0.28, idx * 0.9, -0.15 + rng() * 0.22);
    m.scale.setScalar(s);
    group.add(m);
  });

  const blossomSpots = [
    [0.78, 0.04, 0.18, 0.44],
    [1.24, 0.02, 0.10, 0.40],
  ];
  blossomSpots.forEach(([x, y, z, s], idx) => {
    const m = new THREE.Mesh(frondGeo, blossomMat);
    m.position.set(x, y, z);
    m.rotation.set(-0.18, idx * 1.2 + 0.4, 0.12);
    m.scale.setScalar(s);
    group.add(m);
  });

  return group;
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { sampleGiaLaiElevation } from './gialai_terrain_math.js?v=83';
import { loadBlenderGLB, loadBlenderGLTF, cloneSkinnedGLB } from './blender_assets.js?v=83';
import {
  createPantry,
  createSteam,
  buildFood,
  planFood,
} from '../../vendor/foodsjs/src/webgl.js';

const GROUND_Y = -0.35;
const WALLET_KEY = 'nhp_sb3d_food_wallet_v1';

export const GIA_LAI_STREET_MENU = [
  {
    id: 'pho',
    kind: 'pho',
    seed: 2026,
    scale: 2.25,
    hot: true,
    icon: '🍜',
    name: 'Phở Khô Gia Lai Đặc Biệt',
    shop: 'Quán Phở Khô "Hai Tô"',
    price: 30000,
    desc: 'Sợi phở mảnh dai, thịt bò tái mềm, hành ngò, chanh ớt tươi nóng hổi nghi ngút khói.',
  },
  {
    id: 'banhmi',
    kind: 'banhmi',
    seed: 8181,
    scale: 2.35,
    hot: false,
    icon: '🥖',
    name: 'Bánh Mì Thịt Nướng & Đồ Chua',
    shop: 'Tiệm Bánh Mì Cổng Trường',
    price: 15000,
    desc: 'Ổ bánh mì vỏ giòn rụm kẹp thịt nướng, pa-tê, dưa leo, đồ chua cà rốt củ cải & ngò rí.',
  },
  {
    id: 'satay',
    kind: 'satay',
    seed: 8102,
    scale: 2.25,
    hot: true,
    icon: '🍗',
    name: 'Gà & Thịt Nướng Xiên Lá Chuối',
    shop: 'Quán Gà Nướng & Cơm Lam',
    price: 35000,
    desc: 'Xiên thịt gà nướng than hồng thơm lừng bày trên lá chuối xanh kèm sốt đậu phộng đậm đà.',
  },
  {
    id: 'nasigoreng',
    kind: 'nasigoreng',
    seed: 4040,
    scale: 2.15,
    hot: true,
    icon: '🍳',
    name: 'Cơm Chiên Trứng Ốp La Phố Núi',
    shop: 'Quán Gà Nướng & Cơm Lam',
    price: 25000,
    desc: 'Đĩa cơm chiên hạt vàng ươm, trứng ốp la lòng đào, bánh phồng tôm giòn & cà chua dưa leo.',
  },
  {
    id: 'baozi',
    kind: 'baozi',
    seed: 5566,
    scale: 2.15,
    hot: true,
    icon: '🥟',
    name: 'Xửng Bánh Bao Nóng Hổi (7 Cái)',
    shop: 'Quán Cà Phê Phố Núi',
    price: 20000,
    desc: 'Xửng hấp tre truyền thống với 7 chiếc bánh bao trắng mịn vừa ra lò bốc khói thơm phức.',
  },
  {
    id: 'springrolls',
    kind: 'springrolls',
    seed: 7788,
    scale: 2.20,
    hot: true,
    icon: '🥢',
    name: 'Chả Giò Rán Giòn Rụm',
    shop: 'Tiệm Bánh Mì Cổng Trường',
    price: 20000,
    desc: 'Đĩa chả giò chiên vàng giòn rụm xếp trên rau xà lách tươi kèm chén tương ớt chua ngọt.',
  },
  {
    id: 'filtercoffee',
    kind: 'filtercoffee',
    seed: 1975,
    scale: 2.60,
    hot: true,
    icon: '☕',
    name: 'Cà Phê Sữa Phin Gia Lai',
    shop: 'Quán Cà Phê Phố Núi',
    price: 15000,
    desc: 'Ly cà phê phin inox hạt Robusta đất đỏ bazan sóng sánh lớp bọt kem thơm nồng nàn.',
  },
  {
    id: 'tropicalfruit',
    kind: 'tropicalfruit',
    seed: 9900,
    scale: 2.05,
    hot: false,
    icon: '🥭',
    name: 'Mâm Trái Cây Nhiệt Đới Tươi Mát',
    shop: 'Quầy Trái Cây Cô Lan',
    price: 20000,
    desc: 'Thố gỗ đầy ắp thanh long, xoài chín vàng, chuối tiêu và măng cụt tươi ngọt mát lành.',
  },
];

// ================= PROCEDURAL SIGNBOARDS, FACADE & AWNING TEXTURES =================

function makeShopSignTexture(title, subtitle, bgTop, bgBot, accentHex, textHex = '#ffffff', maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 144);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 144);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 128);

  ctx.fillStyle = textHex;
  ctx.font = '900 32px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 64, 468);

  ctx.fillStyle = accentHex;
  ctx.font = '800 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 108, 468);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeMenuStandTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 352;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 352);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 332);

  ctx.fillStyle = '#fde047';
  ctx.font = '900 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ẨM THỰC GIA LAI', 128, 52);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
  ctx.fillText('BẤM ĐỂ CHỌN MÓN!', 128, 82);

  const items = [
    '🍜 Phở Khô Hai Tô   30k',
    '🥖 Bánh Mì Nướng    15k',
    '🍗 Gà Nướng Xiên    35k',
    '🍳 Cơm Chiên Ốp La  25k',
    '🥟 Bánh Bao Nóng    20k',
    '☕ Cà Phê Phin      15k',
  ];
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'left';
  ctx.font = '700 17px "Be Vietnam Pro", sans-serif';
  items.forEach((line, idx) => {
    ctx.fillText(line, 24, 128 + idx * 34);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeStreetNameSignTex(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 320, 96);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 308, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐƯỜNG HÙNG VƯƠNG', 160, 42);
  ctx.fillStyle = '#fde047';
  ctx.font = '700 17px "Be Vietnam Pro", sans-serif';
  ctx.fillText('IA GRAI · GIA LAI', 160, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeStripedAwningTexture(colA, colB) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? colA : colB;
    ctx.fillRect(x, 0, 32, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(0, 110, 256, 18);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSidewalkTileTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const checker = ((x / 32) + (y / 32)) % 2 === 0;
      ctx.fillStyle = checker ? '#b86b58' : '#cbd5e1';
      ctx.fillRect(x + 2, y + 2, 28, 28);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

function makeSteamTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.5, 'rgba(248,250,252,0.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ================= AUTHENTIC VIETNAMESE SHOPHOUSE MICRO-DETAILS =================

function createRooftopInoxWaterTank() {
  const g = new THREE.Group();
  const inoxMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.90, roughness: 0.16, fog: false });
  const standMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.5, fog: false });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 16), inoxMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.y = 0.44;
  const capL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), inoxMat);
  capL.scale.set(0.35, 1, 1);
  capL.position.set(-0.47, 0.44, 0);
  const capR = capL.clone();
  capR.position.x = 0.47;
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.10, 10), inoxMat);
  hatch.position.set(0.12, 0.78, 0);
  for (const sx of [-0.32, 0.32]) {
    for (const sz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.04), standMat);
      leg.position.set(sx, 0.16, sz);
      g.add(leg);
    }
  }
  g.add(tank, capL, capR, hatch);
  return g;
}

function createACCondenserUnit() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, fog: false });
  const fanMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, fog: false });
  const box = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.38, 0.22, 2, 0.02), bodyMat);
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.23, 14), fanMat);
  grille.rotation.x = Math.PI / 2;
  grille.position.set(-0.08, 0, 0.01);
  g.add(box, grille);
  return g;
}

function createBougainvilleaCluster(width = 2.4, flowerHex = 0xec4899) {
  const g = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75, fog: false });
  const bloomMat = new THREE.MeshStandardMaterial({ color: flowerHex, roughness: 0.52, fog: false });
  const count = Math.max(4, Math.floor(width * 2.6));
  for (let i = 0; i < count; i++) {
    const px = -width * 0.44 + (i / (count - 1)) * (width * 0.88);
    const py = (i % 2 === 0 ? 0.04 : -0.07);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), leafMat);
    leaf.position.set(px, py, 0);
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.125, 0), bloomMat);
    bloom.position.set(px + 0.04, py + 0.06, 0.09);
    g.add(leaf, bloom);
  }
  return g;
}

// ================= REAL FOODSJS 3D DISHES & STREET DINING TABLES =================

function buildScaledFoodsJSDish(pantry, kind, { seed = 2026, left = 1.0, scale = 2.15, lod = 'mid' } = {}) {
  if (!pantry) return null;
  try {
    const dish = buildFood(planFood(kind, { seed, left }), { pantry, detail: lod, lod, shadows: false });
    dish.group.scale.setScalar(scale);
    dish.group.traverse((o) => {
      if (o.isMesh) o.frustumCulled = false;
    });
    return dish;
  } catch (err) {
    console.warn(`FoodsJS dish ${kind} fallback:`, err);
    return null;
  }
}

function createStreetDiningSet(pantry, dishKind = 'pho', stoolHex = 0xdc2626, seed = 2026, scale = 2.1) {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.78, roughness: 0.25, fog: false });
  const stoolMat = new THREE.MeshStandardMaterial({ color: stoolHex, roughness: 0.44, fog: false });

  const top = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.04, 0.58, 2, 0.012), steelMat);
  top.position.y = 0.52;
  g.add(top);
  [[-0.33, -0.23], [0.33, -0.23], [-0.33, 0.23], [0.33, 0.23]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 6), steelMat);
    leg.position.set(lx, 0.26, lz);
    g.add(leg);
  });

  // Classic Vietnamese red/blue molded plastic stools with top finger hole detail
  for (const sx of [-0.54, 0.54]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.34, 10), stoolMat);
    st.position.set(sx, 0.17, 0);
    g.add(st);
  }

  // Condiment bottles (chili sauce + soy sauce) at corner of table
  const chiliBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.020, 0.11, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, fog: false })
  );
  chiliBottle.position.set(-0.29, 0.595, -0.19);
  const soyBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.019, 0.10, 8),
    new THREE.MeshStandardMaterial({ color: 0x291509, roughness: 0.3, fog: false })
  );
  soyBottle.position.set(-0.23, 0.59, -0.19);
  g.add(chiliBottle, soyBottle);

  // Genuine procedural 3D FoodsJS dish right on the street table!
  const dish = buildScaledFoodsJSDish(pantry, dishKind, { seed, left: 1.0, scale, lod: 'mid' });
  if (dish) {
    dish.group.position.set(0.04, 0.542, 0.02);
    g.add(dish.group);
  }
  return g;
}

// ================= MAIN VIETNAMESE TOWN STREET & INTERACTIVE FOOD SYSTEM =================

export function buildGiaLaiTownStreet(parentGroup, stage, maxAniso = 8) {
  const townGroup = new THREE.Group();
  parentGroup.add(townGroup);

  // Initialize shared WebGL FoodsJS Pantry!
  let pantry = null;
  const foodsSteams = [];
  try {
    pantry = createPantry({ capacity: 1280, renderer: stage?.renderer });
    pantry.setSun(new THREE.Vector3(-0.45, 0.88, 0.35), 0xffecd2, 1.05);
  } catch (err) {
    console.warn('FoodsJS WebGL pantry init error:', err);
  }

  const glowWindowMats = [];
  const signLightMats = [];
  const stringBulbs = [];
  const steamPuffs = [];
  const pedMixers = [];
  const pedestrians = [];
  const steamTex = makeSteamTexture();

  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: makeSidewalkTileTexture(maxAniso),
    roughness: 0.82,
    fog: false,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, fog: false });
  const balconyRailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.5, fog: false });

  function triggerFoodMenu(preferredId = 'pho', fallbackToast = '') {
    if (stage && typeof stage.openStreetFoodModal === 'function') {
      stage.openStreetFoodModal(preferredId);
    } else if (window.superbookShowToast && fallbackToast) {
      window.superbookShowToast(fallbackToast);
    }
  }

  // Helper to create a richly detailed 2-story Gia Lai Vietnamese shophouse facing -X (toward QL14C & school gate)
  function buildShophouse({
    x, z, width = 3.0, depth = 3.0, height = 4.6,
    glbUrl = null,
    wallHex = 0xfef3c7, trimHex = 0x1e3a8a, roofHex = 0xb91c1c,
    awningCols = ['#dc2626', '#ffffff'],
    flowerHex = 0xec4899,
    hasWaterTank = true,
    signTitle, signSub, signTop, signBot, signAccent,
    roofStyle = 'thai',
    dishId = 'pho',
    toastMsg,
  }) {
    const baseY = GROUND_Y + sampleGiaLaiElevation(x, z);
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    g.rotation.y = -Math.PI / 2; // Local +Z faces -X (toward highway & school gate!)
    townGroup.add(g);

    const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.78, fog: false });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.60, fog: false });
    const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.65, fog: false });
    const interiorGlow = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.25,
      roughness: 0.3,
      fog: false,
    });
    glowWindowMats.push(interiorGlow);

    // Deep concrete foundation plinth (-0.9m) so zero slope gaps EVER appear!
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 1.0, depth + 2.0), concreteMat);
    plinth.position.set(0, -0.46, 0.65);
    g.add(plinth);

    // Paved red-grey checkered Vietnamese sidewalk apron in front of shop
    const apron = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.08, 1.88), sidewalkMat);
    apron.position.set(0, 0.04, depth * 0.5 + 0.86);
    g.add(apron);

    const fallbackGroup = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 2, 0.04), wallMat);
    body.position.set(0, height * 0.5, 0);
    fallbackGroup.add(body);

    const shopFrame = new THREE.Mesh(new THREE.BoxGeometry(width - 0.34, 1.92, 0.14), trimMat);
    shopFrame.position.set(0, 1.02, depth * 0.5 + 0.01);
    const shopGlow = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.54, 1.72), interiorGlow);
    shopGlow.position.set(0, 1.02, depth * 0.5 + 0.09);
    fallbackGroup.add(shopFrame, shopGlow);

    const balSlab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.14, 0.65), trimMat);
    balSlab.position.set(0, 2.38, depth * 0.5 + 0.28);
    const balRail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.52, 0.06), balconyRailMat);
    balRail.position.set(0, 2.70, depth * 0.5 + 0.56);
    fallbackGroup.add(balSlab, balRail);

    for (const wx of [-width * 0.25, width * 0.25]) {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.10), trimMat);
      wFrame.position.set(wx, 3.22, depth * 0.5 + 0.02);
      const wPane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.0), interiorGlow);
      wPane.position.set(wx, 3.22, depth * 0.5 + 0.08);
      fallbackGroup.add(wFrame, wPane);
    }

    if (roofStyle === 'thai') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width, depth) * 0.78, 1.32, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, height + 0.62, 0);
      fallbackGroup.add(roof);
    } else {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.36, depth + 0.16), trimMat);
      parapet.position.set(0, height + 0.16, 0);
      fallbackGroup.add(parapet);
    }
    g.add(fallbackGroup);

    if (glbUrl) {
      loadBlenderGLB(glbUrl).then((src) => {
        if (!src) return;
        const b = src.clone(true);
        b.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material = o.material.clone();
            o.material.fog = false;
          }
        });
        g.remove(fallbackGroup);
        g.add(b);
      });
    }

    // Authentic Vietnamese Shophouse Details: Bougainvillea Balcony, AC Unit, Rooftop Inox Water Tank & Hanging Lanterns!
    const bougainvillea = createBougainvilleaCluster(width * 0.82, flowerHex);
    bougainvillea.position.set(0, 2.86, depth * 0.5 + 0.48);
    g.add(bougainvillea);

    const acUnit = createACCondenserUnit();
    acUnit.position.set(width * 0.5 + 0.12, 3.15, 0.35);
    acUnit.rotation.y = Math.PI / 2;
    g.add(acUnit);

    if (hasWaterTank) {
      const tank = createRooftopInoxWaterTank();
      tank.position.set(-0.35, height + (roofStyle === 'thai' ? 0.55 : 0.18), -0.35);
      g.add(tank);
    }

    // Hanging Red-Gold Vietnamese Street Lanterns under awning corners
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xf97316,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      fog: false,
    });
    glowWindowMats.push(lanternMat);
    for (const lx of [-width * 0.44, width * 0.44]) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), lanternMat);
      lan.scale.set(1, 1.25, 1);
      lan.position.set(lx, 1.88, depth * 0.5 + 1.10);
      g.add(lan);
    }

    // Striped Retractable Vietnamese Street Awning ("Mái hiên di động")
    const awningMat = new THREE.MeshStandardMaterial({
      map: makeStripedAwningTexture(awningCols[0], awningCols[1]),
      roughness: 0.65,
      side: THREE.DoubleSide,
      fog: false,
    });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(width + 0.10, 0.06, 1.38), awningMat);
    awning.position.set(0, 2.12, depth * 0.5 + 0.62);
    awning.rotation.x = 0.24;
    g.add(awning);

    // Crisp Illuminated Shop Signboard
    const signTex = makeShopSignTexture(signTitle, signSub, signTop, signBot, signAccent, '#ffffff', maxAniso);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.22,
      roughness: 0.35,
      fog: false,
    });
    signLightMats.push(signMat);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.74, 0.12), signMat);
    signBoard.position.set(0, 2.52, depth * 0.5 + 0.66);
    g.add(signBoard);

    if (stage && stage.registerDeskClick) {
      stage.registerDeskClick(g, () => triggerFoodMenu(dishId, toastMsg));
    }
    return g;
  }

  // =========================================================================
  // BLOCK 1 (SOUTH): BUSTLING GIA LAI FOOD ROW OPPOSITE CỔNG TRƯỜNG (z = -10.8, -7.8, -4.9)
  // =========================================================================

  // 1. QUÁN PHỞ KHÔ GIA LAI "HAI TÔ" (z = -10.8)
  const phoShop = buildShophouse({
    x: 24.3, z: -10.8, width: 3.0, depth: 3.0, height: 4.5,
    glbUrl: 'assets/models/town_shop_pho.glb?v=83',
    wallHex: 0xfef3c7, trimHex: 0xb91c1c, roofHex: 0x991b1b,
    awningCols: ['#dc2626', '#fef3c7'],
    flowerHex: 0xe11d48,
    signTitle: '🍜 PHỞ KHÔ GIA LAI',
    signSub: 'HAI TÔ ĐẶC SẢN · BẤM MUA NGAY',
    signTop: '#b91c1c', signBot: '#7f1d1d', signAccent: '#facc15',
    roofStyle: 'thai',
    dishId: 'pho',
    toastMsg: '🍜 Quán Phở Khô Gia Lai "Hai Tô" — bấm chọn món để gọi tô phở nóng hổi bốc khói!',
  });

  // Stainless Steel Noodle Cart + Simmering Broth Pot + Rising Steam
  const cart = new THREE.Group();
  cart.position.set(-0.92, 0.08, 1.60);
  const cartBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.84, 0.52, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.76, roughness: 0.24, fog: false })
  );
  cartBase.position.y = 0.42;
  const cartGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.60, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42, roughness: 0.1, fog: false })
  );
  cartGlass.position.y = 1.12;
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.86, roughness: 0.18, fog: false })
  );
  pot.position.set(0.24, 0.96, 0);
  cart.add(cartBase, cartGlass, pot);
  phoShop.add(cart);

  for (let i = 0; i < 6; i++) {
    const puffMat = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.45, depthWrite: false });
    const puff = new THREE.Sprite(puffMat);
    puff.scale.set(0.32, 0.32, 1);
    cart.add(puff);
    steamPuffs.push({ sprite: puff, phase: i / 6, baseX: 0.24, baseY: 1.18, baseZ: 0 });
  }

  const phoTable = createStreetDiningSet(pantry, 'pho', 0xdc2626, 2026, 2.15);
  phoTable.position.set(0.62, 0.08, 1.66);
  phoShop.add(phoTable);
  try {
    const phoSteam = createSteam([{ position: [0.66, 0.72, 1.68], size: 0.18 }], { strength: 0.20 });
    phoShop.add(phoSteam.mesh);
    foodsSteams.push(phoSteam);
  } catch (_) {}

  // 2. TIỆM BÁNH MÌ & TRÀ SỮA CỔNG TRƯỜNG (z = -7.8)
  const bobaShop = buildShophouse({
    x: 24.15, z: -7.8, width: 2.85, depth: 2.9, height: 4.35,
    glbUrl: 'assets/models/town_shop_boba.glb?v=83',
    wallHex: 0xe0f2fe, trimHex: 0x0284c7, roofHex: 0x0369a1,
    awningCols: ['#0ea5e9', '#ffffff'],
    flowerHex: 0xf43f5e,
    signTitle: '🥖 BÁNH MÌ & CHẢ GIÒ',
    signSub: 'ĂN VẶT CỔNG TRƯỜNG · TRÀ ĐÀO',
    signTop: '#0284c7', signBot: '#0369a1', signAccent: '#fde047',
    roofStyle: 'modern',
    dishId: 'banhmi',
    toastMsg: '🥖 Tiệm Bánh Mì & Ăn Vặt Cổng Trường — bánh mì thịt nướng giòn rụm và chả giò nóng!',
  });
  const bmTable1 = createStreetDiningSet(pantry, 'banhmi', 0x2563eb, 8181, 2.20);
  bmTable1.position.set(0.58, 0.08, 1.64);
  const bmTable2 = createStreetDiningSet(pantry, 'springrolls', 0x10b981, 7788, 2.05);
  bmTable2.position.set(-0.68, 0.08, 1.64);
  bobaShop.add(bmTable1, bmTable2);

  // 3. QUÁN GÀ NƯỚNG & CƠM LAM GIA LAI (z = -4.9 — Iconic Central Highlands Charcoal Grill Eatery!)
  const grillShop = buildShophouse({
    x: 24.2, z: -4.9, width: 2.85, depth: 2.9, height: 4.4,
    glbUrl: 'assets/models/town_eatery.glb?v=83',
    wallHex: 0xffedd5, trimHex: 0x9a3412, roofHex: 0x7c2d12,
    awningCols: ['#ea580c', '#fffbeb'],
    flowerHex: 0xf97316,
    signTitle: '🍗 GÀ NƯỚNG · CƠM LAM',
    signSub: 'ĐẶC SẢN PHỐ NÚI GIA LAI',
    signTop: '#9a3412', signBot: '#431407', signAccent: '#fde047',
    roofStyle: 'thai',
    dishId: 'satay',
    toastMsg: '🍗 Quán Gà Nướng & Cơm Lam Gia Lai — thơm lừng hương than hồng Tây Nguyên!',
  });
  const grillTable1 = createStreetDiningSet(pantry, 'satay', 0xea580c, 8102, 2.15);
  grillTable1.position.set(0.56, 0.08, 1.64);
  const grillTable2 = createStreetDiningSet(pantry, 'nasigoreng', 0xd97706, 4040, 2.05);
  grillTable2.position.set(-0.70, 0.08, 1.64);
  grillShop.add(grillTable1, grillTable2);

  // Charcoal Grill Brazier glowing warmly outside Gà Nướng shop!
  const brazier = new THREE.Group();
  brazier.position.set(1.18, 0.08, 1.50);
  const grillBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.24, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4, fog: false })
  );
  grillBox.position.y = 0.62;
  const coals = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.30),
    new THREE.MeshBasicMaterial({ color: 0xf97316, fog: false })
  );
  coals.rotation.x = -Math.PI / 2;
  coals.position.y = 0.745;
  for (const lx of [-0.24, 0.24]) {
    for (const lz of [-0.15, 0.15]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.60, 6), concreteMat);
      leg.position.set(lx, 0.30, lz);
      brazier.add(leg);
    }
  }
  brazier.add(grillBox, coals);
  grillShop.add(brazier);
  try {
    const grillSteam = createSteam([{ position: [1.18, 0.78, 1.50], size: 0.22 }], { strength: 0.22 });
    grillShop.add(grillSteam.mesh);
    foodsSteams.push(grillSteam);
  } catch (_) {}

  // =========================================================================
  // BLOCK 2 (NORTH): HIGHLAND COFFEE HOUSE & BOOK/FRUIT SHOP (z = -16.8 & -20.1)
  // =========================================================================

  // 4. QUÁN CÀ PHÊ PHỐ NÚI PLEIKU – IA GRAI (z = -16.8)
  const cafeShop = buildShophouse({
    x: 24.4, z: -16.8, width: 3.3, depth: 3.0, height: 4.2,
    glbUrl: 'assets/models/town_shop_cafe.glb?v=83',
    wallHex: 0xfde68a, trimHex: 0x78350f, roofHex: 0x451a03,
    awningCols: ['#78350f', '#fef3c7'],
    flowerHex: 0xf59e0b,
    signTitle: '☕ CÀ PHÊ PHỐ NÚI',
    signSub: 'PHIN ROBUSTA · BÁNH BAO NÓNG',
    signTop: '#451a03', signBot: '#290f02', signAccent: '#fbbf24',
    roofStyle: 'thai',
    dishId: 'filtercoffee',
    toastMsg: '☕ Quán Cà Phê Phố Núi — nhâm nhi cà phê phin Gia Lai và bánh bao hấp nóng!',
  });
  const cafeTable1 = createStreetDiningSet(pantry, 'filtercoffee', 0x78350f, 1975, 2.45);
  cafeTable1.position.set(-0.74, 0.08, 1.68);
  const cafeTable2 = createStreetDiningSet(pantry, 'baozi', 0x78350f, 5566, 2.05);
  cafeTable2.position.set(0.74, 0.08, 1.68);
  cafeShop.add(cafeTable1, cafeTable2);
  try {
    const baoSteam = createSteam([{ position: [0.78, 0.72, 1.70], size: 0.16 }], { strength: 0.18 });
    cafeShop.add(baoSteam.mesh);
    foodsSteams.push(baoSteam);
  } catch (_) {}

  // Warm fairy string lights along Café awning edge
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 6);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4, roughness: 0.2, fog: false,
  });
  for (let b = -3; b <= 3; b++) {
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(b * 0.48, 1.98 - Math.cos(b * 0.5) * 0.06, 2.74);
    cafeShop.add(bulb);
    stringBulbs.push(bulb);
  }

  // 5. NHÀ SÁCH & SẠP TRÁI CÂY CÔ LAN (z = -20.1)
  const bookShop = buildShophouse({
    x: 23.7, z: -20.1, width: 3.2, depth: 2.9, height: 4.8,
    glbUrl: 'assets/models/town_shop_book.glb?v=83',
    wallHex: 0xf1f5f9, trimHex: 0x15803d, roofHex: 0x166534,
    awningCols: ['#16a34a', '#f0fdf4'],
    flowerHex: 0xec4899,
    signTitle: '📚 NHÀ SÁCH & TRÁI CÂY',
    signSub: 'VỞ Ô LI · ĐỒ DÙNG · HOA QUẢ TƯƠI',
    signTop: '#15803d', signBot: '#14532d', signAccent: '#fde047',
    roofStyle: 'thai',
    dishId: 'tropicalfruit',
    toastMsg: '📚 Nhà Sách & Sạp Trái Cây Cô Lan — đầy đủ sách vở và hoa quả nhiệt đới tươi mát!',
  });
  const fruitStand = createStreetDiningSet(pantry, 'tropicalfruit', 0x16a34a, 9900, 2.05);
  fruitStand.position.set(0.62, 0.08, 1.62);
  bookShop.add(fruitStand);

  // =========================================================================
  // VIP INTERACTIVE STREET-FOOD TASTING TABLE ("BÀN THƯỞNG THỨC MÓN EM MUA")
  // Sits at (x = 22.48, z = -9.28) right between Phở Khô & Bánh Mì!
  // =========================================================================
  const vipX = 22.48;
  const vipZ = -9.28;
  const vipBaseY = GROUND_Y + sampleGiaLaiElevation(vipX, vipZ) + 0.08;
  const vipTableGroup = new THREE.Group();
  vipTableGroup.position.set(vipX, vipBaseY, vipZ);
  townGroup.add(vipTableGroup);

  const woodTableMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45, fog: false });
  const steelLegMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.22, fog: false });
  const vipTop = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.05, 0.76, 2, 0.015), woodTableMat);
  vipTop.position.y = 0.54;
  vipTableGroup.add(vipTop);
  [[-0.40, -0.30], [0.40, -0.30], [-0.40, 0.30], [0.40, 0.30]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8), steelLegMat);
    leg.position.set(lx, 0.27, lz);
    vipTableGroup.add(leg);
  });
  for (const sz of [-0.58, 0.58]) {
    const st = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.18, 0.35, 10),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, fog: false })
    );
    st.position.set(0, 0.175, sz);
    vipTableGroup.add(st);
  }
  // Wooden serving mat + iced tea glass (trà đá miễn phí!) on VIP table
  const placeMat = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.012, 0.50, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75, fog: false })
  );
  placeMat.position.set(0.02, 0.57, 0);
  const icedTea = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.036, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72, roughness: 0.12, fog: false })
  );
  icedTea.position.set(0.32, 0.625, -0.22);
  vipTableGroup.add(placeMat, icedTea);

  // Sidewalk A-Frame Chalkboard Menu Stand beside VIP Table (clickable to open menu!)
  const menuStand = new THREE.Group();
  menuStand.position.set(vipX - 0.18, vipBaseY, vipZ + 0.86);
  menuStand.rotation.y = -0.32;
  const menuBoard = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.82, 0.06, 2, 0.015),
    new THREE.MeshBasicMaterial({ map: makeMenuStandTexture(maxAniso), fog: false })
  );
  menuBoard.position.y = 0.48;
  menuStand.add(menuBoard);
  townGroup.add(menuStand);
  if (stage && stage.registerDeskClick) {
    stage.registerDeskClick(menuStand, () => triggerFoodMenu('pho'));
    stage.registerDeskClick(vipTableGroup, () => triggerFoodMenu('pho'));
  }

  const vipDishAnchor = new THREE.Group();
  vipDishAnchor.position.set(0.0, 0.578, 0.0);
  vipTableGroup.add(vipDishAnchor);

  let vipSteam = null;
  try {
    vipSteam = createSteam([{ position: [0, 0.14, 0], size: 0.22 }], { strength: 0.0 });
    vipDishAnchor.add(vipSteam.mesh);
    foodsSteams.push(vipSteam);
  } catch (_) {}

  // Default welcome dish on VIP table: steaming Phở Khô Gia Lai!
  let activeVipOrder = null;
  let activeVipDishObj = null;

  function sliceFoodGeometryPortion(dishObj, kind, leftAmount) {
    if (!dishObj || !dishObj.group || leftAmount >= 0.99) return;
    const bodyMesh = dishObj.group.children.find((c) => c.isMesh && c.name.endsWith('.body'));
    if (!bodyMesh || !bodyMesh.geometry || !bodyMesh.geometry.index) return;

    const geom = bodyMesh.geometry;
    const pos = geom.attributes.position;
    const food = geom.attributes.food;
    if (!pos || !food) return;

    // Identify the bottom-most plate / bowl / board / cup / banana-leaf slot so tableware stays 100% intact!
    let minY = Infinity;
    let baseSlot = -1;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) {
        minY = y;
        baseSlot = Math.round(food.getX(i));
      }
    }

    // Measure horizontal X span of actual edible food vertices (excluding base tableware)
    let minFoodX = Infinity;
    let maxFoodX = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      if (Math.round(food.getX(i)) === baseSlot) continue;
      const x = pos.getX(i);
      if (x < minFoodX) minFoodX = x;
      if (x > maxFoodX) maxFoodX = x;
    }
    if (!Number.isFinite(minFoodX) || maxFoodX <= minFoodX) return;

    const cutX = minFoodX + (maxFoodX - minFoodX) * Math.max(0, leftAmount);
    const srcIdx = geom.index.array;
    const kept = [];
    for (let t = 0; t < srcIdx.length; t += 3) {
      const a = srcIdx[t];
      const b = srcIdx[t + 1];
      const c = srcIdx[t + 2];
      const slotA = Math.round(food.getX(a));
      if (slotA === baseSlot) {
        kept.push(a, b, c);
        continue;
      }
      if (leftAmount <= 0.01) continue; // Finished eating -> clean empty bowl/plate/board!
      const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
      if (cx <= cutX) {
        kept.push(a, b, c);
      }
    }
    geom.setIndex(kept);
    geom.computeBoundingSphere();
  }

  function rebuildVipDishMesh(item, leftAmount) {
    if (activeVipDishObj) {
      activeVipDishObj.dispose();
      activeVipDishObj = null;
    }
    activeVipDishObj = buildScaledFoodsJSDish(pantry, item.kind, {
      seed: item.seed,
      left: Math.max(0.05, leftAmount),
      scale: item.scale,
      lod: 'near',
    });
    if (activeVipDishObj) {
      sliceFoodGeometryPortion(activeVipDishObj, item.kind, leftAmount);
      vipDishAnchor.add(activeVipDishObj.group);
    }
    if (vipSteam) {
      vipSteam.strength = (item.hot && leftAmount > 0.02) ? 0.24 * Math.min(1, leftAmount + 0.3) : 0.0;
    }
  }

  function spawnServeSparkles() {
    if (!stage || !stage.scene) return;
    const worldPos = new THREE.Vector3();
    vipDishAnchor.getWorldPosition(worldPos);
    const burst = new THREE.Group();
    burst.position.copy(worldPos).add(new THREE.Vector3(0, 0.22, 0));
    stage.scene.add(burst);
    const geo = new THREE.OctahedronGeometry(0.038, 0);
    const cols = [0xfacc15, 0xf97316, 0x4ade80, 0x38bdf8];
    const parts = [];
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true, opacity: 1 });
      const m = new THREE.Mesh(geo, mat);
      const a = (i / 18) * Math.PI * 2;
      const spd = 0.018 + Math.random() * 0.022;
      m.userData = { vx: Math.cos(a) * spd, vy: 0.028 + Math.random() * 0.02, vz: Math.sin(a) * spd, life: 1.0 };
      burst.add(m);
      parts.push(m);
    }
    const step = () => {
      let alive = false;
      for (const p of parts) {
        if (p.userData.life <= 0) continue;
        alive = true;
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.0012;
        p.userData.life -= 0.032;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        p.material.opacity = Math.max(0, p.userData.life);
      }
      if (alive) requestAnimationFrame(step);
      else {
        stage.scene.remove(burst);
        geo.dispose();
        parts.forEach((p) => p.material.dispose());
      }
    };
    requestAnimationFrame(step);
  }

  function focusCameraOnVipFoodTable(duration = 820) {
    if (!stage || !stage.camera || !stage.controls) return;
    const wp = new THREE.Vector3();
    vipDishAnchor.getWorldPosition(wp);
    stage.currentPreset = 'food-table';
    stage.isFreeRoam = true;
    stage.controls.minPolarAngle = 0.12;
    stage.controls.maxPolarAngle = Math.PI * 0.86;
    stage.controls.minAzimuthAngle = -Infinity;
    stage.controls.maxAzimuthAngle = Infinity;
    stage.controls.minDistance = 0.35;
    stage.controls.maxDistance = 14.0;
    // Position camera at the dining stool (x = wp.x - 0.68 ≈ 21.80, inside shop apron so sidewalk pedestrians at x <= 21.60 NEVER walk in front of lens!)
    stage.tween(stage.camera.position, { x: wp.x - 0.68, y: wp.y + 0.50, z: wp.z + 0.40 }, duration, null, 'easeInOutQuint');
    stage.tween(stage.controls.target, { x: wp.x + 0.02, y: wp.y + 0.06, z: wp.z }, duration, null, 'easeInOutQuint');
    stage.tween(stage.camera, { fov: 44 }, duration, () => stage.camera.updateProjectionMatrix(), 'easeInOutQuint');
    if (stage.onWalkZoneChange) stage.onWalkZoneChange('town');
  }

  // Wallet persistence
  let walletBalance = 150000;
  try {
    const savedW = Number(localStorage.getItem(WALLET_KEY));
    if (Number.isFinite(savedW) && savedW >= 0) walletBalance = savedW;
  } catch (_) {}
  const saveWallet = () => {
    try { localStorage.setItem(WALLET_KEY, String(walletBalance)); } catch (_) {}
  };

  // Serve initial display dish on VIP table
  rebuildVipDishMesh(GIA_LAI_STREET_MENU[0], 1.0);

  if (stage) {
    stage.streetFoodShop = {
      getMenu: () => GIA_LAI_STREET_MENU,
      getBalance: () => walletBalance,
      getActiveOrder: () => activeVipOrder,
      focusTable: () => focusCameraOnVipFoodTable(780),
      addBonusMoney(amount = 50000) {
        walletBalance += amount;
        saveWallet();
        return walletBalance;
      },
      orderDish(itemId) {
        const item = GIA_LAI_STREET_MENU.find((m) => m.id === itemId) || GIA_LAI_STREET_MENU[0];
        let bonusGranted = false;
        if (walletBalance < item.price) {
          walletBalance += 60000;
          bonusGranted = true;
        }
        walletBalance -= item.price;
        saveWallet();

        activeVipOrder = {
          item,
          left: 1.0,
          bitesTaken: 0,
        };
        rebuildVipDishMesh(item, 1.0);
        focusCameraOnVipFoodTable(840);
        spawnServeSparkles();
        return { order: activeVipOrder, balance: walletBalance, bonusGranted };
      },
      takeBite() {
        if (!activeVipOrder) {
          activeVipOrder = { item: GIA_LAI_STREET_MENU[0], left: 1.0, bitesTaken: 0 };
        }
        const steps = [0.68, 0.36, 0.08, 0.0];
        const nextLeft = steps[Math.min(steps.length - 1, activeVipOrder.bitesTaken)];
        activeVipOrder.bitesTaken += 1;
        activeVipOrder.left = nextLeft;
        rebuildVipDishMesh(activeVipOrder.item, nextLeft);
        spawnServeSparkles();
        return { ...activeVipOrder, finished: nextLeft <= 0.01 };
      },
    };
  }

  // =========================================================================
  // VIETNAMESE CONCRETE UTILITY POLES, OVERHEAD WIRES & PARKED MOTORBIKES
  // =========================================================================
  const poleX = 21.85;
  const poleZs = [-4.2, -11.9, -15.4, -21.8];
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82, fog: false });
  const crossArmMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4, fog: false });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, fog: false });
  const poleTips = [];

  poleZs.forEach((pz, idx) => {
    const py = GROUND_Y + sampleGiaLaiElevation(poleX, pz);
    const pg = new THREE.Group();
    pg.position.set(poleX, py, pz);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 5.4, 10), poleMat);
    mast.position.y = 2.65;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.07), crossArmMat);
    arm.position.set(0, 5.05, 0);
    pg.add(mast, arm);

    // Street Name Plaque on the main gate-facing pole!
    if (idx === 1) {
      const stSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.28, 0.04),
        new THREE.MeshBasicMaterial({ map: makeStreetNameSignTex(maxAniso), fog: false })
      );
      stSign.rotation.y = -Math.PI / 2;
      stSign.position.set(-0.14, 2.75, 0);
      pg.add(stSign);
    }
    townGroup.add(pg);
    poleTips.push(new THREE.Vector3(poleX, py + 5.05, pz));
  });

  // Gently sagging overhead power lines connecting utility poles
  for (let i = 0; i < poleTips.length - 1; i++) {
    const a = poleTips[i];
    const b = poleTips[i + 1];
    for (const dx of [-0.34, 0.34]) {
      const mid = new THREE.Vector3((a.x + b.x) * 0.5 + dx, (a.y + b.y) * 0.5 - 0.28, (a.z + b.z) * 0.5);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x + dx, a.y, a.z),
        mid,
        new THREE.Vector3(b.x + dx, b.y, b.z),
      ]);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.012, 5, false), wireMat);
      townGroup.add(cable);
    }
  }

  // Parked Motorbikes angled neatly on shop aprons (x = 22.85, completely clear of x = 21.3..21.6 sidewalk!)
  loadBlenderGLB('assets/models/vehicle_motorbike.glb?v=83').then((bikeSrc) => {
    if (!bikeSrc) return;
    [
      { x: 22.85, z: -11.65, rotY: 0.55 },
      { x: 22.82, z: -6.35,  rotY: -0.42 },
      { x: 22.88, z: -18.05, rotY: 0.48 },
    ].forEach(( spot ) => {
      const by = GROUND_Y + sampleGiaLaiElevation(spot.x, spot.z) + 0.08;
      const bike = bikeSrc.clone(true);
      bike.scale.setScalar(0.78);
      bike.position.set(spot.x, by, spot.z);
      bike.rotation.y = spot.rotY;
      bike.traverse((o) => {
        if (o.isMesh && o.material) {
          o.material = o.material.clone();
          o.material.fog = false;
        }
      });
      townGroup.add(bike);
    });
  });

  // 4B. RESIDENTIAL NEIGHBORHOOD HOUSES BEHIND THE SHOPHOUSES (2-story red-tile villas & eateries!)
  const neighborhoodHouses = [
    { x: 28.4, z: -8.6,  rotY: -Math.PI / 2, glb: 'assets/models/town_house_villa.glb?v=83', msg: '🏡 Khu dân cư phố thị Ia Grai — những ngôi nhà mái ngói đỏ yên bình ngay sát cổng trường!' },
    { x: 28.6, z: -17.8, rotY: -Math.PI / 2, glb: 'assets/models/town_house_villa.glb?v=83', msg: '🏡 Nhà dân khu phố thị Ia Grai nằm cạnh vườn cà phê xanh mát!' },
    { x: 28.4, z: -4.8,  rotY: -Math.PI / 2, glb: 'assets/models/town_eatery.glb?v=83',      msg: '🍲 Quán cơm gia đình Gia Lai dành cho phụ huynh và thầy cô!' },
  ];
  neighborhoodHouses.forEach((nh) => {
    const baseY = GROUND_Y + sampleGiaLaiElevation(nh.x, nh.z);
    const holder = new THREE.Group();
    holder.position.set(nh.x, baseY, nh.z);
    holder.rotation.y = nh.rotY;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 4.4), concreteMat);
    plinth.position.y = -0.44;
    holder.add(plinth);
    townGroup.add(holder);
    loadBlenderGLB(nh.glb).then((src) => {
      if (!src) return;
      const b = src.clone(true);
      b.traverse((o) => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.fog = false; } });
      holder.add(b);
    });
    if (stage && stage.registerDeskClick) {
      stage.registerDeskClick(holder, () => {
        if (window.superbookShowToast) window.superbookShowToast(nh.msg);
      });
    }
  });

  // 4C. REALISTIC READY PLAYER ME HUMANS WITH GENUINE 53-CHANNEL MOCAP WALK BOUND DIRECTLY IN THREE.JS!
  const walkAnimPromise = loadBlenderGLTF('assets/models/rpm_walk_anim.glb?v=85').then((animRes) => {
    if (!animRes || !animRes.animations || !animRes.animations.length) return null;
    const clip = animRes.animations[0].clone();
    clip.tracks = clip.tracks.filter((tr) => !tr.name.endsWith('.position'));
    return clip;
  });

  const walkerSpecs = [
    { glb: 'assets/models/real_ped_man.glb?v=85',   scale: 0.85, x: 21.30, zA: -4.6,  zB: -11.4, speed: 0.92, phase: 0.12, outfitTint: null,     hairTint: null },
    { glb: 'assets/models/real_ped_woman.glb?v=85', scale: 0.84, x: 21.56, zA: -11.2, zB: -4.8,  speed: 0.86, phase: 0.60, outfitTint: 0x1e3a8a, hairTint: 0x2c1b12 },
    { glb: 'assets/models/real_ped_man.glb?v=85',   scale: 0.86, x: 21.38, zA: -15.4, zB: -20.8, speed: 0.88, phase: 0.22, outfitTint: 0x93c5fd, hairTint: null },
    { glb: 'assets/models/real_ped_woman.glb?v=85', scale: 0.83, x: 21.60, zA: -20.6, zB: -15.6, speed: 0.82, phase: 0.78, outfitTint: 0x7f1d1d, hairTint: 0x1c1410 },
    { glb: 'assets/models/real_ped_man.glb?v=85',   scale: 0.84, x: 15.65, zA: -6.4,  zB: -10.8, speed: 0.85, phase: 0.40, outfitTint: 0xbbf7d0, hairTint: null },
  ];
  walkerSpecs.forEach((ws) => {
    const wrap = new THREE.Group();
    townGroup.add(wrap);
    const entry = { wrap, ...ws, dir: 1, tPos: ws.phase };
    pedestrians.push(entry);
    Promise.all([loadBlenderGLTF(ws.glb), walkAnimPromise]).then(([res, walkClip]) => {
      if (!res) return;
      const model = cloneSkinnedGLB(res.scene);
      model.scale.setScalar(ws.scale);
      model.traverse((o) => {
        if (o.isSkinnedMesh) o.frustumCulled = false;
        if (o.isMesh && o.material) {
          const mat = o.material.clone();
          mat.fog = false;
          if (ws.outfitTint && /Top|Outfit|Shirt|Dress|Coat/i.test(o.name + ' ' + mat.name)) {
            mat.color.multiply(new THREE.Color(ws.outfitTint));
          }
          if (ws.hairTint && /Hair/i.test(o.name + ' ' + mat.name)) {
            mat.color.setHex(ws.hairTint);
          }
          o.material = mat;
        }
      });
      wrap.add(model);
      if (walkClip) {
        const mixer = new THREE.AnimationMixer(model);
        const act = mixer.clipAction(walkClip);
        act.timeScale = ws.speed * 1.15;
        act.play();
        mixer.update(ws.phase * 1.9);
        pedMixers.push(mixer);
      }
    });
  });

  // 5. Lush Street Shade Trees along the Town Sidewalk
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9, fog: false });
  const canopyMatA = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72, fog: false });
  const canopyMatB = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72, fog: false });
  [
    [22.1, -3.3],
    [22.2, -12.3],
    [22.2, -15.0],
    [21.4, -22.1],
  ].forEach(([tx, tz], idx) => {
    const ty = GROUND_Y + sampleGiaLaiElevation(tx, tz);
    const tr = new THREE.Group();
    tr.position.set(tx, ty, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 2.15, 8), barkMat);
    trunk.position.y = 0.95;
    tr.add(trunk);
    const puffs = [
      [0, 2.25, 0, 0.76],
      [-0.45, 2.02, 0.25, 0.54],
      [0.45, 2.05, -0.22, 0.56],
      [0.12, 2.55, 0.28, 0.50],
    ];
    puffs.forEach(([px, py, pz, pr], pi) => {
      const cMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 1), (idx + pi) % 2 === 0 ? canopyMatA : canopyMatB);
      cMesh.position.set(px, py, pz);
      tr.add(cMesh);
    });
    townGroup.add(tr);
  });

  let lastT = null;

  return {
    group: townGroup,
    update(t, isNight, isSunset) {
      const dt = lastT === null ? 0.016 : Math.max(0.001, Math.min(0.06, t - lastT));
      lastT = t;

      // Advance FoodsJS procedural 3D WebGL steam plumes!
      for (const st of foodsSteams) st.time = t;

      // Sync FoodsJS subsurface sun lighting with Time-of-Day
      if (pantry) {
        if (isNight) pantry.setSun(new THREE.Vector3(-0.3, 0.9, 0.2), 0xffcf87, 0.55);
        else if (isSunset) pantry.setSun(new THREE.Vector3(-0.7, 0.45, 0.4), 0xff9e5e, 0.95);
        else pantry.setSun(new THREE.Vector3(-0.45, 0.88, 0.35), 0xffecd2, 1.05);
      }

      // Advance walking Ready Player Me townspeople along the street sidewalks!
      for (const m of pedMixers) m.update(dt);
      for (const p of pedestrians) {
        const span = Math.max(0.5, Math.abs(p.zB - p.zA));
        p.tPos += (p.speed * dt / span) * p.dir;
        if (p.tPos >= 1) { p.tPos = 1; p.dir = -1; }
        else if (p.tPos <= 0) { p.tPos = 0; p.dir = 1; }
        const curZ = p.zA + (p.zB - p.zA) * p.tPos;
        const curY = GROUND_Y + sampleGiaLaiElevation(p.x, curZ) + 0.08;
        p.wrap.position.set(p.x, curY, curZ);
        const dz = (p.zB - p.zA) * p.dir;
        p.wrap.rotation.y = dz >= 0 ? 0 : Math.PI;
      }

      // Rising steam puffs above Phở Khô broth pot
      for (const sp of steamPuffs) {
        const life = (t * 0.42 + sp.phase) % 1;
        sp.sprite.position.set(
          sp.baseX + Math.sin(t * 2.1 + sp.phase * 6.28) * 0.08,
          sp.baseY + life * 0.75,
          sp.baseZ + Math.cos(t * 1.7 + sp.phase * 6.28) * 0.05
        );
        const s = 0.22 + life * 0.34;
        sp.sprite.scale.set(s, s, 1);
        sp.sprite.material.opacity = Math.sin(life * Math.PI) * 0.52;
      }

      // Warm town street glow at Sunset & Night!
      const winGlow = isNight ? 1.55 : isSunset ? 0.78 : 0.14;
      for (const m of glowWindowMats) m.emissiveIntensity = winGlow;
      const signGlow = isNight ? 1.15 : isSunset ? 0.55 : 0.18;
      for (const m of signLightMats) m.emissiveIntensity = signGlow;
      bulbMat.emissiveIntensity = isNight ? 2.8 : isSunset ? 1.35 : 0.25;
    },
  };
}

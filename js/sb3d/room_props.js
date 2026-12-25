import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { computeClockHandAngles, stepNewtonCradle, getRankCertificate } from './room_life_math.js?v=62';

function makeWallClockFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4a24c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r0 = isHour ? 196 : 212;
    const r1 = 224;
    ctx.strokeStyle = isHour ? '#1e293b' : '#94a3b8';
    ctx.lineWidth = isHour ? 6 : 2.5;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(h), 256 + Math.cos(a) * 162, 256 + Math.sin(a) * 162);
  }

  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SUPERBOOK', 256, 178);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeButterflyWingTexture(primaryHex, edgeHex, spotHex) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.ellipse(66, 46, 54, 34, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(54, 88, 38, 26, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = edgeHex;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(66, 46, 51, 31, -0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(54, 88, 35, 23, 0.25, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = spotHex;
  [[82, 40, 10], [60, 86, 8], [104, 36, 4], [108, 48, 4]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function notifyToast(msg) {
  if (typeof window !== 'undefined' && window.superbookShowToast) {
    window.superbookShowToast(msg);
  }
}

export function buildInteractiveRoomAndDeskProps(stage, { corkFaceMat } = {}) {
  const scene = stage.scene;
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.48, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a844, metalness: 0.85, roughness: 0.22 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 });

  // ================= 1. REAL-TIME 3D ANALOG WALL CLOCK =================
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0.28, 3.05, -5.00);

  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.66, 0.12, 32), walnutMat);
  clockRim.rotation.x = Math.PI / 2;
  const clockBrassBezel = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.028, 12, 32), brassMat);
  clockBrassBezel.position.z = 0.06;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.57, 32),
    new THREE.MeshBasicMaterial({ map: makeWallClockFaceTexture() })
  );
  clockFace.position.z = 0.065;

  const makeHand = (w, len, colorHex, zOff) => {
    const pivot = new THREE.Group();
    pivot.position.z = zOff;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(w, len, 0.012),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    bar.position.y = len * 0.42;
    pivot.add(bar);
    return pivot;
  };
  const hourHand = makeHand(0.036, 0.28, 0x0f172a, 0.078);
  const minuteHand = makeHand(0.025, 0.40, 0x1e293b, 0.086);
  const secondHand = makeHand(0.012, 0.45, 0xdc2626, 0.094);
  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 14), brassMat);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.095;

  // Swinging brass pendulum below clock
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, -0.58, 0.02);
  const pendRod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.56, 8), brassMat);
  pendRod.position.y = -0.28;
  const pendBob = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.032, 20), brassMat);
  pendBob.rotation.x = Math.PI / 2;
  pendBob.position.y = -0.56;
  pendulumPivot.add(pendRod, pendBob);

  clockGroup.add(clockRim, clockBrassBezel, clockFace, hourHand, minuteHand, secondHand, centerPin, pendulumPivot);
  scene.add(clockGroup);

  if (stage.registerDeskClick) {
    stage.registerDeskClick(clockGroup, () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      if (window.superbookSound && window.superbookSound.playClockChime) {
        window.superbookSound.playClockChime();
      }
      notifyToast(`🕰️ Đồng hồ treo tường: Bây giờ là ${hh}:${mm} — Chúc em học bài thật vui!`);
    });
  }

  // ================= 2. FLOATING WALL SHELF + WARM FAIRY LIGHTS =================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(2.85, 4.18, -4.82);

  const plank = new THREE.Mesh(new RoundedBoxGeometry(3.85, 0.12, 0.48, 2, 0.02), walnutMat);
  plank.castShadow = true;
  shelfGroup.add(plank);

  const bracketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
  [-1.35, 1.35].forEach((bx) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.32), bracketMat);
    br.position.set(bx, -0.18, -0.05);
    shelfGroup.add(br);
  });

  // Mini hardcover book stack on shelf
  const shelfBooks = [
    [-1.42, 0.12, 0x2563eb, 0.22, 0.42, 0.32],
    [-1.18, 0.12, 0xe11d48, 0.20, 0.38, 0.30],
    [-0.96, 0.12, 0x0f766e, 0.22, 0.44, 0.32]
  ];
  shelfBooks.forEach(([x, y, col, w, h, d]) => {
    const b = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
    );
    b.position.set(x, y + h / 2 - 0.06, 0.02);
    shelfGroup.add(b);
  });

  // Mini Space Astronaut Figurine on wall shelf!
  const astro = new THREE.Group();
  astro.position.set(0.95, 0.06, 0.04);
  const astroMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const aTorso = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.26, 0.15, 2, 0.04), astroMat);
  aTorso.position.y = 0.22;
  const aHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), astroMat);
  aHead.position.y = 0.44;
  const aVisor = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.12 })
  );
  aVisor.position.set(0, 0.44, 0.065);
  const aLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10), astroMat);
  aLegL.position.set(-0.055, 0.07, 0);
  const aLegR = aLegL.clone();
  aLegR.position.x = 0.055;
  astro.add(aTorso, aHead, aVisor, aLegL, aLegR);
  shelfGroup.add(astro);

  // Draped Warm Golden Fairy Light Garland across the shelf & upper wall!
  const fairyBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7, emissive: 0xffb703, emissiveIntensity: 0.45, roughness: 0.25
  });
  const fairyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.90, -0.02, 0.26),
    new THREE.Vector3(-1.05, -0.28, 0.28),
    new THREE.Vector3( 0.00, -0.04, 0.26),
    new THREE.Vector3( 1.05, -0.28, 0.28),
    new THREE.Vector3( 1.90, -0.02, 0.26)
  ]);
  const fairyWire = new THREE.Mesh(
    new THREE.TubeGeometry(fairyCurve, 32, 0.009, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x334155 })
  );
  shelfGroup.add(fairyWire);
  const fairyBulbs = [];
  for (let i = 1; i <= 13; i++) {
    const pt = fairyCurve.getPoint(i / 14);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), fairyBulbMat);
    bulb.position.set(pt.x, pt.y - 0.035, pt.z);
    shelfGroup.add(bulb);
    fairyBulbs.push(bulb);
  }
  const fairyGlowLight = new THREE.PointLight(0xffc971, 0.35, 5.0);
  fairyGlowLight.position.set(0, -0.15, 0.55);
  shelfGroup.add(fairyGlowLight);
  scene.add(shelfGroup);

  // ================= 3. INTERACTIVE 3D NEWTON'S CRADLE (RIGHT DESK) =================
  const cradleGroup = new THREE.Group();
  cradleGroup.position.set(4.76, 0, -0.22);
  cradleGroup.rotation.y = -0.28;
  cradleGroup.scale.setScalar(0.78);

  const cradleBase = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.09, 0.48, 2, 0.025), walnutMat);
  cradleBase.position.y = 0.045;
  cradleBase.castShadow = true;
  cradleGroup.add(cradleBase);

  const archH = 0.62;
  [-0.18, 0.18].forEach((az) => {
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, archH, 10), chromeMat);
    postL.position.set(-0.38, 0.09 + archH / 2, az);
    const postR = postL.clone();
    postR.position.x = 0.38;
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.78, 10), chromeMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, 0.09 + archH, az);
    cradleGroup.add(postL, postR, topBar);
  });

  const ballR = 0.056;
  const stringLen = 0.44;
  const cradlePivots = [];
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
  for (let i = 0; i < 5; i++) {
    const bx = (i - 2) * (ballR * 2.02);
    const piv = new THREE.Group();
    piv.position.set(bx, 0.09 + archH, 0);
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, stringLen, 6), wireMat);
    s1.position.set(0, -stringLen / 2, 0.08);
    s1.rotation.x = 0.19;
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, stringLen, 6), wireMat);
    s2.position.set(0, -stringLen / 2, -0.08);
    s2.rotation.x = -0.19;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(ballR, 18, 14), chromeMat);
    ball.position.y = -stringLen;
    ball.castShadow = true;
    piv.add(s1, s2, ball);
    cradleGroup.add(piv);
    cradlePivots.push(piv);
  }
  scene.add(cradleGroup);

  let cradleEnergy = 0.52;
  let cradlePhase = 0;
  let prevCradleSin = 0;
  if (stage.registerDeskClick) {
    stage.registerDeskClick(cradleGroup, () => {
      cradleEnergy = 1.0;
      if (window.superbookSound && window.superbookSound.playNewtonClack) {
        window.superbookSound.playNewtonClack();
      }
      notifyToast('⚙️ Con lắc Newton 3D: Lực truyền qua 5 viên bi thép cực đều!');
    });
  }

  // ================= 4. INTERACTIVE MINI LO-FI BLUETOOTH SPEAKER 3D =================
  const speakerGroup = new THREE.Group();
  speakerGroup.position.set(-4.95, 0, -1.25);
  speakerGroup.rotation.y = 0.42;
  speakerGroup.scale.setScalar(0.80);

  const spBox = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.44, 0.36, 3, 0.045), walnutMat);
  spBox.position.y = 0.22;
  spBox.castShadow = true;
  const spFace = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 0.34, 0.04, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 })
  );
  spFace.position.set(0, 0.22, 0.17);
  const wooferRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 24), brassMat);
  wooferRing.position.set(-0.14, 0.22, 0.195);
  const wooferCone = new THREE.Mesh(
    new THREE.CircleGeometry(0.098, 20),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 })
  );
  wooferCone.position.set(-0.14, 0.22, 0.193);

  // 5-bar glowing EQ LED bars on right half of speaker
  const eqBars = [];
  const eqColors = [0x38bdf8, 0x22c55e, 0xfacc15, 0xf97316, 0xec4899];
  for (let i = 0; i < 5; i++) {
    const barMat = new THREE.MeshStandardMaterial({
      color: eqColors[i], emissive: eqColors[i], emissiveIntensity: 0.18, roughness: 0.3
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.02), barMat);
    bar.position.set(0.06 + i * 0.052, 0.18, 0.195);
    speakerGroup.add(bar);
    eqBars.push({ mesh: bar, mat: barMat, ph: i * 1.1 });
  }
  const spKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 16), brassMat);
  spKnob.position.set(0.24, 0.455, 0);
  speakerGroup.add(spBox, spFace, wooferRing, wooferCone, spKnob);
  scene.add(speakerGroup);

  if (stage.registerDeskClick) {
    stage.registerDeskClick(speakerGroup, () => {
      const playing = window.superbookSound && window.superbookSound.toggleLofiMusic
        ? window.superbookSound.toggleLofiMusic()
        : false;
      notifyToast(playing
        ? '🎵 Loa Lo-Fi Mini: Đang phát giai điệu học bài thư giãn! (Bấm lại để tắt)'
        : '🔇 Đã tắt nhạc Loa Lo-Fi Mini.');
    });
  }

  // ================= 5. PET TREAT DISH (LURE PUPPY!) =================
  stage._petLure = { active: false, x: 0, z: 0, timer: 0, kind: 'treat' };

  const treatBowl = new THREE.Group();
  treatBowl.position.set(4.68, 0, 1.95);
  treatBowl.scale.setScalar(0.92);
  const bowlOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.11, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  bowlOuter.position.y = 0.055;
  bowlOuter.castShadow = true;
  const kibbleMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  for (let i = 0; i < 7; i++) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), kibbleMat);
    const a = (i / 7) * Math.PI * 2;
    k.position.set(Math.cos(a) * 0.09, 0.11, Math.sin(a) * 0.09);
    treatBowl.add(k);
  }
  treatBowl.add(bowlOuter);
  scene.add(treatBowl);

  if (stage.registerDeskClick) {
    stage.registerDeskClick(treatBowl, () => {
      stage._petLure = { active: true, x: treatBowl.position.x, z: treatBowl.position.z, timer: 7.0, kind: 'treat' };
      if (window.superbookSound && window.superbookSound.playDogBark) window.superbookSound.playDogBark();
      notifyToast('🦴 Đã gọi bằng bát bánh thưởng! Bé Cún Cưng đang chạy lon ton tới!');
    });
  }

  // ================= 7. FLOATING 3D PINK HEART PARTICLES WHEN PETTING ANIMALS =================
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.08);
  heartShape.bezierCurveTo(0.12, 0.02, 0.14, 0.14, 0.06, 0.16);
  heartShape.bezierCurveTo(0.02, 0.17, 0, 0.13, 0, 0.11);
  heartShape.bezierCurveTo(0, 0.13, -0.02, 0.17, -0.06, 0.16);
  heartShape.bezierCurveTo(-0.14, 0.14, -0.12, 0.02, 0, -0.08);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.035, bevelEnabled: false });
  heartGeo.center();

  const activeHearts = [];
  stage.spawnPetHearts = (worldPos) => {
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf43f5e : 0xfb7185,
        transparent: true,
        opacity: 1
      });
      const m = new THREE.Mesh(heartGeo, mat);
      m.position.set(
        worldPos.x + (Math.random() - 0.5) * 0.35,
        (worldPos.y || 0.35) + 0.22 + i * 0.06,
        worldPos.z + (Math.random() - 0.5) * 0.35
      );
      m.scale.setScalar(0.7 + Math.random() * 0.45);
      scene.add(m);
      activeHearts.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.65 + Math.random() * 0.35,
        life: 1.55 + Math.random() * 0.35
      });
    }
  };

  // ================= 8. 3 VIBRANT PROCEDURAL 3D FLAPPING BUTTERFLIES (ZERO ERRORS!) =================
  const bfGroup = new THREE.Group();
  const bfSpecs = [
    { primary: '#f97316', edge: '#111827', spot: '#fef08a', cx: -3.2, cy: 1.75, cz: -3.85, rx: 1.1, rz: 0.55, spd: 0.72, ph: 0.0, scale: 0.22 },
    { primary: '#38bdf8', edge: '#0f172a', spot: '#e0f2fe', cx: -2.4, cy: 2.15, cz: -4.15, rx: 1.35, rz: 0.48, spd: 0.85, ph: 2.2, scale: 0.20 },
    { primary: '#facc15', edge: '#422006', spot: '#fef9c3', cx: -3.8, cy: 1.25, cz: -1.15, rx: 0.65, rz: 0.55, spd: 0.92, ph: 4.1, scale: 0.18 }
  ];
  const butterflies = bfSpecs.map((bs) => {
    const tex = makeButterflyWingTexture(bs.primary, bs.edge, bs.spot);
    const wingMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide });
    const g = new THREE.Group();
    const wGeoL = new THREE.PlaneGeometry(1, 1);
    wGeoL.translate(-0.5, 0, 0);
    const wGeoR = new THREE.PlaneGeometry(1, 1);
    wGeoR.translate(0.5, 0, 0);
    const wingL = new THREE.Mesh(wGeoL, wingMat);
    const wingR = new THREE.Mesh(wGeoR, wingMat);
    wingR.scale.x = -1;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8),
      new THREE.MeshBasicMaterial({ color: 0x1e293b })
    );
    body.rotation.x = Math.PI / 2;
    g.add(wingL, wingR, body);
    g.scale.setScalar(bs.scale);
    bfGroup.add(g);
    return { ...bs, group: g, wingL, wingR };
  });
  scene.add(bfGroup);

  // ================= 9. DYNAMIC HONOR CERTIFICATE ON WALL CORKBOARD =================
  let currentStars = 0;
  stage._getCertificateInfo = () => ({
    stars: currentStars,
    cert: getRankCertificate(currentStars)
  });

  stage._roomPropsCtrl = {
    setTimeOfDay: (mode) => {
      const isNight = mode === 'night';
      const isSunset = mode === 'sunset';
      fairyBulbMat.emissiveIntensity = isNight ? 2.4 : isSunset ? 1.35 : 0.42;
      fairyGlowLight.intensity = isNight ? 1.35 : isSunset ? 0.75 : 0.25;
      bfGroup.visible = !isNight;
    },
    updateCertificateStars: (stars = 0) => {
      currentStars = stars;
      if (typeof stage._syncCorkboardModal === 'function') stage._syncCorkboardModal();
      if (!corkFaceMat) return;
      const cert = getRankCertificate(stars);
      const c = document.createElement('canvas');
      c.width = 512; c.height = 320;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#c58f59';
      ctx.fillRect(0, 0, 512, 320);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(95,55,20,0.12)' : 'rgba(255,235,205,0.10)';
        ctx.fillRect((i * 73) % 512, (i * 41) % 320, 4, 4);
      }

      // Left note: Thời khóa biểu
      ctx.save();
      ctx.translate(18, 22);
      ctx.fillStyle = '#fffef8';
      ctx.fillRect(0, 0, 214, 152);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(0, 0, 214, 30);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('THỜI KHÓA BIỂU', 42, 20);
      ctx.fillStyle = '#334155';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ['T2: Chào cờ · Tin học ★', 'T3: Toán · Tiếng Việt', 'T4: Tin học 3D · Mĩ thuật', 'T5: Khoa học · Tiếng Anh', 'T6: Lập trình Scratch ★'].forEach((line, i) => {
        ctx.fillText(line, 12, 54 + i * 20);
      });
      ctx.restore();

      // Right card: Dynamic Vietnamese Student Honor Certificate (Giấy khen 3D!)
      ctx.save();
      ctx.translate(248, 20);
      ctx.fillStyle = cert.bg;
      ctx.fillRect(0, 0, 244, 166);
      ctx.strokeStyle = cert.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, 234, 156);
      ctx.fillStyle = cert.accent;
      ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GIẤY KHEN SUPERBOOK 3D', 122, 32);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cert.title, 122, 66);
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${'★'.repeat(Math.min(8, Math.max(1, stars)))} (${stars}/8 ⭐)`, 122, 102);
      ctx.fillStyle = cert.accent;
      ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cert.badge, 122, 138);
      ctx.restore();

      // Sticky notes along bottom
      const stickies = [
        [24, 196, '#fef08a', 'Nhớ cho cá ăn 🐠'],
        [182, 200, '#fbcfe8', 'Vuốt ve Mèo & Cún ❤️'],
        [342, 196, '#bae6fd', 'Bấm Loa bật Lo-Fi 🎵']
      ];
      stickies.forEach(([sx, sy, bg, txt]) => {
        ctx.fillStyle = bg;
        ctx.fillRect(sx, sy, 146, 98);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(sx + 73, sy + 12, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(txt, sx + 73, sy + 58);
      });

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      if (corkFaceMat.map) corkFaceMat.map.dispose();
      corkFaceMat.map = tex;
      corkFaceMat.needsUpdate = true;
    }
  };

  // ================= 10. LIVE ANIMATION LOOP =================
  let prevT = 0;
  stage.deskAnimCallbacks.push((t) => {
    const dt = prevT ? Math.min(0.05, t - prevT) : 0.016;
    prevT = t;

    // 1. Real-time wall clock hands & swinging pendulum
    const hands = computeClockHandAngles(new Date());
    hourHand.rotation.z = hands.hourAngle;
    minuteHand.rotation.z = hands.minuteAngle;
    secondHand.rotation.z = hands.secondAngle;
    pendulumPivot.rotation.z = Math.sin(t * 3.14) * 0.22;

    // 2. Newton's cradle alternating swing
    if (cradleEnergy > 0.01) {
      cradlePhase += dt * 4.8;
      const s = Math.sin(cradlePhase);
      if (prevCradleSin * s < 0 && cradleEnergy > 0.22 && window.superbookSound && window.superbookSound.playNewtonClack) {
        // Play subtle clack only on stronger user-triggered swings
        if (cradleEnergy > 0.62) window.superbookSound.playNewtonClack();
      }
      prevCradleSin = s;
      const angles = stepNewtonCradle(cradlePhase, cradleEnergy);
      cradlePivots.forEach((p, idx) => { p.rotation.z = angles[idx]; });
      cradleEnergy = Math.max(0.26, cradleEnergy * Math.exp(-dt * 0.14));
    }

    // 3. Lo-Fi Bluetooth speaker pulsing woofer & dancing EQ bars
    const isPlaying = window.superbookSound && window.superbookSound.isLofiPlaying && window.superbookSound.isLofiPlaying();
    wooferCone.scale.setScalar(isPlaying ? 1 + Math.abs(Math.sin(t * 7.2)) * 0.12 : 1);
    eqBars.forEach((b) => {
      const h = isPlaying ? 0.35 + Math.abs(Math.sin(t * 6.5 + b.ph)) * 1.15 : 0.22;
      b.mesh.scale.y = h;
      b.mat.emissiveIntensity = isPlaying ? 1.35 : 0.15;
    });

    // 4. Pet lure countdown
    if (stage._petLure && stage._petLure.active) {
      stage._petLure.timer -= dt;
      if (stage._petLure.timer <= 0) stage._petLure.active = false;
    }

    // 6. Floating 3D pink hearts when petting animals
    for (let i = activeHearts.length - 1; i >= 0; i--) {
      const h = activeHearts[i];
      h.life -= dt;
      h.mesh.position.x += h.vx * dt;
      h.mesh.position.y += h.vy * dt;
      h.mesh.rotation.y += dt * 2.8;
      h.mesh.material.opacity = Math.max(0, Math.min(1, h.life / 0.8));
      if (h.life <= 0) {
        scene.remove(h.mesh);
        h.mesh.material.dispose();
        activeHearts.splice(i, 1);
      }
    }

    // 7. Flapping 3D Butterflies flying gracefully near window & bonsai
    if (bfGroup.visible) {
      butterflies.forEach((bf) => {
        const a = t * bf.spd + bf.ph;
        const x = bf.cx + Math.sin(a) * bf.rx;
        const y = bf.cy + Math.sin(a * 2.1) * 0.28;
        const z = bf.cz + Math.cos(a * 0.85) * bf.rz;
        const nx = bf.cx + Math.sin(a + 0.08) * bf.rx;
        const ny = bf.cy + Math.sin((a + 0.08) * 2.1) * 0.28;
        const nz = bf.cz + Math.cos((a + 0.08) * 0.85) * bf.rz;
        bf.group.position.set(x, y, z);
        bf.group.lookAt(nx, ny, nz);
        const flap = Math.sin(t * 15.5 + bf.ph) * 0.95;
        bf.wingL.rotation.y = flap;
        bf.wingR.rotation.y = -flap;
      });
    }
  });
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { sampleHighlandRoadFrame, HIGHLAND_ROAD_WIDTH } from './gialai_terrain_math.js?v=79';

/**
 * Rich Vietnamese school campus landmarks for TRƯỜNG TH&THCS IA GRAI:
 *  1. Cổng Trường TH&THCS Ia Grai + Phòng Bảo Vệ + Nhà Để Xe Học Sinh (connecting directly to QL14C 2-lane road)
 *  2. Bục Sân Khấu Chào Cờ + Loa Phóng Thanh + Bảng Tin Liên Đội ("Tiên học lễ · Hậu học văn")
 *  3. Giá Trống Trường Có Mái Che (interactive clicking & mallet strike animation!)
 *  4. Góc Thư Viện Xanh Ngoài Trời & Vườn Rau/Hoa Em Chăm (balancing the left wing of the schoolyard)
 */

// ================= PROCEDURAL HIGH-DPI CANVAS SIGNAGE =================

function makeSignTex(drawFn, w = 512, h = 192, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeGateBannerTexture(maxAniso = 8) {
  return makeSignTex((ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#b91c1c');
    bg.addColorStop(0.5, '#991b1b');
    bg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    // Subtle yellow star emblems on left and right
    const drawStar = (cx, cy, r) => {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.42;
        if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    };
    drawStar(66, h * 0.5, 24);
    drawStar(w - 66, h * 0.5, 24);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 46px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('TRƯỜNG TH&THCS IA GRAI', w / 2, h * 0.39);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('TIÊN HỌC LỄ  •  HẬU HỌC VĂN  •  GIA LAI', w / 2, h * 0.74);
  }, 768, 192, maxAniso);
}

function makeNoticeBoardTexture(maxAniso = 8) {
  return makeSignTex((ctx, w, h) => {
    // Corkboard backing
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,55,24,0.14)' : 'rgba(255,240,210,0.14)';
      ctx.fillRect((i * 47) % w, (i * 83) % h, 5, 4);
    }

    // Top crimson header strip
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(14, 14, w - 28, 62);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, 54);
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 28px "Segoe UI", sans-serif';
    ctx.fillText('BẢNG TIN LIÊN ĐỘI · IA GRAI', w / 2, 45);

    // Paper 1: 5 Điều Bác Hồ Dạy
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(24, 92, 224, 212);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 92, 224, 212);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 17px "Segoe UI", sans-serif';
    ctx.fillText('5 ĐIỀU BÁC HỒ DẠY', 136, 118);
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'left';
    ctx.font = '600 13px "Segoe UI", sans-serif';
    const lines = [
      '1. Yêu Tổ quốc, yêu đồng bào',
      '2. Học tập tốt, lao động tốt',
      '3. Đoàn kết tốt, kỷ luật tốt',
      '4. Giữ gìn vệ sinh thật tốt',
      '5. Khiêm tốn, thật thà, dũng cảm',
    ];
    lines.forEach((ln, idx) => ctx.fillText(ln, 34, 148 + idx * 30));

    // Paper 2: Khẩu hiệu & Hoa điểm 10
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(264, 92, 224, 100);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.strokeRect(264, 92, 224, 100);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 18px "Segoe UI", sans-serif';
    ctx.fillText('TIÊN HỌC LỄ', 376, 128);
    ctx.fillText('HẬU HỌC VĂN', 376, 158);

    // Paper 3: Thi đua tuần
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(264, 204, 224, 100);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3;
    ctx.strokeRect(264, 204, 224, 100);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.fillText('⭐ THI ĐUA TUẦN NÀY ⭐', 376, 232);
    ctx.fillStyle = '#14532d';
    ctx.font = '700 14px "Segoe UI", sans-serif';
    ctx.fillText('Lớp 4A · 4B · 5A xuất sắc!', 376, 266);
  }, 512, 324, maxAniso);
}

function makePlaqueTexture(title, sub, bgHex, borderHex, textHex, maxAniso = 8) {
  return makeSignTex((ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textHex;
    ctx.font = `bold ${sub ? 40 : 48}px "Segoe UI", sans-serif`;
    ctx.fillText(title, w / 2, sub ? h * 0.38 : h * 0.52);
    if (sub) {
      ctx.fillStyle = '#fef9c3';
      ctx.font = '600 22px "Segoe UI", sans-serif';
      ctx.fillText(sub, w / 2, h * 0.74);
    }
  }, 512, 144, maxAniso);
}

function makeStageBackdropTexture(maxAniso = 8) {
  return makeSignTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#991b1b');
    g.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px "Segoe UI", sans-serif';
    ctx.fillText('LỄ CHÀO CỜ ĐẦU TUẦN', w / 2, h * 0.36);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px "Segoe UI", sans-serif';
    ctx.fillText('TRƯỜNG TH&THCS IA GRAI · GIA LAI', w / 2, h * 0.70);
  }, 512, 128, maxAniso);
}

// ================= COMPOSITE 3D STUDENT BICYCLE BUILDER =================

function createStudentBicycle(frameHex) {
  const bike = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 });
  const frameMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.38, metalness: 0.22 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.72 });
  const basketMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });

  // Front & rear wheels (grounded at y = 0!)
  const wheelR = 0.22;
  [-0.34, 0.34].forEach((wx) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.024, 8, 18), tireMat);
    tire.position.set(wx, wheelR + 0.02, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.045, 8), rimMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, wheelR + 0.02, 0);
    const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(wheelR * 1.85, 0.012, 0.01), rimMat);
    spoke1.position.set(wx, wheelR + 0.02, 0);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, wheelR * 1.85, 0.01), rimMat);
    spoke2.position.set(wx, wheelR + 0.02, 0);
    bike.add(tire, hub, spoke1, spoke2);
  });

  // Diamond tubular bicycle frame
  const mainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), frameMat);
  mainBar.rotation.z = Math.PI / 2 - 0.14;
  mainBar.position.set(0.0, 0.44, 0);
  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8), frameMat);
  seatTube.rotation.z = 0.22;
  seatTube.position.set(-0.16, 0.42, 0);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), frameMat);
  fork.rotation.z = -0.22;
  fork.position.set(0.28, 0.44, 0);

  // Handlebars + stem + front basket + saddle + rear rack
  const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), rimMat);
  hBar.rotation.x = Math.PI / 2;
  hBar.position.set(0.22, 0.68, 0);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.22), basketMat);
  basket.position.set(0.35, 0.57, 0);
  const saddle = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.045, 0.11, 2, 0.015), seatMat);
  saddle.position.set(-0.20, 0.64, 0);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.13), rimMat);
  rack.position.set(-0.36, 0.51, 0);

  bike.add(mainBar, seatTube, fork, hBar, basket, saddle, rack);
  return bike;
}

// ================= MAIN CAMPUS LANDMARKS BUILDER =================

export function buildCampusLandmarks(outdoorGroup, schoolGroup, stage, maxAniso = 8) {
  const landmarksGroup = new THREE.Group();
  outdoorGroup.add(landmarksGroup);

  const groundY = -0.32;
  const nightGlowMats = [];
  const nightLights = [];

  // Shared materials with varied PBR roughness/metalness
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.84 });
  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const redTileMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.64 });
  const ironBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.40, metalness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.82 });
  const woodWarmMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.78 });
  const steelRoofMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.44, metalness: 0.42 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
  const paveMat = new THREE.MeshStandardMaterial({ color: 0xe2d5be, roughness: 0.85 });

  // =========================================================================
  // 1. CỔNG TRƯỜNG TH&THCS IA GRAI + PHÒNG BẢO VỆ + NHÀ ĐỂ XE HỌC SINH
  //    Aligned cleanly at x = 14.4, z = -11.55 leading right onto QL14C!
  // =========================================================================
  const gateGroup = new THREE.Group();
  gateGroup.position.set(14.4, groundY, -11.55);
  landmarksGroup.add(gateGroup);

  // Inner courtyard-to-gate paved apron (x = 11.4..14.55 in world, local -3.0..+0.15)
  const drivewayIn = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.05, 3.05), paveMat);
  drivewayIn.position.set(-1.50, 0.02, 0);
  gateGroup.add(drivewayIn);

  // Seamless sloped entrance ramp bridging gate (x=14.4, y=0.04) directly onto QL14C inner asphalt edge!
  // Find exact QL14C frame closest to z = -11.55
  let bestRoadT = 0.14;
  let bestDz = Infinity;
  for (let i = 0; i <= 80; i++) {
    const tSample = i / 80;
    const rf = sampleHighlandRoadFrame(tSample);
    const dz = Math.abs(rf.z - (-11.55));
    if (dz < bestDz && rf.x > 14.0) {
      bestDz = dz;
      bestRoadT = tSample;
    }
  }
  const roadJoin = sampleHighlandRoadFrame(bestRoadT, -0.35);
  const roadEdgeLocalX = (roadJoin.x - HIGHLAND_ROAD_WIDTH * 0.49) - 14.4;
  const roadEdgeLocalY = (roadJoin.deckY - groundY) + 0.025;
  const rampLen = Math.max(2.45, roadEdgeLocalX + 0.62);
  const rampGeo = new THREE.BoxGeometry(rampLen, 0.24, 3.16);
  const rampMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const rampMesh = new THREE.Mesh(rampGeo, rampMat);
  const rampSlope = Math.atan2(roadEdgeLocalY - 0.035, rampLen);
  rampMesh.position.set(rampLen * 0.5 - 0.08, (roadEdgeLocalY + 0.035) * 0.5 - 0.11, 0);
  rampMesh.rotation.z = rampSlope;
  gateGroup.add(rampMesh);

  // Side concrete curbs following the driveway cleanly flush onto the road shoulder
  [-1.60, 1.60].forEach((cz) => {
    const curbIn = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.14), concreteMat);
    curbIn.position.set(-1.55, 0.045, cz);
    const curbOut = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.14, 0.16), concreteMat);
    curbOut.position.set(rampLen * 0.5 - 0.08, (roadEdgeLocalY + 0.04) * 0.5 - 0.01, cz);
    curbOut.rotation.z = rampSlope;
    gateGroup.add(curbIn, curbOut);
  });

  // Twin grand tiered brick-and-cream school gate pillars (spaced cleanly at z = ±1.76 so overhead banner sits proud above!)
  const gateLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.14, roughness: 0.25, fog: false,
  });
  nightGlowMats.push(gateLanternMat);

  [-1.76, 1.76].forEach((pz) => {
    const pilBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.76), concreteMat);
    pilBase.position.set(0, 0.21, pz);
    const pilBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.52, 0.58), creamMat);
    pilBody.position.set(0, 1.68, pz);
    // Decorative vertical red inset band
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.61, 2.02, 0.18), redTileMat);
    band.position.set(0, 1.68, pz);
    const capSlab = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.74), trimWhiteMat);
    capSlab.position.set(0, 2.98, pz);

    // Classic glowing gate pillar lantern globe crowning each pillar above the arch eaves!
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.18, 8), ironBlueMat);
    lampStem.position.set(0, 4.18, pz);
    const lampGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), gateLanternMat);
    lampGlobe.position.set(0, 4.35, pz);

    gateGroup.add(pilBase, pilBody, band, capSlab, lampStem, lampGlobe);
  });

  // Overhead school gate arch resting CLEANLY ON TOP of the twin pillars (y = 3.04..4.02) — 100% unobstructed lettering!
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 4.24), redTileMat);
  archBeam.position.set(0, 3.52, 0);
  const archRoof = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 4.52), redTileMat);
  archRoof.position.set(0, 4.06, 0);
  const gateSignTex = makeGateBannerTexture(maxAniso);
  const gateSignMat = new THREE.MeshBasicMaterial({ map: gateSignTex, fog: false });
  const signOut = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 0.88), gateSignMat);
  signOut.rotation.y = Math.PI / 2;
  signOut.position.set(0.24, 3.52, 0);
  const signIn = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 0.88), gateSignMat);
  signIn.rotation.y = -Math.PI / 2;
  signIn.position.set(-0.24, 3.52, 0);
  gateGroup.add(archBeam, archRoof, signOut, signIn);

  // Twin welcoming open blue wrought-iron gate leaves (swung 72° inward so explorer walks cleanly through!)
  const buildGateLeaf = (hingeZ, swingAngle) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, hingeZ);
    pivot.rotation.y = swingAngle;
    const leafDir = hingeZ < 0 ? 1 : -1;
    const leafW = 1.42;

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, leafW), ironBlueMat);
    topFrame.position.set(0, 1.88, leafDir * leafW * 0.5);
    const midFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, leafW), ironBlueMat);
    midFrame.position.set(0, 0.98, leafDir * leafW * 0.5);
    const botPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, leafW), ironBlueMat);
    botPanel.position.set(0, 0.38, leafDir * leafW * 0.5);
    const sideOuter = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.82, 0.055), ironBlueMat);
    sideOuter.position.set(0, 0.98, leafDir * leafW);
    // Golden school sun medallion on gate center
    const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16), brassMat);
    emblem.rotation.y = Math.PI / 2;
    emblem.position.set(0, 1.42, leafDir * leafW * 0.5);
    pivot.add(topFrame, midFrame, botPanel, sideOuter, emblem);

    for (let i = 1; i <= 6; i++) {
      const bz = leafDir * (i / 7) * leafW;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.24, 6), ironBlueMat);
      bar.position.set(0, 1.28, bz);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.11, 5), brassMat);
      spear.position.set(0, 1.96, bz);
      pivot.add(bar, spear);
    }
    return pivot;
  };
  gateGroup.add(buildGateLeaf(-1.46, -1.28), buildGateLeaf(1.46, 1.28));

  // Warm gate PointLight for evening/night welcome
  const gateNightLight = new THREE.PointLight(0xfde68a, 0, 12, 1.4);
  gateNightLight.position.set(0.3, 3.2, 0);
  gateGroup.add(gateNightLight);
  nightLights.push(gateNightLight);

  // ---------- PHÒNG BẢO VỆ (Guardhouse cleanly spaced from pool umbrella: x = 13.25, z = -14.55) ----------
  const guardGroup = new THREE.Group();
  guardGroup.position.set(13.25, groundY, -14.55);
  guardGroup.rotation.y = -0.28;
  landmarksGroup.add(guardGroup);

  const gPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 1.62), concreteMat);
  gPlinth.position.y = 0.08;
  const gWalls = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.72, 1.42), creamMat);
  gWalls.position.y = 1.02;
  const gTrim = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 1.50), trimWhiteMat);
  gTrim.position.y = 1.92;
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.54, 4), redTileMat);
  gRoof.rotation.y = Math.PI / 4;
  gRoof.position.y = 2.24;

  // Guardhouse window facing the gate (+Z) with glowing warm interior glass at night!
  const guardGlassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0xfde68a, emissiveIntensity: 0.10, roughness: 0.18, metalness: 0.35, fog: false,
  });
  nightGlowMats.push(guardGlassMat);
  const gWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.09), ironBlueMat);
  gWinFrame.position.set(0, 1.18, 0.71);
  const gWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.58), guardGlassMat);
  gWinGlass.position.set(0, 1.18, 0.76);
  const gCounter = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.22), trimWhiteMat);
  gCounter.position.set(0, 0.84, 0.78);
  const gSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.24, 0.05),
    new THREE.MeshBasicMaterial({ map: makePlaqueTexture('PHÒNG BẢO VỆ', '', '#1d4ed8', '#fef08a', '#ffffff', maxAniso), fog: false })
  );
  gSign.position.set(0, 1.76, 0.74);
  guardGroup.add(gPlinth, gWalls, gTrim, gRoof, gWinFrame, gWinGlass, gCounter, gSign);

  // ---------- NHÀ ĐỂ XE HỌC SINH (Student Bicycle Shed: recessed cleanly inside yard clear of fence & gate!) ----------
  const bikeShed = new THREE.Group();
  bikeShed.position.set(12.05, groundY, -7.55);
  landmarksGroup.add(bikeShed);

  const shedW = 2.15;
  const shedD = 3.55;
  const shedPad = new THREE.Mesh(new THREE.BoxGeometry(shedW, 0.08, shedD), concreteMat);
  shedPad.position.y = 0.04;
  bikeShed.add(shedPad);

  // 6 steel tubular support columns + sloped corrugated blue steel roof (mái tôn xanh)
  [[-0.95, -1.60], [0.95, -1.60], [-0.95, 0], [0.95, 0], [-0.95, 1.60], [0.95, 1.60]].forEach(([px, pz]) => {
    const h = px < 0 ? 1.88 : 1.62;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, h, 8), ironBlueMat);
    col.position.set(px, h / 2 + 0.06, pz);
    bikeShed.add(col);
  });
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(shedW + 0.34, 0.08, shedD + 0.28), steelRoofMat);
  shedRoof.position.set(0, 1.82, 0);
  shedRoof.rotation.z = -0.13;
  bikeShed.add(shedRoof);

  // Bike shed sign mounted cleanly ABOVE the front eave fascia (y = 2.04) well clear of the fence rail!
  const shedSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.34, 0.06),
    new THREE.MeshBasicMaterial({ map: makePlaqueTexture('NHÀ ĐỂ XE HỌC SINH', 'XẾP XE NGAY NGẮN', '#0369a1', '#fde047', '#ffffff', maxAniso), fog: false })
  );
  shedSign.position.set(0, 2.04, -shedD / 2 + 0.04);
  shedSign.rotation.y = Math.PI;
  bikeShed.add(shedSign);

  // 6 colorful student bicycles neatly parked in a row!
  const bikeColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];
  for (let i = 0; i < 6; i++) {
    const b = createStudentBicycle(bikeColors[i % bikeColors.length]);
    b.position.set(0.08, 0.08, -1.35 + i * 0.54);
    b.rotation.y = Math.PI + (i % 2 === 0 ? 0.05 : -0.05);
    bikeShed.add(b);
  }

  // =========================================================================
  // 2. BỤC SÂN KHẤU CHÀO CỜ + LOA PHÓNG THANH + BẢNG TIN LIÊN ĐỘI
  // =========================================================================
  const stageGroup = new THREE.Group();
  stageGroup.position.set(-2.85, groundY, -10.55);
  landmarksGroup.add(stageGroup);

  // 2-tier ceremonial red-carpeted podium in front of the school porch steps
  const stBase = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 1.05), concreteMat);
  stBase.position.y = 0.08;
  const stCarpet = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.03, 0.88), redTileMat);
  stCarpet.position.y = 0.175;
  const stTrim = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.025, 0.94), brassMat);
  stTrim.position.y = 0.165;
  stageGroup.add(stBase, stTrim, stCarpet);

  // Wooden speaking lectern + microphone on stage right
  const lectern = new THREE.Group();
  lectern.position.set(0.78, 0.19, 0.10);
  const lecBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.24), woodWarmMat);
  lecBody.position.y = 0.34;
  const lecTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.30), woodDarkMat);
  lecTop.position.set(0, 0.70, 0.02);
  lecTop.rotation.x = 0.22;
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), ironBlueMat);
  micStem.position.set(0, 0.80, 0.04);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), ironBlueMat);
  micHead.position.set(0, 0.90, 0.06);
  lectern.add(lecBody, lecTop, micStem, micHead);
  stageGroup.add(lectern);

  // Small festive ceremony backdrop banner behind the lectern edge (kept low so hallway remains open!)
  const stageSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.38, 0.05),
    new THREE.MeshBasicMaterial({ map: makeStageBackdropTexture(maxAniso), fog: false })
  );
  stageSign.position.set(-0.22, 0.42, -0.45);
  stageGroup.add(stageSign);

  // Potted yellow marigold clusters flanking both ends of the ceremony stage
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const leafPotMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
  [-1.25, 1.25].forEach((px) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.22, 10), potMat);
    pot.position.set(px, 0.27, 0.26);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), leafPotMat);
    bush.position.set(px, 0.44, 0.26);
    const bloom1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), marigoldMat);
    bloom1.position.set(px - 0.06, 0.54, 0.28);
    const bloom2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), marigoldMat);
    bloom2.position.set(px + 0.07, 0.52, 0.22);
    stageGroup.add(pot, bush, bloom1, bloom2);
  });

  // 2 Classic White Horn Loudspeakers (Loa phóng thanh) mounted on school front eaves!
  if (schoolGroup) {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.2 });
    [-3.65, 3.65].forEach((hx) => {
      const spk = new THREE.Group();
      spk.position.set(hx, 3.55, 1.62);
      spk.rotation.x = 0.28;
      spk.rotation.y = hx < 0 ? 0.24 : -0.24;
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.05, 0.28, 12, 1, true), hornMat);
      cone.rotation.x = Math.PI / 2;
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.12, 10), ironBlueMat);
      back.rotation.x = Math.PI / 2;
      back.position.z = -0.16;
      const center = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 8), ironBlueMat);
      center.rotation.x = Math.PI / 2;
      center.position.z = 0.04;
      spk.add(cone, back, center);
      schoolGroup.add(spk);
    });
  }

  // ---------- BẢNG TIN LIÊN ĐỘI & KHẨU HIỆU (Left side of porch: x = -5.45, z = -10.55) ----------
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-5.45, groundY, -10.55);
  boardGroup.rotation.y = 0.16;
  landmarksGroup.add(boardGroup);

  [-0.68, 0.68].forEach((bx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.85, 8), woodDarkMat);
    post.position.set(bx, 0.925, 0);
    boardGroup.add(post);
  });
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.98, 0.09), woodWarmMat);
  boardFrame.position.set(0, 1.24, 0);
  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.40, 0.88),
    new THREE.MeshBasicMaterial({ map: makeNoticeBoardTexture(maxAniso), fog: false })
  );
  boardFace.position.set(0, 1.24, 0.05);
  const boardRoofF = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 0.42), redTileMat);
  boardRoofF.position.set(0, 1.86, 0.15);
  boardRoofF.rotation.x = 0.42;
  const boardRoofB = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 0.42), redTileMat);
  boardRoofB.position.set(0, 1.86, -0.15);
  boardRoofB.rotation.x = -0.42;
  boardGroup.add(boardFrame, boardFace, boardRoofF, boardRoofB);

  // =========================================================================
  // 3. GIÁ TRỐNG TRƯỜNG CÓ MÁI CHE (Interactive Wooden School Drum Pavilion!)
  //    Placed cleanly at x = +1.35, z = -10.75 (visible from window & courtyard!)
  // =========================================================================
  const drumPavilion = new THREE.Group();
  drumPavilion.position.set(0.95, groundY, -10.45);
  drumPavilion.rotation.y = -0.28;
  landmarksGroup.add(drumPavilion);

  // Concrete base + 4 slim wooden pavilion posts + pitched terracotta tile roof
  const dpBase = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.10, 1.12), concreteMat);
  dpBase.position.y = 0.05;
  drumPavilion.add(dpBase);
  [[-0.50, -0.44], [0.50, -0.44], [-0.50, 0.44], [0.50, 0.44]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.66, 0.075), woodDarkMat);
    col.position.set(px, 0.90, pz);
    drumPavilion.add(col);
  });
  const dpRoof = new THREE.Mesh(new THREE.ConeGeometry(1.06, 0.46, 4), redTileMat);
  dpRoof.rotation.y = Math.PI / 4;
  dpRoof.position.y = 1.96;
  const dpSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.18, 0.04),
    new THREE.MeshBasicMaterial({ map: makePlaqueTexture('TRỐNG TRƯỜNG', '', '#991b1b', '#fde047', '#fef08a', maxAniso), fog: false })
  );
  dpSign.position.set(0, 1.66, 0.48);
  drumPavilion.add(dpRoof, dpSign);

  // Crossed wooden X-frame stand
  [-0.24, 0.24].forEach((sx) => {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.055), woodDarkMat);
    legA.position.set(sx, 0.46, 0);
    legA.rotation.x = 0.56;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.055), woodDarkMat);
    legB.position.set(sx, 0.46, 0);
    legB.rotation.x = -0.56;
    drumPavilion.add(legA, legB);
  });

  // Composite bulging Vietnamese Lacquered School Drum (LatheGeometry barrel + leather heads + brass studs!)
  const drumPivot = new THREE.Group();
  drumPivot.position.set(0, 0.84, 0);
  const drumPts = [
    new THREE.Vector2(0.24, -0.34),
    new THREE.Vector2(0.295, -0.22),
    new THREE.Vector2(0.325, 0.0),
    new THREE.Vector2(0.295, 0.22),
    new THREE.Vector2(0.24, 0.34),
  ];
  const drumBarrelGeo = new THREE.LatheGeometry(drumPts, 20);
  drumBarrelGeo.rotateZ(Math.PI / 2);
  const drumRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.34, metalness: 0.12 });
  const drumSkinMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
  const drumBarrel = new THREE.Mesh(drumBarrelGeo, drumRedMat);
  const headL = new THREE.Mesh(new THREE.CircleGeometry(0.245, 20), drumSkinMat);
  headL.rotation.y = -Math.PI / 2;
  headL.position.x = -0.342;
  const headR = new THREE.Mesh(new THREE.CircleGeometry(0.245, 20), drumSkinMat);
  headR.rotation.y = Math.PI / 2;
  headR.position.x = 0.342;
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.246, 0.018, 8, 20), brassMat);
  ringL.rotation.y = Math.PI / 2;
  ringL.position.x = -0.336;
  const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.246, 0.018, 8, 20), brassMat);
  ringR.rotation.y = Math.PI / 2;
  ringR.position.x = 0.336;
  drumPivot.add(drumBarrel, headL, headR, ringL, ringR);
  drumPavilion.add(drumPivot);

  // Articulated wooden drum mallet (dùi trống) poised beside the right drumhead!
  const malletPivot = new THREE.Group();
  malletPivot.position.set(0.42, 0.56, 0.22);
  const malletStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 8), woodWarmMat);
  malletStick.position.set(0, 0.16, 0);
  const malletHead = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), trimWhiteMat);
  malletHead.position.set(0, 0.33, 0);
  malletPivot.add(malletStick, malletHead);
  malletPivot.rotation.z = 0.25;
  drumPavilion.add(malletPivot);

  // Invisible generous click proxy around the drum for effortless raycasting!
  const drumClickProxy = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.05, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  drumClickProxy.position.set(0, 0.85, 0);
  drumPavilion.add(drumClickProxy);

  if (stage.registerDeskClick) {
    stage.registerDeskClick(drumClickProxy, () => {
      if (stage.triggerSchoolDrum) stage.triggerSchoolDrum();
    });
  }

  // =========================================================================
  // 4. GÓC THƯ VIỆN XANH NGOÀI TRỜI & VƯỜN RAU / HOA EM CHĂM (Left Wing!)
  // =========================================================================
  const libGroup = new THREE.Group();
  libGroup.position.set(-9.15, groundY, -7.95);
  libGroup.rotation.y = 0.28;
  landmarksGroup.add(libGroup);

  // Wooden deck floor + 4 pergola timber columns + slatted shade rafters
  const deckWood = new THREE.Mesh(new RoundedBoxGeometry(2.75, 0.10, 2.35, 2, 0.02), woodWarmMat);
  deckWood.position.y = 0.05;
  libGroup.add(deckWood);
  [[-1.22, -1.02], [1.22, -1.02], [-1.22, 1.02], [1.22, 1.02]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.15, 0.11), woodDarkMat);
    col.position.set(px, 1.12, pz);
    libGroup.add(col);
  });
  // Perimeter pergola top beams + 6 slatted shade rafters
  [-1.02, 1.02].forEach((bz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.10, 0.10), woodDarkMat);
    beam.position.set(0, 2.20, bz);
    libGroup.add(beam);
  });
  for (let i = 0; i < 7; i++) {
    const rx = -1.25 + (i / 6) * 2.50;
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 2.42), woodWarmMat);
    rafter.position.set(rx, 2.27, 0);
    libGroup.add(rafter);
  }
  // Translucent emerald sun-shade cover on top of pergola
  const libShade = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 2.25),
    new THREE.MeshStandardMaterial({ color: 0x34d399, transparent: true, opacity: 0.42, roughness: 0.6, side: THREE.DoubleSide })
  );
  libShade.rotation.x = -Math.PI / 2;
  libShade.position.y = 2.32;
  libGroup.add(libShade);

  // "THƯ VIỆN XANH" cheerful header plaque
  const libSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 0.34, 0.06),
    new THREE.MeshBasicMaterial({ map: makePlaqueTexture('THƯ VIỆN XANH', 'ĐỌC SÁCH MỖI NGÀY', '#15803d', '#fde047', '#ffffff', maxAniso), fog: false })
  );
  libSign.position.set(0, 2.18, 1.12);
  libGroup.add(libSign);

  // Warm hanging library lantern (glows warmly at sunset/night!)
  const libLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.12, roughness: 0.25, fog: false,
  });
  nightGlowMats.push(libLanternMat);
  const libLampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 6), woodDarkMat);
  libLampCord.position.set(0, 2.08, 0);
  const libLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), libLanternMat);
  libLampBulb.position.set(0, 1.88, 0);
  libGroup.add(libLampCord, libLampBulb);

  // Turquoise-and-wood Outdoor Mini Bookshelf stocked with colorful storybooks!
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.55 });
  const shelfBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.05, 0.30), shelfMat);
  shelfBox.position.set(0, 0.62, -0.82);
  libGroup.add(shelfBox);
  const bookPalette = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e, 0xf97316, 0xa855f7, 0xec4899];
  for (let row = 0; row < 2; row++) {
    const sy = 0.42 + row * 0.40;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.04, 0.32), woodWarmMat);
    ledge.position.set(0, sy - 0.10, -0.78);
    libGroup.add(ledge);
    for (let b = 0; b < 8; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, 0.21 + (b % 3) * 0.025, 0.16),
        new THREE.MeshStandardMaterial({ color: bookPalette[(b + row * 3) % bookPalette.length], roughness: 0.65 })
      );
      bk.position.set(-0.42 + b * 0.12, sy + 0.02, -0.76);
      bk.rotation.z = (b === 7) ? -0.18 : 0;
      libGroup.add(bk);
    }
  }

  // Outdoor Wooden Reading Table + Two Reading Benches + Open Books on table!
  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.07, 0.62, 2, 0.015), woodWarmMat);
  tableTop.position.set(0, 0.62, 0.18);
  [-0.46, 0.46].forEach((tx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.46), woodDarkMat);
    leg.position.set(tx, 0.34, 0.18);
    libGroup.add(leg);
  });
  [-0.42, 0.76].forEach((bz) => {
    const seat = new THREE.Mesh(new RoundedBoxGeometry(1.14, 0.06, 0.28, 2, 0.015), woodWarmMat);
    seat.position.set(0, 0.38, bz);
    libGroup.add(seat);
  });
  // 2 open picture books resting on reading table
  [-0.28, 0.28].forEach((ox, idx) => {
    const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.20), trimWhiteMat);
    pageL.position.set(ox - 0.07, 0.67, 0.18);
    pageL.rotation.z = 0.14;
    const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.20), trimWhiteMat);
    pageR.position.set(ox + 0.07, 0.67, 0.18);
    pageR.rotation.z = -0.14;
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.012, 0.22),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x2563eb : 0xe11d48, roughness: 0.6 })
    );
    cover.position.set(ox, 0.66, 0.18);
    libGroup.add(cover, pageL, pageR);
  });
  libGroup.add(tableTop);

  // ---------- VƯỜN RAU & HOA EM CHĂM (Student Learning Garden: x = -9.55, z = -10.85) ----------
  const gardenGroup = new THREE.Group();
  gardenGroup.position.set(-9.55, groundY, -10.85);
  landmarksGroup.add(gardenGroup);

  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.86 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c2e1c, roughness: 0.96 });
  const vegMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
  const vegDarkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.76 });
  const flowerYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.58 });
  const flowerPinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.58 });

  [-0.68, 0.68].forEach((gz, bedIdx) => {
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 0.96), brickMat);
    bedFrame.position.set(0, 0.11, gz);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.18, 0.80), soilMat);
    soil.position.set(0, 0.15, gz);
    gardenGroup.add(bedFrame, soil);

    // Rows of lush student-grown leafy greens (bed 0) & blooming marigolds/cosmos (bed 1)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        const px = -0.74 + c * 0.37;
        const pz = gz - 0.18 + r * 0.36;
        const rosette = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.115, 0),
          (c + r) % 2 === 0 ? vegMat : vegDarkMat
        );
        rosette.scale.set(1.15, 0.72, 1.15);
        rosette.position.set(px, 0.28, pz);
        gardenGroup.add(rosette);
        if (bedIdx === 1) {
          const fl = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 8, 6),
            (c + r) % 2 === 0 ? flowerYellowMat : flowerPinkMat
          );
          fl.position.set(px, 0.38, pz);
          gardenGroup.add(fl);
        }
      }
    }
  });

  // Cute wooden "VƯỜN EM CHĂM" garden signboard + blue watering can!
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.85, 8), woodDarkMat);
  gPost.position.set(1.18, 0.42, 0);
  const gSignBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.24, 0.04),
    new THREE.MeshBasicMaterial({ map: makePlaqueTexture('VƯỜN EM CHĂM', '', '#16a34a', '#fef08a', '#ffffff', maxAniso), fog: false })
  );
  gSignBoard.position.set(1.18, 0.82, 0);
  gSignBoard.rotation.y = Math.PI / 2 - 0.35;
  // Blue watering can beside bed
  const canMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 10), canMat);
  canBody.position.set(1.08, 0.11, 0.72);
  const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.24, 8), canMat);
  canSpout.position.set(1.22, 0.16, 0.72);
  canSpout.rotation.z = -0.85;
  gardenGroup.add(gPost, gSignBoard, canBody, canSpout);

  return {
    update(t, dt, isNight, isSunset, drumState) {
      // Animate school drum vibration & mallet strike!
      if (drumState) {
        const vib = drumState.drumVibration || 0;
        const swing = drumState.malletSwing || 0;
        drumPivot.scale.set(1 + vib * 0.7, 1 + vib, 1 + vib);
        drumPivot.rotation.z = Math.sin(t * 48) * vib * 0.8;
        malletPivot.rotation.z = 0.25 + swing;
      }

      // Gate lanterns, guardhouse window & Green Library lamp glow warmly at sunset & night!
      const glow = isNight ? 2.4 : isSunset ? 1.15 : 0.10;
      for (const m of nightGlowMats) m.emissiveIntensity = glow;
      for (const l of nightLights) l.intensity = isNight ? 5.2 : isSunset ? 2.1 : 0.0;
    },
  };
}

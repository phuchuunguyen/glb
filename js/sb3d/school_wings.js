import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function makeWingSignTexture(title, subtitle, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 144);
  g.addColorStop(0, '#b91c1c');
  g.addColorStop(0.5, '#991b1b');
  g.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 144);

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 752, 128);

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 34px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 384, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(subtitle, 384, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeRoomPlateTex(label, bgHex = '#1d4ed8', maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 84;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 320, 84);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 310, 74);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 25px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 160, 44, 292);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeMiniClassroomInteriorTex(roomTitle, subLine, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 384;
  const ctx = c.getContext('2d');

  const wg = ctx.createLinearGradient(0, 0, 0, 384);
  wg.addColorStop(0, '#fffbeb');
  wg.addColorStop(0.6, '#fef3c7');
  wg.addColorStop(1, '#d6c7ae');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, 384, 384);

  // Overhead classroom fluorescent tube
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(88, 18, 208, 12);

  // Anti-glare Vietnamese green chalkboard
  ctx.fillStyle = '#78350f';
  ctx.fillRect(52, 58, 280, 132);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(60, 66, 264, 116);

  ctx.fillStyle = '#fef9c3';
  ctx.font = '800 22px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(roomTitle, 192, 112);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = '600 16px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(subLine, 192, 148);

  // Student wooden desks in foreground
  for (const rowY of [246, 308]) {
    for (const dx of [38, 206]) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(dx + 18, rowY - 16, 42, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(dx, rowY, 138, 14);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(dx + 6, rowY + 14, 126, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(dx + 24, rowY - 4, 28, 5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createLouveredDoorLeaf(width, height, leafMat, brassMat, hingeSide = -1) {
  const pivot = new THREE.Group();
  const dx = -hingeSide * (width * 0.5);

  const panel = new THREE.Mesh(new RoundedBoxGeometry(width, height, 0.065, 2, 0.014), leafMat);
  panel.position.set(dx, 0, 0);
  pivot.add(panel);

  // Louver horizontal slats detail
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.62 });
  for (let sy = -height * 0.36; sy <= height * 0.38; sy += 0.24) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.045, 0.078), slatMat);
    slat.position.set(dx, sy, 0);
    slat.rotation.x = 0.28;
    pivot.add(slat);
  }

  const handle = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.22, 0.09, 2, 0.012), brassMat);
  handle.position.set(-hingeSide * (width - 0.09), -0.08, 0.045);
  pivot.add(handle);
  return pivot;
}

/**
 * Wraps the Lớp 4A study room inside a full 2-story, 9-bay Vietnamese School Wing
 * ("Dãy Phòng Học Khối 4 & Tin Học 3D", x ∈ [-11.5, +14.4] along z = -5.38),
 * eliminating the old sky-blocking tan wall and adding real open walkthrough
 * classroom doors + veranda corridor + grand courtyard stairs + ceiling fans!
 */
export function buildSchoolClassroomWings({
  scene,
  outdoorGroup,
  stage,
  schoolWallMat,
  schoolTrimMat,
  plinthMat,
  roofTileMat,
  shutterMat,
  maxAniso = 8,
}) {
  const glowMats = [];
  const porchBulbs = [];
  const ceilingFans = [];

  const tealFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 });
  const doorGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.22 });
  const verandaTileMat = new THREE.MeshStandardMaterial({ color: 0xc26d53, roughness: 0.78 });

  // =========================================================================
  // 1. COMPLETE LỚP 4A INTERIOR ENCLOSURE (Ceiling, LED Lights, Spinning Fans & Rear Wall)
  //    Uses single-sided inward planes + auto-hides ceiling above eye level so overhead
  //    book/desk cameras (y = 5.3..7.2) NEVER get blocked by the classroom ceiling!
  // =========================================================================
  const interiorGroup = new THREE.Group();
  scene.add(interiorGroup);

  const ceilingGroup = new THREE.Group();
  interiorGroup.add(ceilingGroup);

  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.88, side: THREE.FrontSide });
  const ceilingSlab = new THREE.Mesh(new THREE.PlaneGeometry(14.64, 12.96), ceilingMat);
  ceilingSlab.rotation.x = Math.PI / 2; // Normal faces -Y (visible from inside room, 100% transparent from above!)
  ceilingSlab.position.set(0, 4.88, 1.24);
  ceilingGroup.add(ceilingSlab);

  // Rear Classroom Wall (z = +7.68, single-sided facing -Z into Lớp 4A so rear cameras never get blocked!)
  const rearWall = new THREE.Mesh(
    new THREE.PlaneGeometry(14.64, 5.32),
    new THREE.MeshStandardMaterial({ color: 0xfef9ec, roughness: 0.92, side: THREE.FrontSide })
  );
  rearWall.rotation.y = Math.PI;
  rearWall.position.set(0, 2.26, 7.68);
  const rearDado = new THREE.Mesh(
    new THREE.PlaneGeometry(14.44, 1.35),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.82, side: THREE.FrontSide })
  );
  rearDado.rotation.y = Math.PI;
  rearDado.position.set(0, 0.68, 7.62);
  const rearBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.72),
    new THREE.MeshBasicMaterial({
      map: makeWingSignTexture('HỌC TẬP SÁNG TẠO · LÀM CHỦ CÔNG NGHỆ SỐ', 'LỚP 4A · TRƯỜNG TH&THCS IA GRAI · GIA LAI', maxAniso),
    })
  );
  rearBanner.rotation.y = Math.PI;
  rearBanner.position.set(0, 3.45, 7.60);
  interiorGroup.add(rearWall, rearDado, rearBanner);

  // 2 Classic Green Vietnamese Classroom Ceiling Fans + 4 Overhead LED Tube Fixtures (inside ceilingGroup)
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  [[-3.2, -1.5], [3.2, -1.5], [-3.2, 3.2], [3.2, 3.2]].forEach(([lx, lz]) => {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 2.2), ledMat);
    tube.position.set(lx, 4.80, lz);
    ceilingGroup.add(tube);
  });

  const fanMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.35 });
  [-2.4, 2.6].forEach((fx) => {
    const fanWrap = new THREE.Group();
    fanWrap.position.set(fx, 4.82, 0.6);
    const downRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 10), fanMat);
    downRod.position.y = -0.19;
    const rotor = new THREE.Group();
    rotor.position.y = -0.38;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16), fanMat);
    rotor.add(hub);
    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.y = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.016, 0.14), fanMat);
      blade.position.x = 0.50;
      blade.rotation.x = 0.12;
      bladeWrap.add(blade);
      rotor.add(bladeWrap);
    }
    fanWrap.add(downRod, rotor);
    ceilingGroup.add(fanWrap);
    ceilingFans.push(rotor);
  });

  // =========================================================================
  // 2. REAL HOLLOW WALKTHROUGH FRONT DOORWAY OF LỚP 4A (x ∈ [4.92, 6.72], y ∈ [0.0, 3.50], z = -5.18)
  // =========================================================================
  const doorPortal = new THREE.Group();
  doorPortal.position.set(5.82, 1.75, -5.18);
  scene.add(doorPortal);

  const dTop = new THREE.Mesh(new RoundedBoxGeometry(2.02, 0.16, 0.44, 2, 0.02), tealFrameMat);
  dTop.position.set(0, 1.78, 0);
  const dLeft = new THREE.Mesh(new RoundedBoxGeometry(0.14, 3.56, 0.44, 2, 0.02), tealFrameMat);
  dLeft.position.set(-0.94, 0, 0);
  const dRight = new THREE.Mesh(new RoundedBoxGeometry(0.14, 3.56, 0.44, 2, 0.02), tealFrameMat);
  dRight.position.set(0.94, 0, 0);
  const dSill = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.04, 0.46), brassMat);
  dSill.position.set(0, -1.74, 0);
  doorPortal.add(dTop, dLeft, dRight, dSill);

  // Double Vietnamese Green Louvered Doors (swung open outward onto the 2nd-floor veranda!)
  const doorLeafL = createLouveredDoorLeaf(0.86, 3.38, doorGreenMat, brassMat, -1);
  doorLeafL.position.set(-0.87, -0.02, -0.16);
  const doorLeafR = createLouveredDoorLeaf(0.86, 3.38, doorGreenMat, brassMat, 1);
  doorLeafR.position.set(0.87, -0.02, -0.16);
  doorPortal.add(doorLeafL, doorLeafR);

  // Transom Plaque readable from both INSIDE Lớp 4A and OUTSIDE on the school veranda!
  const doorPlateTex = makeRoomPlateTex('🚪 LỚP 4A · CỬA RA SÂN', '#1d4ed8', maxAniso);
  const doorPlateMat = new THREE.MeshBasicMaterial({ map: doorPlateTex, fog: false });
  const plateInside = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.44), doorPlateMat);
  plateInside.position.set(0, 2.12, 0.24);
  const plateOutside = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.44), doorPlateMat);
  plateOutside.rotation.y = Math.PI;
  plateOutside.position.set(0, 2.12, -0.25);
  doorPortal.add(plateInside, plateOutside);

  let classroomDoorOpen = true;
  let targetDoorAngle = 1.92; // Wide open (~110°) onto veranda by default!
  doorLeafL.rotation.y = -targetDoorAngle;
  doorLeafR.rotation.y = targetDoorAngle;

  stage.setClassroomDoorOpen = (open) => {
    classroomDoorOpen = Boolean(open);
    targetDoorAngle = classroomDoorOpen ? 1.92 : 0.0;
  };
  stage.isClassroomDoorOpen = () => classroomDoorOpen;

  const stepOutThroughClassroomDoor = () => {
    stage.setClassroomDoorOpen(true);
    if (stage.setCameraPreset) {
      stage.setCameraPreset(stage.currentPreset === 'door' ? 'window' : 'door', 880);
    }
    if (window.superbookShowToast) {
      window.superbookShowToast('🚪 Bước qua cửa chính Lớp 4A ra hành lang trường học & sân trường TH&THCS Ia Grai!');
    }
  };
  if (stage.registerDeskClick) {
    stage.registerDeskClick(doorPortal, stepOutThroughClassroomDoor);
  }

  // =========================================================================
  // 3. FULL 2-STORY, 9-BAY SOUTH SCHOOL WING (outdoorGroup space: y_out = y_world + 1.95)
  //    Spans x ∈ [-11.5, +14.4] (width 25.9m, center x = +1.45) along z = -5.39!
  // =========================================================================
  const southWing = new THREE.Group();
  outdoorGroup.add(southWing);

  const wingLeft = -11.5;
  const wingRight = 14.4;
  const wingWidth = wingRight - wingLeft; // 25.9m
  const wingCenterX = (wingLeft + wingRight) * 0.5; // +1.45
  const wallFaceZ = -5.39;

  // Helper to place exterior stucco wall panels at z = wallFaceZ (outdoorGroup coordinates)
  const addStuccoPanel = (x0, x1, y0, y1, depth = 0.16, zCenter = wallFaceZ - 0.06) => {
    const w = x1 - x0;
    const h = y1 - y0;
    if (w <= 0.01 || h <= 0.01) return null;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), schoolWallMat);
    m.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, zCenter);
    southWing.add(m);
    return m;
  };

  // --- 3A. UPPER FLOOR (Tầng 2: y_out ∈ [1.95, 6.83], corresponding to y_world ∈ [0.00, 4.88]) ---
  // Center Lớp 4A Facade (x ∈ [-7.28, +7.28]) with EXACT cutouts for Window [-5.0,-0.8]×[3.15,6.25] & Door [4.92,6.72]×[1.95,5.45]!
  addStuccoPanel(-7.28, -5.00, 1.95, 6.83); // Left of window
  addStuccoPanel(-5.00, -0.80, 1.95, 3.15); // Below window sill
  addStuccoPanel(-5.00, -0.80, 6.25, 6.83); // Above window lintel
  addStuccoPanel(-0.80,  4.92, 1.95, 6.83); // Between window & Lớp 4A door
  addStuccoPanel( 4.92,  6.72, 5.45, 6.83); // Above Lớp 4A door
  addStuccoPanel( 6.72,  7.28, 1.95, 6.83); // Right pier of Lớp 4A

  // Crisp white exterior architectural trim around Lớp 4A window (visible when looking back from courtyard!)
  const extWinHeader = new THREE.Mesh(new THREE.BoxGeometry(4.68, 0.20, 0.14), schoolTrimMat);
  extWinHeader.position.set(-2.90, 6.32, wallFaceZ - 0.12);
  const extWinSill = new THREE.Mesh(new THREE.BoxGeometry(4.76, 0.18, 0.22), schoolTrimMat);
  extWinSill.position.set(-2.90, 3.08, wallFaceZ - 0.15);
  southWing.add(extWinHeader, extWinSill);

  // Decorative faux classroom window on the center-right exterior wall of Lớp 4A (x = 2.05) so the exterior rhythm is balanced!
  const addExteriorBayOpening = ({ cx, cy, w = 1.68, h = 1.52, roomTitle, subLine, plateLabel, plateColor = '#1d4ed8', isDoor = false }) => {
    const g = new THREE.Group();
    g.position.set(cx, cy, wallFaceZ - 0.13);
    southWing.add(g);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.10), schoolTrimMat);
    g.add(frame);

    const intMat = new THREE.MeshStandardMaterial({
      map: makeMiniClassroomInteriorTex(roomTitle, subLine, maxAniso),
      emissive: 0xffd180,
      emissiveMap: makeMiniClassroomInteriorTex(roomTitle, subLine, maxAniso),
      emissiveIntensity: 0.12,
      roughness: 0.42,
      fog: false,
    });
    glowMats.push(intMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), intMat);
    pane.rotation.y = Math.PI;
    pane.position.z = -0.06;
    g.add(pane);

    // Classic green louvered shutters swung open on both sides
    const shW = isDoor ? w * 0.46 : w * 0.34;
    const shL = new THREE.Mesh(new THREE.BoxGeometry(shW, h, 0.05), isDoor ? doorGreenMat : shutterMat);
    shL.position.set(w * 0.5 + shW * 0.42, 0, -0.09);
    shL.rotation.y = -0.35;
    const shR = new THREE.Mesh(new THREE.BoxGeometry(shW, h, 0.05), isDoor ? doorGreenMat : shutterMat);
    shR.position.set(-w * 0.5 - shW * 0.42, 0, -0.09);
    shR.rotation.y = 0.35;
    g.add(shL, shR);

    if (plateLabel) {
      const pl = new THREE.Mesh(
        new THREE.PlaneGeometry(1.22, 0.32),
        new THREE.MeshBasicMaterial({ map: makeRoomPlateTex(plateLabel, plateColor, maxAniso), fog: false })
      );
      pl.rotation.y = Math.PI;
      pl.position.set(0, h * 0.5 + 0.28, -0.07);
      g.add(pl);
    }
  };

  // Balance Lớp 4A's wide center exterior wall (x = 2.05) with a second exterior classroom window bay
  addExteriorBayOpening({
    cx: 2.05, cy: 4.55, w: 2.15, h: 1.95,
    roomTitle: 'LỚP 4A · TIN HỌC', subLine: 'Góc học tập & Sách 3D',
  });

  // Left 2-Story Wing Extension Block (x ∈ [-11.5, -7.28]: Phòng Âm Nhạc & Mĩ Thuật)
  const westExtBody = new THREE.Mesh(new THREE.BoxGeometry(4.22, 7.15, 2.8), schoolWallMat);
  westExtBody.position.set(-9.39, 3.255, wallFaceZ + 1.34);
  southWing.add(westExtBody);
  addExteriorBayOpening({
    cx: -9.45, cy: 4.45, w: 2.05, h: 1.85,
    roomTitle: 'PHÒNG ÂM NHẠC', subLine: 'Đàn phím & Giai điệu Tây Nguyên',
    plateLabel: '🎵 PHÒNG ÂM NHẠC', plateColor: '#0f766e',
  });

  // Right 2-Story Wing Extension Block (x ∈ [+7.28, +14.40]: Lớp 5A & Phòng Thực Hành Tin)
  const eastExtBody = new THREE.Mesh(new THREE.BoxGeometry(7.12, 7.15, 2.8), schoolWallMat);
  eastExtBody.position.set(10.84, 3.255, wallFaceZ + 1.34);
  southWing.add(eastExtBody);
  addExteriorBayOpening({
    cx: 9.25, cy: 4.45, w: 1.95, h: 1.85,
    roomTitle: 'LỚP 5A', subLine: 'Thi đua Dạy tốt · Học tốt',
    plateLabel: 'LỚP 5A', plateColor: '#1d4ed8',
  });
  addExteriorBayOpening({
    cx: 12.45, cy: 4.45, w: 1.95, h: 1.85,
    roomTitle: 'PHÒNG MÁY TIN HỌC', subLine: 'Thực hành Scratch 3.0',
    plateLabel: '💻 PHÒNG TIN HỌC', plateColor: '#0369a1',
  });

  // --- 3B. GROUND FLOOR MULTI-BAY CLASSROOMS & OPEN DOORS (Tầng 1: y_out ∈ [-0.32, 1.95]) ---
  const groundBody = new THREE.Mesh(new THREE.BoxGeometry(wingWidth, 2.27, 2.6), schoolWallMat);
  groundBody.position.set(wingCenterX, 0.815, wallFaceZ + 1.24);
  southWing.add(groundBody);

  // Ground plinth + ground veranda corridor floor (z ∈ [-6.20, -5.38])
  const groundPlinth = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 0.2, 0.20, 3.45), plinthMat);
  groundPlinth.position.set(wingCenterX, -0.22, wallFaceZ + 0.86);
  southWing.add(groundPlinth);

  const groundBays = [
    { cx: -9.45, title: 'PHÒNG ĐỘI', sub: 'Liên Đội TH&THCS Ia Grai', plate: '🥁 PHÒNG ĐỘI', col: '#b91c1c', isDoor: true },
    { cx: -5.45, title: 'LỚP 4B', sub: 'Chăm ngoan · Học giỏi', plate: 'LỚP 4B', col: '#1d4ed8', isDoor: true },
    { cx: -2.45, title: 'LỚP 4B', sub: 'Góc đọc sách thiếu nhi', plate: '', col: '#1d4ed8', isDoor: false },
    { cx:  3.45, title: 'LỚP 4C', sub: 'Đoàn kết · Kỷ luật tốt', plate: 'LỚP 4C', col: '#1d4ed8', isDoor: true },
    { cx:  9.25, title: 'PHÒNG GIÁO VIÊN', sub: 'Hội đồng Sư phạm', plate: 'PHÒNG GIÁO VIÊN', col: '#0f766e', isDoor: true },
    { cx: 12.45, title: 'Y TẾ HỌC ĐƯỜNG', sub: 'Chăm sóc sức khỏe học sinh', plate: '✚ Y TẾ HỌC ĐƯỜNG', col: '#15803d', isDoor: false },
  ];
  groundBays.forEach((gb) => {
    addExteriorBayOpening({
      cx: gb.cx,
      cy: gb.isDoor ? 0.82 : 0.96,
      w: gb.isDoor ? 1.46 : 1.65,
      h: gb.isDoor ? 1.72 : 1.24,
      roomTitle: gb.title,
      subLine: gb.sub,
      plateLabel: gb.plate,
      plateColor: gb.col,
      isDoor: gb.isDoor,
    });
  });

  // --- 3C. 2ND-FLOOR VERANDA CORRIDOR, WHITE PORCH COLUMNS, BALUSTRADE & GRAND COURTYARD STAIRCASE ---
  const corridorZ = -5.80; // Spans z ∈ [-6.22, -5.38] -> completely clear of Mini Soccer Pitch (z <= -6.30)!
  const corridorSlab = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 0.16, 0.16, 0.86), schoolTrimMat);
  corridorSlab.position.set(wingCenterX, 1.90, corridorZ);
  const corridorTiles = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 0.08, 0.03, 0.80), verandaTileMat);
  corridorTiles.position.set(wingCenterX, 1.985, corridorZ);
  const eaveCornice = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 0.30, 0.24, 1.02), schoolTrimMat);
  eaveCornice.position.set(wingCenterX, 6.82, corridorZ - 0.04);
  southWing.add(corridorSlab, corridorTiles, eaveCornice);

  // Full-height 2-story white Vietnamese school veranda columns
  const colPositions = [-11.35, -7.28, -3.65, -0.45, 1.15, 4.75, 6.88, 10.65, 14.25];
  colPositions.forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.05, 0.24), schoolTrimMat);
    col.position.set(cx, 3.38, -6.16);
    southWing.add(col);
  });

  // 2nd-Floor White Balustrade Railings (leaving stair landing gap at x ∈ [-0.45, +1.15]!)
  const addBalustradeSpan = (xStart, xEnd) => {
    const spanW = xEnd - xStart;
    const midX = (xStart + xEnd) * 0.5;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.09, 0.11), schoolTrimMat);
    rail.position.set(midX, 2.74, -6.16);
    southWing.add(rail);
    for (let bx = xStart + 0.22; bx <= xEnd - 0.20; bx += 0.28) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.72, 0.065), schoolTrimMat);
      bal.position.set(bx, 2.34, -6.16);
      southWing.add(bal);
    }
  };
  addBalustradeSpan(-11.30, -0.45);
  addBalustradeSpan(1.15, 14.20);

  // Colorful Bougainvillea Balcony Planter Boxes along the 2nd-floor veranda!
  const planterBoxMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
  const leafGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
  const bloomPinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55 });
  const bloomGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
  [-9.3, -5.5, -2.1, 2.9, 8.8, 12.4].forEach((px, idx) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.24, 0.24), planterBoxMat);
    box.position.set(px, 2.78, -6.28);
    southWing.add(box);
    for (let k = -2; k <= 2; k++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), leafGreenMat);
      bush.position.set(px + k * 0.24, 2.95, -6.30);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), (idx + k) % 2 === 0 ? bloomPinkMat : bloomGoldMat);
      bl.position.set(px + k * 0.24, 3.04, -6.36);
      southWing.add(bush, bl);
    }
  });

  // Grand Vietnamese School Exterior Staircase descending from 2nd-Floor Veranda (x = 0.35, z = -6.22 -> -8.18) straight into Courtyard!
  const stairCenterX = 0.35;
  const stairSteps = 10;
  const stairTopY = 1.92;
  const stairBotY = -0.32;
  for (let s = 0; s < stairSteps; s++) {
    const frac = s / stairSteps;
    const stepY = stairTopY - frac * (stairTopY - stairBotY) - 0.11;
    const stepZ = -6.30 - s * 0.19;
    const stepH = Math.max(0.18, stepY - stairBotY + 0.12);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.52, stepH, 0.24), s % 2 === 0 ? schoolTrimMat : verandaTileMat);
    tread.position.set(stairCenterX, stairBotY + stepH * 0.5, stepZ);
    southWing.add(tread);
  }
  // Sloped white stair handrails
  for (const rx of [stairCenterX - 0.78, stairCenterX + 0.78]) {
    const railSlope = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 2.65), schoolTrimMat);
    railSlope.position.set(rx, 1.38, -7.18);
    railSlope.rotation.x = 0.72;
    const postBot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.12), schoolTrimMat);
    postBot.position.set(rx, 0.14, -8.12);
    southWing.add(railSlope, postBot);
  }

  // --- 3D. CONTINUOUS WAVE-TILED TERRACOTTA PITCHED ROOF + GABLE PEDIMENT + SCHOOL BANNER ---
  const roofFront = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 1.0, 0.20, 2.95), roofTileMat);
  roofFront.position.set(wingCenterX, 7.52, wallFaceZ + 0.05);
  roofFront.rotation.x = 0.46;
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 1.0, 0.20, 2.95), roofTileMat);
  roofBack.position.set(wingCenterX, 7.52, wallFaceZ + 2.35);
  roofBack.rotation.x = -0.46;
  const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, wingWidth + 1.05, 10), roofTileMat);
  roofRidge.rotation.z = Math.PI / 2;
  roofRidge.position.set(wingCenterX, 8.15, wallFaceZ + 1.20);
  southWing.add(roofFront, roofBack, roofRidge);

  // Central Gable Pediment & Red-Gold Wing Signboard facing the courtyard (-Z)!
  const wingBanner = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.86, 0.12),
    new THREE.MeshBasicMaterial({
      map: makeWingSignTexture('DÃY HỌC KHỐI 4 & PHÒNG TIN HỌC 3D', 'CỬA LỚP 4A MỞ RA HÀNH LANG & SÂN TRƯỜNG IA GRAI', maxAniso),
      fog: false,
    })
  );
  wingBanner.rotation.y = Math.PI;
  wingBanner.position.set(-1.35, 6.86, -6.34);
  southWing.add(wingBanner);

  // Warm Porch String Bulbs along the South Wing 2nd-floor veranda for Sunset & Night!
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.08,
    roughness: 0.25,
    fog: false,
  });
  for (let bx = -10.5; bx <= 13.5; bx += 2.0) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), bulbMat);
    bulb.position.set(bx, 6.56, -6.12);
    southWing.add(bulb);
    porchBulbs.push(bulb);
  }

  let prevT = 0;
  return {
    update(t, isNight, isSunset) {
      const dt = prevT ? Math.min(0.05, Math.max(0.008, t - prevT)) : 0.016;
      prevT = t;

      // Auto-hide classroom ceiling/fans when overhead desk/book camera sits above y=4.72!
      if (stage && stage.camera) {
        const camPos = stage.camera.position;
        ceilingGroup.visible = camPos.y < 4.72 && camPos.z > -5.2;
      }

      // Gently spin Vietnamese classroom ceiling fans inside Lớp 4A
      for (const f of ceilingFans) {
        f.rotation.y += dt * 3.4;
      }

      // Smoothly swing Lớp 4A double louvered doors
      const k = 1 - Math.exp(-dt * 8.5);
      doorLeafL.rotation.y += (-targetDoorAngle - doorLeafL.rotation.y) * k;
      doorLeafR.rotation.y += (targetDoorAngle - doorLeafR.rotation.y) * k;

      // Night & Sunset classroom interior glow across all 9 school bays
      const winEmissive = isNight ? 1.35 : isSunset ? 0.65 : 0.12;
      for (const m of glowMats) m.emissiveIntensity = winEmissive;
      bulbMat.emissiveIntensity = isNight ? 2.4 : isSunset ? 1.05 : 0.08;
    },
  };
}

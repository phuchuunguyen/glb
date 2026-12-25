import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildLiveSoccerMatch, buildLiveSwimLesson } from './campus_life_3d.js?v=81';

// ================= 1. PROCEDURAL TEXTURES FOR CLASSROOMS, SOCCER & POOL =================

function makeClassroomWindowTexture(roomLabel, chalkNote, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm sunlit cream classroom interior walls & ceiling
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 512);
  wallGrad.addColorStop(0, '#fffbeb');
  wallGrad.addColorStop(0.55, '#fef3c7');
  wallGrad.addColorStop(1, '#d6c7ae');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle side wall perspective shading
  ctx.fillStyle = 'rgba(180, 150, 105, 0.24)';
  ctx.fillRect(0, 0, 44, 512);
  ctx.fillRect(468, 0, 44, 512);

  // Bright overhead fluorescent classroom light tube
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#fef08a';
  ctx.shadowBlur = 18;
  ctx.fillRect(110, 26, 292, 16);
  ctx.shadowBlur = 0;

  // Classic Vietnamese Green Chalkboard on the back wall (Bảng chống lóa!)
  ctx.fillStyle = '#78350f'; // wooden frame
  ctx.fillRect(72, 84, 368, 178);
  const boardGrad = ctx.createLinearGradient(82, 94, 430, 252);
  boardGrad.addColorStop(0, '#14532d');
  boardGrad.addColorStop(0.5, '#166534');
  boardGrad.addColorStop(1, '#114424');
  ctx.fillStyle = boardGrad;
  ctx.fillRect(82, 94, 348, 158);

  // Subtle chalkboard grid lines & white chalk writing
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  for (let gx = 102; gx < 424; gx += 24) {
    ctx.beginPath(); ctx.moveTo(gx, 96); ctx.lineTo(gx, 250); ctx.stroke();
  }
  ctx.fillStyle = '#fefce8';
  ctx.font = '700 26px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(roomLabel, 256, 144);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = '600 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(chalkNote, 256, 184);
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 17px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('★ Trường TH&THCS Ia Grai ★', 256, 222);

  // Small red motto strip above chalkboard
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(142, 54, 228, 22);
  ctx.fillStyle = '#fef08a';
  ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('THI ĐUA DẠY TỐT - HỌC TỐT', 256, 69);

  // Classroom tiled lower wall dado (gạch men xanh nhạt chân tường)
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 294, 512, 6);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 300, 512, 212);

  // Rows of warm honey-wood student desks & chairs in perspective!
  const drawDeskRow = (y, deskW, deskH, gap) => {
    for (let col = 0; col < 2; col++) {
      const x = col === 0 ? 52 : 272;
      // Chair back
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x + 22, y - 22, 46, 22);
      ctx.fillRect(x + deskW - 68, y - 22, 46, 22);
      // Desk tabletop
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x, y, deskW, 14);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x + 4, y + 14, deskW - 8, deskH);
      // Open notebooks on desks
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 26, y - 4, 34, 7);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + deskW - 66, y - 4, 32, 7);
      // Metal desk legs
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 12, y + 14 + deskH, 8, 34);
      ctx.fillRect(x + deskW - 20, y + 14 + deskH, 8, 34);
    }
    void gap;
  };
  drawDeskRow(328, 186, 20, 34);
  drawDeskRow(406, 198, 24, 34);

  // Glass window mullion grid + subtle sky sheen across panes
  const sheen = ctx.createLinearGradient(0, 0, 512, 512);
  sheen.addColorStop(0, 'rgba(186, 230, 253, 0.20)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
  sheen.addColorStop(1, 'rgba(186, 230, 253, 0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp white wooden window sash bars (khung kính chia ô phòng học)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(249, 0, 14, 512); // center vertical bar
  ctx.fillRect(0, 174, 512, 12); // upper horizontal bar
  ctx.fillRect(0, 344, 512, 12); // lower horizontal bar
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeRoomPlateTexture(label, bgHex = '#1d4ed8', maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 372, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 192, 50, 340);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeHallwayInteriorTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm cream hallway interior & tiled floor
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#fef9c3');
  g.addColorStop(0.68, '#f5e6c8');
  g.addColorStop(0.68, '#cbd5e1');
  g.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Ceiling light glow
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 24;
  ctx.fillRect(156, 36, 200, 18);
  ctx.shadowBlur = 0;

  // Classic Red-Gold Vietnamese School Motto Banner in lobby
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(58, 96, 396, 86);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 5;
  ctx.strokeRect(64, 102, 384, 74);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 28px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIÊN HỌC LỄ - HẬU HỌC VĂN', 256, 148, 360);

  // Wooden Trophy Cabinet / Notice Board below banner
  ctx.fillStyle = '#92400e';
  ctx.fillRect(110, 208, 292, 134);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(122, 220, 268, 110);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(136, 234, 74, 82);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(220, 234, 74, 82);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(304, 234, 74, 82);

  // Perspective floor tile lines
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 348); ctx.lineTo(256 + (x - 256) * 1.6, 512); ctx.stroke();
  }
  for (let y = 376; y < 512; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeSoccerTurfTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 680;
  const ctx = c.getContext('2d');

  // Alternating mowed emerald artificial turf stripes
  const stripeCount = 12;
  const sw = c.width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#15803d';
    ctx.fillRect(i * sw, 0, sw + 1, c.height);
  }

  // Subtle artificial grass micro-grain
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(5,46,22,0.06)';
    ctx.fillRect((i * 97) % 1024, (i * 193) % 680, 3, 2);
  }

  // Crisp White FIFA-Style Mini Pitch Markings
  ctx.strokeStyle = '#f8fafc';
  ctx.fillStyle = '#f8fafc';
  ctx.lineWidth = 8;

  const pad = 42;
  const pw = c.width - pad * 2;
  const ph = c.height - pad * 2;
  const cx = c.width / 2;
  const cy = c.height / 2;

  // Outer touchlines & goal lines
  ctx.strokeRect(pad, pad, pw, ph);

  // Halfway line & center circle + kickoff spot
  ctx.beginPath();
  ctx.moveTo(cx, pad);
  ctx.lineTo(cx, pad + ph);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  // Left & right penalty areas + goal boxes + penalty arcs
  const penW = 152, penH = 310;
  const goalW = 64, goalH = 166;
  // Left
  ctx.strokeRect(pad, cy - penH / 2, penW, penH);
  ctx.strokeRect(pad, cy - goalH / 2, goalW, goalH);
  ctx.beginPath(); ctx.arc(pad + 112, cy, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(pad + 112, cy, 68, -0.72, 0.72); ctx.stroke();
  // Right
  ctx.strokeRect(pad + pw - penW, cy - penH / 2, penW, penH);
  ctx.strokeRect(pad + pw - goalW, cy - goalH / 2, goalW, goalH);
  ctx.beginPath(); ctx.arc(pad + pw - 112, cy, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(pad + pw - 112, cy, 68, Math.PI - 0.72, Math.PI + 0.72); ctx.stroke();

  // 4 Corner arcs
  const cr = 22;
  ctx.beginPath(); ctx.arc(pad, pad, cr, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(pad + pw, pad, cr, Math.PI / 2, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(pad + pw, pad + ph, cr, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(pad, pad + ph, cr, Math.PI * 1.5, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeGoalNetTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 128; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeSoccerBallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#0f172a';
  const spots = [
    [32, 32], [96, 32], [160, 32], [224, 32],
    [64, 64], [128, 64], [192, 64], [0, 64],
    [32, 96], [96, 96], [160, 96], [224, 96]
  ];
  spots.forEach(([sx, sy]) => {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
      const px = sx + Math.cos(a) * 14;
      const py = sy + Math.sin(a) * 14;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePoolTileTexture(maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, 512, 512);
  const sz = 32;
  for (let r = 0; r < 16; r++) {
    for (let col = 0; col < 16; col++) {
      const shades = ['#0284c7', '#0ea5e9', '#38bdf8', '#0369a1'];
      ctx.fillStyle = shades[(r * 5 + col * 3) % shades.length];
      ctx.fillRect(col * sz + 2, r * sz + 2, sz - 3, sz - 3);
    }
  }
  // Dark-blue swimmer lane guidance T-lines on pool floor
  ctx.fillStyle = '#0c4a6e';
  [128, 256, 384].forEach((ly) => {
    ctx.fillRect(46, ly - 5, 420, 10);
    ctx.fillRect(46, ly - 24, 12, 48);
    ctx.fillRect(454, ly - 24, 12, 48);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeWaterCausticTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(14, 165, 233, 0.56)';
  ctx.fillRect(0, 0, 512, 512);

  // Shimmering sunlight caustic rings & wave streaks
  for (let i = 0; i < 95; i++) {
    const x = (i * 83) % 512;
    const y = (i * 139) % 512;
    const rx = 18 + (i % 5) * 9;
    const ry = 10 + (i % 4) * 6;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(224, 242, 254, 0.52)' : 'rgba(125, 211, 252, 0.36)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 6) * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  return tex;
}

function makeFacilityBannerTexture(title, subtitle, bgTop, bgBot, maxAniso = 8) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 176;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 176);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 176);

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 752, 160);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 384, 68, 700);

  ctx.fillStyle = '#fef08a';
  ctx.font = '700 25px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(subtitle, 384, 126, 700);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// ================= 2. UPGRADE SCHOOL BUILDING INTO REAL VIETNAMESE CLASSROOMS =================

export function buildClassroomFacadeDetails(schoolGroup, schoolTrimMat, shutterMat, maxAniso = 8) {
  const classroomLightMats = [];
  const ceilingFans = [];

  // Bright light-blue lower corridor ceramic dado trim (chân tường hành lang lớp học)
  const dadoMat = new THREE.MeshStandardMaterial({ color: 0xbfdbfe, roughness: 0.55 });
  const dado1 = new THREE.Mesh(new THREE.BoxGeometry(9.75, 0.52, 0.04), dadoMat);
  dado1.position.set(0, 0.60, 0.76);
  const dado2 = new THREE.Mesh(new THREE.BoxGeometry(9.75, 0.48, 0.04), dadoMat);
  dado2.position.set(0, 2.24, 0.76);
  schoolGroup.add(dado1, dado2);

  // 8 Bright See-Through Vietnamese Classrooms (4 bays x 2 floors) with chalkboards, desks & plates!
  const baySpecs = [
    { x: -3.60, y: 1.08, label: 'LỚP 4A',       note: 'Bài 1: Phần cứng PC',   plateBg: '#1d4ed8' },
    { x: -1.75, y: 1.08, label: 'LỚP 4B',       note: 'Toán · Tiếng Việt',     plateBg: '#1d4ed8' },
    { x:  1.75, y: 1.08, label: 'PHÒNG TIN HỌC', note: 'Scratch 3.0 · 3D',      plateBg: '#0f766e' },
    { x:  3.60, y: 1.08, label: 'THƯ VIỆN',     note: 'Đọc sách mỗi ngày',     plateBg: '#b45309' },
    { x: -3.60, y: 2.84, label: 'LỚP 5A',       note: 'Tin học 5 · Khoa học',  plateBg: '#1d4ed8' },
    { x: -1.75, y: 2.84, label: 'LỚP 5B',       note: 'Luyện viết chữ đẹp',    plateBg: '#1d4ed8' },
    { x:  1.75, y: 2.84, label: 'MĨ THUẬT',     note: 'Sáng tạo sắc màu',      plateBg: '#7c3aed' },
    { x:  3.60, y: 2.84, label: 'PHÒNG ĐỘI',    note: 'Cháu ngoan Bác Hồ',     plateBg: '#be123c' },
  ];

  const windowSillMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

  baySpecs.forEach((b) => {
    const tex = makeClassroomWindowTexture(b.label, b.note, maxAniso);
    const roomMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.35,
      metalness: 0.05,
      emissive: new THREE.Color(0xfff4d4),
      emissiveMap: tex,
      emissiveIntensity: 0.36,
    });
    classroomLightMats.push(roomMat);

    // Outer white classroom window frame + sill ledge
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.06, 0.09), schoolTrimMat);
    wFrame.position.set(b.x, b.y, 0.77);
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.16), windowSillMat);
    wSill.position.set(b.x, b.y - 0.54, 0.81);

    // Visible brightly-lit classroom interior plane with chalkboards & desks!
    const wInterior = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.92), roomMat);
    wInterior.position.set(b.x, b.y, 0.822);

    // Hinged green wooden louvered shutters swung wide open to show the classroom inside
    const sL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.98, 0.06), shutterMat);
    sL.position.set(b.x - 0.65, b.y, 0.83);
    sL.rotation.y = 0.52;
    const sR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.98, 0.06), shutterMat);
    sR.position.set(b.x + 0.65, b.y, 0.83);
    sR.rotation.y = -0.52;

    // Classroom nameplate mounted right above each window bay!
    const plateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.21, 0.03),
      new THREE.MeshBasicMaterial({ map: makeRoomPlateTexture(b.label, b.plateBg, maxAniso), fog: false })
    );
    plateMesh.position.set(b.x, b.y + 0.64, 0.81);

    schoolGroup.add(wFrame, wSill, wInterior, sL, sR, plateMesh);
  });

  // Main Ground-Floor Entrance Lobby (open twin green-glass doors showing bright hallway + motto!)
  const hallTex = makeHallwayInteriorTexture(maxAniso);
  const hallMat = new THREE.MeshStandardMaterial({
    map: hallTex,
    roughness: 0.42,
    emissive: new THREE.Color(0xfff1c9),
    emissiveMap: hallTex,
    emissiveIntensity: 0.34,
  });
  classroomLightMats.push(hallMat);

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.56, 0.12), schoolTrimMat);
  doorFrame.position.set(0, 1.08, 0.78);
  const hallBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.44), hallMat);
  hallBackdrop.position.set(0, 1.07, 0.846);

  // Twin openable green classroom lobby doors swung invitingly ajar
  const doorLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.38, 0.06), shutterMat);
  doorLeafL.position.set(-0.76, 1.05, 0.96);
  doorLeafL.rotation.y = 0.68;
  const doorLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.38, 0.06), shutterMat);
  doorLeafR.position.set(0.76, 1.05, 0.96);
  doorLeafR.rotation.y = -0.68;

  // Hallway transom sign above entrance door
  const hallPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.22, 0.04),
    new THREE.MeshBasicMaterial({ map: makeRoomPlateTexture('SẢNH CHÍNH', '#b91c1c', maxAniso), fog: false })
  );
  hallPlate.position.set(0, 1.76, 0.85);
  schoolGroup.add(doorFrame, hallBackdrop, doorLeafL, doorLeafR, hallPlate);

  // 3 Gently Spinning White Veranda Ceiling Fans under the 2nd-floor ceiling slab!
  const fanMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 });
  [-3.2, 0, 3.2].forEach((fx) => {
    const fanGroup = new THREE.Group();
    fanGroup.position.set(fx, 3.52, 1.15);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), fanMat);
    stem.position.y = 0.10;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), fanMat);
    const blades = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.08), fanMat);
      const a = (k * Math.PI * 2) / 3;
      b.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
      b.rotation.y = -a;
      blades.add(b);
    }
    fanGroup.add(stem, hub, blades);
    schoolGroup.add(fanGroup);
    ceilingFans.push(blades);
  });

  // Vibrant Balcony Flower Planter Boxes along the 2nd-floor white balustrade ("Bồn hoa hành lang tầng 2")
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const flowerColors = [0xf43f5e, 0xf59e0b, 0xec4899, 0xa855f7];
  [-4.35, -1.85, 1.85, 4.35].forEach((bx, idx) => {
    const planter = new THREE.Group();
    planter.position.set(bx, 2.76, 1.44);
    const trough = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.16, 0.22, 2, 0.03), boxMat);
    planter.add(trough);
    for (let f = -3; f <= 3; f++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), leafMat);
      bush.position.set(f * 0.12, 0.11, (f % 2) * 0.02);
      planter.add(bush);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 7, 6),
        new THREE.MeshStandardMaterial({ color: flowerColors[(idx + Math.abs(f)) % flowerColors.length], roughness: 0.45 })
      );
      bloom.position.set(f * 0.12, 0.175, 0.02);
      planter.add(bloom);
    }
    schoolGroup.add(planter);
  });

  return {
    classroomLightMats,
    update(t, isNight, isSunset) {
      const targetEmissive = isNight ? 1.05 : isSunset ? 0.62 : 0.34;
      for (const m of classroomLightMats) m.emissiveIntensity = targetEmissive;
      for (let i = 0; i < ceilingFans.length; i++) {
        ceilingFans[i].rotation.y = t * (3.2 + i * 0.25);
      }
    },
  };
}

// ================= 3. MINI SOCCER PITCH + STUDENT TEACHING SWIMMING POOL =================

export function buildCampusSportsAndPool(outdoorGroup, stage, maxAniso = 8) {
  const sportsGroup = new THREE.Group();
  outdoorGroup.add(sportsGroup);

  const floodlightBulbs = [];
  const floatingBoards = [];

  // ---------- Connecting Paved Walkway from Main Courtyard to Sports & Pool ----------
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xe2d5be, roughness: 0.85 });
  const pathMain = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 1.55), pathMat);
  pathMain.rotation.x = -Math.PI / 2;
  pathMain.position.set(6.2, -0.315, -11.55);
  sportsGroup.add(pathMain);

  // ---------- Classic School Campus Perimeter Wall & Blue Iron Fence (eliminates void edges!) ----------
  const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xf1e7d6, roughness: 0.86 });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
  const ironFenceMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.55 });

  const buildFenceSpan = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, -0.32, (z1 + z2) / 2);
    g.rotation.y = angle;

    const baseWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, len), wallCreamMat);
    baseWall.position.y = 0.36;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, len), wallCapMat);
    cap.position.y = 0.74;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), ironFenceMat);
    topRail.position.y = 1.48;
    g.add(baseWall, cap, topRail);

    const pillars = Math.max(2, Math.floor(len / 3.2));
    for (let i = 0; i <= pillars; i++) {
      const zp = -len / 2 + (i / pillars) * len;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.62, 0.32), wallCreamMat);
      pil.position.set(0, 0.81, zp);
      const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.38), wallCapMat);
      pCap.position.set(0, 1.64, zp);
      g.add(pil, pCap);
    }
    const pickets = Math.floor(len / 0.45);
    for (let i = 1; i < pickets; i++) {
      const zp = -len / 2 + (i / pickets) * len;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), ironFenceMat);
      bar.position.set(0, 1.12, zp);
      g.add(bar);
    }
    sportsGroup.add(g);
  };
  // Right outer school boundary terminates cleanly against outer faces of the twin Cổng Trường pillars (z = -9.42 & -13.68)!
  buildFenceSpan(14.4, -5.8, 14.4, -9.42);
  buildFenceSpan(14.4, -13.68, 14.4, -18.8);
  buildFenceSpan(14.4, -18.8, -11.5, -18.8);
  buildFenceSpan(-11.5, -18.8, -11.5, -6.2);

  // ================= A. MINI SOCCER PITCH (GÓC BÊN PHẢI: x = +7.3, z = -8.55) =================
  const soccerGroup = new THREE.Group();
  soccerGroup.position.set(7.35, -0.31, -8.55);
  sportsGroup.add(soccerGroup);

  const pitchW = 6.8;
  const pitchD = 4.5;

  // Raised concrete/turf border curb
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const pitchBase = new THREE.Mesh(new THREE.BoxGeometry(pitchW + 0.36, 0.08, pitchD + 0.36), curbMat);
  pitchBase.position.y = 0.03;
  soccerGroup.add(pitchBase);

  // High-DPI FIFA-marked emerald artificial turf surface
  const turfMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(pitchW, pitchD),
    new THREE.MeshStandardMaterial({ map: makeSoccerTurfTexture(maxAniso), roughness: 0.84, fog: false })
  );
  turfMesh.rotation.x = -Math.PI / 2;
  turfMesh.position.y = 0.075;
  soccerGroup.add(turfMesh);

  // Composite 3D White Soccer Goals (left & right ends) with real tubular frame + mesh net!
  const goalPostMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.25 });
  const netMat = new THREE.MeshBasicMaterial({
    map: makeGoalNetTexture(), transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false
  });
  const buildGoal = (side) => {
    const g = new THREE.Group();
    const gW = 1.56, gH = 0.88, gD = 0.56;
    const r = 0.032;
    // Front vertical posts & crossbar
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(r, r, gH, 10), goalPostMat);
    pL.position.set(0, gH / 2, -gW / 2);
    const pR = new THREE.Mesh(new THREE.CylinderGeometry(r, r, gH, 10), goalPostMat);
    pR.position.set(0, gH / 2, gW / 2);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, gW + r * 2, 10), goalPostMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, gH, 0);

    // Back depth frame
    const backX = side * gD;
    const bL = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, gH, 8), goalPostMat);
    bL.position.set(backX, gH / 2, -gW / 2);
    const bR = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, gH, 8), goalPostMat);
    bR.position.set(backX, gH / 2, gW / 2);
    const bTop = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, gW, 8), goalPostMat);
    bTop.rotation.x = Math.PI / 2;
    bTop.position.set(backX, gH, 0);
    const tSideL = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, gD, 8), goalPostMat);
    tSideL.rotation.z = Math.PI / 2;
    tSideL.position.set(backX / 2, gH, -gW / 2);
    const tSideR = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, gD, 8), goalPostMat);
    tSideR.rotation.z = Math.PI / 2;
    tSideR.position.set(backX / 2, gH, gW / 2);

    // Translucent mesh goal netting (back, top, left, right)
    const netBack = new THREE.Mesh(new THREE.PlaneGeometry(gW, gH), netMat);
    netBack.rotation.y = Math.PI / 2;
    netBack.position.set(backX, gH / 2, 0);
    const netTop = new THREE.Mesh(new THREE.PlaneGeometry(gD, gW), netMat);
    netTop.rotation.x = Math.PI / 2;
    netTop.position.set(backX / 2, gH, 0);
    const netSideL = new THREE.Mesh(new THREE.PlaneGeometry(gD, gH), netMat);
    netSideL.position.set(backX / 2, gH / 2, -gW / 2);
    const netSideR = new THREE.Mesh(new THREE.PlaneGeometry(gD, gH), netMat);
    netSideR.position.set(backX / 2, gH / 2, gW / 2);

    g.add(pL, pR, bar, bL, bR, bTop, tSideL, tSideR, netBack, netTop, netSideL, netSideR);
    g.position.set(side * (pitchW / 2 - 0.28), 0.075, 0);
    return g;
  };
  soccerGroup.add(buildGoal(-1), buildGoal(1));

  // Interactive 3D Classic Black-and-White Soccer Ball on the center spot!
  const soccerBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 20, 16),
    new THREE.MeshStandardMaterial({ map: makeSoccerBallTexture(), roughness: 0.42 })
  );
  soccerBall.position.set(0, 0.22, 0);
  soccerGroup.add(soccerBall);

  // Live 3v3 Articulated Student Soccer Match (real dribbling, passing, shooting, diving keepers & scoreboard!)
  const liveSoccerRig = buildLiveSoccerMatch(soccerGroup, soccerBall, stage, maxAniso);

  // 4 Corner Flags + 4 Tall Stadium Floodlight Poles + Low Ball-Stop Mesh Fencing
  const poleDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.6 });
  const flagRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
  [
    [-pitchW / 2 + 0.25, -pitchD / 2 + 0.25],
    [ pitchW / 2 - 0.25, -pitchD / 2 + 0.25],
    [-pitchW / 2 + 0.25,  pitchD / 2 - 0.25],
    [ pitchW / 2 - 0.25,  pitchD / 2 - 0.25],
  ].forEach(([fx, fz]) => {
    // Mini corner flag
    const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), goalPostMat);
    cf.position.set(fx, 0.28, fz);
    const cPennant = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.10), flagRedMat);
    cPennant.position.set(fx + 0.08, 0.44, fz);
    soccerGroup.add(cf, cPennant);
  });

  // Soft vertical-gradient beam texture & radial ground glow texture (ZERO sharp white polygonal cones!)
  const makeSoftBeamTex = (topRgba, midRgba) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, topRgba);
    g.addColorStop(0.38, midRgba);
    g.addColorStop(0.85, 'rgba(255, 250, 220, 0.03)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const makeRadialGlowTex = (innerRgba, midRgba) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, innerRgba);
    g.addColorStop(0.50, midRgba);
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // 4 Stadium Floodlight Poles at outer corners of pitch + Accurately Aimed Soft Night Beams & Real PointLight!
  const floodCones = [];
  const floodConeMat = new THREE.MeshBasicMaterial({
    map: makeSoftBeamTex('rgba(255, 251, 220, 0.58)', 'rgba(255, 245, 195, 0.18)'),
    color: 0xfffbeb,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const downAxis = new THREE.Vector3(0, -1, 0);
  [
    [-pitchW / 2 - 0.22, -pitchD / 2 - 0.22],
    [ pitchW / 2 + 0.22, -pitchD / 2 - 0.22],
    [-pitchW / 2 - 0.22,  pitchD / 2 + 0.22],
    [ pitchW / 2 + 0.22,  pitchD / 2 + 0.22],
  ].forEach(([lx, lz]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 3.35, 8), poleDarkMat);
    mast.position.set(lx, 1.675, lz);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.16), poleDarkMat);
    head.position.set(lx, 3.32, lz);
    // Point floodlight inward toward center of soccerGroup in world coordinates
    head.lookAt(7.35, -0.1, -8.55);
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfefce8, emissive: 0xfffbeb, emissiveIntensity: 0.15, roughness: 0.15, fog: false
    });
    const lampFace = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.18), lampMat);
    lampFace.position.set(0, 0, 0.085);
    head.add(lampFace);

    // Orient volumetric floodlight cone along EXACT vector from lamp head -> pitch center (0, 0.12, 0)!
    const headPos = new THREE.Vector3(lx, 3.26, lz);
    const targetPos = new THREE.Vector3(0, 0.12, 0);
    const dir = new THREE.Vector3().subVectors(targetPos, headPos);
    const beamLen = dir.length() * 0.92;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, beamLen, 16, 1, true), floodConeMat);
    cone.position.copy(headPos).addScaledVector(dir.clone().normalize(), beamLen * 0.5);
    cone.quaternion.setFromUnitVectors(downAxis, dir.clone().normalize());
    cone.visible = false;
    floodCones.push(cone);

    floodlightBulbs.push(lampMat);
    soccerGroup.add(mast, head, cone);
  });

  // Real Overhead Stadium Light illuminating the turf, lines, goals & ball at Sunset & Night!
  const soccerPitchLight = new THREE.PointLight(0xfff5d6, 0, 18, 1.30);
  soccerPitchLight.position.set(0, 3.45, 0);
  soccerGroup.add(soccerPitchLight);

  // Soft radial stadium light pool across the green pitch (NO hard rectangular border!)
  const pitchNightGlowMat = new THREE.MeshBasicMaterial({
    map: makeRadialGlowTex('rgba(236, 252, 203, 0.72)', 'rgba(187, 247, 208, 0.28)'),
    color: 0xecfccb,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const pitchNightGlow = new THREE.Mesh(new THREE.PlaneGeometry(pitchW + 0.2, pitchD + 0.2), pitchNightGlowMat);
  pitchNightGlow.rotation.x = -Math.PI / 2;
  pitchNightGlow.position.y = 0.095;
  pitchNightGlow.visible = false;
  soccerGroup.add(pitchNightGlow);

  // Translucent green ball-stop safety netting behind both goals
  const stopNetMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e, map: makeGoalNetTexture(), transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false
  });
  [-pitchW / 2 - 0.15, pitchW / 2 + 0.15].forEach((nx) => {
    const stopNet = new THREE.Mesh(new THREE.PlaneGeometry(pitchD + 0.2, 1.85), stopNetMat);
    stopNet.rotation.y = Math.PI / 2;
    stopNet.position.set(nx, 0.98, 0);
    soccerGroup.add(stopNet);
  });

  // Wooden Team Substitute Bench + Soccer Signboard on the walkway edge!
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const subBench = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.08, 0.36, 2, 0.02), benchMat);
  subBench.position.set(0, 0.38, -pitchD / 2 - 0.44);
  [-0.65, 0.65].forEach(bx => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.30), poleDarkMat);
    leg.position.set(bx, 0.18, -pitchD / 2 - 0.44);
    soccerGroup.add(leg);
  });
  soccerGroup.add(subBench);

  // Soccer Pitch Entrance Signboard facing main courtyard (-x)
  const soccerSignPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.05, 8), poleDarkMat);
  soccerSignPostL.position.set(-pitchW / 2 - 0.32, 1.02, -0.78);
  const soccerSignPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.05, 8), poleDarkMat);
  soccerSignPostR.position.set(-pitchW / 2 - 0.32, 1.02, 0.78);
  const soccerBanner = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.50, 0.08),
    new THREE.MeshBasicMaterial({
      map: makeFacilityBannerTexture('⚽ SÂN BÓNG ĐÁ MINI', 'TRƯỜNG TH&THCS IA GRAI', '#15803d', '#14532d', maxAniso),
      fog: false
    })
  );
  soccerBanner.rotation.y = -Math.PI / 2;
  soccerBanner.position.set(-pitchW / 2 - 0.32, 1.88, 0);
  soccerGroup.add(soccerSignPostL, soccerSignPostR, soccerBanner);

  // ================= B. STUDENT TEACHING SWIMMING POOL (BÊN PHẢI: x = +7.35, z = -14.85) =================
  const poolGroup = new THREE.Group();
  poolGroup.position.set(7.35, -0.31, -14.85);
  sportsGroup.add(poolGroup);

  const deckW = 7.8;
  const deckD = 5.0;
  const basinW = 6.2;
  const basinD = 3.5;

  // Anti-slip cream-stone tiled pool deck surround
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.76 });
  const deckRimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
  const deckSlab = new THREE.Mesh(new RoundedBoxGeometry(deckW, 0.16, deckD, 2, 0.03), deckMat);
  deckSlab.position.y = 0.08;
  poolGroup.add(deckSlab);

  // Raised white rounded coping frame around the pool basin
  const copingH = 0.24;
  const copingThick = 0.24;
  const copeTop = new THREE.Mesh(new THREE.BoxGeometry(basinW + copingThick * 2, copingH, copingThick), deckRimMat);
  copeTop.position.set(0, 0.20, -basinD / 2 - copingThick / 2);
  const copeBot = new THREE.Mesh(new THREE.BoxGeometry(basinW + copingThick * 2, copingH, copingThick), deckRimMat);
  copeBot.position.set(0, 0.20, basinD / 2 + copingThick / 2);
  const copeL = new THREE.Mesh(new THREE.BoxGeometry(copingThick, copingH, basinD), deckRimMat);
  copeL.position.set(-basinW / 2 - copingThick / 2, 0.20, 0);
  const copeR = new THREE.Mesh(new THREE.BoxGeometry(copingThick, copingH, basinD), deckRimMat);
  copeR.position.set(basinW / 2 + copingThick / 2, 0.20, 0);
  poolGroup.add(copeTop, copeBot, copeL, copeR);

  // Blue-mosaic tiled pool floor with swimmer guidance lane T-lines!
  const poolFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(basinW, basinD),
    new THREE.MeshStandardMaterial({ map: makePoolTileTexture(maxAniso), roughness: 0.35, fog: false })
  );
  poolFloor.rotation.x = -Math.PI / 2;
  poolFloor.position.y = 0.175;
  poolGroup.add(poolFloor);

  // Animated shimmering translucent turquoise water surface
  const waterTex = makeWaterCausticTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
    metalness: 0.15,
    emissive: 0x0369a1,
    emissiveIntensity: 0.22,
    fog: false,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(basinW, basinD), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.27;
  poolGroup.add(waterMesh);

  // Live 4-Lane Articulated Student Swimming Lesson (freestyle, breaststroke, kickboard, splashes & coach!)
  const liveSwimRig = buildLiveSwimLesson(poolGroup, waterMesh, stage);

  // 3 Colorful Floating Swimming Lane Ropes (phao phân làn tập bơi đỏ - vàng - trắng - xanh!)
  const ropeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const floatColors = [0xef4444, 0xfacc15, 0xffffff, 0x2563eb];
  const floatMats = floatColors.map(col => new THREE.MeshStandardMaterial({ color: col, roughness: 0.38 }));
  const floatGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.14, 10);
  floatGeo.rotateZ(Math.PI / 2);

  [-0.86, 0, 0.86].forEach((lz, laneIdx) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, basinW, 6), ropeMat);
    rope.rotation.z = Math.PI / 2;
    rope.position.set(0, 0.285, lz);
    poolGroup.add(rope);
    const count = 24;
    for (let i = 0; i < count; i++) {
      const fx = -basinW / 2 + 0.22 + (i / (count - 1)) * (basinW - 0.44);
      const buoy = new THREE.Mesh(floatGeo, floatMats[(i + laneIdx) % floatMats.length]);
      buoy.position.set(fx, 0.285, lz);
      poolGroup.add(buoy);
    }
  });

  // Spare Colorful Foam Swim-Learning Kickboards stacked neatly on the pool deck beside the ladder!
  [
    { x: -3.45, z: 1.35, color: 0xf97316, rot: 0.18 },
    { x: -3.45, z: 0.90, color: 0x38bdf8, rot: -0.14 },
  ].forEach((kb) => {
    const board = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.045, 0.28, 2, 0.018),
      new THREE.MeshStandardMaterial({ color: kb.color, roughness: 0.52 })
    );
    board.position.set(kb.x, 0.19, kb.z);
    board.rotation.y = kb.rot;
    poolGroup.add(board);
  });

  // 2 Polished Stainless-Steel Curved Pool Entry Ladders (thang inox bể bơi!)
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 });
  [-1.85, 1.85].forEach((lx) => {
    const lad = new THREE.Group();
    lad.position.set(lx, 0.28, basinD / 2 + 0.16);
    [-0.18, 0.18].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10), chromeMat);
      rail.position.set(rx, 0.36, 0);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 14, Math.PI), chromeMat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(rx, 0.72, -0.14);
      lad.add(rail, arch);
    });
    [0.12, 0.36].forEach((sy) => {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.026, 0.08), chromeMat);
      rung.position.set(0, sy, -0.24);
      lad.add(rung);
    });
    poolGroup.add(lad);
  });

  // Safety Pool Perimeter Posts + Blue Railings + 2 Orange-White Lifebuoy Rings (phao cứu sinh!)
  const poolRailMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.45 });
  const safetyPosts = [
    [-deckW / 2 + 0.14, -deckD / 2 + 0.14],
    [ 0,                -deckD / 2 + 0.14],
    [ deckW / 2 - 0.14, -deckD / 2 + 0.14],
    [ deckW / 2 - 0.14,  0],
    [ deckW / 2 - 0.14,  deckD / 2 - 0.14],
    [ 1.35,              deckD / 2 - 0.14],
    [-1.35,              deckD / 2 - 0.14],
    [-deckW / 2 + 0.14,  deckD / 2 - 0.14],
    [-deckW / 2 + 0.14, -1.15],
  ];
  safetyPosts.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.92, 8), poolRailMat);
    p.position.set(px, 0.56, pz);
    poolGroup.add(p);
  });
  // Horizontal safety rail bars around back, right, and front sides (leaving entrance open on front-left)
  const addRailBar = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), poolRailMat);
    bar.position.set((x1 + x2) / 2, 0.94, (z1 + z2) / 2);
    bar.rotation.z = Math.PI / 2;
    bar.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    poolGroup.add(bar);
  };
  addRailBar(-deckW / 2 + 0.14, -deckD / 2 + 0.14, deckW / 2 - 0.14, -deckD / 2 + 0.14);
  addRailBar(deckW / 2 - 0.14, -deckD / 2 + 0.14, deckW / 2 - 0.14, deckD / 2 - 0.14);
  addRailBar(1.35, deckD / 2 - 0.14, deckW / 2 - 0.14, deckD / 2 - 0.14);
  addRailBar(-deckW / 2 + 0.14, deckD / 2 - 0.14, -1.35, deckD / 2 - 0.14);

  // 2 Bright Orange & White Lifebuoy Rings mounted on fence!
  const buoyOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
  const buoyWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  [[-2.55, deckD / 2 - 0.10], [2.55, deckD / 2 - 0.10]].forEach(([bx, bz]) => {
    const ring = new THREE.Group();
    ring.position.set(bx, 0.72, bz + 0.05);
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.055, 10, 22), buoyOrange));
    for (let k = 0; k < 4; k++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.058, 8, 6, 0.34), buoyWhite);
      band.rotation.z = (k * Math.PI) / 2;
      ring.add(band);
    }
    poolGroup.add(ring);
  });

  // Swim Instructor / Lifeguard High Chair + Sky-Blue Shade Umbrella at front-right corner of deck!
  const coachGroup = new THREE.Group();
  coachGroup.position.set(deckW / 2 - 0.58, 0.16, deckD / 2 - 0.55);
  const chairMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
  [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.15, 8), chairMat);
    leg.position.set(cx, 0.575, cz);
    coachGroup.add(leg);
  });
  const cSeat = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.07, 0.52, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 }));
  cSeat.position.y = 1.14;
  const cBack = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.42, 0.07, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 }));
  cBack.position.set(0, 1.38, 0.22);
  const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.35, 8), chromeMat);
  umbPole.position.set(0.24, 1.18, 0.22);
  const umbCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.95, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55, side: THREE.DoubleSide })
  );
  umbCanopy.position.set(0.24, 2.38, 0.22);
  coachGroup.add(cSeat, cBack, umbPole, umbCanopy);
  poolGroup.add(coachGroup);

  // High Airy Translucent Sky-Blue Sunshade Canopy over Pool (4 slim white pillars + arched roof)
  const canopyPostMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.3 });
  [
    [-deckW / 2 + 0.22, -deckD / 2 + 0.22],
    [ deckW / 2 - 0.22, -deckD / 2 + 0.22],
    [-deckW / 2 + 0.22,  deckD / 2 - 0.22],
    [ deckW / 2 - 0.22,  deckD / 2 - 0.22],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.95, 10), canopyPostMat);
    col.position.set(cx, 1.56, cz);
    poolGroup.add(col);
  });
  // Arched translucent sky-blue polycarbonate school pool shade roof resting cleanly atop the 4 columns (y = 2.98..3.58)
  const archR = 5.4;
  const roofCurveGeo = new THREE.CylinderGeometry(archR, archR, deckW + 0.15, 18, 1, true, Math.PI / 2 - 0.47, 0.94);
  roofCurveGeo.rotateZ(Math.PI / 2);
  const poolRoof = new THREE.Mesh(
    roofCurveGeo,
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd, transparent: true, opacity: 0.44, roughness: 0.22, side: THREE.DoubleSide
    })
  );
  poolRoof.position.set(0, -1.80, 0);
  poolGroup.add(poolRoof);

  // Pool Night Lighting: 4 Overhead Canopy LED Tubes + 6 Underwater Turquoise Wall LEDs + Real Aqua PointLight!
  const poolLedBarMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.12,
    roughness: 0.2,
    fog: false,
  });
  [-2.2, -0.75, 0.75, 2.2].forEach((lx) => {
    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 3.4), canopyPostMat);
    ledHousing.position.set(lx, 3.12, 0);
    const ledTube = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 3.2), poolLedBarMat);
    ledTube.position.set(lx, 3.08, 0);
    poolGroup.add(ledHousing, ledTube);
  });

  // 6 Glowing Underwater Turquoise Wall Niche Lights + Soft Underwater Glow Halos!
  const underWaterLedMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.2,
    roughness: 0.15,
    fog: false,
  });
  const poolUnderwaterHaloMat = new THREE.MeshBasicMaterial({
    map: makeRadialGlowTex('rgba(103, 232, 249, 0.82)', 'rgba(34, 211, 238, 0.30)'),
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const poolUnderwaterHalos = [];
  [
    [-2.0, -basinD / 2 + 0.06], [0, -basinD / 2 + 0.06], [2.0, -basinD / 2 + 0.06],
    [-2.0,  basinD / 2 - 0.06], [0,  basinD / 2 - 0.06], [2.0,  basinD / 2 - 0.06],
  ].forEach(([ux, uz]) => {
    const uwLamp = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), underWaterLedMat);
    uwLamp.scale.set(1.2, 0.7, 0.6);
    uwLamp.position.set(ux, 0.25, uz);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), poolUnderwaterHaloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(ux, 0.275, uz > 0 ? uz - 0.45 : uz + 0.45);
    halo.visible = false;
    poolUnderwaterHalos.push(halo);
    poolGroup.add(uwLamp, halo);
  });

  // Real Aqua-White Overhead Pool Canopy PointLight for dramatic night-swim illumination!
  const poolCanopyLight = new THREE.PointLight(0x7dd3fc, 0, 18, 1.30);
  poolCanopyLight.position.set(0, 2.90, 0);
  poolGroup.add(poolCanopyLight);

  // Crisp School Swimming Pool Teaching Signboard facing front walkway (+z) & courtyard!
  const poolSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 0.62, 0.09),
    new THREE.MeshBasicMaterial({
      map: makeFacilityBannerTexture('🏊 BỂ BƠI DẠY BƠI HỌC SINH', 'AN TOÀN · PHÒNG CHỐNG ĐUỐI NƯỚC', '#0284c7', '#0369a1', maxAniso),
      fog: false
    })
  );
  poolSign.position.set(0, 2.86, deckD / 2 - 0.16);
  poolGroup.add(poolSign);

  return {
    update(t, dt, isNight, isSunset, recessEnergy = 1.0) {
      // Shimmering water caustic drift & subtle breathing surface
      waterTex.offset.x = (t * 0.045) % 1;
      waterTex.offset.y = Math.sin(t * 0.55) * 0.04;
      waterMesh.position.y = 0.27 + Math.sin(t * 2.1) * 0.008;

      // Update live 3v3 mini soccer match & live 4-lane student swimming lesson!
      liveSoccerRig.update(t, dt, recessEnergy);
      liveSwimRig.update(t, dt);

      // Stadium floodlights & swimming pool night lights auto-switch ON at Sunset & Night!
      const showNightLights = isNight || isSunset;
      const floodEmissive = isNight ? 3.5 : isSunset ? 1.5 : 0.12;
      for (const fm of floodlightBulbs) fm.emissiveIntensity = floodEmissive;

      floodConeMat.opacity = isNight ? 0.24 : isSunset ? 0.09 : 0.0;
      for (const fc of floodCones) fc.visible = showNightLights;
      soccerPitchLight.intensity = isNight ? 8.5 : isSunset ? 3.2 : 0.0;
      pitchNightGlow.visible = showNightLights;
      pitchNightGlowMat.opacity = isNight ? 0.48 : isSunset ? 0.18 : 0.0;

      // Pool overhead canopy LEDs + glowing underwater niche lights + radiant turquoise night water!
      poolLedBarMat.emissiveIntensity = isNight ? 3.4 : isSunset ? 1.45 : 0.12;
      underWaterLedMat.emissiveIntensity = isNight ? 3.8 : isSunset ? 1.6 : 0.18;
      poolUnderwaterHaloMat.opacity = isNight ? 0.62 : isSunset ? 0.24 : 0.0;
      for (const h of poolUnderwaterHalos) h.visible = showNightLights;
      poolCanopyLight.intensity = isNight ? 7.5 : isSunset ? 3.0 : 0.0;
      waterMat.emissiveIntensity = isNight ? 1.15 : isSunset ? 0.50 : 0.22;
    },
  };
}

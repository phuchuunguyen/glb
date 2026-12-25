import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  makeSurface, makeAnimalMotion, makeInsectGroup, makeAnimalGroup
} from '../../vendor/animajs_071/src/index.js';
import { loadAnimalWorld } from '../../vendor/animajs_071/src/loader.js';
import { buildReal3DWindowAndSchoolyard } from './window_world.js?v=89';
import { sound } from './sound.js?v=62';
import { buildInteractiveRoomAndDeskProps } from './room_props.js?v=64';
import { stepPetTowardLure } from './room_life_math.js?v=62';

function makeCharBubbleTexture(text, borderHex = '#1f4e78') {
  const c = document.createElement('canvas');
  c.width = 520; c.height = 148;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 520, 148);
  ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(10, 10, 500, 104, 26);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(240, 112); ctx.lineTo(260, 140); ctx.lineTo(280, 112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 260, 62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlobeTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  // Deep ocean gradient
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#38bdf8');
  g.addColorStop(0.5, '#0284c7');
  g.addColorStop(1, '#0369a1');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized warm-green continents
  ctx.fillStyle = '#4ade80';
  const blobs = [
    [95, 85, 48, 32], [135, 155, 28, 42], [255, 78, 42, 26],
    [275, 140, 34, 44], [355, 88, 68, 36], [420, 175, 34, 22]
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle lat/lon grid
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
  for (let y = 32; y < 256; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 384);
  sky.addColorStop(0, '#7dd3fc');
  sky.addColorStop(0.6, '#bae6fd');
  sky.addColorStop(1, '#fef3c7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 384);

  // Warm sun glow
  const sun = ctx.createRadialGradient(380, 90, 10, 380, 90, 130);
  sun.addColorStop(0, 'rgba(255, 251, 214, 0.95)');
  sun.addColorStop(1, 'rgba(255, 251, 214, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 384);

  // Soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  [[130, 95, 52, 22], [168, 86, 40, 20], [290, 145, 58, 20]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  });

  // Distant green treetops along bottom
  ctx.fillStyle = '#4d7c0f';
  for (let x = 0; x <= 512; x += 56) {
    ctx.beginPath();
    ctx.arc(x, 360 + Math.sin(x) * 14, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#65a30d';
  for (let x = 28; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.arc(x, 378 + Math.cos(x) * 10, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRainWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 384);
  sky.addColorStop(0, '#334155');
  sky.addColorStop(0.55, '#64748b');
  sky.addColorStop(1, '#94a3b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 384);

  // Moody layered rain clouds
  ctx.fillStyle = 'rgba(51, 65, 85, 0.72)';
  [[110, 72, 62], [170, 62, 72], [235, 76, 58], [360, 82, 68], [430, 74, 58]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });

  // Distant rain-misted green trees
  ctx.fillStyle = '#1e3a2f';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(40 + i * 68, 355 + (i % 2) * 10, 56, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2d4f40';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(65 + i * 70, 376, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSunbeamTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(255, 244, 196, 0.42)');
  g.addColorStop(0.55, 'rgba(255, 236, 170, 0.16)');
  g.addColorStop(1, 'rgba(255, 236, 170, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  // Soft edge feather horizontally
  const mask = ctx.createLinearGradient(0, 0, 128, 0);
  mask.addColorStop(0, 'rgba(0,0,0,1)');
  mask.addColorStop(0.25, 'rgba(0,0,0,0)');
  mask.addColorStop(0.75, 'rgba(0,0,0,0)');
  mask.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCorkboardTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b98956';
  ctx.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92,52,20,0.12)' : 'rgba(255,230,190,0.1)';
    ctx.fillRect(Math.random() * 512, Math.random() * 320, 4, 3);
  }
  // Pinned Timetable card
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(36, 38, 220, 175);
  ctx.fillStyle = '#1f4e78';
  ctx.fillRect(36, 38, 220, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('THỜI KHÓA BIỂU 4A', 52, 63);
  ctx.fillStyle = '#334155';
  ctx.font = '15px sans-serif';
  ctx.fillText('• Thứ 2: Tin học 4', 52, 106);
  ctx.fillText('• Thứ 4: Thực hành 3D', 52, 136);
  ctx.fillText('• Thứ 6: Lập trình Scratch', 52, 166);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(146, 46, 7, 0, Math.PI * 2); ctx.fill();

  // Colorful sticky notes
  const notes = [
    { x: 295, y: 45, col: '#fef08a', txt: 'Học bài 14!' },
    { x: 385, y: 120, col: '#fbcfe8', txt: 'Vẽ hình vuông' },
    { x: 295, y: 175, col: '#bbf7d0', txt: 'Cố lên ★' }
  ];
  notes.forEach(n => {
    ctx.fillStyle = n.col;
    ctx.fillRect(n.x, n.y, 102, 92);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(n.txt, n.x + 10, n.y + 46);
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.arc(n.x + 51, n.y + 10, 6, 0, Math.PI * 2); ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNotebookTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 36; y < 305; y += 22) {
    ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(240, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
  ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(42, 320); ctx.stroke();
  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Ghi chép Tin học', 52, 30);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCozyStudyEnvironment(stage) {
  const scene = stage.scene;
  stage.deskAnimCallbacks = stage.deskAnimCallbacks || [];

  // 1. Upgraded Classroom Study Desk Surface Trim & Brass Nameplate + Dark Sage-Green Desk Mat!
  const matMesh = new THREE.Mesh(
    new RoundedBoxGeometry(8.1, 0.025, 5.15, 3, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x335246, roughness: 0.84 })
  );
  matMesh.position.set(0, 0.008, 0.06);
  matMesh.receiveShadow = true;
  scene.add(matMesh);

  // Subtle brass desk nameplate ("LỚP 4A · TRƯỜNG TH&THCS IA GRAI") on front-left corner of desk mat
  {
    const npC = document.createElement('canvas');
    npC.width = 384; npC.height = 64;
    const nctx = npC.getContext('2d');
    const ng = nctx.createLinearGradient(0, 0, 384, 64);
    ng.addColorStop(0, '#92400e'); ng.addColorStop(0.5, '#d97706'); ng.addColorStop(1, '#78350f');
    nctx.fillStyle = ng; nctx.fillRect(0, 0, 384, 64);
    nctx.strokeStyle = '#fde68a'; nctx.lineWidth = 4; nctx.strokeRect(4, 4, 376, 56);
    nctx.fillStyle = '#fffbeb'; nctx.font = '800 20px "Be Vietnam Pro", sans-serif';
    nctx.textAlign = 'center'; nctx.textBaseline = 'middle';
    nctx.fillText('LỚP 4A · TRƯỜNG TH&THCS IA GRAI', 192, 33);
    const npTex = new THREE.CanvasTexture(npC);
    npTex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      new RoundedBoxGeometry(1.42, 0.018, 0.24, 2, 0.005),
      new THREE.MeshStandardMaterial({ map: npTex, roughness: 0.35, metalness: 0.45 })
    );
    plate.position.set(-3.15, 0.024, 2.38);
    scene.add(plate);
  }

  // 1B. AUTHENTIC VIETNAMESE CLASSROOM INTERIOR (GREEN CHALKBOARD + CLASSROOM DOOR OUT TO CAMPUS!)
  {
    const classroomGroup = new THREE.Group();
    scene.add(classroomGroup);

    // Left Classroom Wall with iconic Vietnamese anti-glare Green Chalkboard ("Bảng xanh Lớp 4A")
    const boardC = document.createElement('canvas');
    boardC.width = 512; boardC.height = 256;
    const bctx = boardC.getContext('2d');
    bctx.fillStyle = '#14532d'; bctx.fillRect(0, 0, 512, 256);
    bctx.strokeStyle = 'rgba(255,255,255,0.10)'; bctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 24) { bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, 256); bctx.stroke(); }
    for (let y = 0; y < 256; y += 24) { bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke(); }
    bctx.fillStyle = '#fef9c3'; bctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    bctx.fillText('Thứ Sáu · Tin học 4 · Lớp 4A', 28, 44);
    bctx.fillStyle = '#ffffff'; bctx.font = '800 28px "Be Vietnam Pro", sans-serif';
    bctx.fillText('TRƯỜNG TH&THCS IA GRAI', 28, 96);
    bctx.fillStyle = '#bbf7d0'; bctx.font = '600 19px "Be Vietnam Pro", sans-serif';
    bctx.fillText('• Mở cửa sổ hoặc cửa lớp để bước ra sân trường!', 28, 146);
    bctx.fillText('• Phía trước cổng là Khu phố & Quán ăn Gia Lai', 28, 182);
    bctx.fillStyle = '#fde047'; bctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    bctx.fillText('Tiên học lễ · Hậu học văn ★', 28, 224);
    const boardTex = new THREE.CanvasTexture(boardC);
    boardTex.colorSpace = THREE.SRGBColorSpace;

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 5.30, 12.96),
      new THREE.MeshStandardMaterial({ color: 0xfef9ec, roughness: 0.92 })
    );
    leftWall.position.set(-7.22, 2.27, 1.24);
    classroomGroup.add(leftWall);

    const boardFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.12, 2.25, 4.35, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.65 })
    );
    boardFrame.position.set(-7.05, 2.45, -1.65);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.12, 2.02),
      new THREE.MeshBasicMaterial({ map: boardTex })
    );
    boardFace.rotation.y = Math.PI / 2;
    boardFace.position.set(-6.98, 2.45, -1.65);
    classroomGroup.add(boardFrame, boardFace);

    // Right Classroom Wall with Side Hallway Door connecting to Lớp 4B & Veranda
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 5.30, 12.96),
      new THREE.MeshStandardMaterial({ color: 0xfef9ec, roughness: 0.92 })
    );
    rightWall.position.set(7.22, 2.27, 1.24);
    classroomGroup.add(rightWall);

    const doorGroup = new THREE.Group();
    doorGroup.position.set(7.05, 1.55, -2.1);
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 3.6, 1.65),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 })
    );
    const doorLeaf = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 3.35, 1.42, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 })
    );
    doorLeaf.position.set(-0.08, -0.05, 0);
    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
    );
    doorKnob.position.set(-0.14, -0.15, 0.52);

    // Classroom Door Sign Plaque ("LỚP 4A · RA SÂN TRƯỜNG →")
    const dpC = document.createElement('canvas');
    dpC.width = 320; dpC.height = 80;
    const dctx = dpC.getContext('2d');
    dctx.fillStyle = '#1d4ed8'; dctx.fillRect(0, 0, 320, 80);
    dctx.strokeStyle = '#facc15'; dctx.lineWidth = 6; dctx.strokeRect(4, 4, 312, 72);
    dctx.fillStyle = '#ffffff'; dctx.font = '900 24px "Be Vietnam Pro", sans-serif';
    dctx.textAlign = 'center'; dctx.fillText('LỚP 4A · RA SÂN TRƯỜNG →', 160, 48);
    const dpTex = new THREE.CanvasTexture(dpC);
    dpTex.colorSpace = THREE.SRGBColorSpace;
    const doorPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 0.36),
      new THREE.MeshBasicMaterial({ map: dpTex })
    );
    doorPlaque.rotation.y = -Math.PI / 2;
    doorPlaque.position.set(-0.12, 2.08, 0);
    doorGroup.add(doorFrame, doorLeaf, doorKnob, doorPlaque);
    classroomGroup.add(doorGroup);

    // Clicking the side classroom door steps straight out onto the school veranda & courtyard!
    if (stage.registerDeskClick) {
      stage.registerDeskClick(doorGroup, () => {
        if (stage.setCameraPreset) stage.setCameraPreset('door', 850);
        if (window.superbookShowToast) {
          window.superbookShowToast('🚪 Bước ra khỏi cửa Lớp 4A — chào mừng ra hành lang & sân trường TH&THCS Ia Grai!');
        }
      });
    }
  }

  // 2. Real Cut-Out 3D Window looking out onto the 3D Vietnamese Schoolyard & Garden!
  const windowWorld = buildReal3DWindowAndSchoolyard(stage);

  // Wooden-Framed Corkboard on upper-right wall
  const corkGroup = new THREE.Group();
  corkGroup.position.set(2.85, 2.55, -5.0);
  const corkFrame = new THREE.Mesh(
    new RoundedBoxGeometry(3.7, 2.35, 0.12, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.7 })
  );
  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 2.1),
    new THREE.MeshBasicMaterial({ map: makeCorkboardTexture() })
  );
  corkFace.position.z = 0.065;
  corkGroup.add(corkFrame, corkFace);
  scene.add(corkGroup);

  // Build Wall Clock, Floating Shelf + Fairy Lights, Newton Cradle, Lo-Fi Speaker, Hot Cocoa Mug, Pet Lures & Flapping Butterflies!
  buildInteractiveRoomAndDeskProps(stage, { corkFaceMat: corkFace.material });

  // Clicking Corkboard opens the interactive Corkboard Zoom-In Hub Modal (pick Timetable, Certificate, or any Sticky Note!)
  const corkModal = document.getElementById('corkboard-modal');
  const ttModal = document.getElementById('timetable-modal');
  const ttBody = document.getElementById('tt-tbody');
  const DEFAULT_TT = [
    ['Tiết 1', 'Chào cờ', 'Toán 4', 'Tiếng Việt', 'Toán 4', 'Tiếng Việt'],
    ['Tiết 2', 'Tin học 4 ★', 'Tiếng Việt', 'Khoa học', 'Tiếng Anh', 'Toán 4'],
    ['Tiết 3', 'Toán 4', 'Đạo đức', 'Tin học 4 ★', 'Lịch sử & ĐL', 'Tin học 4 ★'],
    ['Tiết 4', 'Âm nhạc', 'Thể chất', 'Mĩ thuật', 'Công nghệ', 'HĐ Trải nghiệm']
  ];
  let ttData = DEFAULT_TT;
  try {
    const saved = localStorage.getItem('nhp_sb3d_timetable');
    if (saved) ttData = JSON.parse(saved);
  } catch (_) {}

  function renderTimetable() {
    if (!ttBody) return;
    ttBody.innerHTML = '';
    ttData.forEach((row, rIdx) => {
      const tr = document.createElement('tr');
      row.forEach((cell, cIdx) => {
        const td = document.createElement('td');
        td.textContent = cell;
        if (cIdx > 0) {
          td.contentEditable = 'true';
          if (cell.toLowerCase().includes('tin học')) td.classList.add('tt-tin');
          td.addEventListener('blur', () => {
            ttData[rIdx][cIdx] = td.textContent.trim();
            td.classList.toggle('tt-tin', td.textContent.toLowerCase().includes('tin học'));
            try { localStorage.setItem('nhp_sb3d_timetable', JSON.stringify(ttData)); } catch (_) {}
          });
        }
        tr.appendChild(td);
      });
      ttBody.appendChild(tr);
    });
  }
  renderTimetable();

  const syncCorkboardModal = () => {
    const info = stage._getCertificateInfo ? stage._getCertificateInfo() : {
      stars: 0,
      cert: { title: 'TÂN BINH TIN HỌC 3D', badge: '🌱 KHỞI HÀNH', accent: '#1e3a5f', bg: '#f8fafc' }
    };
    const titleEl = document.getElementById('cb-cert-title');
    const starsEl = document.getElementById('cb-cert-stars');
    const badgeEl = document.getElementById('cb-cert-badge');
    const cardEl = document.getElementById('cb-card-cert');
    if (titleEl) titleEl.textContent = info.cert.title;
    if (starsEl) starsEl.textContent = `${'★'.repeat(Math.min(8, Math.max(1, info.stars)))} (${info.stars}/8 ⭐)`;
    if (badgeEl) {
      badgeEl.textContent = info.cert.badge;
      badgeEl.style.color = info.cert.accent;
    }
    if (cardEl) {
      cardEl.style.background = info.cert.bg;
      cardEl.style.borderColor = info.cert.accent;
    }
    const lofiPlaying = Boolean(window.superbookSound && window.superbookSound.isLofiPlaying && window.superbookSound.isLofiPlaying());
    const lofiStatus = document.getElementById('cb-lofi-status');
    const lofiCard = document.getElementById('cb-note-lofi');
    if (lofiStatus) lofiStatus.textContent = lofiPlaying ? '🔊 Đang phát nhạc Lo-Fi · Bấm để tắt' : '🔇 Đang tắt · Bấm để bật nhạc';
    if (lofiCard) lofiCard.classList.toggle('is-active', lofiPlaying);
  };
  stage._syncCorkboardModal = syncCorkboardModal;

  if (ttModal && !ttModal.dataset.bound) {
    ttModal.dataset.bound = '1';
    document.getElementById('btn-close-timetable').addEventListener('click', () => ttModal.classList.add('hidden'));
  }

  if (corkModal && !corkModal.dataset.bound) {
    corkModal.dataset.bound = '1';
    const closeCork = () => corkModal.classList.add('hidden');
    const btnCloseCork = document.getElementById('btn-close-corkboard');
    if (btnCloseCork) btnCloseCork.addEventListener('click', closeCork);
    corkModal.addEventListener('click', (e) => {
      if (e.target === corkModal) closeCork();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !corkModal.classList.contains('hidden')) closeCork();
    });

    const cardTt = document.getElementById('cb-card-timetable');
    if (cardTt) {
      cardTt.addEventListener('click', () => {
        closeCork();
        renderTimetable();
        if (ttModal) ttModal.classList.remove('hidden');
      });
    }

    const cardCert = document.getElementById('cb-card-cert');
    if (cardCert) {
      cardCert.addEventListener('click', () => {
        closeCork();
        const btnRewards = document.getElementById('btn-rewards');
        if (btnRewards) btnRewards.click();
      });
    }

    const noteFish = document.getElementById('cb-note-fish');
    if (noteFish) {
      noteFish.addEventListener('click', () => {
        closeCork();
        if (stage.feedAquariumFish) stage.feedAquariumFish();
      });
    }

    const notePets = document.getElementById('cb-note-pets');
    if (notePets) {
      notePets.addEventListener('click', () => {
        closeCork();
        if (stage.petAllDeskPets) stage.petAllDeskPets();
      });
    }

    const noteLofi = document.getElementById('cb-note-lofi');
    if (noteLofi) {
      noteLofi.addEventListener('click', () => {
        const playing = window.superbookSound && window.superbookSound.toggleLofiMusic
          ? window.superbookSound.toggleLofiMusic()
          : false;
        syncCorkboardModal();
        if (window.superbookShowToast) {
          window.superbookShowToast(playing
            ? '🎵 Đã bật nhạc Lo-Fi học bài thư giãn!'
            : '🔇 Đã tắt nhạc Lo-Fi.');
        }
      });
    }
  }

  stage.openCorkboardModal = () => {
    syncCorkboardModal();
    if (corkModal) corkModal.classList.remove('hidden');
  };

  stage.registerDeskClick(corkGroup, () => {
    stage.openCorkboardModal();
  });

  // 3. Luxury Articulated Architect Studio Desk Lamp (Walnut + Brushed Brass + Stepped Emerald Shade)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(5.45, 0, -1.42);
  lampGroup.rotation.y = -0.52;

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a844, metalness: 0.82, roughness: 0.22 });
  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.48, metalness: 0.06 });
  const chromeJointMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });

  // Weighted tiered walnut + brass base with tactile power toggle switch
  const lampBaseWalnut = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.12, 32), darkWalnutMat);
  lampBaseWalnut.position.y = 0.06;
  lampBaseWalnut.castShadow = true;
  lampBaseWalnut.receiveShadow = true;
  const lampBaseBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.06, 28), brassMat);
  lampBaseBrass.position.y = 0.14;
  // Tactile Red Push-Button Switch (ONLY clicking this button toggles the desk lamp!)
  const lampSwitchGroup = new THREE.Group();
  lampSwitchGroup.position.set(0.28, 0.165, 0.22);
  const lampSwitchCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.092, 0.025, 18),
    chromeJointMat
  );
  lampSwitchCollar.position.y = 0.008;
  const lampSwitchMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.45,
    roughness: 0.3
  });
  const lampSwitch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.065, 18),
    lampSwitchMat
  );
  lampSwitch.position.y = 0.032;
  lampSwitchGroup.add(lampSwitchCollar, lampSwitch);

  // Lower twin parallel brass architect struts
  const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.38, 12), brassMat);
  strutL.position.set(0.14, 0.78, -0.055);
  strutL.rotation.z = -0.22;
  const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.38, 12), brassMat);
  strutR.position.set(0.14, 0.78, 0.055);
  strutR.rotation.z = -0.22;
  [strutL, strutR].forEach(s => { s.castShadow = true; });

  // Machined brass elbow hinge joint with chrome wingnut bolt
  const elbowJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 18), brassMat);
  elbowJoint.rotation.x = Math.PI / 2;
  elbowJoint.position.set(0.30, 1.42, 0);
  const elbowBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 12), chromeJointMat);
  elbowBolt.rotation.x = Math.PI / 2;
  elbowBolt.position.set(0.30, 1.42, 0);

  // Upper articulated arm reaching over the desk
  const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.18, 14), brassMat);
  upperArm.position.set(-0.18, 1.76, 0);
  upperArm.rotation.z = 1.02;
  upperArm.castShadow = true;

  // Wrist swivel joint + ventilated brass cooling crown cap
  const wristJoint = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), brassMat);
  wristJoint.position.set(-0.68, 2.06, 0);
  const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.20, 22), brassMat);
  crownCap.position.set(-0.74, 2.00, 0);
  crownCap.rotation.z = 0.26;

  // Sculpted stepped emerald-enamel bell shade (outer lacquer + warm gold inner reflector!)
  const shadeProfile = [
    new THREE.Vector2(0.16, 0.42),
    new THREE.Vector2(0.24, 0.36),
    new THREE.Vector2(0.38, 0.18),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.53, 0.0),
    new THREE.Vector2(0.36, 0.17),
    new THREE.Vector2(0.15, 0.38)
  ];
  const shadeGeo = new THREE.LatheGeometry(shadeProfile, 32);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0x065f46, roughness: 0.24, metalness: 0.22,
    emissive: 0x064e3b, emissiveIntensity: 0.25, side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.set(-0.84, 1.56, 0);
  shade.rotation.z = 0.26;
  shade.castShadow = true;

  // Brass rim ring around bottom of emerald shade
  const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.018, 10, 32), brassMat);
  shadeRim.rotation.x = Math.PI / 2;
  shadeRim.rotation.y = 0.26;
  shadeRim.position.set(-0.84, 1.56, 0);

  // Warm glowing Edison bulb inside the shade + soft volumetric light cone
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), bulbMat);
  bulb.position.set(-0.80, 1.72, 0);

  const lampConeMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const lampCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.75, 24, 1, true), lampConeMat);
  lampCone.position.set(-1.02, 0.78, 0);
  lampCone.rotation.z = 0.22;
  lampCone.raycast = () => {}; // Never steal raycasts from objects beneath the light beam

  const lampSpot = new THREE.PointLight(0xffcb7d, 3.0, 9.5);
  lampSpot.position.set(-0.82, 1.65, 0);

  lampGroup.add(
    lampBaseWalnut, lampBaseBrass, lampSwitchGroup,
    strutL, strutR, elbowJoint, elbowBolt, upperArm,
    wristJoint, crownCap, shade, shadeRim, bulb, lampCone, lampSpot
  );
  scene.add(lampGroup);

  let lampOn = true;
  let lampBaseIntensity = 3.0;
  let lampConeBaseOpacity = 0.08;
  const applyLampVisual = () => {
    lampSpot.intensity = lampOn ? lampBaseIntensity : 0;
    shadeMat.emissiveIntensity = lampOn ? (lampBaseIntensity > 4 ? 0.72 : 0.25) : 0;
    bulbMat.color.setHex(lampOn ? 0xfff3b0 : 0x475569);
    lampConeMat.opacity = lampConeBaseOpacity;
    lampCone.visible = lampOn;
    lampSwitch.position.y = lampOn ? 0.032 : 0.016;
    lampSwitchMat.emissiveIntensity = lampOn ? 0.55 : 0.05;
  };
  stage._deskLampCtrl = {
    isOn: () => lampOn,
    setTimeOfDay: (mode) => {
      if (mode === 'night') {
        lampOn = true;
        lampBaseIntensity = 5.4;
        lampConeBaseOpacity = 0.18;
      } else if (mode === 'sunset') {
        lampOn = true;
        lampBaseIntensity = 4.1;
        lampConeBaseOpacity = 0.13;
      } else {
        lampBaseIntensity = 3.0;
        lampConeBaseOpacity = 0.08;
      }
      applyLampVisual();
    }
  };
  // Register click EXCLUSIVELY on the red power switch button (NOT the lamp shade, arm, base, or light cone!)
  stage.registerDeskClick(lampSwitchGroup, () => {
    lampOn = !lampOn;
    applyLampVisual();
    if (sound.playLampSwitch) sound.playLampSwitch(lampOn);
    if (window.superbookShowToast) {
      window.superbookShowToast(lampOn ? '💡 Đã bật đèn bàn học ấm áp!' : '🔌 Đã tắt đèn bàn học.');
    }
  });

  // 4. Interactive 3D Mini Globe (Quả địa cầu) on RIGHT-FRONT
  const globeGroup = new THREE.Group();
  globeGroup.position.set(5.30, 0, 1.05);
  const gBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.44, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.6 })
  );
  gBase.position.y = 0.07;
  gBase.castShadow = true;
  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 12), brassMat);
  gStem.position.y = 0.25;
  const gArc = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.032, 10, 32, Math.PI), brassMat);
  gArc.position.y = 0.96;
  gArc.rotation.z = -Math.PI / 2 - 0.32;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 28, 20),
    new THREE.MeshStandardMaterial({ map: makeGlobeTexture(), roughness: 0.42, metalness: 0.06 })
  );
  earth.position.y = 0.96;
  earth.rotation.z = 0.32;
  earth.castShadow = true;
  globeGroup.add(gBase, gStem, gArc, earth);
  scene.add(globeGroup);

  let globeSpinBoost = 0;
  const GLOBE_FACTS = [
    '🌏 Việt Nam nằm ở Đông Nam Á, có hình chữ S thân thương bên Biển Đông!',
    '🌍 Trái Đất tự quay quanh trục 1 vòng mất đúng 24 giờ tạo ra ngày và đêm!',
    '🛰️ Internet kết nối hàng tỉ máy tính trên khắp 7 châu lục qua cáp quang biển & vệ tinh!'
  ];
  let globeFactIdx = 0;
  stage.registerDeskClick(globeGroup, () => {
    globeSpinBoost = 0.32;
    sound.playClick();
    if (window.superbookShowToast) {
      window.superbookShowToast(GLOBE_FACTS[globeFactIdx % GLOBE_FACTS.length], 4200);
    }
    globeFactIdx++;
  });

  // 5. Open Lined Notebook on LEFT-FRONT — Clickable to write handwritten notes & save live onto 3D page!
  const nbGroup = new THREE.Group();
  nbGroup.position.set(-5.05, 0, 0.45);
  nbGroup.rotation.y = 0.22;
  const nbCover = new THREE.Mesh(
    new RoundedBoxGeometry(1.55, 0.06, 2.0, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.6 })
  );
  nbCover.position.y = 0.03;
  nbCover.castShadow = true;

  const nbTex3D = makeNotebookTexture();
  const nbPageMat = new THREE.MeshStandardMaterial({ map: nbTex3D, roughness: 0.85 });
  const nbPage = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 1.88), nbPageMat);
  nbPage.position.y = 0.07;
  nbPage.receiveShadow = true;
  nbGroup.add(nbCover, nbPage);
  scene.add(nbGroup);

  // Handwritten Notebook Modal + Live Texture Sync + localStorage Persistence
  const nbModal = document.getElementById('notebook-modal');
  const nbCanvas = document.getElementById('nb-draw-canvas');
  if (nbCanvas && nbModal) {
    const nctx = nbCanvas.getContext('2d');
    let penColor = '#1d4ed8';
    let penSize = 3.2;
    let isDrawing = false;

    const drawLinedBg = () => {
      nctx.fillStyle = '#fffdf7';
      nctx.fillRect(0, 0, nbCanvas.width, nbCanvas.height);
      nctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
      nctx.lineWidth = 1.5;
      for (let y = 52; y < nbCanvas.height - 16; y += 32) {
        nctx.beginPath(); nctx.moveTo(20, y); nctx.lineTo(nbCanvas.width - 20, y); nctx.stroke();
      }
      nctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
      nctx.beginPath(); nctx.moveTo(64, 0); nctx.lineTo(64, nbCanvas.height); nctx.stroke();
      nctx.fillStyle = '#1e3a8a';
      nctx.font = 'bold 20px "Be Vietnam Pro", sans-serif';
      nctx.fillText('Ghi chép Tin học 4', 78, 36);
    };

    const syncNotebookTo3D = () => {
      const liveTex = new THREE.CanvasTexture(nbCanvas);
      liveTex.colorSpace = THREE.SRGBColorSpace;
      nbPageMat.map = liveTex;
      nbPageMat.needsUpdate = true;
    };

    drawLinedBg();
    try {
      const savedImg = localStorage.getItem('nhp_sb3d_notebook_png');
      if (savedImg) {
        const im = new Image();
        im.onload = () => { nctx.drawImage(im, 0, 0); syncNotebookTo3D(); };
        im.src = savedImg;
      }
    } catch (_) {}

    const getPos = (e) => {
      const r = nbCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * nbCanvas.width,
        y: ((e.clientY - r.top) / r.height) * nbCanvas.height
      };
    };

    nbCanvas.addEventListener('pointerdown', (e) => {
      isDrawing = true;
      const p = getPos(e);
      nctx.beginPath();
      nctx.moveTo(p.x, p.y);
      nbCanvas.setPointerCapture(e.pointerId);
    });
    nbCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      const p = getPos(e);
      nctx.lineCap = 'round';
      nctx.lineJoin = 'round';
      nctx.strokeStyle = penColor === 'eraser' ? '#fffdf7' : penColor;
      nctx.lineWidth = penSize;
      nctx.globalAlpha = penColor === '#facc15' ? 0.32 : 1.0;
      nctx.lineTo(p.x, p.y);
      nctx.stroke();
      nctx.globalAlpha = 1.0;
    });
    const finishStroke = () => {
      if (!isDrawing) return;
      isDrawing = false;
      try { localStorage.setItem('nhp_sb3d_notebook_png', nbCanvas.toDataURL('image/png')); } catch (_) {}
      syncNotebookTo3D();
    };
    nbCanvas.addEventListener('pointerup', finishStroke);
    nbCanvas.addEventListener('pointercancel', finishStroke);

    if (!nbModal.dataset.bound) {
      nbModal.dataset.bound = '1';
      nbModal.querySelectorAll('.nb-pen-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          nbModal.querySelectorAll('.nb-pen-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          penColor = btn.dataset.pen;
          penSize = Number(btn.dataset.size) || 3.2;
        });
      });
      document.getElementById('btn-nb-clear').addEventListener('click', () => {
        drawLinedBg();
        try { localStorage.removeItem('nhp_sb3d_notebook_png'); } catch (_) {}
        syncNotebookTo3D();
      });
      document.getElementById('btn-nb-save').addEventListener('click', () => {
        try { localStorage.setItem('nhp_sb3d_notebook_png', nbCanvas.toDataURL('image/png')); } catch (_) {}
        syncNotebookTo3D();
        nbModal.classList.add('hidden');
      });
      document.getElementById('btn-close-notebook').addEventListener('click', () => {
        syncNotebookTo3D();
        nbModal.classList.add('hidden');
      });
    }

    stage.registerDeskClick(nbGroup, () => nbModal.classList.remove('hidden'));
  }

  // 5a. 3D Rotating Official NHP V2 Logo Metallic Medallion Stand right beside the red pencil cup!
  const logoStand = new THREE.Group();
  logoStand.position.set(-5.55, 0, -2.42);

  // Tiered dark-walnut + brushed-gold pedestal
  const pedWood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.16, 28),
    new THREE.MeshStandardMaterial({ color: 0x2c1e16, roughness: 0.42, metalness: 0.15 })
  );
  pedWood.position.y = 0.08;
  pedWood.castShadow = true;
  pedWood.receiveShadow = true;

  const pedGold = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.42, 0.09, 28),
    brassMat
  );
  pedGold.position.y = 0.205;
  pedGold.castShadow = true;

  const pedGlowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.37, 0.018, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  pedGlowRing.rotation.x = Math.PI / 2;
  pedGlowRing.position.y = 0.255;

  logoStand.add(pedWood, pedGold, pedGlowRing);

  // Levitating & 360-degree Rotating 3D Chamfered NHP Medallion
  const medallionGroup = new THREE.Group();
  medallionGroup.position.set(0, 0.92, 0);
  logoStand.add(medallionGroup);

  const logoTex = new THREE.TextureLoader().load('assets/nhp_logo_badge_1024px.png');
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.anisotropy = 8;

  // Metallic chamfered coin rim
  const coinRimMat = new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.85, roughness: 0.2 });
  const coinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 36), coinRimMat);
  coinBody.rotation.x = Math.PI / 2;
  coinBody.castShadow = true;

  // Front & back circular NHP V2 emblem faces (crisp specular finish)
  const faceMat = new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.28, metalness: 0.18 });
  const faceFront = new THREE.Mesh(new THREE.CircleGeometry(0.43, 36), faceMat);
  faceFront.position.z = 0.048;
  const faceBack = new THREE.Mesh(new THREE.CircleGeometry(0.43, 36), faceMat);
  faceBack.rotation.y = Math.PI;
  faceBack.position.z = -0.048;

  // Outer chamfered gold bevel torus + subtle outer tech ring
  const bevelRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.042, 14, 40), coinRimMat);
  const techHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.014, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  techHalo.rotation.x = 0.35;

  medallionGroup.add(coinBody, faceFront, faceBack, bevelRing, techHalo);
  scene.add(logoStand);

  let logoSpinBoost = 0;
  stage.registerDeskClick(logoStand, () => { logoSpinBoost = 0.28; });

  stage.deskAnimCallbacks.push((t) => {
    medallionGroup.rotation.y += 0.014 + logoSpinBoost;
    logoSpinBoost *= 0.96;
    medallionGroup.position.y = 0.92 + Math.sin(t * 2.2) * 0.055;
    techHalo.rotation.z = -t * 0.9;
    techHalo.rotation.y = Math.sin(t * 1.1) * 0.3;
  });

  // 5b. Front-Desk Details (Highlighter + Coffee Beans on front-left; Wireless Mouse + USB on front-right)
  const hlGroup = new THREE.Group();
  hlGroup.position.set(-4.15, 0.06, 2.75);
  hlGroup.rotation.y = 0.35;
  const hlBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.11, 0.16, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  const hlCap = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.12, 0.17, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.4 })
  );
  hlCap.position.x = 0.45;
  hlBody.castShadow = hlCap.castShadow = true;
  hlGroup.add(hlBody, hlCap);
  scene.add(hlGroup);

  // Tiny roasted coffee beans playfully near the front-left
  const beanMat = new THREE.MeshStandardMaterial({ color: 0x452312, roughness: 0.48 });
  [[-3.15, 2.95, 0.4], [-2.92, 3.08, 1.2], [-3.35, 3.12, 2.1], [-2.78, 2.92, 0.8]].forEach(([bx, bz, ry]) => {
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), beanMat);
    bean.scale.set(1.25, 0.6, 0.85);
    bean.position.set(bx, 0.035, bz);
    bean.rotation.y = ry;
    bean.castShadow = true;
    scene.add(bean);
  });

  // Wireless Mini Mouse + USB Drive on front-right
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(3.45, 0.08, 2.98);
  mouseGroup.rotation.y = -0.22;
  const mBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.08 })
  );
  mBody.scale.set(0.85, 0.55, 1.35);
  mBody.castShadow = true;
  const mWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
  );
  mWheel.rotation.z = Math.PI / 2;
  mWheel.position.set(0, 0.12, -0.1);
  mouseGroup.add(mBody, mWheel);
  scene.add(mouseGroup);

  const usbGroup = new THREE.Group();
  usbGroup.position.set(2.55, 0.045, 3.05);
  usbGroup.rotation.y = 0.48;
  const usbCase = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.08, 0.16, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
  );
  const usbPlug = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.05, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 })
  );
  usbPlug.position.x = 0.27;
  usbCase.castShadow = usbPlug.castShadow = true;
  usbGroup.add(usbCase, usbPlug);
  scene.add(usbGroup);

  // 6 & 7. TWO INTERACTIVE 3D KAYKIT CHARACTERS (Engineer + Mage) interacting on the desk!
  const kaykitMixers = [];
  // 7. Cute animaJS 0.7.1 Persian Kitten (Upper-Left Nook) & Puppy (Right Desk Side)
  //    with exact foot-height compensation (ZERO sinking paws!) + free random roaming & periodic sitting!
  (async () => {
    try {
      const [catLib, dogLib] = await Promise.all([
        loadAnimalWorld(
          new URL('../../vendor/animajs/assets/animals-cats.glb', import.meta.url),
          new URL('../../vendor/animajs/assets/animals-cats-far.glb', import.meta.url)
        ),
        loadAnimalWorld(
          new URL('../../vendor/animajs/assets/animals-workingDogs.glb', import.meta.url),
          new URL('../../vendor/animajs/assets/animals-workingDogs-far.glb', import.meta.url)
        )
      ]);

      const wind = new THREE.Vector3(0.15, 0, 0.08);

      // Real desk obstacle collision map so pets smoothly steer AROUND every prop (ZERO clipping/sinking into objects!)
      const deskObstacles = [
        // Left side props
        { x: -5.55, z: -2.42, r: 0.78 }, // NHP Medallion Stand
        { x: -4.20, z: -2.70, r: 0.68 }, // Red Ceramic Pencil Cup
        { x: -4.95, z: -1.25, r: 0.48 }, // Mini Lo-Fi Speaker
        { x: -5.05, z:  0.45, r: 1.05 }, // Open Blue Notebook
        { x: -5.18, z:  2.15, r: 0.45 }, // Lucky Bonsai
        // Right side props
        { x:  3.25, z: -3.05, r: 0.68 }, // Coffee Tree Pot
        { x:  4.55, z: -2.55, r: 0.68 }, // NHP Coffee Mug + Coaster
        { x:  5.45, z: -1.42, r: 0.80 }, // Architect Desk Lamp Base
        { x:  4.76, z: -0.22, r: 0.48 }, // Newton's Cradle
        { x:  5.30, z:  1.05, r: 0.72 }, // Mini Globe Base
        { x:  4.68, z:  1.95, r: 0.36 }, // Blue Treat Bowl
        { x:  3.45, z:  2.98, r: 0.46 }  // White Computer Mouse
      ];

      const isClearOfObstacles = (x, z, petR) => {
        // Never enter the open book footprint!
        if (x > -3.88 && x < 3.88 && z > -2.45 && z < 2.45) return false;
        for (const o of deskObstacles) {
          if (Math.hypot(x - o.x, z - o.z) < o.r + petR) return false;
        }
        return true;
      };

      // 11 verified 100% obstacle-free U-Corridor nodes around Left, Front-Bottom, and Right of the open book!
      const uCorridorNodes = [
        { x: -4.12, z: -1.32 }, // 0: Upper-left nook (clear of speaker, cup & medallion)
        { x: -4.02, z: -0.55 }, // 1: Upper-left lane
        { x: -3.98, z:  0.55 }, // 2: Mid-left lane (cleanly between book & notebook)
        { x: -4.02, z:  2.05 }, // 3: Lower-left lane (clear of bonsai)
        { x: -3.98, z:  3.16 }, // 4: Outer front-left corner
        { x: -1.65, z:  3.20 }, // 5: Front-left open wood strip
        { x:  1.65, z:  3.20 }, // 6: Front-right open wood strip
        { x:  3.98, z:  3.16 }, // 7: Outer front-right corner
        { x:  4.02, z:  2.05 }, // 8: Lower-right lane (clear of treat bowl)
        { x:  3.98, z:  0.65 }, // 9: Mid-right lane (cleanly between book & globe)
        { x:  4.05, z: -0.55 }  // 10: Upper-right lane (clear of Newton cradle & lamp)
      ];

      window.__petMode = 'play'; // 'play' (free U-corridor running!) or 'calm' (sit nicely at side corners!)
      const activePets = [];
      stage.petAllDeskPets = () => {
        activePets.forEach((pet) => {
          pet.petJoyTimer = 2.0;
          if (stage.spawnPetHearts) {
            stage.spawnPetHearts(new THREE.Vector3(pet.curX, 0.38, pet.curZ));
          }
        });
        if (sound.playCatMeow) sound.playCatMeow();
        setTimeout(() => { if (sound.playDogBark) sound.playDogBark(); }, 220);
        if (window.superbookShowToast) {
          window.superbookShowToast('❤️ Đã vuốt ve bé Mèo Ba Tư & bé Cún Cưng! Hai bạn mừng rỡ nhảy cẫng lên kìa!');
        }
      };

      const createFreeRoamingPet = (model, spec) => {
        const { id, startNode, calmNode, scale, walkSpeed, trotSpeed, phase, sitYawDir, playActivity } = spec;
        const root = new THREE.Group();
        scene.add(root);

        const ground = makeSurface({
          origin: new THREE.Vector3(0, 0, 0),
          forward: new THREE.Vector3(1, 0, 0)
        });

        const sPos = uCorridorNodes[startNode];
        const ai = {
          id,
          mode: 'trot',
          curX: sPos.x,
          curZ: sPos.z,
          vx: 0,
          vz: 0,
          curT: 0,
          nodeIdx: startNode,
          destNode: startNode,
          sitTimer: 0,
          playTimer: 0,
          playCooldown: 0,
          playPartner: null,
          lastT: 0,
          headingX: sitYawDir,
          headingZ: 0.7,
          petJoyTimer: 0
        };
        activePets.push(ai);

        // Invisible click hitbox tracking the pet so students can pet Kitten & Puppy!
        const petHitbox = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 10, 8),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        petHitbox.position.set(ai.curX, 0.28, ai.curZ);
        scene.add(petHitbox);
        if (stage.registerDeskClick) {
          stage.registerDeskClick(petHitbox, () => {
            ai.petJoyTimer = 1.65;
            if (ai.id === 'cat') {
              if (sound.playCatMeow) sound.playCatMeow();
              if (window.superbookShowToast) window.superbookShowToast('🐱 Meo meo~! Bé Mèo Ba Tư thích được em vuốt ve lắm! ❤️');
            } else {
              if (sound.playDogBark) sound.playDogBark();
              if (window.superbookShowToast) window.superbookShowToast('🐶 Gâu gâu~! Bé Cún Cưng vẫy đuôi mừng em kìa! ❤️');
            }
            if (stage.spawnPetHearts) {
              stage.spawnPetHearts(new THREE.Vector3(ai.curX, 0.38, ai.curZ));
            }
          });
        }

        const pickNewDestination = (preferSide = null) => {
          if (window.__petMode === 'calm') {
            ai.destNode = calmNode;
            ai.mode = ai.nodeIdx === calmNode ? 'sit' : 'walk';
            ai.sitTimer = 4.0;
            return;
          }
          if (preferSide === 'left') {
            ai.destNode = Math.floor(Math.random() * 4); // nodes 0..3
          } else if (preferSide === 'right') {
            ai.destNode = 7 + Math.floor(Math.random() * 4); // nodes 7..10
          } else {
            let best = (ai.nodeIdx + 3 + Math.floor(Math.random() * 5)) % uCorridorNodes.length;
            if (best === ai.nodeIdx) best = (ai.nodeIdx + 4) % uCorridorNodes.length;
            ai.destNode = best;
          }
          ai.mode = Math.random() < 0.7 ? 'trot' : 'walk';
        };
        pickNewDestination();

        const dynamicPath = (sampleT, out) => {
          const delta = sampleT - ai.curT;
          out.set((ai.curX + ai.vx * delta) / scale, (ai.curZ + ai.vz * delta) / scale);
        };

        const walkMotion = makeAnimalMotion({ model, ground, activity: 'walk', path: dynamicPath, phase });
        const trotMotion = makeAnimalMotion({ model, ground, activity: 'trot', path: dynamicPath, phase: phase + 0.15 });
        const sitMotion  = makeAnimalMotion({ model, ground, activity: 'sit', phase: phase + 0.3 });
        let playMotion = sitMotion;
        try {
          playMotion = makeAnimalMotion({ model, ground, activity: playActivity || 'idle', phase: phase + 0.5 });
        } catch (_) {
          playMotion = sitMotion;
        }

        const batch = makeAnimalGroup(root, model, 1);
        for (const p of batch.parts) {
          p.mesh.castShadow = true;
          p.mesh.frustumCulled = false;
        }

        stage.deskAnimCallbacks.push((t) => {
          const dt = ai.lastT ? Math.min(0.05, t - ai.lastT) : 0.016;
          ai.lastT = t;
          ai.curT = t;
          if (ai.playCooldown > 0) ai.playCooldown = Math.max(0, ai.playCooldown - dt);

          if (window.__petMode === 'calm' && ai.destNode !== calmNode) {
            ai.destNode = calmNode;
            ai.mode = ai.nodeIdx === calmNode ? 'sit' : 'walk';
          }

          // Check if Puppy & Kitten meet along the corridor -> stop & play together for 3.2s!
          if (window.__petMode !== 'calm' && ai.mode !== 'play_together' && ai.playCooldown <= 0) {
            for (const other of activePets) {
              if (other === ai || other.mode === 'play_together' || other.playCooldown > 0) continue;
              const dMeet = Math.hypot(other.curX - ai.curX, other.curZ - ai.curZ);
              if (dMeet < 1.35) {
                ai.mode = 'play_together';
                ai.playTimer = 3.2;
                ai.playPartner = other;
                other.mode = 'play_together';
                other.playTimer = 3.2;
                other.playPartner = ai;
                // Play lively Puppy bark & Kitten meow back-and-forth conversation when they meet!
                try {
                  sound.playBark();
                  setTimeout(() => { try { sound.playMeow(); } catch (_) {} }, 580);
                  setTimeout(() => { try { sound.playBark(); } catch (_) {} }, 1450);
                  setTimeout(() => { try { sound.playMeow(); } catch (_) {} }, 2150);
                } catch (_) {}
                break;
              }
            }
          }

          let pose;

          if (ai.petJoyTimer > 0) ai.petJoyTimer = Math.max(0, ai.petJoyTimer - dt);

          // Check active yarn/treat lure from room_props!
          const lure = stage._petLure;
          const luredHere = lure && lure.active && (
            (lure.kind === 'yarn' && ai.id === 'cat') ||
            (lure.kind === 'treat' && ai.id === 'dog')
          );

          if (luredHere) {
            const nextP = stepPetTowardLure({ x: ai.curX, z: ai.curZ }, { x: lure.x, z: lure.z }, trotSpeed * 1.12, dt, 0.48);
            ai.vx = (nextP.x - ai.curX) / Math.max(0.008, dt);
            ai.vz = (nextP.z - ai.curZ) / Math.max(0.008, dt);
            ai.curX = nextP.x;
            ai.curZ = nextP.z;
            const hx = Math.sin(nextP.yaw);
            const hz = Math.cos(nextP.yaw);
            ai.headingX += (hx - ai.headingX) * Math.min(1, dt * 8);
            ai.headingZ += (hz - ai.headingZ) * Math.min(1, dt * 8);
            pose = nextP.arrived ? playMotion({ seconds: t, wind }) : trotMotion({ seconds: t, wind });
          } else if (ai.mode === 'play_together' && ai.playPartner) {
            ai.vx = 0;
            ai.vz = 0;
            ai.playTimer -= dt;
            const pdx = ai.playPartner.curX - ai.curX;
            const pdz = ai.playPartner.curZ - ai.curZ;
            const pLen = Math.hypot(pdx, pdz) || 1;
            ai.headingX += (pdx / pLen - ai.headingX) * Math.min(1, dt * 7);
            ai.headingZ += (pdz / pLen - ai.headingZ) * Math.min(1, dt * 7);
            pose = playMotion({ seconds: t, wind });
            if (ai.playTimer <= 0) {
              ai.playCooldown = 9.0;
              ai.playPartner = null;
              pickNewDestination(ai.id === 'cat' ? 'left' : 'right');
            }
          } else if (ai.mode === 'sit') {
            ai.vx = 0;
            ai.vz = 0;
            if (window.__petMode !== 'calm') {
              ai.sitTimer -= dt;
              if (ai.sitTimer <= 0) pickNewDestination();
            }
            pose = sitMotion({ seconds: t, wind });
          } else {
            const nextIdx = ai.nodeIdx === ai.destNode
              ? ai.destNode
              : ai.nodeIdx + (ai.destNode > ai.nodeIdx ? 1 : -1);
            const wp = uCorridorNodes[nextIdx];
            const dx = wp.x - ai.curX;
            const dz = wp.z - ai.curZ;
            const dist = Math.hypot(dx, dz);
            const spd = ai.mode === 'trot' ? trotSpeed : walkSpeed;

            if (dist <= spd * dt + 0.04) {
              ai.curX = wp.x;
              ai.curZ = wp.z;
              ai.nodeIdx = nextIdx;
              if (ai.nodeIdx === ai.destNode) {
                ai.vx = 0;
                ai.vz = 0;
                ai.mode = 'sit';
                ai.sitTimer = 3.2 + Math.random() * 2.0;
                ai.headingX = ai.curX < 0 ? 0.55 : -0.55;
                ai.headingZ = 0.82;
                pose = sitMotion({ seconds: t, wind });
              } else {
                pose = (ai.mode === 'trot' ? trotMotion : walkMotion)({ seconds: t, wind });
              }
            } else {
              const ux = dx / dist;
              const uz = dz / dist;
              ai.vx = ux * spd;
              ai.vz = uz * spd;
              ai.curX += ai.vx * dt;
              ai.curZ += ai.vz * dt;
              ai.headingX += (ux - ai.headingX) * Math.min(1, dt * 6);
              ai.headingZ += (uz - ai.headingZ) * Math.min(1, dt * 6);
              pose = (ai.mode === 'trot' ? trotMotion : walkMotion)({ seconds: t, wind });
            }
          }

          if (pose) {
            const joyBounce = ai.petJoyTimer > 0 ? Math.abs(Math.sin(ai.petJoyTimer * 10.5)) * 0.16 : 0;
            const exactY = pose.position.y * scale + 0.015 + joyBounce;
            pose.position.set(ai.curX, exactY, ai.curZ);
            if (ai.petJoyTimer > 0) {
              const spinA = ai.petJoyTimer * 7.5;
              pose.forward.set(Math.sin(spinA), 0, Math.cos(spinA)).normalize();
            } else {
              pose.forward.set(ai.headingX, 0, ai.headingZ).normalize();
            }
            pose.scale = scale;
          }
          petHitbox.position.set(ai.curX, 0.28, ai.curZ);
          batch.reset();
          batch.place(pose);
          batch.finish();
        });
      };

      // Cute Persian Kitten roaming & playing with Puppy along the entire U-shaped desk corridor!
      const catModel = catLib.get('persian-kitten') || catLib.get('persian-cat');
      if (catModel) {
        createFreeRoamingPet(catModel, {
          id: 'cat',
          startNode: 0,
          calmNode: 0,
          scale: 3.05,
          walkSpeed: 0.78,
          trotSpeed: 1.30,
          phase: 0.4,
          sitYawDir: 0.65,
          playActivity: 'idle'
        });
      }

      // Adorable Puppy roaming & playing with Kitten along the entire U-shaped desk corridor!
      const dogModel = dogLib.get('puppy') || dogLib.get('farm-dog');
      if (dogModel) {
        createFreeRoamingPet(dogModel, {
          id: 'dog',
          startNode: 9,
          calmNode: 9,
          scale: 1.48,
          walkSpeed: 0.88,
          trotSpeed: 1.48,
          phase: 1.7,
          sitYawDir: -0.65,
          playActivity: 'bark'
        });
      }
    } catch (err) {
      console.error('animaJS cat & puppy error:', err);
    }
  })();

  // 8. Floating Sunlit Dust Motes (warm cinematic depth)
  const moteCount = 90;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 12;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.0;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(motes);

  // Animations for globe and dust motes
  stage.deskAnimCallbacks.push((t) => {
    earth.rotation.y += 0.004 + globeSpinBoost;
    globeSpinBoost *= 0.96;

    motes.position.y = Math.sin(t * 0.45) * 0.12;
    motes.rotation.y = t * 0.015;
  });

  // 9. Procedural 3D Flapping Butterflies are built cleanly in room_props.js (zero home-frame errors!)

  // 10. 3 Lively animaJS 0.7.1 Songbirds (Robin, Blue Tit & Goldfinch) flying across & perching on the sunlit window sill!
  (async () => {
    try {
      const birdLib = await loadAnimalWorld(
        new URL('../../vendor/animajs/assets/animals-hedges.glb?v=52', import.meta.url),
        new URL('../../vendor/animajs/assets/animals-hedges-far.glb?v=52', import.meta.url)
      );
      const wind = new THREE.Vector3(0.18, 0, 0.08);
      const birdsMaster = new THREE.Group();
      scene.add(birdsMaster);
      windowWorld.setBirdGroup(birdsMaster);

      const birdSpecs = [
        { key: 'robin',     scale: 3.4, perchX: -1.65, flyArcY: 3.15, period: 14.0, phase: 0.0, perchStart: 2.0, perchEnd: 9.5 },
        { key: 'blue-tit',  scale: 3.6, perchX: -3.55, flyArcY: 3.45, period: 12.5, phase: 2.4, perchStart: 3.5, perchEnd: 8.8 },
        { key: 'goldfinch', scale: 3.2, perchX: -2.60, flyArcY: 2.85, period: 15.0, phase: 5.1, perchStart: 4.5, perchEnd: 10.5 }
      ];
      const yUp = new THREE.Vector3(0, 1, 0);

      birdSpecs.forEach((sp, bi) => {
        const bModel = birdLib.get(sp.key) || birdLib.get('robin');
        if (!bModel) return;
        const bRoot = new THREE.Group();
        const SR = sp.scale;
        birdsMaster.add(bRoot);

        const sillSurface = makeSurface({
          origin: new THREE.Vector3(sp.perchX, 1.28, -4.84),
          forward: new THREE.Vector3(bi === 1 ? 0.55 : -0.35, 0, 0.85).normalize()
        });
        const sillSocket = sillSurface.sample(0, 0, 0);
        const perchMotion = makeAnimalMotion({ model: bModel, activity: 'perch', perch: () => sillSocket, phase: sp.phase });
        const flyMotion = makeAnimalMotion({ model: bModel, ground: sillSurface, activity: 'flight', phase: sp.phase + 0.5 });
        const bBatch = makeAnimalGroup(bRoot, bModel, 1);
        for (const p of bBatch.parts) p.mesh.frustumCulled = false;

        stage.deskAnimCallbacks.push((t) => {
          if (windowWorld.getWeather() === 'rain') return;

          const cyc = (t + sp.phase) % sp.period;
          const isPerching = cyc >= sp.perchStart && cyc <= sp.perchEnd;
          let pose;

          if (isPerching) {
            pose = perchMotion({ seconds: t, wind });
            if (pose && pose.position) {
              pose.position.set(sp.perchX, 1.28, -4.84);
              pose.scale = SR;
            }
          } else {
            // Fly OUTDOORS in the real 3D schoolyard (z = -5.6..-9.2, behind the window!) then swoop IN to perch on the sill!
            pose = flyMotion({ seconds: t, wind });
            if (pose && pose.position) {
              const flyDur = sp.period - (sp.perchEnd - sp.perchStart);
              const flyElapsed = cyc > sp.perchEnd ? (cyc - sp.perchEnd) : (cyc + (sp.period - sp.perchEnd));
              const u = Math.min(1, Math.max(0, flyElapsed / flyDur));
              const arch = Math.sin(u * Math.PI);
              const fx = sp.perchX + Math.sin(u * Math.PI * 2) * 2.2 * (bi % 2 === 0 ? 1 : -1);
              const fy = 1.28 + arch * (sp.flyArcY - 1.28) + Math.sin(u * Math.PI * 3) * 0.22;
              const fz = -4.84 - arch * 3.8; // Flies OUTSIDE into the 3D schoolyard & trees!
              const uNext = Math.min(1, u + 0.02);
              const archN = Math.sin(uNext * Math.PI);
              const nx = sp.perchX + Math.sin(uNext * Math.PI * 2) * 2.2 * (bi % 2 === 0 ? 1 : -1);
              const ny = 1.28 + archN * (sp.flyArcY - 1.28) + Math.sin(uNext * Math.PI * 3) * 0.22;
              const nz = -4.84 - archN * 3.8;

              pose.position.set(fx, fy, fz);
              pose.forward.set(nx - fx, ny - fy, nz - fz).normalize();
              pose.up.copy(yUp);
              if (pose.across) pose.across.crossVectors(pose.forward, pose.up).normalize();
              pose.flight = Math.max(0.3, arch);
              pose.scale = SR;
            }
          }

          bBatch.reset();
          bBatch.place(pose);
          bBatch.finish();
        });
      });
    } catch (err) {
      console.error('animaJS songbirds error:', err);
    }
  })();

  // ================= UNLOCKABLE 3D DESK REWARD COLLECTIBLES =================
  const rewardsGroup = new THREE.Group();
  scene.add(rewardsGroup);

  // 1. Mini 3D Space Rocket (upper-left wood behind pencil cup & book stack)
  const rocketProp = new THREE.Group();
  rocketProp.position.set(-3.72, 0, -3.82);
  rocketProp.scale.setScalar(0.82);
  const rPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 })
  );
  rPad.position.y = 0.04;
  rPad.receiveShadow = true;
  const rShip = new THREE.Group();
  rShip.position.y = 0.42;
  const rBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.54, 18),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.18 })
  );
  const rNose = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
  );
  rNose.position.y = 0.39;
  const rWindow = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.15 })
  );
  rWindow.position.set(0, 0.08, 0.13);
  const rFinMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.14), rFinMat);
    const a = (i * Math.PI * 2) / 3;
    fin.position.set(Math.sin(a) * 0.19, -0.18, Math.cos(a) * 0.19);
    fin.rotation.y = a;
    rShip.add(fin);
  }
  const rFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.22, 12),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 })
  );
  rFlame.rotation.x = Math.PI;
  rFlame.position.y = -0.36;
  rShip.add(rBody, rNose, rWindow, rFlame);
  rocketProp.add(rPad, rShip);
  rocketProp.visible = false;
  rewardsGroup.add(rocketProp);

  // 2. Golden Star Trophy Lamp (upper-right wood behind coffee plant & NHP mug)
  const trophyProp = new THREE.Group();
  trophyProp.position.set(4.12, 0, -3.62);
  trophyProp.scale.setScalar(0.82);
  const tBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 })
  );
  tBase.position.y = 0.09;
  const tStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.22 })
  );
  tStem.position.y = 0.32;
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.28 : 0.12;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy); else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const tStar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.18 })
  );
  tStar.geometry.center();
  tStar.position.y = 0.72;
  trophyProp.add(tBase, tStem, tStar);
  trophyProp.visible = false;
  rewardsGroup.add(trophyProp);

  // 3. Miniature Sculpted Lucky Bonsai (front-left wood clear of open notebook & pet lane)
  const bonsaiProp = new THREE.Group();
  bonsaiProp.position.set(-5.18, 0, 2.15);
  bonsaiProp.scale.setScalar(0.84);
  const bPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.28, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.32, metalness: 0.1 })
  );
  bPot.position.y = 0.12;
  const bSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: 0.95 })
  );
  bSoil.position.y = 0.23;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(-0.10, 0.45, 0.04),
    new THREE.Vector3(0.08, 0.72, -0.03),
    new THREE.Vector3(-0.04, 0.92, 0.02)
  ]);
  const bTrunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 14, 0.055, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 })
  );
  const bLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const bPuffs = [
    [-0.18, 0.72, 0.05, 0.22],
    [ 0.18, 0.78, -0.04, 0.20],
    [-0.04, 0.98, 0.02, 0.25],
    [ 0.08, 0.92, 0.12, 0.16]
  ];
  bPuffs.forEach(([px, py, pz, pr]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), bLeafMat);
    puff.scale.set(1.25, 0.68, 1.12);
    puff.position.set(px, py, pz);
    bonsaiProp.add(puff);
  });
  bonsaiProp.add(bPot, bSoil, bTrunk);
  bonsaiProp.visible = false;
  rewardsGroup.add(bonsaiProp);

  rewardsGroup.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  stage.syncUnlockedDeskProps = (activeIds = []) => {
    const set = new Set(activeIds);
    rocketProp.visible = set.has('rocket');
    trophyProp.visible = set.has('star-trophy');
    bonsaiProp.visible = set.has('bonsai');
    if (stage._aquariumCtrl && stage._aquariumCtrl.setBonusFishVisible) {
      stage._aquariumCtrl.setBonusFishVisible(set.has('neon-fish'));
    }
  };

  stage.deskAnimCallbacks.push((t) => {
    if (rocketProp.visible) {
      rShip.position.y = 0.44 + Math.sin(t * 2.6) * 0.06;
      rShip.rotation.y = t * 0.65;
      rFlame.scale.y = 0.8 + Math.sin(t * 18) * 0.25;
    }
    if (trophyProp.visible) {
      tStar.rotation.y = t * 1.1;
      tStar.position.y = 0.72 + Math.sin(t * 2.2) * 0.025;
    }
  });
}

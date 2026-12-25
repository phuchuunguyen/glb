import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Scratch2DStage } from './scratch_2d_stage.js?v=61';
import {
  reorderProgramBlock,
  insertProgramBlock,
  removeProgramBlock,
  MAX_PROGRAM_BLOCKS
} from './scratch_logic.js?v=61';

function makeBlockTexture(text, bgHex, borderHex) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 640, 128);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 626, 114);
  // Crisp high-contrast white text with subtle dark shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px "Be Vietnam Pro", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 34, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeStageGridTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 340);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#eef4fb');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(256, 16); ctx.lineTo(256, 496); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 256); ctx.lineTo(496, 256); ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('y', 266, 34);
  ctx.fillText('x', 478, 244);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpeechTexture(msg) {
  const c = document.createElement('canvas');
  c.width = 460; c.height = 140;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 460, 140);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#6d28d9';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(10, 10, 440, 96, 28);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(205, 104);
  ctx.lineTo(230, 134);
  ctx.lineTo(255, 104);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 30px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(msg, 230, 58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScratchCat() {
  const cat = new THREE.Group();
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.05 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.55 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 });
  const whiteGloss = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.5 });

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.22 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.006;
  cat.add(shadowDisc);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.14, 10, 18), orangeMat);
  torso.position.set(0, 0.27, 0);
  torso.castShadow = true;
  cat.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), creamMat);
  belly.scale.set(0.9, 1.05, 0.55);
  belly.position.set(0, 0.26, 0.085);
  cat.add(belly);

  const legGeo = new THREE.CapsuleGeometry(0.042, 0.1, 6, 10);
  const legL = new THREE.Mesh(legGeo, orangeMat);
  legL.position.set(-0.065, 0.1, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.065;
  cat.add(legL, legR);

  const armGeo = new THREE.CapsuleGeometry(0.036, 0.11, 6, 10);
  const armL = new THREE.Mesh(armGeo, orangeMat);
  armL.position.set(-0.14, 0.28, 0.03);
  armL.rotation.z = 0.35;
  const armR = new THREE.Mesh(armGeo, orangeMat);
  armR.position.set(0.14, 0.28, 0.03);
  armR.rotation.z = -0.35;
  cat.add(armL, armR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.52, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 20), orangeMat);
  head.scale.set(1.08, 0.94, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), creamMat);
  muzzle.scale.set(1.25, 0.72, 0.65);
  muzzle.position.set(0, -0.045, 0.14);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), darkMat);
  nose.position.set(0, -0.02, 0.2);
  headGroup.add(nose);

  [-0.068, 0.068].forEach((ex) => {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), whiteGloss);
    eyeW.scale.set(0.85, 1.15, 0.55);
    eyeW.position.set(ex, 0.035, 0.155);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), darkMat);
    pupil.position.set(ex, 0.035, 0.175);
    headGroup.add(eyeW, pupil);
  });

  const earGeo = new THREE.ConeGeometry(0.068, 0.15, 4);
  const earInnerGeo = new THREE.ConeGeometry(0.038, 0.09, 4);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(earGeo, orangeMat);
    ear.position.set(s * 0.115, 0.16, 0);
    ear.rotation.z = -s * 0.34;
    ear.rotation.y = Math.PI / 4;
    ear.castShadow = true;
    const inner = new THREE.Mesh(earInnerGeo, pinkMat);
    inner.position.set(s * 0.115, 0.15, 0.025);
    inner.rotation.z = -s * 0.34;
    inner.rotation.y = Math.PI / 4;
    headGroup.add(ear, inner);
  });
  cat.add(headGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.2, -0.11);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 10), orangeMat);
  tail.rotation.x = -0.9;
  tail.position.set(0, 0.06, -0.09);
  tailPivot.add(tail);
  cat.add(tailPivot);

  // Cute Red Collar + Golden Bell around neck
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.018, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.37, 0.01);
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.22 })
  );
  bell.position.set(0, 0.35, 0.125);
  cat.add(collar, bell);

  // 6 Crisp 3D Whiskers on face
  const whiskMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  [-1, 1].forEach((side) => {
    [-0.025, 0, 0.025].forEach((wy, idx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), whiskMat);
      w.rotation.z = Math.PI / 2 + side * (idx - 1) * 0.18;
      w.position.set(side * 0.17, -0.035 + wy, 0.14);
      headGroup.add(w);
    });
  });

  // Glowing floor direction ring + forward arrow under cat paws
  const dirRing = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.255, 24),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  dirRing.rotation.x = -Math.PI / 2;
  dirRing.position.y = 0.01;
  const dirArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.11, 3),
    new THREE.MeshBasicMaterial({ color: 0xea580c })
  );
  dirArrow.rotation.x = Math.PI / 2;
  dirArrow.position.set(0, 0.018, 0.3);
  cat.add(dirRing, dirArrow);

  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.012, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, emissive: 0x047857, emissiveIntensity: 0.25 })
  );
  pen.position.set(0.18, 0.14, 0.04);
  pen.rotation.z = -0.18;
  pen.visible = false;
  cat.add(pen);

  const speechMat = new THREE.SpriteMaterial({ map: makeSpeechTexture('Xin chào Tin học 4!'), transparent: true });
  const speech = new THREE.Sprite(speechMat);
  speech.scale.set(0.001, 0.001, 1);
  speech.position.set(0, 0.96, 0);
  speech.visible = false;
  cat.add(speech);

  cat.userData = { legL, legR, armL, armR, headGroup, tailPivot, pen, speech };
  return cat;
}

export const LESSON_BAI14_SCRATCH = {
  id: 'bai-14',
  shortTitle: 'Bài 14',
  fullTitle: 'Lập trình trực quan (Scratch)',
  statusTitle: 'Bài 14 (HK2) · Tự ghép khối lệnh Scratch 3D',
  statusBody: 'Bấm các khối lệnh 3D ở khay phía dưới (hoặc nút bên dưới) để tự ghép chương trình, rồi bấm "🚩 Chạy chương trình" hoặc "⬜ Mẫu: Vẽ hình vuông"!',
  renderLeftHTML: () => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
      <div style="display:flex; gap:6px;">
        <button class="fmt-btn active" data-tab="sgk">📖 Trang sách gốc (SGK)</button>
        <button class="fmt-btn" data-tab="lab">🧩 Ghép khối lệnh &amp; Bài tập</button>
      </div>
      <span style="font-size:11px; font-weight:700; color:#0f766e; background:#ccfbf1; padding:4px 9px; border-radius:99px;">HỌC KÌ 2 · CHỦ ĐỀ 6</span>
    </div>

    <div id="tab-sgk-b14">
      <div style="display:flex; gap:6px; margin-bottom:8px;">
        <button class="fmt-btn active" data-img="assets/pages/p63.png">Trang 63</button>
        <button class="fmt-btn" data-img="assets/pages/p64.png">Trang 64</button>
      </div>
      <img id="sgk-img-b14" src="assets/pages/p63.png" alt="SGK Tin học 4 trang 63"
           style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25); box-shadow:0 4px 12px rgba(0,0,0,0.08);" />
    </div>

    <div id="tab-lab-b14" class="hidden">
      <div class="page-kicker">Chủ đề 6 · Trang 63–64 SGK Tin học 4 (HK2)</div>
      <h1 class="page-h1">Tự ghép khối lệnh Scratch 3D</h1>
      <p class="page-lead">Bấm vào các nút màu bên dưới để thêm khối lệnh vào Bảng 3D bên phải, sau đó bấm 🚩 Chạy chương trình!</p>

      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">
        <button class="fmt-btn" data-add="pen" style="background:#059669; color:#fff; border:none;">+ ✏️ đặt bút</button>
        <button class="fmt-btn" data-add="move" style="background:#1d4ed8; color:#fff; border:none;">+ ➡️ di chuyển 10 bước</button>
        <button class="fmt-btn" data-add="turn" style="background:#1e40af; color:#fff; border:none;">+ ↻ xoay phải 90°</button>
        <button class="fmt-btn" data-add="repeat4" style="background:#d97706; color:#fff; border:none;">+ 🔁 lặp lại 4 lần</button>
        <button class="fmt-btn" data-add="say" style="background:#6d28d9; color:#fff; border:none;">+ 💬 nói "Xin chào!"</button>
        <button class="fmt-btn" data-add="pop" style="background:#dc2626; color:#fff; border:none;">⌫ Xóa khối cuối</button>
      </div>

      <div class="quiz-box" id="quiz-b14">
        <div class="quiz-title">Kiểm tra nhanh (Bảng 4 · Trang 64)</div>
        <div style="font-size:13.5px; font-weight:600; margin-bottom:6px;">
          Lệnh <strong>"di chuyển 10 bước"</strong> thuộc nhóm lệnh màu gì trong Scratch?
        </div>
        <button class="quiz-opt" data-ans="wrong">A. Màu vàng (Nhóm Sự kiện)</button>
        <button class="quiz-opt" data-ans="correct">B. Màu xanh dương (Nhóm Chuyển động)</button>
        <button class="quiz-opt" data-ans="wrong">C. Màu xanh lá (Nhóm Bút vẽ)</button>
        <div class="quiz-feedback hidden" id="fb-b14"></div>
      </div>
    </div>
  `,
  bindLeftEvents: (el, ctx) => {
    const tabSgk = el.querySelector('#tab-sgk-b14');
    const tabLab = el.querySelector('#tab-lab-b14');
    el.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const isSgk = btn.dataset.tab === 'sgk';
        tabSgk.classList.toggle('hidden', !isSgk);
        tabLab.classList.toggle('hidden', isSgk);
        ctx.sound.playClick();
      });
    });

    const imgEl = el.querySelector('#sgk-img-b14');
    el.querySelectorAll('[data-img]').forEach(btn => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('[data-img]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        imgEl.src = btn.dataset.img;
        ctx.sound.playClick();
      });
    });

    el.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.__b14AddBlock) window.__b14AddBlock(btn.dataset.add);
        ctx.sound.playClick();
      });
    });

    const fb = el.querySelector('#fb-b14');
    el.querySelectorAll('#quiz-b14 .quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('#quiz-b14 .quiz-opt').forEach(b => b.classList.remove('correct', 'wrong'));
        const ok = btn.dataset.ans === 'correct';
        btn.classList.add(ok ? 'correct' : 'wrong');
        fb.classList.remove('hidden');
        fb.innerHTML = ok
          ? '✅ <strong>Chính xác!</strong> Nhóm Chuyển động có màu xanh dương, giúp điều khiển nhân vật đi và xoay trên sân khấu.'
          : '❌ Chưa đúng rồi! Hãy xem lại Bảng 4 (Trang 64): màu vàng là Sự kiện, màu xanh dương là Chuyển động.';
        ctx.sound.playShutter(ok);
      });
    });
  },
  buildModel: (stage, ctx) => {
    // 0. Dark Slate Studio Mat flush on the right page
    const matBase = new THREE.Mesh(
      new RoundedBoxGeometry(2.88, 0.035, 3.45, 2, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    matBase.position.set(0, 0.018, 0.08);
    matBase.receiveShadow = true;
    stage.modelGroup.add(matBase);

    const matEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.89, 0.038, 3.46)),
      new THREE.LineBasicMaterial({ color: 0x1e293b })
    );
    matEdges.position.copy(matBase.position);
    stage.modelGroup.add(matEdges);

    // 1. Raised 3D Scratch Stage on the RIGHT-TOP of the mat
    const stageCenterX = 0.56;
    const stageCenterZ = -0.35;

    const stageBase = new THREE.Mesh(
      new RoundedBoxGeometry(1.56, 0.14, 1.78, 4, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.18 })
    );
    stageBase.position.set(stageCenterX, 0.1, stageCenterZ);
    stageBase.castShadow = true;
    stageBase.receiveShadow = true;
    stage.modelGroup.add(stageBase);

    const stageSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 1.62),
      new THREE.MeshStandardMaterial({ map: makeStageGridTexture(), roughness: 0.78 })
    );
    stageSurface.rotation.x = -Math.PI / 2;
    stageSurface.position.set(stageCenterX, 0.175, stageCenterZ);
    stageSurface.receiveShadow = true;
    stage.modelGroup.add(stageSurface);

    // 3D Green Flag & Red Stop button on stage bezel
    const flagGroup = new THREE.Group();
    flagGroup.position.set(stageCenterX - 0.55, 0.17, stageCenterZ - 0.82);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.36, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.2 })
    );
    pole.position.y = 0.18;
    const flagCloth = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.14, 0.022, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4, emissive: 0x15803d, emissiveIntensity: 0.25 })
    );
    flagCloth.position.set(0.11, 0.3, 0);
    flagGroup.add(pole, flagCloth);
    stage.registerClick(flagGroup, () => runProgram());
    stage.modelGroup.add(flagGroup);

    const stopBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.045, 8),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    stopBtn.position.set(stageCenterX - 0.16, 0.19, stageCenterZ - 0.82);
    stage.registerClick(stopBtn, () => {
      ctx.sound.playClick();
      resetStage();
      ctx.setStatus('🛑 Đã dừng chương trình', 'Bấm Cờ xanh 🚩 để chạy lại từ đầu.');
    });
    stage.modelGroup.add(stopBtn);

    // Live 3D LED Coordinate Display on Stage Bezel
    const ledCan = document.createElement('canvas');
    ledCan.width = 320; ledCan.height = 64;
    const ledCtx = ledCan.getContext('2d');
    const ledTex = new THREE.CanvasTexture(ledCan);
    ledTex.colorSpace = THREE.SRGBColorSpace;
    const ledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.15),
      new THREE.MeshBasicMaterial({ map: ledTex })
    );
    ledScreen.rotation.x = -Math.PI / 2;
    ledScreen.position.set(stageCenterX + 0.35, 0.178, stageCenterZ - 0.82);
    stage.modelGroup.add(ledScreen);

    const updateLED = (xWorld, zWorld) => {
      const sx = Math.round((xWorld - stageCenterX) * 100);
      const sy = Math.round((stageCenterZ - zWorld) * 100);
      ledCtx.fillStyle = '#0f172a';
      ledCtx.fillRect(0, 0, 320, 64);
      ledCtx.strokeStyle = '#38bdf8';
      ledCtx.lineWidth = 4;
      ledCtx.strokeRect(2, 2, 316, 60);
      ledCtx.fillStyle = '#38bdf8';
      ledCtx.font = 'bold 26px "JetBrains Mono", monospace';
      ledCtx.textBaseline = 'middle';
      ledCtx.fillText(`x:${sx >= 0 ? ' ' : ''}${sx}  y:${sy >= 0 ? ' ' : ''}${sy}`, 18, 34);
      ledTex.needsUpdate = true;
    };

    // 3D Sparkle Particle Pool for corners & completion
    const sparkles = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.035);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const spawnSparkles = (pos) => {
      for (let i = 0; i < 8; i++) {
        const sp = new THREE.Mesh(sparkGeo, sparkMat);
        sp.position.copy(pos).add(new THREE.Vector3(0, 0.15, 0));
        const ang = (i / 8) * Math.PI * 2;
        sp.userData = {
          vx: Math.cos(ang) * 0.025,
          vy: 0.035 + Math.random() * 0.02,
          vz: Math.sin(ang) * 0.025,
          life: 1.0
        };
        stage.modelGroup.add(sp);
        sparkles.push(sp);
      }
    };

    // 2. Sculpted 3D Scratch Cat — starts at top-left corner of square (-0.36, -0.36) facing +X
    const cat = createScratchCat();
    cat.scale.set(0.84, 0.84, 0.84);
    const startPos = new THREE.Vector3(stageCenterX - 0.36, 0.176, stageCenterZ - 0.36);
    cat.position.copy(startPos);
    cat.rotation.y = Math.PI / 2; // facing +X
    stage.modelGroup.add(cat);

    const trailGroup = new THREE.Group();
    stage.modelGroup.add(trailGroup);

    // 3. Angled Upright 3D Scratch Code Board on the LEFT-TOP of the mat
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-0.78, 0.04, -0.22);
    stage.modelGroup.add(boardGroup);

    const boardStand = new THREE.Mesh(
      new RoundedBoxGeometry(1.12, 0.08, 0.52, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
    );
    boardStand.position.set(0, 0.04, 0.05);
    boardStand.castShadow = true;
    boardGroup.add(boardStand);

    const boardTilt = new THREE.Group();
    boardTilt.position.set(0, 0.08, -0.05);
    boardTilt.rotation.x = -0.38;
    boardGroup.add(boardTilt);

    const boardPanel = new THREE.Mesh(
      new RoundedBoxGeometry(1.1, 1.62, 0.07, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    boardPanel.position.set(0, 0.81, 0);
    boardPanel.castShadow = true;
    boardTilt.add(boardPanel);

    const blocksGroup = new THREE.Group();
    blocksGroup.position.set(0, 1.46, 0.055);
    boardTilt.add(blocksGroup);

    // Full 5-category Scratch 3.0 block catalog (18 authentic blocks!)
    const penColors = [
      { hex: 0x10b981, em: 0x059669, name: 'Xanh lá' },
      { hex: 0xef4444, em: 0xb91c1c, name: 'Đỏ tươi' },
      { hex: 0xf59e0b, em: 0xb45309, name: 'Vàng cam' },
      { hex: 0x8b5cf6, em: 0x5b21b6, name: 'Tím' },
      { hex: 0x0284c7, em: 0x0369a1, name: 'Xanh dương' }
    ];
    let penColorIdx = 0;
    let penWidth = 0.055;
    const catTints = [0xf97316, 0x38bdf8, 0xec4899, 0x22c55e, 0xa855f7];
    let catTintIdx = 0;

    const BLOCK_DEFS = {
      event:    { cat: 'control', label: () => '🚩 Khi bấm Cờ xanh', bg: '#d97706', border: '#92400e', cls: 'sc-event' },
      // Motion (5)
      move:     { cat: 'motion',  label: (b) => `➡️ di chuyển ${b.val ?? 10} bước`, bg: '#1d4ed8', border: '#1e3a8a', cls: 'sc-move' },
      turn:     { cat: 'motion',  label: (b) => `↻ xoay phải ${b.val ?? 90}°`, bg: '#2563eb', border: '#1e40af', cls: 'sc-move' },
      turnL:    { cat: 'motion',  label: (b) => `↺ xoay trái ${b.val ?? 90}°`, bg: '#2563eb', border: '#1e40af', cls: 'sc-move' },
      goto:     { cat: 'motion',  label: (b) => `🎯 đi tới x:${b.x ?? 0} y:${b.y ?? 0}`, bg: '#1d4ed8', border: '#1e3a8a', cls: 'sc-move' },
      point:    { cat: 'motion',  label: (b) => `🧭 đặt hướng ${b.val ?? 90}°`, bg: '#1d4ed8', border: '#1e3a8a', cls: 'sc-move' },
      // Looks (4)
      say:      { cat: 'looks',   label: (b) => `💬 nói "${b.val ?? 'Xin chào!'}"`, bg: '#6d28d9', border: '#4c1d95', cls: 'sc-look' },
      think:    { cat: 'looks',   label: (b) => `💭 nghĩ "${b.val ?? 'Hmm...'}"`, bg: '#7c3aed', border: '#5b21b6', cls: 'sc-look' },
      size:     { cat: 'looks',   label: (b) => `🔍 kích thước ${b.val ?? 100}%`, bg: '#6d28d9', border: '#4c1d95', cls: 'sc-look' },
      catcolor: { cat: 'looks',   label: () => '🌈 đổi hiệu ứng màu mèo', bg: '#7c3aed', border: '#5b21b6', cls: 'sc-look' },
      // Sound (2)
      meow:     { cat: 'sound',   label: () => '🔊 phát âm thanh Meo', bg: '#db2777', border: '#9d174d', cls: 'sc-sound' },
      note:     { cat: 'sound',   label: () => '🎵 phát giai điệu vui', bg: '#be185d', border: '#831843', cls: 'sc-sound' },
      // Control (2)
      wait:     { cat: 'control', label: (b) => `⏳ đợi ${b.val ?? 0.5} giây`, bg: '#d97706', border: '#92400e', cls: 'sc-ctrl' },
      repeat:   { cat: 'control', label: (b) => `🔁 lặp lại ${b.val ?? 4} lần`, bg: '#ea580c', border: '#9a3412', cls: 'sc-ctrl' },
      // Pen (5 — Bảng 4 SGK trang 64!)
      clear:    { cat: 'pen',     label: () => '🧹 xóa tất cả nét vẽ', bg: '#047857', border: '#064e3b', cls: 'sc-pen' },
      pen:      { cat: 'pen',     label: () => '✏️ đặt bút', bg: '#059669', border: '#065f46', cls: 'sc-pen' },
      penup:    { cat: 'pen',     label: () => '✒️ nhấc bút', bg: '#059669', border: '#065f46', cls: 'sc-pen' },
      color:    { cat: 'pen',     label: (b) => `🎨 bút màu: ${penColors[(b.val ?? 0) % penColors.length].name}`, bg: '#0d9488', border: '#115e59', cls: 'sc-pen' },
      nextcolor:{ cat: 'pen',     label: () => '🌈 đổi màu bút kế tiếp', bg: '#0d9488', border: '#115e59', cls: 'sc-pen' },
      pensize:  { cat: 'pen',     label: (b) => `📏 nét bút cỡ ${b.val ?? 3}`, bg: '#047857', border: '#064e3b', cls: 'sc-pen' },
      // Sensing (Cảm biến — 3 blocks!)
      keyctrl:  { cat: 'sensing', label: () => '🎮 điều khiển bằng phím mũi tên', bg: '#0284c7', border: '#0369a1', cls: 'sc-sense' },
      touchstar:{ cat: 'sensing', label: () => '⭐ nếu chạm Ngôi sao → +1 Điểm', bg: '#0ea5e9', border: '#0284c7', cls: 'sc-sense' },
      ifedge:   { cat: 'sensing', label: () => '🧱 nếu chạm cạnh → bật lại', bg: '#0284c7', border: '#0369a1', cls: 'sc-sense' },
      // Variables (Biến số — 3 blocks!)
      resetscore:{ cat: 'variables', label: () => '🔢 đặt [Điểm] = 0', bg: '#ea580c', border: '#c2410c', cls: 'sc-var' },
      addscore: { cat: 'variables', label: (b) => `➕ thay đổi [Điểm] +${b.val ?? 1}`, bg: '#f97316', border: '#c2410c', cls: 'sc-var' },
      spawnstar:{ cat: 'variables', label: () => '✨ hiện Ngôi sao ngẫu nhiên', bg: '#ea580c', border: '#9a3412', cls: 'sc-var' }
    };

    const CAT_BLOCKS = {
      motion:    ['move', 'turn', 'turnL', 'goto', 'point'],
      looks:     ['say', 'think', 'size', 'catcolor'],
      sound:     ['meow', 'note'],
      control:   ['wait', 'repeat'],
      pen:       ['clear', 'pen', 'penup', 'color', 'nextcolor', 'pensize'],
      sensing:   ['keyctrl', 'touchstar', 'ifedge'],
      variables: ['resetscore', 'addscore', 'spawnstar']
    };
    let activeCat = 'motion';

    let program = [
      { type: 'event' },
      { type: 'pen' },
      { type: 'repeat', val: 4 },
      { type: 'move', val: 10 },
      { type: 'turn', val: 90 },
      { type: 'say', val: 'Xin chào Tin học 4!' }
    ];
    let blockMeshes = [];
    let isRunning = false;
    let isWalking = false;
    let penDown = false;

    function rebuild3DBlocks() {
      while (blocksGroup.children.length > 0) blocksGroup.remove(blocksGroup.children[0]);
      blockMeshes = [];

      const maxH = 1.44;
      const stepY = Math.min(0.215, maxH / Math.max(program.length, 1));
      const blkH = stepY * 0.86;

      program.forEach((blk, i) => {
        const def = BLOCK_DEFS[blk.type] || BLOCK_DEFS.move;
        const tex = makeBlockTexture(def.label(blk), def.bg, def.border);
        const sideMat = new THREE.MeshStandardMaterial({ color: def.bg, roughness: 0.45 });
        const frontMat = new THREE.MeshBasicMaterial({ map: tex });

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.98, blkH, 0.065),
          [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
        );
        mesh.position.set(0, -i * stepY, 0);
        mesh.castShadow = true;
        blocksGroup.add(mesh);
        blockMeshes.push(mesh);
      });
    }
    rebuild3DBlocks();

    // 4. Interactive 3D Palette Dock on the lower half of the mat
    const dockBase = new THREE.Mesh(
      new RoundedBoxGeometry(2.68, 0.06, 0.82, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
    );
    dockBase.position.set(0, 0.06, 1.18);
    dockBase.receiveShadow = true;
    stage.modelGroup.add(dockBase);

    const paletteItems = [
      { type: 'move',   label: '+ ➡️ Đi 10 bước', bg: '#1d4ed8', border: '#1e3a8a', x: -0.84, z: 0.99 },
      { type: 'turn',   label: '+ ↻ Xoay 90°',    bg: '#2563eb', border: '#1e40af', x:  0.00, z: 0.99 },
      { type: 'pen',    label: '+ ✏️ Đặt bút',    bg: '#059669', border: '#065f46', x:  0.84, z: 0.99 },
      { type: 'repeat', label: '+ 🔁 Lặp 4 lần',  bg: '#ea580c', border: '#9a3412', x: -0.84, z: 1.36 },
      { type: 'say',    label: '+ 💬 Nói chào',   bg: '#6d28d9', border: '#4c1d95', x:  0.00, z: 1.36 },
      { type: 'pop',    label: '⌫ Xóa khối cuối', bg: '#b91c1c', border: '#7f1d1d', x:  0.84, z: 1.36 }
    ];

    function makeDefaultBlock(type) {
      if (type === 'move') return { type: 'move', val: 10 };
      if (type === 'turn' || type === 'turnL') return { type, val: 90 };
      if (type === 'goto') return { type: 'goto', x: 0, y: 0 };
      if (type === 'point') return { type: 'point', val: 90 };
      if (type === 'repeat' || type === 'repeat4') return { type: 'repeat', val: 4 };
      if (type === 'wait') return { type: 'wait', val: 0.5 };
      if (type === 'color') return { type: 'color', val: (penColorIdx + 1) % penColors.length };
      if (type === 'pensize') return { type: 'pensize', val: 4 };
      if (type === 'size') return { type: 'size', val: 120 };
      if (type === 'say') return { type: 'say', val: 'Xin chào Tin học 4!' };
      if (type === 'think') return { type: 'think', val: 'Thật thú vị!' };
      if (type === 'addscore') return { type: 'addscore', val: 1 };
      return { type };
    }

    function addOrEditBlock(type) {
      if (isRunning) return;
      if (type === 'pop') {
        if (program.length > 1) program = removeProgramBlock(program, program.length - 1);
      } else {
        const ins = insertProgramBlock(program, makeDefaultBlock(type), -1, MAX_PROGRAM_BLOCKS);
        if (!ins.inserted) {
          ctx.setStatus(`Bảng lệnh đã đầy (tối đa ${MAX_PROGRAM_BLOCKS} khối)`, 'Bấm "⌫ Xóa khối cuối" hoặc "🚩 Chạy chương trình" nhé!');
          return;
        }
        program = ins.program;
      }
      rebuild3DBlocks();
      renderScratchModal();
    }
    window.__b14AddBlock = addOrEditBlock;

    paletteItems.forEach((item) => {
      const tex = makeBlockTexture(item.label, item.bg, item.border);
      const sideMat = new THREE.MeshStandardMaterial({ color: item.bg, roughness: 0.45 });
      const topMat = new THREE.MeshBasicMaterial({ map: tex });
      const btnMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.075, 0.26),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
      );
      btnMesh.position.set(item.x, 0.125, item.z);
      btnMesh.castShadow = true;
      stage.registerClick(btnMesh, () => {
        ctx.sound.playClick();
        stage.tween(btnMesh.position, { y: 0.095 }, 90, () => {
          stage.tween(btnMesh.position, { y: 0.125 }, 120);
        });
        addOrEditBlock(item.type);
      });
      stage.modelGroup.add(btnMesh);
    });

    // ================= FULL SCRATCH 3.0 STUDIO MODAL + LIVE 2D STAGE WIRING =================
    const scModal = document.getElementById('scratch-studio-modal');
    const scStackList = document.getElementById('sc-stack-list');
    const scPaletteList = document.getElementById('sc-palette-list');
    const scCanvas2D = document.getElementById('sc-2d-stage');
    if (scCanvas2D && !window.__sc2dStage) {
      window.__sc2dStage = new Scratch2DStage(scCanvas2D, ctx.sound);
    }
    const stage2D = window.__sc2dStage;

    function renderPaletteForCat() {
      if (!scPaletteList) return;
      const list = CAT_BLOCKS[activeCat] || CAT_BLOCKS.motion;
      scPaletteList.innerHTML = `<div class="scratch-col-title">Bấm để thêm khối</div>`;
      list.forEach(type => {
        const def = BLOCK_DEFS[type];
        const sample = makeDefaultBlock(type);
        const btn = document.createElement('button');
        btn.className = `sc-blk ${def.cls}`;
        btn.textContent = def.label(sample);
        btn.draggable = true;
        btn.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'new', type }));
        });
        btn.addEventListener('click', () => {
          ctx.sound.playClick();
          addOrEditBlock(type);
        });
        scPaletteList.appendChild(btn);
      });
    }

    function renderScratchModal() {
      renderPaletteForCat();
      if (!scStackList) return;
      scStackList.innerHTML = '';
      program.forEach((blk, idx) => {
        const def = BLOCK_DEFS[blk.type] || BLOCK_DEFS.move;
        const row = document.createElement('div');
        row.className = `sc-row ${def.cls}`;

        let bodyHTML = `<span>${def.label(blk)}</span>`;
        if (blk.type === 'move') {
          bodyHTML = `<span>➡️ di chuyển <input type="number" min="2" max="20" value="${blk.val}" data-idx="${idx}" /> bước</span>`;
        } else if (blk.type === 'turn' || blk.type === 'turnL') {
          const arrow = blk.type === 'turn' ? '↻ xoay phải' : '↺ xoay trái';
          bodyHTML = `<span>${arrow} <input type="number" min="15" max="180" step="15" value="${blk.val}" data-idx="${idx}" /> độ</span>`;
        } else if (blk.type === 'goto') {
          bodyHTML = `<span>🎯 đi tới x:<input type="number" min="-45" max="45" value="${blk.x ?? 0}" data-idx="${idx}" data-field="x" style="width:52px;" /> y:<input type="number" min="-45" max="45" value="${blk.y ?? 0}" data-idx="${idx}" data-field="y" style="width:52px;" /></span>`;
        } else if (blk.type === 'point') {
          bodyHTML = `<span>🧭 đặt hướng <input type="number" min="0" max="360" step="45" value="${blk.val}" data-idx="${idx}" />°</span>`;
        } else if (blk.type === 'repeat') {
          bodyHTML = `<span>🔁 lặp lại <input type="number" min="2" max="8" value="${blk.val}" data-idx="${idx}" /> lần (2 lệnh tiếp theo)</span>`;
        } else if (blk.type === 'wait') {
          bodyHTML = `<span>⏳ đợi <input type="number" min="0.2" max="3" step="0.2" value="${blk.val}" data-idx="${idx}" /> giây</span>`;
        } else if (blk.type === 'size') {
          bodyHTML = `<span>🔍 kích thước <input type="number" min="50" max="160" step="10" value="${blk.val}" data-idx="${idx}" />%</span>`;
        } else if (blk.type === 'pensize') {
          bodyHTML = `<span>📏 nét bút cỡ <input type="number" min="1" max="8" value="${blk.val}" data-idx="${idx}" /></span>`;
        } else if (blk.type === 'color') {
          const opts = penColors.map((c, ci) => `<option value="${ci}" ${ci === (blk.val ?? 0) ? 'selected' : ''}>${c.name}</option>`).join('');
          bodyHTML = `<span>🎨 chọn bút màu <select data-idx="${idx}" style="width:105px;">${opts}</select></span>`;
        } else if (blk.type === 'say' || blk.type === 'think') {
          const pre = blk.type === 'say' ? '💬 nói' : '💭 nghĩ';
          bodyHTML = `<span>${pre} <input type="text" class="sc-text-in" value="${blk.val}" data-idx="${idx}" /></span>`;
        } else if (blk.type === 'addscore') {
          bodyHTML = `<span>➕ thay đổi [Điểm] +<input type="number" min="1" max="10" value="${blk.val ?? 1}" data-idx="${idx}" /></span>`;
        }

        const acts = idx === 0 ? '' : `
          <div class="sc-row-acts">
            <button class="sc-mini-btn" data-act="up" data-idx="${idx}" title="Lên">↑</button>
            <button class="sc-mini-btn" data-act="down" data-idx="${idx}" title="Xuống">↓</button>
            <button class="sc-mini-btn" data-act="del" data-idx="${idx}" title="Xóa">✕</button>
          </div>
        `;
        row.innerHTML = bodyHTML + acts;
        // Real Drag-and-Drop reordering & insertion inside Workspace!
        if (idx > 0) {
          row.draggable = true;
          row.addEventListener('dragstart', (e) => {
            row.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'move', from: idx }));
          });
          row.addEventListener('dragend', () => row.classList.remove('dragging'));
        }
        row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('drag-over'); });
        row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
        row.addEventListener('drop', (e) => {
          e.preventDefault();
          e.stopPropagation();
          row.classList.remove('drag-over');
          try {
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));
            if (data.kind === 'new') {
              const ins = insertProgramBlock(program, makeDefaultBlock(data.type), idx, MAX_PROGRAM_BLOCKS);
              program = ins.program;
            } else if (data.kind === 'move') {
              program = reorderProgramBlock(program, data.from, idx);
            }
            ctx.sound.playClick();
            rebuild3DBlocks();
            renderScratchModal();
          } catch (_) {}
        });
        scStackList.appendChild(row);
      });

      scStackList.querySelectorAll('input, select').forEach(inp => {
        inp.addEventListener('change', (e) => {
          const i = Number(e.target.dataset.idx);
          const blk = program[i];
          if (!blk) return;
          if (e.target.dataset.field) blk[e.target.dataset.field] = Number(e.target.value) || 0;
          else if (blk.type === 'say' || blk.type === 'think') blk.val = e.target.value || 'Xin chào!';
          else blk.val = Number(e.target.value) || 0;
          rebuild3DBlocks();
        });
      });

      scStackList.querySelectorAll('.sc-mini-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          const act = btn.dataset.act;
          if (act === 'del') program = removeProgramBlock(program, i);
          if (act === 'up') program = reorderProgramBlock(program, i, i - 1);
          if (act === 'down') program = reorderProgramBlock(program, i, i + 1);
          ctx.sound.playClick();
          rebuild3DBlocks();
          renderScratchModal();
        });
      });
    }

    if (scModal && !scModal.dataset.bound) {
      scModal.dataset.bound = '1';
      scModal.querySelectorAll('.sc-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          scModal.querySelectorAll('.sc-cat-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCat = btn.dataset.cat;
          ctx.sound.playClick();
          renderPaletteForCat();
        });
      });
      document.getElementById('sc-close').addEventListener('click', () => scModal.classList.add('hidden'));
      document.getElementById('sc-clear').addEventListener('click', () => {
        if (window.__b14SetProgram) window.__b14SetProgram([{ type: 'event' }]);
      });
      document.getElementById('sc-preset-square').addEventListener('click', () => {
        if (window.__b14SetProgram) window.__b14SetProgram([
          { type: 'event' }, { type: 'pen' }, { type: 'color', val: 0 },
          { type: 'repeat', val: 4 }, { type: 'move', val: 10 }, { type: 'turn', val: 90 },
          { type: 'say', val: 'Hình vuông 4 cạnh!' }
        ]);
      });
      document.getElementById('sc-preset-tri').addEventListener('click', () => {
        if (window.__b14SetProgram) window.__b14SetProgram([
          { type: 'event' }, { type: 'pen' }, { type: 'color', val: 1 },
          { type: 'repeat', val: 3 }, { type: 'move', val: 11 }, { type: 'turn', val: 120 },
          { type: 'say', val: 'Tam giác đều 120°!' }
        ]);
      });
      document.getElementById('sc-preset-star').addEventListener('click', () => {
        if (window.__b14SetProgram) window.__b14SetProgram([
          { type: 'event' }, { type: 'pen' }, { type: 'color', val: 2 },
          { type: 'repeat', val: 5 }, { type: 'move', val: 12 }, { type: 'turn', val: 144 },
          { type: 'note' }, { type: 'say', val: 'Ngôi sao 5 cánh ★' }
        ]);
      });
      document.getElementById('sc-preset-hex').addEventListener('click', () => {
        if (window.__b14SetProgram) window.__b14SetProgram([
          { type: 'event' }, { type: 'pen' }, { type: 'color', val: 3 }, { type: 'pensize', val: 4 },
          { type: 'repeat', val: 6 }, { type: 'move', val: 7 }, { type: 'turn', val: 60 },
          { type: 'catcolor' }, { type: 'say', val: 'Lục giác đều 60°!' }
        ]);
      });
      const btnRainbow = document.getElementById('sc-preset-rainbow');
      if (btnRainbow) {
        btnRainbow.addEventListener('click', () => {
          if (window.__b14SetProgram) window.__b14SetProgram([
            { type: 'event' }, { type: 'pen' }, { type: 'pensize', val: 5 },
            { type: 'repeat', val: 8 }, { type: 'move', val: 9 }, { type: 'turn', val: 135 }, { type: 'nextcolor' },
            { type: 'note' }, { type: 'say', val: 'Sao cầu vồng 8 cánh! 🌈' }
          ]);
        });
      }
      const btnGame = document.getElementById('sc-preset-game');
      if (btnGame) {
        btnGame.addEventListener('click', () => {
          if (window.__b14SetProgram) window.__b14SetProgram([
            { type: 'event' },
            { type: 'resetscore' },
            { type: 'spawnstar' },
            { type: 'keyctrl' },
            { type: 'touchstar' },
            { type: 'ifedge' },
            { type: 'say', val: 'Bắt Ngôi sao bằng phím mũi tên! ★' }
          ]);
          if (stage2D) stage2D.setBackdrop('space');
          const selBd = document.getElementById('sc-backdrop-select');
          if (selBd) selBd.value = 'space';
          if (window.__b14Run2D) window.__b14Run2D();
        });
      }
      // Allow dropping palette blocks directly onto the empty workspace area
      const scWorkspace = scModal.querySelector('.scratch-workspace');
      if (scWorkspace) {
        scWorkspace.addEventListener('dragover', (e) => { e.preventDefault(); scWorkspace.classList.add('ws-drag-over'); });
        scWorkspace.addEventListener('dragleave', () => scWorkspace.classList.remove('ws-drag-over'));
        scWorkspace.addEventListener('drop', (e) => {
          e.preventDefault();
          scWorkspace.classList.remove('ws-drag-over');
          try {
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));
            if (data.kind === 'new') {
              const ins = insertProgramBlock(program, makeDefaultBlock(data.type), -1, MAX_PROGRAM_BLOCKS);
              program = ins.program;
              ctx.sound.playClick();
              rebuild3DBlocks();
              renderScratchModal();
            }
          } catch (_) {}
        });
      }
      // On-screen D-Pad buttons for Mini-Game control (mouse/touch friendly!)
      scModal.querySelectorAll('[data-dpad]').forEach((btn) => {
        const dir = btn.dataset.dpad;
        const down = (e) => { e.preventDefault(); if (stage2D) stage2D.setVirtualKey(dir, true); };
        const up = () => { if (stage2D) stage2D.setVirtualKey(dir, false); };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointerleave', up);
      });
      // Speed toggle (1x -> 2x -> 0.5x)
      const speeds = [{ m: 1, t: '🐇 1×' }, { m: 2, t: '⚡ 2×' }, { m: 0.5, t: '🐢 0.5×' }];
      let spIdx = 0;
      const btnSpeed = document.getElementById('sc-speed-btn');
      if (btnSpeed) {
        btnSpeed.addEventListener('click', () => {
          spIdx = (spIdx + 1) % speeds.length;
          btnSpeed.textContent = speeds[spIdx].t;
          if (stage2D) stage2D.setSpeed(speeds[spIdx].m);
          ctx.sound.playClick();
        });
      }
      // Sprite picker (4 animated characters)
      document.querySelectorAll('#sc-sprite-picker .sc-sprite-card').forEach(card => {
        card.addEventListener('click', () => {
          document.querySelectorAll('#sc-sprite-picker .sc-sprite-card').forEach(c => c.classList.remove('active'));
          card.classList.add('active');
          if (stage2D) stage2D.setSprite(card.dataset.sprite);
          ctx.sound.playClick();
        });
      });
      // Mission selector
      const mStatus = document.getElementById('sc-mission-status');
      document.querySelectorAll('#sc-mission-btns .sc-mission-btn').forEach(mb => {
        mb.addEventListener('click', () => {
          document.querySelectorAll('#sc-mission-btns .sc-mission-btn').forEach(b => b.classList.remove('active'));
          mb.classList.add('active');
          const m = Number(mb.dataset.mission);
          if (stage2D) stage2D.setMission(m);
          if (mStatus) {
            mStatus.style.color = '#d97706';
            mStatus.textContent = m === 1 ? 'Vẽ đủ 4 cạnh!' : m === 2 ? 'Đi chạm Ngôi sao (x:90)!' : 'Vẽ ≥5 nét đa sắc!';
          }
          ctx.sound.playClick();
        });
      });
      // Voice-to-Scratch (Vietnamese Web Speech API)
      const btnVoice = document.getElementById('sc-voice-btn');
      if (btnVoice) {
        btnVoice.addEventListener('click', () => {
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) {
            if (mStatus) {
              mStatus.style.color = '#b45309';
              mStatus.textContent = 'Trình duyệt chưa hỗ trợ mic — hãy bấm chọn khối nhé!';
            }
            return;
          }
          const rec = new SR();
          rec.lang = 'vi-VN';
          btnVoice.textContent = '🔴 Đang nghe...';
          rec.onresult = (ev) => {
            const said = (ev.results[0][0].transcript || '').toLowerCase();
            if (said.includes('vuông')) document.getElementById('sc-preset-square').click();
            else if (said.includes('tam giác')) document.getElementById('sc-preset-tri').click();
            else if (said.includes('ngôi sao') || said.includes('sao')) document.getElementById('sc-preset-star').click();
            else if (said.includes('cầu vồng') || said.includes('đa sắc')) document.getElementById('sc-preset-rainbow').click();
            else if (said.includes('game') || said.includes('trò chơi')) document.getElementById('sc-preset-game')?.click();
            else if (said.includes('bút')) addOrEditBlock('pen');
            else if (said.includes('đi') || said.includes('bước')) addOrEditBlock('move');
            else if (said.includes('xoay')) addOrEditBlock('turn');
            else if (said.includes('chào') || said.includes('nói')) addOrEditBlock('say');
            if (window.__b14Run2D) window.__b14Run2D();
          };
          rec.onend = () => { btnVoice.textContent = '🎤 Nói lệnh'; };
          rec.start();
        });
      }
      document.getElementById('sc-run-3d').addEventListener('click', () => {
        if (stage2D) { stage2D.running = false; stage2D.stopGameMode(); }
        scModal.classList.add('hidden');
        if (window.__b14Run3D) window.__b14Run3D();
      });
      const btnStageRun = document.getElementById('sc-stage-run');
      if (btnStageRun) {
        btnStageRun.addEventListener('click', () => {
          if (window.__b14Run2D) window.__b14Run2D();
        });
      }
      const btnStageStop = document.getElementById('sc-stage-stop');
      if (btnStageStop) {
        btnStageStop.addEventListener('click', () => {
          if (stage2D) stage2D.reset();
        });
      }
      const selBackdrop = document.getElementById('sc-backdrop-select');
      if (selBackdrop) {
        selBackdrop.addEventListener('change', (e) => {
          if (stage2D) stage2D.setBackdrop(e.target.value);
        });
      }
    }

    if (stage2D) {
      stage2D.onScoreChange = (score) => {
        const mStatus = document.getElementById('sc-mission-status');
        if (mStatus) {
          mStatus.style.color = '#16a34a';
          mStatus.textContent = `🎮 Điểm bắt sao: ${score} ★`;
        }
        if (score >= 2 && ctx.awardQuest) ctx.awardQuest('tin4-b14');
      };
    }

    window.__b14Run2D = () => {
      if (!stage2D) return;
      stage2D.runProgram(
        program,
        (activeIdx) => {
          if (!scStackList) return;
          Array.from(scStackList.children).forEach((el, i) => {
            el.style.boxShadow = i === activeIdx ? '0 0 0 3px #facc15, 0 4px 12px rgba(0,0,0,0.25)' : '0 2px 0 rgba(0,0,0,0.22)';
          });
        },
        (missionId, passed) => {
          const mStatus = document.getElementById('sc-mission-status');
          const mBtn = document.querySelector(`#sc-mission-btns [data-mission="${missionId}"]`);
          if (passed) {
            if (mBtn) mBtn.classList.add('done');
            if (mStatus) { mStatus.style.color = '#16a34a'; mStatus.textContent = '⭐ Xuất sắc! Đã hoàn thành!'; }
            if (ctx.awardQuest) ctx.awardQuest('tin4-b14');
          } else if (mStatus) {
            mStatus.style.color = '#dc2626';
            mStatus.textContent = 'Chưa đạt — thử sửa lệnh nhé!';
          }
        }
      );
    };

    window.__b14SetProgram = (list) => {
      program = list;
      ctx.sound.playClick();
      rebuild3DBlocks();
      renderScratchModal();
    };
    window.__b14Run3D = () => {
      stage.setCameraPreset('model');
      runProgram();
    };

    function addTrailSegment(p1, p2) {
      const dist = p1.distanceTo(p2);
      if (dist < 0.01) return;
      const pc = penColors[penColorIdx];
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(dist + 0.04, 0.022, penWidth),
        new THREE.MeshStandardMaterial({ color: pc.hex, emissive: pc.em, emissiveIntensity: 0.55, roughness: 0.28 })
      );
      seg.position.copy(p1).add(p2).multiplyScalar(0.5);
      seg.position.y = 0.188;
      const angle = Math.atan2(p2.z - p1.z, p2.x - p1.x);
      seg.rotation.y = -angle;
      trailGroup.add(seg);
    }

    function resetStage() {
      isRunning = false;
      isWalking = false;
      penDown = false;
      penWidth = 0.055;
      cat.scale.setScalar(0.84);
      cat.userData.pen.visible = false;
      cat.userData.speech.visible = false;
      cat.position.copy(startPos);
      cat.rotation.y = Math.PI / 2;
      while (trailGroup.children.length > 0) trailGroup.remove(trailGroup.children[0]);
      blockMeshes.forEach(m => { m.position.z = 0; });
    }

    async function executeOneBlock(idx) {
      const blk = program[idx];
      if (!blk) return;
      const bMesh = blockMeshes[idx];
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      if (bMesh) stage.tween(bMesh.position, { z: 0.11 }, 150);

      if (blk.type === 'event') {
        ctx.sound.playClick();
        await wait(220);
      } else if (blk.type === 'clear') {
        while (trailGroup.children.length > 0) trailGroup.remove(trailGroup.children[0]);
        ctx.sound.playClick();
        await wait(220);
      } else if (blk.type === 'pen') {
        penDown = true;
        cat.userData.pen.visible = true;
        ctx.sound.playPen();
        spawnSparkles(cat.position);
        await wait(220);
      } else if (blk.type === 'penup') {
        penDown = false;
        cat.userData.pen.visible = false;
        ctx.sound.playClick();
        await wait(200);
      } else if (blk.type === 'color' || blk.type === 'nextcolor') {
        penColorIdx = blk.type === 'nextcolor' ? (penColorIdx + 1) % penColors.length : (blk.val ?? 0) % penColors.length;
        const pc = penColors[penColorIdx];
        cat.userData.pen.material.color.setHex(pc.hex);
        cat.userData.pen.material.emissive.setHex(pc.em);
        ctx.sound.playClick();
        await wait(160);
      } else if (blk.type === 'pensize') {
        penWidth = THREE.MathUtils.clamp((blk.val ?? 3) * 0.018, 0.02, 0.12);
        ctx.sound.playClick();
        await wait(180);
      } else if (blk.type === 'move') {
        isWalking = true;
        const pStart = cat.position.clone();
        const stepDist = ((blk.val ?? 10) / 10) * 0.72;
        const dirX = Math.sin(cat.rotation.y);
        const dirZ = Math.cos(cat.rotation.y);
        const tx = THREE.MathUtils.clamp(pStart.x + dirX * stepDist, stageCenterX - 0.58, stageCenterX + 0.58);
        const tz = THREE.MathUtils.clamp(pStart.z + dirZ * stepDist, stageCenterZ - 0.64, stageCenterZ + 0.64);
        stage.tween(cat.position, { x: tx, z: tz }, 420);
        ctx.sound.playStep(0);
        setTimeout(() => { if (isRunning) ctx.sound.playStep(45); }, 140);
        setTimeout(() => { if (isRunning) ctx.sound.playStep(0); }, 280);
        await wait(440);
        isWalking = false;
        if (penDown) {
          addTrailSegment(pStart, cat.position.clone());
          spawnSparkles(cat.position);
        }
      } else if (blk.type === 'turn' || blk.type === 'turnL') {
        const rad = ((blk.val ?? 90) * Math.PI) / 180;
        const delta = blk.type === 'turn' ? -rad : rad;
        stage.tween(cat.rotation, { y: cat.rotation.y + delta }, 280);
        ctx.sound.playTurn();
        await wait(300);
      } else if (blk.type === 'goto') {
        const pStart = cat.position.clone();
        const tx = THREE.MathUtils.clamp(stageCenterX + (blk.x ?? 0) * 0.01, stageCenterX - 0.56, stageCenterX + 0.56);
        const tz = THREE.MathUtils.clamp(stageCenterZ - (blk.y ?? 0) * 0.01, stageCenterZ - 0.62, stageCenterZ + 0.62);
        stage.tween(cat.position, { x: tx, z: tz }, 360);
        await wait(380);
        if (penDown) addTrailSegment(pStart, cat.position.clone());
      } else if (blk.type === 'point') {
        const rad = ((blk.val ?? 90) * Math.PI) / 180;
        stage.tween(cat.rotation, { y: rad }, 260);
        ctx.sound.playTurn();
        await wait(280);
      } else if (blk.type === 'size') {
        const sc = THREE.MathUtils.clamp((blk.val ?? 100) / 100, 0.5, 1.5) * 0.84;
        stage.tween(cat.scale, { x: sc, y: sc, z: sc }, 280);
        ctx.sound.playClick();
        await wait(300);
      } else if (blk.type === 'catcolor') {
        catTintIdx = (catTintIdx + 1) % catTints.length;
        const tint = catTints[catTintIdx];
        cat.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.roughness === 0.42) o.material.color.setHex(tint); });
        spawnSparkles(cat.position);
        ctx.sound.playClick();
        await wait(260);
      } else if (blk.type === 'meow') {
        ctx.sound.playMeow();
        await wait(360);
      } else if (blk.type === 'note') {
        ctx.sound.playNote();
        spawnSparkles(cat.position);
        await wait(420);
      } else if (blk.type === 'wait') {
        await wait(Math.min(2500, Math.max(150, (blk.val ?? 0.5) * 1000)));
      } else if (blk.type === 'say' || blk.type === 'think') {
        const txt = (blk.type === 'think' ? '💭 ' : '') + (blk.val || 'Xin chào Tin học 4!');
        cat.userData.speech.material.map = makeSpeechTexture(txt);
        cat.userData.speech.material.needsUpdate = true;
        cat.userData.speech.visible = true;
        stage.tween(cat.userData.speech.scale, { x: 1.05, y: 0.34 }, 280);
        ctx.sound.playMeow();
        spawnSparkles(cat.position);
        await wait(650);
      } else if (blk.type === 'resetscore' || blk.type === 'addscore' || blk.type === 'spawnstar' || blk.type === 'touchstar' || blk.type === 'keyctrl' || blk.type === 'ifedge') {
        spawnSparkles(cat.position);
        if (ctx.sound.playStarCollect) ctx.sound.playStarCollect();
        else ctx.sound.playNote();
        await wait(240);
      }

      if (bMesh) stage.tween(bMesh.position, { z: 0 }, 150);
    }

    async function runProgram() {
      if (isRunning) return;
      resetStage();
      isRunning = true;
      ctx.setStatus('🚩 Đang chạy chương trình Scratch 3D...', 'Chú Mèo đang thực hiện đúng từng khối lệnh bạn đã ghép!');

      for (let i = 0; i < program.length; i++) {
        if (!isRunning) break;
        if (program[i].type === 'repeat') {
          const bMesh = blockMeshes[i];
          if (bMesh) stage.tween(bMesh.position, { z: 0.11 }, 150);
          const times = Math.max(1, Math.min(8, program[i].val ?? 4));
          const bodyEnd = Math.min(program.length - 1, i + 2);
          for (let loop = 0; loop < times; loop++) {
            for (let j = i + 1; j <= bodyEnd; j++) {
              if (!isRunning) break;
              await executeOneBlock(j);
            }
          }
          if (bMesh) stage.tween(bMesh.position, { z: 0 }, 150);
          i = bodyEnd;
        } else {
          await executeOneBlock(i);
        }
      }

      isRunning = false;
      ctx.setStatus('✅ Chương trình chạy xong!', 'Bấm "🧩 Mở Scratch tự ghép" để chơi Game Bắt Sao hoặc tự lập trình theo ý em!');
      if (ctx.awardQuest) ctx.awardQuest('tin4-b14');
      if (window.__kaykitCelebrate) {
        window.__kaykitCelebrate('Kĩ sư: Xuất sắc quá! Mèo vẽ xong rồi!', 'Pháp sư: Thử chơi Game Bắt Sao nhé! ★');
      }
    }

    stage.onUpdate((t) => {
      updateLED(cat.position.x, cat.position.z);
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.position.x += sp.userData.vx;
        sp.position.y += sp.userData.vy;
        sp.position.z += sp.userData.vz;
        sp.userData.vy -= 0.0022;
        sp.userData.life -= 0.035;
        sp.scale.setScalar(Math.max(0.01, sp.userData.life));
        if (sp.userData.life <= 0) {
          stage.modelGroup.remove(sp);
          sparkles.splice(i, 1);
        }
      }

      const { legL, legR, armL, armR, tailPivot, headGroup } = cat.userData;
      tailPivot.rotation.y = Math.sin(t * 5) * 0.25;
      flagCloth.rotation.y = Math.sin(t * (isRunning ? 10 : 3)) * 0.12;
      if (isWalking) {
        legL.rotation.x = Math.sin(t * 16) * 0.55;
        legR.rotation.x = -Math.sin(t * 16) * 0.55;
        armL.rotation.x = -Math.sin(t * 16) * 0.4;
        armR.rotation.x = Math.sin(t * 16) * 0.4;
        headGroup.position.y = 0.52 + Math.abs(Math.sin(t * 16)) * 0.025;
      } else {
        legL.rotation.x *= 0.85;
        legR.rotation.x *= 0.85;
        armL.rotation.x *= 0.85;
        armR.rotation.x *= 0.85;
        headGroup.position.y = 0.52 + Math.sin(t * 2.5) * 0.01;
      }
    });

    ctx.setControls([
      {
        label: '🚩 Chạy chương trình',
        primary: true,
        onClick: () => {
          stage.setCameraPreset('model');
          runProgram();
        }
      },
      {
        label: '🧩 Mở Scratch tự ghép',
        onClick: () => {
          renderScratchModal();
          if (stage2D) stage2D.reset();
          if (scModal) scModal.classList.remove('hidden');
        }
      },
      {
        label: '⭐ Mẫu: Vẽ Ngôi sao',
        onClick: () => {
          stage.setCameraPreset('model');
          program = [
            { type: 'event' }, { type: 'pen' }, { type: 'color', val: 2 },
            { type: 'repeat', val: 5 }, { type: 'move', val: 12 }, { type: 'turn', val: 144 },
            { type: 'say', val: 'Ngôi sao 5 cánh ★' }
          ];
          rebuild3DBlocks();
          runProgram();
        }
      },
      {
        label: '🎨 Đổi màu bút',
        onClick: () => {
          penColorIdx = (penColorIdx + 1) % penColors.length;
          const pc = penColors[penColorIdx];
          cat.userData.pen.material.color.setHex(pc.hex);
          cat.userData.pen.material.emissive.setHex(pc.em);
          ctx.setStatus(`🎨 Đã đổi màu bút vẽ: ${pc.name}`, 'Bấm 🚩 Chạy chương trình để xem nét vẽ màu mới!');
        }
      }
    ]);
  }
};

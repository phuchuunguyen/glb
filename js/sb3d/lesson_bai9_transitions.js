import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Render 4 vivid Vietnamese scenic PowerPoint slides matching SGK Tin học 4 Bài 9 ("Canh dep que huong")
function createScenicSlideTexture(slideIdx) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 560;
  const ctx = c.getContext('2d');

  if (slideIdx === 0) {
    // Trang 1: Cảnh đẹp quê hương (Push)
    const sky = ctx.createLinearGradient(0, 0, 0, 560);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.55, '#f59e0b');
    sky.addColorStop(1, '#fef3c7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 560);

    // Golden sun
    ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.beginPath(); ctx.arc(760, 155, 76, 0, Math.PI * 2); ctx.fill();

    // Layered hills
    ctx.fillStyle = '#065f46';
    ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(240, 290, 520, 390); ctx.quadraticCurveTo(740, 310, 960, 400); ctx.lineTo(960, 560); ctx.lineTo(0, 560); ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(320, 380, 640, 455); ctx.quadraticCurveTo(820, 420, 960, 465); ctx.lineTo(960, 560); ctx.lineTo(0, 560); ctx.fill();

    // Title glass card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath(); ctx.roundRect(64, 72, 590, 225, 24); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRANG 1 · HIỆU ỨNG PUSH', 98, 124);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 48px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Cảnh đẹp quê hương', 98, 192);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Bài trình chiếu Tin học 4 · Kết nối tri thức', 98, 250);
  } else if (slideIdx === 1) {
    // Trang 2: Một số cảnh đẹp ở Huế (Flip) — exact SGK page 39 content!
    const bg = ctx.createLinearGradient(0, 0, 960, 560);
    bg.addColorStop(0, '#4c1d95');
    bg.addColorStop(0.55, '#7e22ce');
    bg.addColorStop(1, '#f472b6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 560);

    // Perfume River & Trang Tien Bridge silhouette
    ctx.fillStyle = 'rgba(30, 27, 75, 0.45)';
    ctx.fillRect(0, 390, 960, 170);
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(580 + i * 90, 390, 44, Math.PI, 0);
      ctx.stroke();
    }

    // Content card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath(); ctx.roundRect(52, 54, 490, 450, 24); ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRANG 2 · HIỆU ỨNG FLIP (LẬT 3D)', 84, 102);
    ctx.fillStyle = '#be123c';
    ctx.font = '900 34px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Một số cảnh đẹp ở Huế', 84, 154);

    const items = ['• Sông Hương thơ mộng', '• Đồi Vọng Cảnh', '• Núi Ngự Bình', '• Cầu Trường Tiền', '• Điện Hòn Chén'];
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 26px "Be Vietnam Pro", sans-serif';
    items.forEach((it, idx) => ctx.fillText(it, 92, 224 + idx * 52));
  } else if (slideIdx === 2) {
    // Trang 3: Vịnh Hạ Long (Shape)
    const sea = ctx.createLinearGradient(0, 0, 0, 560);
    sea.addColorStop(0, '#0284c7');
    sea.addColorStop(0.52, '#38bdf8');
    sea.addColorStop(0.55, '#0d9488');
    sea.addColorStop(1, '#115e59');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, 960, 560);

    // Limestone islands
    ctx.fillStyle = '#064e3b';
    [[140, 320, 80, 140], [320, 320, 110, 180], [740, 320, 130, 195]].forEach(([x, y, w, h]) => {
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.quadraticCurveTo(x, y - h, x + w / 2, y);
      ctx.closePath();
      ctx.fill();
    });
    // Sailboat
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(540, 385); ctx.lineTo(540, 290); ctx.lineTo(605, 370); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.moveTo(515, 390); ctx.lineTo(620, 390); ctx.lineTo(598, 412); ctx.lineTo(532, 412); ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath(); ctx.roundRect(60, 48, 560, 185, 22); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRANG 3 · HIỆU ỨNG SHAPE (TỎA HÌNH)', 92, 96);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Vịnh Hạ Long', 92, 154);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Di sản thiên nhiên thế giới · Quảng Ninh', 92, 202);
  } else {
    // Trang 4: Cao nguyên Tây Nguyên (Box)
    const bg = ctx.createLinearGradient(0, 0, 0, 560);
    bg.addColorStop(0, '#7c2d12');
    bg.addColorStop(0.55, '#ea580c');
    bg.addColorStop(1, '#fbbf24');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 560);

    // Nha Rong silhouette + mountains
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(960, 430); ctx.lineTo(960, 560); ctx.lineTo(0, 560); ctx.fill();
    // Tall Nha Rong roof
    ctx.fillStyle = '#292524';
    ctx.beginPath(); ctx.moveTo(680, 435); ctx.lineTo(745, 190); ctx.lineTo(810, 435); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(720, 435, 50, 55);

    ctx.fillStyle = 'rgba(28, 25, 23, 0.78)';
    ctx.beginPath(); ctx.roundRect(56, 62, 570, 215, 22); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fcd34d';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRANG 4 · HIỆU ỨNG BOX (HỘP 3D)', 90, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Đại ngàn Tây Nguyên', 90, 170);
    ctx.fillStyle = '#fed7aa';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Vườn cà phê xanh ngát & Không gian Cồng Chiêng', 90, 224);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeConsoleBtnTexture(label, sub, bgHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 72);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(sub, 128, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const LESSON_BAI9_TRANSITIONS = {
  id: 'bai-9',
  shortTitle: 'Bài 9',
  fullTitle: 'Hiệu ứng chuyển trang',
  statusTitle: 'Bài 9 · Sân khấu Rạp Trình Chiếu 3D',
  statusBody: 'Bấm 1 trong 5 nút hiệu ứng trên bàn điều khiển 3D (Push, Flip, Shape, Box, Rèm 3D) để xem trang chiếu chuyển đổi sống động!',
  renderLeftHTML: () => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <div class="tab-bar" style="margin:0;">
        <button class="tab-btn active" data-tab="sgk">📖 Trang sách gốc (SGK)</button>
        <button class="tab-btn" data-tab="quiz">✨ Thực hành &amp; Đúng/Sai</button>
      </div>
      <span style="font-size:11px; font-weight:800; color:#b45309; background:#fef3c7; padding:3px 9px; border-radius:99px;">TRANG 39–41</span>
    </div>

    <div class="tab-panel" data-panel="sgk">
      <div style="display:flex; gap:6px; margin-bottom:8px;">
        <button class="tab-btn active" data-sgk-img="assets/pages/p41.png">Trang 39</button>
        <button class="tab-btn" data-sgk-img="assets/pages/p42.png">Trang 40</button>
        <button class="tab-btn" data-sgk-img="assets/pages/p43.png">Trang 41</button>
      </div>
      <img id="b9-sgk-img" src="assets/pages/p41.png" alt="SGK Tin học 4 Bài 9" style="width:100%; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.08);" />
    </div>

    <div class="tab-panel hidden" data-panel="quiz">
      <h2 class="page-h2" style="margin-top:4px;">Câu hỏi Đúng / Sai (SGK Tr. 40)</h2>
      <p class="page-lead" style="margin-bottom:10px;">Em hãy chọn <strong>Đúng</strong> hoặc <strong>Sai</strong> cho từng phát biểu dưới đây:</p>

      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px;">
          <div style="font-weight:700; font-size:13px; margin-bottom:6px;">a) Mỗi trang chiếu có thể có nhiều kiểu hiệu ứng chuyển trang.</div>
          <div style="display:flex; gap:8px;">
            <button class="quiz-opt" data-q="a" data-ok="0" style="flex:1; padding:6px;">Đúng</button>
            <button class="quiz-opt" data-q="a" data-ok="1" style="flex:1; padding:6px;">Sai</button>
          </div>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px;">
          <div style="font-weight:700; font-size:13px; margin-bottom:6px;">b) Trong một bài trình chiếu có thể có nhiều hiệu ứng chuyển trang khác nhau.</div>
          <div style="display:flex; gap:8px;">
            <button class="quiz-opt" data-q="b" data-ok="1" style="flex:1; padding:6px;">Đúng</button>
            <button class="quiz-opt" data-q="b" data-ok="0" style="flex:1; padding:6px;">Sai</button>
          </div>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px;">
          <div style="font-weight:700; font-size:13px; margin-bottom:6px;">c) Hiệu ứng chuyển trang giúp cho bài thuyết trình sinh động và hấp dẫn hơn.</div>
          <div style="display:flex; gap:8px;">
            <button class="quiz-opt" data-q="c" data-ok="1" style="flex:1; padding:6px;">Đúng</button>
            <button class="quiz-opt" data-q="c" data-ok="0" style="flex:1; padding:6px;">Sai</button>
          </div>
        </div>
      </div>
      <div id="b9-quiz-feedback" style="margin-top:10px; font-size:13px; font-weight:700; color:#0f766e;"></div>
    </div>
  `,
  bindLeftEvents: (el, ctx) => {
    el.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        ctx.sound.playClick();
        el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
        el.querySelectorAll('[data-panel]').forEach(p => p.classList.toggle('hidden', p.dataset.panel !== btn.dataset.tab));
      });
    });
    const sgkImg = el.querySelector('#b9-sgk-img');
    el.querySelectorAll('[data-sgk-img]').forEach(btn => {
      btn.addEventListener('click', () => {
        ctx.sound.playClick();
        el.querySelectorAll('[data-sgk-img]').forEach(b => b.classList.toggle('active', b === btn));
        if (sgkImg) sgkImg.src = btn.dataset.sgkImg;
      });
    });
    const fb = el.querySelector('#b9-quiz-feedback');
    el.querySelectorAll('[data-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.q;
        const ok = btn.dataset.ok === '1';
        el.querySelectorAll(`[data-q="${q}"]`).forEach(b => {
          b.style.background = '';
          b.style.color = '';
        });
        btn.style.background = ok ? '#10b981' : '#ef4444';
        btn.style.color = '#ffffff';
        if (ok) {
          ctx.sound.playClick();
          if (ctx.awardQuest) ctx.awardQuest('tin4-b9');
          fb.style.color = '#0f766e';
          fb.textContent = q === 'a'
            ? '✅ Chính xác! Mỗi trang chiếu chỉ dùng được 1 kiểu hiệu ứng chuyển trang duy nhất.'
            : '✅ Tuyệt vời! Em nắm rất chắc kiến thức Bài 9.';
        } else {
          fb.style.color = '#dc2626';
          fb.textContent = '❌ Chưa chính xác, em xem lại mục Lưu ý ở Trang 40 nhé!';
        }
      });
    });
  },
  buildModel: (stage, ctx) => {
    const root = new THREE.Group();
    stage.modelGroup.add(root);

    // 1. Luxurious Walnut & Brushed-Gold Cinema Stage Plinth
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.48, metalness: 0.08 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.82, roughness: 0.22 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85, metalness: 0.04 });

    const stageBase = new THREE.Mesh(new RoundedBoxGeometry(2.86, 0.14, 3.55, 3, 0.04), walnutMat);
    stageBase.position.set(0, 0.07, 0.05);
    stageBase.castShadow = true;
    stageBase.receiveShadow = true;
    root.add(stageBase);

    const stageDeck = new THREE.Mesh(new RoundedBoxGeometry(2.68, 0.06, 2.35, 2, 0.02), slateMat);
    stageDeck.position.set(0, 0.16, -0.35);
    stageDeck.receiveShadow = true;
    root.add(stageDeck);

    // Warm recessed stage footlights along front edge of deck
    const footLightMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = -3; i <= 3; i++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), footLightMat);
      lamp.position.set(i * 0.34, 0.195, 0.78);
      root.add(lamp);
    }

    // 2. Cinema Screen Frame + Brass Marquee Header
    const screenCenter = new THREE.Vector3(0, 1.08, -0.78);
    const frameGroup = new THREE.Group();
    frameGroup.position.copy(screenCenter);
    root.add(frameGroup);

    const outerFrame = new THREE.Mesh(new RoundedBoxGeometry(2.38, 1.48, 0.14, 3, 0.03), slateMat);
    outerFrame.castShadow = true;
    frameGroup.add(outerFrame);

    // Brass top & bottom trim bars
    const topTrim = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.08, 0.18, 2, 0.02), brassMat);
    topTrim.position.y = 0.75;
    const botTrim = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.07, 0.18, 2, 0.02), brassMat);
    botTrim.position.y = -0.75;
    frameGroup.add(topTrim, botTrim);

    // Two brass support pillars
    [-0.95, 0.95].forEach(px => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.48, 14), brassMat);
      pillar.position.set(px, -0.82, 0);
      pillar.castShadow = true;
      frameGroup.add(pillar);
    });

    // Marquee Header Sign
    const mqCan = document.createElement('canvas');
    mqCan.width = 512; mqCan.height = 76;
    const mqCtx = mqCan.getContext('2d');
    mqCtx.fillStyle = '#0f172a';
    mqCtx.fillRect(0, 0, 512, 76);
    mqCtx.fillStyle = '#fbbf24';
    mqCtx.font = '900 28px "Be Vietnam Pro", sans-serif';
    mqCtx.textAlign = 'center';
    mqCtx.fillText('★ POWERPOINT · TRANSITIONS 3D ★', 256, 48);
    const mqTex = new THREE.CanvasTexture(mqCan);
    mqTex.colorSpace = THREE.SRGBColorSpace;
    const marquee = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.25), new THREE.MeshBasicMaterial({ map: mqTex }));
    marquee.position.set(0, 0.91, 0.04);
    const mqBack = new THREE.Mesh(new RoundedBoxGeometry(1.82, 0.29, 0.07, 2, 0.02), brassMat);
    mqBack.position.set(0, 0.91, 0);
    frameGroup.add(mqBack, marquee);

    // 3. Pleated Red Velvet Theater Curtains (left & right!)
    const makeCurtain = (side) => {
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.38, 12), velvetMat);
        pleat.position.set(i * 0.085 * side, 0, Math.sin(i * 1.4) * 0.02);
        pleat.castShadow = true;
        g.add(pleat);
      }
      return g;
    };
    const leftCurtain = makeCurtain(1);
    leftCurtain.position.set(-1.12, 0, 0.13);
    const rightCurtain = makeCurtain(-1);
    rightCurtain.position.set(1.12, 0, 0.13);
    frameGroup.add(leftCurtain, rightCurtain);

    // 4. Scenic Slide Textures & 3D Transition Display Surfaces
    const slideTextures = [0, 1, 2, 3].map(i => createScenicSlideTexture(i));
    let currentSlide = 0;
    let isAnimating = false;

    // Main static screen surface
    const screenMat = new THREE.MeshBasicMaterial({ map: slideTextures[0] });
    const mainScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.25), screenMat);
    mainScreen.position.set(0, 0, 0.076);
    frameGroup.add(mainScreen);

    // Secondary animated overlay slide (for Push, Flip, Shape!)
    const overlayMat = new THREE.MeshBasicMaterial({ map: slideTextures[1], transparent: true, opacity: 1 });
    const overlaySlide = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.25), overlayMat);
    overlaySlide.position.set(0, 0, 0.085);
    overlaySlide.visible = false;
    frameGroup.add(overlaySlide);

    // Double-sided 3D Flip Card (for Flip!)
    const flipGroup = new THREE.Group();
    flipGroup.visible = false;
    const flipFront = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.25), new THREE.MeshBasicMaterial({ map: slideTextures[0] }));
    flipFront.position.z = 0.025;
    const flipBack = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.25), new THREE.MeshBasicMaterial({ map: slideTextures[1] }));
    flipBack.rotation.y = Math.PI;
    flipBack.position.z = -0.025;
    const flipRim = new THREE.Mesh(new RoundedBoxGeometry(2.20, 1.31, 0.04, 2, 0.015), brassMat);
    flipGroup.add(flipRim, flipFront, flipBack);
    frameGroup.add(flipGroup);

    // True 3D Box Cube (for Box transition — 4 scenic slides on 4 vertical faces!)
    const boxCubeMat = [
      new THREE.MeshBasicMaterial({ map: slideTextures[1] }), // +X
      new THREE.MeshBasicMaterial({ map: slideTextures[3] }), // -X
      brassMat,                                               // +Y
      brassMat,                                               // -Y
      new THREE.MeshBasicMaterial({ map: slideTextures[0] }), // +Z
      new THREE.MeshBasicMaterial({ map: slideTextures[2] })  // -Z
    ];
    const boxCube = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.15, 1.52), boxCubeMat);
    boxCube.position.set(0, 0, 0.42);
    boxCube.visible = false;
    frameGroup.add(boxCube);

    // Glowing Shape Ring (for Shape transition!)
    const shapeRingMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const shapeRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.54, 4), shapeRingMat);
    shapeRing.position.set(0, 0, 0.11);
    shapeRing.visible = false;
    frameGroup.add(shapeRing);

    // 5. Detailed Retro-Modern 3D Cinema Projector + Volumetric Light Beam!
    const projGroup = new THREE.Group();
    projGroup.position.set(-0.88, 0.36, 0.42);
    projGroup.rotation.y = 0.46;
    root.add(projGroup);

    const projBody = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.28, 0.32, 3, 0.04), slateMat);
    projBody.castShadow = true;
    const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 18), brassMat);
    projLens.rotation.x = Math.PI / 2;
    projLens.position.set(0, 0.02, -0.20);
    const lensGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.065, 16),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    lensGlow.rotation.y = Math.PI;
    lensGlow.position.set(0, 0.02, -0.282);
    const projStand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 0.22, 12), brassMat);
    projStand.position.y = -0.18;

    // Twin spinning film reels on top of projector
    const reel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), brassMat);
    reel1.rotation.z = Math.PI / 2;
    reel1.position.set(0, 0.22, -0.09);
    const reel2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), brassMat);
    reel2.rotation.z = Math.PI / 2;
    reel2.position.set(0, 0.22, 0.11);
    projGroup.add(projBody, projLens, lensGlow, projStand, reel1, reel2);

    // Soft Volumetric Projection Light Cone
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.55, 24, 1, true), beamMat);
    beam.position.set(-0.38, 0.78, -0.18);
    beam.rotation.set(Math.PI * 0.42, 0, -0.58);
    root.add(beam);

    // 6. Execute True 3D Transitions!
    const playTransition = (type, targetSlideIdx = null) => {
      if (isAnimating) return;
      isAnimating = true;
      const nextSlide = targetSlideIdx !== null ? targetSlideIdx : (currentSlide + 1) % slideTextures.length;
      ctx.sound.playFlip();

      const names = {
        push: 'Push (Đẩy trang lên)',
        flip: 'Flip (Lật xoay 3D 180°)',
        shape: 'Shape (Mở khung tỏa hình)',
        box: 'Box (Xoay khối lập phương 3D)',
        curtains: 'Rèm 3D (Kéo rèm sân khấu)'
      };
      ctx.setStatus(`Bài 9 · Đang chiếu hiệu ứng ${names[type]}`, `Chuyển sang Trang ${nextSlide + 1}/4 trong bài "Cảnh đẹp quê hương".`);

      // Subtle beam color tint
      const beamColors = [0xfde68a, 0xe9d5ff, 0x7dd3fc, 0xfdba74];
      beamMat.color.setHex(beamColors[nextSlide]);

      if (type === 'push') {
        overlayMat.map = slideTextures[nextSlide];
        overlayMat.opacity = 1;
        overlaySlide.visible = true;
        overlaySlide.position.set(0, -1.25, 0.088);
        overlaySlide.scale.set(1, 0.05, 1);
        stage.tween(overlaySlide.position, { y: 0 }, 820, null, 'easeOutQuart');
        stage.tween(overlaySlide.scale, { y: 1 }, 820, () => {
          screenMat.map = slideTextures[nextSlide];
          screenMat.needsUpdate = true;
          overlaySlide.visible = false;
          currentSlide = nextSlide;
          isAnimating = false;
        }, 'easeOutQuart');
      } else if (type === 'flip') {
        flipFront.material.map = slideTextures[currentSlide];
        flipBack.material.map = slideTextures[nextSlide];
        flipFront.material.needsUpdate = true;
        flipBack.material.needsUpdate = true;
        flipGroup.visible = true;
        flipGroup.position.set(0, 0, 0.09);
        flipGroup.rotation.set(0, 0, 0);
        mainScreen.visible = false;

        stage.tween(flipGroup.position, { z: 0.42 }, 460, () => {
          stage.tween(flipGroup.position, { z: 0.09 }, 460, null, 'easeInOutQuint');
        }, 'easeOutQuart');
        stage.tween(flipGroup.rotation, { y: Math.PI }, 940, () => {
          screenMat.map = slideTextures[nextSlide];
          screenMat.needsUpdate = true;
          mainScreen.visible = true;
          flipGroup.visible = false;
          currentSlide = nextSlide;
          isAnimating = false;
        }, 'easeInOutQuint');
      } else if (type === 'shape') {
        overlayMat.map = slideTextures[nextSlide];
        overlayMat.opacity = 1;
        overlaySlide.visible = true;
        overlaySlide.position.set(0, 0, 0.092);
        overlaySlide.scale.set(0.02, 0.02, 1);

        shapeRing.visible = true;
        shapeRing.scale.set(0.05, 0.05, 1);
        shapeRing.rotation.z = 0;
        shapeRingMat.opacity = 0.95;

        stage.tween(shapeRing.scale, { x: 2.6, y: 2.6 }, 900, null, 'easeOutQuart');
        stage.tween(shapeRing.rotation, { z: Math.PI * 0.75 }, 900, null, 'easeOutQuart');
        stage.tween(shapeRingMat, { opacity: 0 }, 900, () => { shapeRing.visible = false; }, 'easeOutQuart');

        stage.tween(overlaySlide.scale, { x: 1, y: 1 }, 860, () => {
          screenMat.map = slideTextures[nextSlide];
          screenMat.needsUpdate = true;
          overlaySlide.visible = false;
          currentSlide = nextSlide;
          isAnimating = false;
        }, 'easeOutQuart');
      } else if (type === 'box') {
        boxCubeMat[4].map = slideTextures[currentSlide];
        boxCubeMat[0].map = slideTextures[nextSlide];
        boxCubeMat[4].needsUpdate = true;
        boxCubeMat[0].needsUpdate = true;
        boxCube.visible = true;
        boxCube.scale.set(0.75, 0.75, 0.75);
        boxCube.rotation.set(0, 0, 0);
        mainScreen.visible = false;

        stage.tween(boxCube.scale, { x: 1.05, y: 1.05, z: 1.05 }, 420, () => {
          stage.tween(boxCube.scale, { x: 0.88, y: 0.88, z: 0.88 }, 540, null, 'easeInOutQuint');
        }, 'easeOutQuart');
        stage.tween(boxCube.rotation, { y: -Math.PI / 2 }, 980, () => {
          screenMat.map = slideTextures[nextSlide];
          screenMat.needsUpdate = true;
          mainScreen.visible = true;
          boxCube.visible = false;
          currentSlide = nextSlide;
          isAnimating = false;
        }, 'easeInOutQuint');
      } else if (type === 'curtains') {
        // Close curtains across the screen, swap slide, then sweep dramatically open!
        stage.tween(leftCurtain.position, { x: -0.32 }, 520, () => {
          screenMat.map = slideTextures[nextSlide];
          screenMat.needsUpdate = true;
          currentSlide = nextSlide;
          setTimeout(() => {
            stage.tween(leftCurtain.position, { x: -1.12 }, 650, () => { isAnimating = false; }, 'easeOutQuart');
            stage.tween(rightCurtain.position, { x: 1.12 }, 650, null, 'easeOutQuart');
          }, 120);
        }, 'easeInOutQuint');
        stage.tween(rightCurtain.position, { x: 0.32 }, 520, null, 'easeInOutQuint');
      }
    };

    // 7. Interactive 5-Button 3D Transition Console on the Front of the Stage
    const consoleBase = new THREE.Mesh(new RoundedBoxGeometry(2.64, 0.16, 0.72, 3, 0.03), slateMat);
    consoleBase.position.set(0, 0.20, 1.30);
    consoleBase.castShadow = true;
    root.add(consoleBase);

    const btnSpecs = [
      { id: 'push',     label: 'Push',   sub: 'Trang 1', slide: 0, bg: '#1e3a8a', acc: '#60a5fa' },
      { id: 'flip',     label: 'Flip',   sub: 'Trang 2', slide: 1, bg: '#581c87', acc: '#c084fc' },
      { id: 'shape',    label: 'Shape',  sub: 'Trang 3', slide: 2, bg: '#0f766e', acc: '#2dd4bf' },
      { id: 'box',      label: 'Box',    sub: 'Trang 4', slide: 3, bg: '#9a3412', acc: '#fb923c' },
      { id: 'curtains', label: 'Rèm 3D', sub: 'Sân khấu', slide: null, bg: '#881337', acc: '#fb7185' }
    ];

    btnSpecs.forEach((sp, i) => {
      const bx = -1.0 + i * 0.50;
      const topTex = makeConsoleBtnTexture(sp.label, sp.sub, sp.bg, sp.acc);
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
      const topMat = new THREE.MeshBasicMaterial({ map: topTex });
      const btnMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.09, 0.50),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
      );
      btnMesh.position.set(bx, 0.31, 1.30);
      btnMesh.castShadow = true;
      root.add(btnMesh);

      stage.registerClick(btnMesh, () => {
        btnMesh.position.y = 0.28;
        stage.tween(btnMesh.position, { y: 0.31 }, 220);
        playTransition(sp.id, sp.slide);
      });
    });

    // Gentle projector reel spin & ambient light pulse
    stage.onUpdate((t) => {
      reel1.rotation.x = t * 1.8;
      reel2.rotation.x = t * 1.8;
      beamMat.opacity = 0.11 + Math.sin(t * 2.5) * 0.035;
    });

    // Bottom HUD Action Controls
    let autoTimer = null;
    ctx.setControls([
      {
        label: '▶ Trình chiếu đủ 4 trang SGK',
        primary: true,
        onClick: () => {
          if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
          const seq = [
            { type: 'push', slide: 0 },
            { type: 'flip', slide: 1 },
            { type: 'shape', slide: 2 },
            { type: 'box', slide: 3 }
          ];
          let step = 0;
          playTransition(seq[step].type, seq[step].slide);
          autoTimer = setInterval(() => {
            step++;
            if (step >= seq.length) { clearInterval(autoTimer); autoTimer = null; return; }
            playTransition(seq[step].type, seq[step].slide);
          }, 1550);
        }
      },
      { label: '⬆ Push', onClick: () => playTransition('push', 0) },
      { label: '🔄 Flip 3D', onClick: () => playTransition('flip', 1) },
      { label: '💠 Shape', onClick: () => playTransition('shape', 2) },
      { label: '📦 Box 3D', onClick: () => playTransition('box', 3) },
      { label: '🎭 Rèm 3D', onClick: () => playTransition('curtains', null) }
    ]);
  }
};

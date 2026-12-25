import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LESSON_BAI14_SCRATCH } from './lesson_bai14_scratch.js?v=61';
import { LESSON_BAI9_TRANSITIONS } from './lesson_bai9_transitions.js?v=61';

function makeLabelTexture(title, subtitle, bg = '#1e293b', accent = '#f59e0b') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 148);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 14, 148);
  ctx.fillStyle = accent;
  ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
  ctx.fillText(title, 30, 54);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText(subtitle, 30, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const LESSONS_TIN4 = [
  // ================= PAGE 0: MỤC LỤC 3D =================
  {
    id: 'muc-luc',
    shortTitle: 'Mục lục',
    fullTitle: 'Tin học 4 · Sống Động',
    statusTitle: 'Mục lục 3D đã sẵn sàng',
    statusBody: 'Chạm trực tiếp vào 1 trong 3 bệ mô hình 3D trên trang phải (hoặc danh sách bên trái) để mở bài học.',
    renderLeftHTML: (ctx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span class="page-kicker" style="margin:0;">KẾT NỐI TRI THỨC · TIN HỌC 4</span>
        <span style="font-size:11px; font-weight:800; color:#1f4e78; background:#dbeafe; padding:3px 9px; border-radius:99px;">SÁCH 3D TƯƠNG TÁC</span>
      </div>
      <h1 class="page-h1" style="margin-bottom:6px;">Mục lục Sách Sống Động</h1>
      <p class="page-lead" style="margin-bottom:14px;">Chọn một bài học bên dưới hoặc chạm trực tiếp vào 4 bệ mô hình 3D thu nhỏ ở trang phải để bắt đầu khám phá.</p>

      <div style="font-size:11px; font-weight:800; letter-spacing:0.1em; color:#64748b; margin:10px 0 6px;">HỌC KÌ 1 · MÁY TÍNH &amp; ỨNG DỤNG</div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <button class="quiz-opt" data-goto="1" style="display:flex; align-items:center; gap:12px; padding:10px 12px;">
          <span style="width:32px; height:32px; border-radius:9px; background:#2563eb; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">01</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong>Phần cứng &amp; Phần mềm máy tính</strong><span style="font-size:11px; color:#64748b;">Tr. 5–6</span></div>
            <div style="font-size:12px; color:#5b6475;">Mở nắp thân máy PC 3D xem CPU, RAM &amp; phần mềm chạy.</div>
          </div>
        </button>

        <button class="quiz-opt" data-goto="2" style="display:flex; align-items:center; gap:12px; padding:10px 12px;">
          <span style="width:32px; height:32px; border-radius:9px; background:#0f766e; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">02</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong>Ống kính &amp; Ứng dụng chụp ảnh</strong><span style="font-size:11px; color:#64748b;">Tr. 7</span></div>
            <div style="font-size:12px; color:#5b6475;">Thí nghiệm tháo/lắp phần cứng &amp; bật/tắt phần mềm chụp ảnh.</div>
          </div>
        </button>

        <button class="quiz-opt" data-goto="3" style="display:flex; align-items:center; gap:12px; padding:10px 12px;">
          <span style="width:32px; height:32px; border-radius:9px; background:#b45309; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">08</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong>Định dạng văn bản trên trang chiếu</strong><span style="font-size:11px; color:#64748b;">Tr. 34–35</span></div>
            <div style="font-size:12px; color:#5b6475;">Thực hành B, I, U, Màu chữ, Bullets trên máy chiếu 3D.</div>
          </div>
        </button>

        <button class="quiz-opt" data-goto="4" style="display:flex; align-items:center; gap:12px; padding:10px 12px; border:1.5px solid #9333ea; background:linear-gradient(135deg,#faf5ff,#f3e8ff);">
          <span style="width:32px; height:32px; border-radius:9px; background:#9333ea; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">09</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong style="color:#6b21a8;">✨ Hiệu ứng chuyển trang (MỚI)</strong><span style="font-size:11px; font-weight:700; color:#7e22ce;">Tr. 39–41</span></div>
            <div style="font-size:12px; color:#6b21a8;">Rạp chiếu 3D: Push, Flip, Shape, Box &amp; Rèm nhung đỏ 3D.</div>
          </div>
        </button>
      </div>

      <div style="font-size:11px; font-weight:800; letter-spacing:0.1em; color:#c2410c; margin:14px 0 6px;">HỌC KÌ 2 · LẬP TRÌNH TRỰC QUAN SCRATCH</div>
      <button class="quiz-opt" data-goto="5" style="display:flex; align-items:center; gap:12px; padding:11px 12px; border:1.5px solid #f97316; background:linear-gradient(135deg,#fff7ed,#ffedd5);">
        <span style="width:32px; height:32px; border-radius:9px; background:#f97316; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">14</span>
        <div style="flex:1;">
          <div style="display:flex; justify-content:space-between;"><strong style="color:#9a3412;">⭐ Khám phá lập trình Scratch 3D</strong><span style="font-size:11px; font-weight:700; color:#c2410c;">Tr. 63–64</span></div>
          <div style="font-size:12px; color:#9a3412;">Phòng Scratch 3.0 (18 khối lệnh) + Chú Mèo 3D vẽ hình &amp; âm thanh.</div>
        </div>
      </button>
    `,
    bindLeftEvents: (el, ctx) => {
      el.querySelectorAll('[data-goto]').forEach(btn => {
        btn.addEventListener('click', () => ctx.goToPage(Number(btn.dataset.goto)));
      });
    },
    buildModel: (stage, ctx) => {
      // Sleek Dark-Slate Museum Showcase Tray on the right page
      const tray = new THREE.Mesh(
        new RoundedBoxGeometry(2.88, 0.04, 3.65, 2, 0.015),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 })
      );
      tray.position.set(0, 0.02, 0.05);
      tray.receiveShadow = true;
      stage.modelGroup.add(tray);

      const pedestals = [
        { page: 1, x: -0.68, z: -0.82, color: 0x2563eb, hex: '#3b82f6', title: 'BÀI 1 · HK1', sub: 'Phần cứng & Mềm' },
        { page: 4, x:  0.68, z: -0.82, color: 0x9333ea, hex: '#c084fc', title: 'BÀI 9 · MỚI', sub: 'Hiệu ứng 3D' },
        { page: 3, x: -0.68, z:  0.92, color: 0xb45309, hex: '#f59e0b', title: 'BÀI 8 · HK1', sub: 'Trang chiếu 3D' },
        { page: 5, x:  0.68, z:  0.92, color: 0xf97316, hex: '#fb923c', title: 'BÀI 14 · HK2', sub: 'Lập trình Scratch' }
      ];

      // Build 4 genuine sculpted 3D miniature dioramas!
      const buildMini = (idx) => {
        const m = new THREE.Group();
        const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
        const silver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.3 });

        if (idx === 0) {
          // Mini Desktop PC (Monitor + Tower + Keyboard)
          const mon = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.38, 0.05, 2, 0.01), dark);
          mon.position.set(-0.1, 0.28, -0.05);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          scr.position.set(-0.1, 0.28, -0.02);
          const stand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.14), dark);
          stand.position.set(-0.1, 0.06, -0.05);
          const tower = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.44, 0.32, 2, 0.015), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
          tower.position.set(0.3, 0.22, -0.02);
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
          led.position.set(0.3, 0.32, 0.15);
          const kb = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.03, 0.16, 2, 0.008), dark);
          kb.position.set(-0.1, 0.02, 0.2);
          m.add(mon, scr, stand, tower, led, kb);
        } else if (idx === 1) {
          // Mini Camera + Tripod + Mini Tree
          const camBody = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.32, 0.18, 3, 0.03), dark);
          camBody.position.set(-0.12, 0.24, 0);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 18), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.7, roughness: 0.2 }));
          lens.rotation.x = Math.PI / 2;
          lens.position.set(-0.12, 0.24, 0.12);
          const flash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
          flash.position.set(-0.12, 0.42, 0);
          const tree = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 }));
          tree.position.set(0.3, 0.24, -0.05);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0x7c4a2d }));
          trunk.position.set(0.3, 0.06, -0.05);
          m.add(camBody, lens, flash, tree, trunk);
        } else if (idx === 2) {
          // Mini Presentation Screen & Projector
          const board = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.44, 0.04, 2, 0.01), dark);
          board.position.set(0, 0.3, -0.1);
          const slide = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.36), new THREE.MeshBasicMaterial({ color: 0xfffdf7 }));
          slide.position.set(0, 0.3, -0.078);
          const bar1 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.06), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
          bar1.position.set(-0.04, 0.4, -0.074);
          const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.04), new THREE.MeshBasicMaterial({ color: 0x2563eb }));
          bar2.position.set(-0.07, 0.3, -0.074);
          const proj = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.1, 0.2, 2, 0.02), silver);
          proj.position.set(0, 0.05, 0.22);
          m.add(board, slide, bar1, bar2, proj);
        } else {
          // Mini Scratch Cat + Green Flag + Colored Blocks
          const catMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), catMat);
          head.position.set(0.1, 0.34, 0);
          const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.12, 6, 12), catMat);
          body.position.set(0.1, 0.14, 0);
          const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 4), catMat);
          earL.position.set(0.02, 0.46, 0); earL.rotation.z = 0.3;
          const earR = earL.clone(); earR.position.x = 0.18; earR.rotation.z = -0.3;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), silver);
          pole.position.set(-0.24, 0.22, -0.06);
          const flag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
          flag.position.set(-0.16, 0.38, -0.06);
          const b1 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.06, 0.09, 2, 0.01), new THREE.MeshBasicMaterial({ color: 0x2563eb }));
          b1.position.set(-0.2, 0.05, 0.16);
          const b2 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.06, 0.09, 2, 0.01), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
          b2.position.set(-0.2, 0.12, 0.16);
          m.add(head, body, earL, earR, pole, flag, b1, b2);
        }
        m.traverse(o => { if (o.isMesh) o.castShadow = true; });
        return m;
      };

      const minis = [];
      pedestals.forEach((p, idx) => {
        const g = new THREE.Group();
        g.position.set(p.x, 0.04, p.z);

        const base = new THREE.Mesh(
          new RoundedBoxGeometry(1.24, 0.16, 1.56, 3, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.55 })
        );
        base.position.y = 0.08;
        base.castShadow = true;
        base.receiveShadow = true;
        g.add(base);

        // Glowing colored rim around top of pedestal
        const rim = new THREE.Mesh(
          new RoundedBoxGeometry(1.16, 0.03, 1.48, 2, 0.01),
          new THREE.MeshBasicMaterial({ color: p.color })
        );
        rim.position.y = 0.162;
        g.add(rim);

        // Crisp unlit nameplate at front of pedestal
        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(1.12, 0.34),
          new THREE.MeshBasicMaterial({ map: makeLabelTexture(p.title, p.sub, '#1e293b', p.hex) })
        );
        plaque.rotation.x = -Math.PI / 2;
        plaque.position.set(0, 0.182, 0.52);
        g.add(plaque);

        const mini = buildMini(idx);
        mini.position.set(0, 0.22, -0.14);
        g.add(mini);
        minis.push({ mesh: mini, baseY: 0.22, phase: idx * 1.3 });

        stage.registerClick(g, () => ctx.goToPage(p.page));
        stage.modelGroup.add(g);
      });

      stage.onUpdate((t) => {
        minis.forEach((it) => {
          it.mesh.rotation.y = Math.sin(t * 0.9 + it.phase) * 0.45;
          it.mesh.position.y = it.baseY + Math.sin(t * 2.1 + it.phase) * 0.03;
        });
      });

      ctx.setControls([]);
    }
  },

  // ================= PAGE 1: BÀI 1 - PHẦN CỨNG & PHẦN MỀM =================
  {
    id: 'bai-1',
    shortTitle: 'Bài 1',
    fullTitle: 'Phần cứng & Phần mềm',
    statusTitle: 'Bài 1 · Bấm nút để khám phá bên trong máy tính',
    statusBody: 'Thử bấm "Mở nắp Thân máy" để nhìn thấy CPU, RAM và quạt tản nhiệt hoạt động khi chạy phần mềm.',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang sách gốc (SGK)</button>
          <button class="fmt-btn" data-tab="quiz">✏️ Tóm tắt &amp; Bài tập</button>
        </div>
        <button class="fmt-btn" id="btn-audio-b1" data-audio="assets/audio/v1_intro.mp3">🔊 Nghe giảng</button>
      </div>

      <div id="tab-sgk-b1">
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <button class="fmt-btn active" data-img="assets/pages/p5.png">Trang 5</button>
          <button class="fmt-btn" data-img="assets/pages/p6.png">Trang 6</button>
        </div>
        <img id="sgk-img-b1" src="assets/pages/p5.png" alt="SGK Tin học 4 trang 5"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25); box-shadow:0 4px 12px rgba(0,0,0,0.08);" />
      </div>

      <div id="tab-quiz-b1" class="hidden">
        <div class="page-kicker">Chủ đề 1 · Trang 5–6 SGK Tin học 4</div>
        <h1 class="page-h1">Phần cứng và Phần mềm máy tính</h1>
        <p class="page-lead">Vì sao điện thoại của Bố dịch được tiếng Anh sang tiếng Việt, còn máy của Mẹ lại chưa làm được?</p>

        <h2 class="page-h2">1. Phần cứng (Hardware)</h2>
        <p style="font-size:14px;">Là những bộ phận có hình dạng cụ thể, ta có thể <strong>nhìn thấy và sờ nắm được</strong> như: màn hình, thân máy (CPU, RAM), bàn phím, chuột, loa...</p>

        <h2 class="page-h2">2. Phần mềm (Software)</h2>
        <p style="font-size:14px;">Là các chương trình chạy bên trong máy tính, <strong>không thể sờ nắm trực tiếp</strong> nhưng giúp điều khiển phần cứng làm việc (ví dụ: Google Dịch, Word, PowerPoint).</p>

        <div class="quiz-box" id="quiz-b1">
          <div class="quiz-title">Dự đoán trước khi xem mô hình 3D</div>
          <div style="font-size:13.5px; font-weight:600; margin-bottom:6px;">
            Bộ phận nào dưới đây thuộc <strong>Phần mềm</strong>?
          </div>
          <button class="quiz-opt" data-ans="wrong">A. Chuột máy tính và Bàn phím</button>
          <button class="quiz-opt" data-ans="correct">B. Ứng dụng dịch ngôn ngữ trên màn hình</button>
          <button class="quiz-opt" data-ans="wrong">C. Quạt tản nhiệt và Thanh RAM bên trong thân máy</button>
          <div class="quiz-feedback hidden" id="fb-b1"></div>
        </div>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      const tabSgk = el.querySelector('#tab-sgk-b1');
      const tabQuiz = el.querySelector('#tab-quiz-b1');
      el.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const isSgk = btn.dataset.tab === 'sgk';
          tabSgk.classList.toggle('hidden', !isSgk);
          tabQuiz.classList.toggle('hidden', isSgk);
          ctx.sound.playClick();
        });
      });
      const imgEl = el.querySelector('#sgk-img-b1');
      el.querySelectorAll('[data-img]').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('[data-img]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          imgEl.src = btn.dataset.img;
          ctx.sound.playClick();
        });
      });
      const audioBtn = el.querySelector('#btn-audio-b1');
      audioBtn.addEventListener('click', () => ctx.playAudio(audioBtn.dataset.audio, audioBtn));

      const fb = el.querySelector('#fb-b1');
      el.querySelectorAll('#quiz-b1 .quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('#quiz-b1 .quiz-opt').forEach(b => b.classList.remove('correct', 'wrong'));
          const ok = btn.dataset.ans === 'correct';
          btn.classList.add(ok ? 'correct' : 'wrong');
          fb.classList.remove('hidden');
          if (ok && ctx.awardQuest) ctx.awardQuest('tin4-b1');
          fb.innerHTML = ok
            ? '✅ <strong>Chính xác!</strong> Ứng dụng dịch là phần mềm chạy trên màn hình; chuột, bàn phím, CPU, RAM đều là phần cứng.'
            : '❌ Chưa đúng rồi! Những thứ sờ nắm được như chuột, bàn phím, thanh RAM là phần cứng. Hãy thử chọn lại nhé.';
          ctx.sound.playShutter(ok);
        });
      });
    },
    buildModel: (stage, ctx) => {
      let sideOpen = false;
      let softwareOn = false;
      let highlightMode = false;

      // Monitor
      const monitorGroup = new THREE.Group();
      monitorGroup.position.set(-0.35, 0, -0.5);
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.08, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
      );
      stand.position.y = 0.04;
      const neck = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.4, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x475569 })
      );
      neck.position.set(0, 0.24, -0.1);
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 1.0, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      frame.position.set(0, 0.85, 0);
      frame.castShadow = true;

      // Screen canvas
      const scrCanvas = document.createElement('canvas');
      scrCanvas.width = 512; scrCanvas.height = 320;
      const sctx = scrCanvas.getContext('2d');
      const scrTex = new THREE.CanvasTexture(scrCanvas);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 0.86),
        new THREE.MeshBasicMaterial({ map: scrTex })
      );
      screen.position.set(0, 0.85, 0.055);
      monitorGroup.add(stand, neck, frame, screen);
      stage.modelGroup.add(monitorGroup);

      const drawScreen = (t = 0) => {
        sctx.fillStyle = softwareOn ? '#0f172a' : '#1e293b';
        sctx.fillRect(0, 0, 512, 320);
        if (!softwareOn) {
          sctx.fillStyle = '#94a3b8';
          sctx.font = 'bold 26px sans-serif';
          sctx.fillText('Màn hình đang chờ...', 125, 155);
          sctx.font = '18px sans-serif';
          sctx.fillText('Bấm "Chạy Phần mềm" ở dưới', 120, 195);
        } else {
          sctx.fillStyle = '#1e40af';
          sctx.fillRect(24, 24, 464, 52);
          sctx.fillStyle = '#ffffff';
          sctx.font = 'bold 24px sans-serif';
          sctx.fillText('PHẦN MỀM DỊCH ANH → VIỆT', 42, 58);

          sctx.fillStyle = '#1e293b';
          sctx.fillRect(24, 96, 220, 180);
          sctx.fillRect(268, 96, 220, 180);

          sctx.fillStyle = '#93c5fd';
          sctx.font = 'bold 22px sans-serif';
          sctx.fillText('English:', 42, 134);
          sctx.fillStyle = '#fff';
          sctx.fillText('"Hello Computer!"', 42, 178);

          sctx.fillStyle = '#6ee7b7';
          sctx.fillText('Tiếng Việt:', 286, 134);
          sctx.fillStyle = '#fde68a';
          sctx.fillText('"Xin chào Máy tính!"', 286, 178);

          // animated progress bar
          const w = ((Math.sin(t * 2.5) + 1) * 0.5) * 440;
          sctx.fillStyle = '#38bdf8';
          sctx.fillRect(36, 290, w, 10);
        }
        scrTex.needsUpdate = true;
      };
      drawScreen(0);

      // PC Tower
      const towerGroup = new THREE.Group();
      towerGroup.position.set(0.95, 0, -0.35);
      const chassisMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.3, 1.15), chassisMat);
      chassis.position.y = 0.65;
      chassis.castShadow = true;
      towerGroup.add(chassis);

      // Removable Left Side Panel
      const sidePanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 1.24, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35 })
      );
      sidePanel.position.set(-0.34, 0.65, 0);
      sidePanel.castShadow = true;
      towerGroup.add(sidePanel);

      // Internals inside tower (Motherboard, CPU, Fan, RAM)
      const mobo = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.9, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
      );
      mobo.position.set(-0.15, 0.65, 0);
      towerGroup.add(mobo);

      const cpu = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.25, 0.25),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 })
      );
      cpu.position.set(-0.22, 0.78, 0.05);
      towerGroup.add(cpu);

      const fan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.04, 6),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
      );
      fan.rotation.z = Math.PI / 2;
      fan.position.set(-0.26, 0.78, 0.05);
      towerGroup.add(fan);

      const ram1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.35, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.3 })
      );
      ram1.position.set(-0.2, 0.72, -0.22);
      const ram2 = ram1.clone();
      ram2.position.z = -0.32;
      towerGroup.add(ram1, ram2);

      stage.modelGroup.add(towerGroup);

      // Keyboard & Mouse
      const kb = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.06, 0.48),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
      );
      kb.position.set(-0.35, 0.03, 0.75);
      kb.castShadow = true;
      const mouse = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.1, 0.14, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
      );
      mouse.rotation.x = Math.PI / 2;
      mouse.position.set(0.65, 0.07, 0.78);
      mouse.castShadow = true;
      stage.modelGroup.add(kb, mouse);

      stage.onUpdate((t) => {
        fan.rotation.x += softwareOn ? 0.25 : 0.05;
        if (softwareOn) drawScreen(t);
      });

      const refreshControls = () => {
        ctx.setControls([
          {
            label: sideOpen ? '🔒 Đóng nắp Thân máy' : '🔓 Mở nắp Thân máy',
            primary: !sideOpen,
            active: sideOpen,
            onClick: () => {
              sideOpen = !sideOpen;
              stage.tween(sidePanel.position, {
                x: sideOpen ? -0.78 : -0.34,
                z: sideOpen ? -1.05 : 0
              }, 500);
              stage.tween(sidePanel.rotation, { y: sideOpen ? -0.85 : 0 }, 500);
              ctx.setStatus(
                sideOpen ? 'Đã mở nắp Thân máy!' : 'Đã đóng nắp Thân máy',
                sideOpen ? 'Bên trong có Bo mạch chủ (xanh), CPU (vàng), Quạt tản nhiệt và 2 thanh RAM — tất cả đều là Phần cứng.' : 'Bấm lại để mở nắp xem linh kiện bên trong.'
              );
              refreshControls();
            }
          },
          {
            label: softwareOn ? '⏹️ Tắt Phần mềm' : '▶️ Chạy Phần mềm Dịch',
            active: softwareOn,
            onClick: () => {
              softwareOn = !softwareOn;
              drawScreen(0);
              ctx.setStatus(
                softwareOn ? 'Phần mềm đang chạy!' : 'Đã tắt phần mềm',
                softwareOn ? 'Màn hình hiển thị ứng dụng dịch Anh → Việt và quạt CPU quay nhanh hơn để xử lý dữ liệu.' : 'Màn hình chuyển về trạng thái chờ.'
              );
              refreshControls();
            }
          },
          {
            label: highlightMode ? '✨ Tắt đánh dấu' : '🏷️ Phân loại Cứng / Mềm',
            active: highlightMode,
            onClick: () => {
              highlightMode = !highlightMode;
              const emissiveCol = highlightMode ? 0xd97706 : 0x000000;
              [chassisMat, kb.material, mouse.material].forEach(m => {
                m.emissive.setHex(emissiveCol);
                m.emissiveIntensity = highlightMode ? 0.35 : 0;
              });
              ctx.setStatus(
                highlightMode ? 'Đang tô sáng Phần cứng (màu cam)' : 'Chế độ hiển thị bình thường',
                highlightMode ? 'Thân máy, bàn phím, chuột, màn hình là Phần cứng; chương trình hiển thị bên trong là Phần mềm.' : ''
              );
              refreshControls();
            }
          }
        ]);
      };
      refreshControls();
    }
  },

  // ================= PAGE 2: BÀI 2 - ỐNG KÍNH & APP CHỤP ẢNH =================
  {
    id: 'bai-2',
    shortTitle: 'Bài 2',
    fullTitle: 'Ống kính & App Chụp ảnh',
    statusTitle: 'Bài 2 · Thí nghiệm chụp ảnh 3D',
    statusBody: 'Thử tháo Ống kính hoặc tắt Ứng dụng Camera rồi bấm "Chụp ảnh!" để xem điều gì xảy ra.',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang sách gốc (SGK)</button>
          <button class="fmt-btn" data-tab="quiz">✏️ Tóm tắt &amp; Bài tập</button>
        </div>
        <button class="fmt-btn" id="btn-audio-b2" data-audio="assets/audio/v3_relation.mp3">🔊 Nghe giảng</button>
      </div>

      <div id="tab-sgk-b2">
        <img src="assets/pages/p7.png" alt="SGK Tin học 4 trang 7"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25); box-shadow:0 4px 12px rgba(0,0,0,0.08);" />
      </div>

      <div id="tab-quiz-b2" class="hidden">
        <div class="page-kicker">Chủ đề 1 · Trang 7 SGK Tin học 4</div>
        <h1 class="page-h1">Phần cứng &amp; Phần mềm phối hợp</h1>
        <p class="page-lead">Muốn chụp một bức ảnh trên điện thoại, chỉ có ống kính thôi đã đủ chưa?</p>

        <h2 class="page-h2">Thí nghiệm: Chụp ảnh cây thông</h2>
        <ul class="page-list">
          <li><strong>Ống kính Camera (Phần cứng):</strong> Thu nhận ánh sáng và hình ảnh thật từ bên ngoài.</li>
          <li><strong>Ứng dụng Chụp ảnh (Phần mềm):</strong> Điều khiển ống kính, xử lý tín hiệu và lưu thành tệp ảnh.</li>
        </ul>
        <p style="font-size:14px; background:#fef3c7; padding:10px 12px; border-radius:8px;">
          💡 <strong>Kết luận:</strong> Phần cứng và phần mềm luôn phải <strong>phối hợp đồng bộ</strong> với nhau thì máy tính/điện thoại mới hoạt động được.
        </p>

        <div class="quiz-box" id="quiz-b2">
          <div class="quiz-title">Kiểm tra nhanh (Đúng / Sai)</div>
          <div style="font-size:13.5px; margin-bottom:8px;">
            Nếu điện thoại bị hỏng (hoặc che kín) ống kính camera, ta vẫn mở Ứng dụng Chụp ảnh để chụp ảnh rõ nét được.
          </div>
          <div style="display:flex; gap:8px;">
            <button class="quiz-opt" data-ans="wrong" style="text-align:center;">Đúng</button>
            <button class="quiz-opt" data-ans="correct" style="text-align:center;">Sai</button>
          </div>
          <div class="quiz-feedback hidden" id="fb-b2"></div>
        </div>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      const tabSgk = el.querySelector('#tab-sgk-b2');
      const tabQuiz = el.querySelector('#tab-quiz-b2');
      el.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const isSgk = btn.dataset.tab === 'sgk';
          tabSgk.classList.toggle('hidden', !isSgk);
          tabQuiz.classList.toggle('hidden', isSgk);
          ctx.sound.playClick();
        });
      });
      const audioBtn = el.querySelector('#btn-audio-b2');
      audioBtn.addEventListener('click', () => ctx.playAudio(audioBtn.dataset.audio, audioBtn));

      const fb = el.querySelector('#fb-b2');
      el.querySelectorAll('#quiz-b2 .quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('#quiz-b2 .quiz-opt').forEach(b => b.classList.remove('correct', 'wrong'));
          const ok = btn.dataset.ans === 'correct';
          btn.classList.add(ok ? 'correct' : 'wrong');
          fb.classList.remove('hidden');
          if (ok && ctx.awardQuest) ctx.awardQuest('tin4-b2');
          fb.innerHTML = ok
            ? '✅ <strong>Chính xác!</strong> Thiếu phần cứng (ống kính), phần mềm không có dữ liệu hình ảnh để chụp.'
            : '❌ Sai rồi! Không có ống kính (phần cứng), ứng dụng (phần mềm) chỉ hiện màn hình đen/lỗi.';
          ctx.sound.playShutter(ok);
        });
      });
    },
    buildModel: (stage, ctx) => {
      let lensAttached = true;
      let appRunning = true;
      let photoTaken = false;

      // Mini Subject (Tree + Star on right-back)
      const subject = new THREE.Group();
      subject.position.set(0.75, 0, -1.05);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.45, 10),
        new THREE.MeshStandardMaterial({ color: 0x7c4a2d })
      );
      trunk.position.y = 0.225;
      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 0.9, 12),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
      );
      leaves.position.y = 0.78;
      leaves.castShadow = true;
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4 })
      );
      star.position.y = 1.32;
      subject.add(trunk, leaves, star);
      stage.modelGroup.add(subject);

      // Smartphone on stand
      const phoneGroup = new THREE.Group();
      phoneGroup.position.set(-0.55, 0.75, 0.45);
      phoneGroup.rotation.y = 0.42;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.35, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
      );
      body.castShadow = true;
      phoneGroup.add(body);

      const tripod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.28, 0.75, 12),
        new THREE.MeshStandardMaterial({ color: 0x475569 })
      );
      tripod.position.set(0, -0.38, 0);
      phoneGroup.add(tripod);

      // Detachable Lens module
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.14, 20),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.7, roughness: 0.2 })
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 0.42, -0.09);
      phoneGroup.add(lens);

      // Phone Screen Canvas
      const pCan = document.createElement('canvas');
      pCan.width = 256; pCan.height = 440;
      const pctx = pCan.getContext('2d');
      const pTex = new THREE.CanvasTexture(pCan);
      const pScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 1.2),
        new THREE.MeshBasicMaterial({ map: pTex })
      );
      pScreen.position.z = 0.045;
      phoneGroup.add(pScreen);
      stage.modelGroup.add(phoneGroup);

      // Captured Polaroid photo card (hidden until taken)
      const picCan = document.createElement('canvas');
      picCan.width = 256; picCan.height = 310;
      const p2 = picCan.getContext('2d');
      p2.fillStyle = '#ffffff';
      p2.fillRect(0, 0, 256, 310);
      p2.fillStyle = '#bae6fd';
      p2.fillRect(18, 18, 220, 220);
      p2.fillStyle = '#7c4a2d';
      p2.fillRect(118, 185, 20, 45);
      p2.fillStyle = '#16a34a';
      p2.beginPath(); p2.moveTo(128, 65); p2.lineTo(72, 190); p2.lineTo(184, 190); p2.closePath(); p2.fill();
      p2.fillStyle = '#facc15';
      p2.beginPath(); p2.arc(128, 52, 12, 0, Math.PI * 2); p2.fill();
      p2.fillStyle = '#334155';
      p2.font = 'bold 18px sans-serif';
      p2.fillText('Ảnh đã chụp!', 68, 278);
      const picTex = new THREE.CanvasTexture(picCan);

      const photoMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.88, 0.03),
        [
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }),
          new THREE.MeshBasicMaterial({ map: picTex }),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })
        ]
      );
      photoMesh.position.set(0.65, 0.03, 0.9);
      photoMesh.rotation.x = -Math.PI / 2;
      photoMesh.rotation.z = -0.15;
      photoMesh.visible = false;
      stage.modelGroup.add(photoMesh);

      const drawPhone = () => {
        pctx.fillStyle = '#0f172a';
        pctx.fillRect(0, 0, 256, 440);
        if (!appRunning) {
          pctx.fillStyle = '#334155';
          pctx.fillRect(16, 40, 224, 360);
          pctx.fillStyle = '#fff';
          pctx.font = 'bold 20px sans-serif';
          pctx.fillText('Màn hình chính', 48, 120);
          pctx.fillStyle = '#94a3b8';
          pctx.font = '16px sans-serif';
          pctx.fillText('App Camera đang TẮT', 44, 165);
        } else if (!lensAttached) {
          pctx.fillStyle = '#450a0a';
          pctx.fillRect(16, 40, 224, 300);
          pctx.fillStyle = '#fca5a5';
          pctx.font = 'bold 20px sans-serif';
          pctx.fillText('LỖI PHẦN CỨNG!', 46, 175);
          pctx.font = '16px sans-serif';
          pctx.fillText('Không tìm thấy Ống kính', 34, 215);
        } else {
          // Live viewfinder showing green tree
          pctx.fillStyle = '#bae6fd';
          pctx.fillRect(16, 40, 224, 300);
          pctx.fillStyle = '#7c4a2d';
          pctx.fillRect(118, 250, 20, 60);
          pctx.fillStyle = '#16a34a';
          pctx.beginPath();
          pctx.moveTo(128, 100);
          pctx.lineTo(68, 255);
          pctx.lineTo(188, 255);
          pctx.closePath();
          pctx.fill();
          pctx.fillStyle = '#facc15';
          pctx.beginPath();
          pctx.arc(128, 86, 12, 0, Math.PI * 2);
          pctx.fill();
          // shutter circle
          pctx.fillStyle = '#ffffff';
          pctx.beginPath();
          pctx.arc(128, 385, 24, 0, Math.PI * 2);
          pctx.fill();
        }
        pTex.needsUpdate = true;
      };
      drawPhone();

      stage.onUpdate((t) => {
        star.rotation.y = t * 1.5;
      });

      const refreshControls = () => {
        ctx.setControls([
          {
            label: lensAttached ? '🔧 Tháo Ống kính (Phần cứng)' : '🔧 Gắn Ống kính (Phần cứng)',
            active: !lensAttached,
            onClick: () => {
              lensAttached = !lensAttached;
              stage.tween(lens.position, { z: lensAttached ? -0.09 : -0.65 }, 400);
              drawPhone();
              ctx.setStatus(
                lensAttached ? 'Đã gắn Ống kính Camera' : 'Đã tháo Ống kính Camera!',
                lensAttached ? 'Phần cứng thu hình đã sẵn sàng.' : 'Khi thiếu ống kính (Phần cứng), app Camera báo lỗi không thu được hình.'
              );
              refreshControls();
            }
          },
          {
            label: appRunning ? '📱 Tắt App Chụp ảnh' : '📱 Mở App Chụp ảnh (Phần mềm)',
            active: !appRunning,
            onClick: () => {
              appRunning = !appRunning;
              drawPhone();
              ctx.setStatus(
                appRunning ? 'Đã mở App Chụp ảnh' : 'Đã tắt App Chụp ảnh',
                appRunning ? 'Phần mềm Camera đang hoạt động.' : 'Dù vẫn có ống kính, không có phần mềm thì không thể bấm chụp!'
              );
              refreshControls();
            }
          },
          {
            label: '📸 Chụp ảnh ngay!',
            primary: true,
            onClick: () => {
              const ok = lensAttached && appRunning;
              ctx.sound.playShutter(ok);
              if (ok) {
                photoTaken = true;
                photoMesh.visible = true;
                ctx.setStatus('📸 Tách! Chụp ảnh thành công!', 'Cả Ống kính (Phần cứng) và App Camera (Phần mềm) đều hoạt động nên ảnh đã được lưu xuống bàn!');
                if (ctx.awardQuest) ctx.awardQuest('tin4-b2');
              } else {
                ctx.setStatus(
                  '⚠️ Không thể chụp ảnh!',
                  !lensAttached ? 'Thiếu Ống kính (Phần cứng)!' : 'Bạn chưa mở App Chụp ảnh (Phần mềm)!'
                );
              }
            }
          }
        ]);
      };
      refreshControls();
    }
  },

  // ================= PAGE 3: BÀI 8 - ĐỊNH DẠNG VĂN BẢN TRÊN TRANG CHIẾU =================
  {
    id: 'bai-8',
    shortTitle: 'Bài 8',
    fullTitle: 'Định dạng Trang chiếu',
    statusTitle: 'Bài 8 · Máy chiếu PowerPoint 3D trực tiếp',
    statusBody: 'Bấm các nút B, I, U, Màu chữ hoặc Bullets ở trang trái (hoặc bên dưới) để thấy màn chiếu 3D thay đổi ngay lập tức.',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang sách gốc (SGK)</button>
          <button class="fmt-btn" data-tab="tool">✏️ Thực hành định dạng</button>
        </div>
        <button class="fmt-btn" id="btn-audio-b8" data-audio="assets/audio/b8_s1.mp3">🔊 Nghe giảng</button>
      </div>

      <div id="tab-sgk-b8">
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <button class="fmt-btn active" data-img="assets/pages/p34.png">Trang 34</button>
          <button class="fmt-btn" data-img="assets/pages/p35.png">Trang 35</button>
        </div>
        <img id="sgk-img-b8" src="assets/pages/p34.png" alt="SGK Tin học 4 trang 34"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25); box-shadow:0 4px 12px rgba(0,0,0,0.08);" />
      </div>

      <div id="tab-tool-b8" class="hidden">
        <div class="page-kicker">Chủ đề 5 · Trang 34–35 SGK Tin học 4</div>
        <h1 class="page-h1">Định dạng văn bản trên trang chiếu</h1>
        <p class="page-lead">Trang chiếu của bạn An viết chữ đều tăm tắp một màu, còn bạn Khoa dùng chữ đậm, màu nổi và gạch đầu dòng — trang nào dễ đọc hơn?</p>

        <h2 class="page-h2">Thực hành định dạng trực tiếp</h2>
        <p style="font-size:13.5px;">Chọn các nút bên dưới để định dạng nội dung đang chiếu trên màn hình 3D bên phải:</p>

        <div class="format-toolbar" id="slide-toolbar">
          <button class="fmt-btn active" data-fmt="bold"><strong>B</strong> Đậm</button>
          <button class="fmt-btn" data-fmt="italic"><em>I</em> Nghiêng</button>
          <button class="fmt-btn" data-fmt="underline"><u>U</u> Gạch chân</button>
          <button class="fmt-btn active" data-fmt="bullets">• Bullets</button>
          <button class="fmt-btn" data-fmt="color">🎨 Đổi màu tiêu đề</button>
        </div>

        <h2 class="page-h2">Quy tắc trình bày đẹp</h2>
        <ul class="page-list">
          <li><strong>Chọn văn bản trước</strong>, sau đó mới bấm nút định dạng.</li>
          <li>Dùng <strong>cỡ chữ lớn, in đậm</strong> cho tiêu đề; dùng <strong>danh sách (Bullets)</strong> cho các ý ngắn gọn.</li>
          <li>Màu chữ phải tương phản rõ với màu nền trang chiếu.</li>
        </ul>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      const tabSgk = el.querySelector('#tab-sgk-b8');
      const tabTool = el.querySelector('#tab-tool-b8');
      el.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const isSgk = btn.dataset.tab === 'sgk';
          tabSgk.classList.toggle('hidden', !isSgk);
          tabTool.classList.toggle('hidden', isSgk);
          ctx.sound.playClick();
        });
      });
      const imgEl = el.querySelector('#sgk-img-b8');
      el.querySelectorAll('[data-img]').forEach(btn => {
        btn.addEventListener('click', () => {
          el.querySelectorAll('[data-img]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          imgEl.src = btn.dataset.img;
          ctx.sound.playClick();
        });
      });
      const audioBtn = el.querySelector('#btn-audio-b8');
      audioBtn.addEventListener('click', () => ctx.playAudio(audioBtn.dataset.audio, audioBtn));

      el.querySelectorAll('#slide-toolbar .fmt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.__b8Toggle) window.__b8Toggle(btn.dataset.fmt, btn);
          ctx.sound.playClick();
        });
      });
    },
    buildModel: (stage, ctx) => {
      const state = {
        bold: true,
        italic: false,
        underline: false,
        bullets: true,
        colorIdx: 0
      };
      const colors = ['#1e40af', '#b91c1c', '#047857', '#7c2d12'];

      // Screen stand on right page
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 1.65, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
      );
      frame.position.set(0, 1.05, -0.55);
      frame.castShadow = true;
      stage.modelGroup.add(frame);

      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      legL.position.set(-0.9, 0.225, -0.55);
      const legR = legL.clone();
      legR.position.x = 0.9;
      stage.modelGroup.add(legL, legR);

      // Slide canvas texture
      const sc = document.createElement('canvas');
      sc.width = 640; sc.height = 400;
      const sctx = sc.getContext('2d');
      const sTex = new THREE.CanvasTexture(sc);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.38, 1.48),
        new THREE.MeshBasicMaterial({ map: sTex })
      );
      screen.position.set(0, 1.05, -0.505);
      stage.modelGroup.add(screen);

      // Mini projector in front
      const proj = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.22, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
      );
      proj.position.set(0, 0.11, 0.95);
      proj.castShadow = true;
      const projLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 })
      );
      projLens.rotation.x = Math.PI / 2;
      projLens.position.set(0, 0.12, 0.72);
      stage.modelGroup.add(proj, projLens);

      // Light beam cone
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 1.35, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.rotation.x = Math.PI / 2;
      beam.position.set(0, 0.55, 0.1);
      stage.modelGroup.add(beam);

      const drawSlide = () => {
        sctx.fillStyle = '#fffdf7';
        sctx.fillRect(0, 0, 640, 400);
        sctx.fillStyle = '#f1f5f9';
        sctx.fillRect(0, 0, 640, 18);

        const titleColor = colors[state.colorIdx];
        sctx.fillStyle = titleColor;
        const stylePrefix = `${state.italic ? 'italic ' : ''}${state.bold ? 'bold ' : ''}`;
        sctx.font = `${stylePrefix}34px sans-serif`;
        const titleText = 'BẢO VỆ MÔI TRƯỜNG XANH';
        sctx.fillText(titleText, 48, 86);

        if (state.underline) {
          const w = sctx.measureText(titleText).width;
          sctx.fillRect(48, 94, w, 4);
        }

        sctx.fillStyle = '#1e293b';
        sctx.font = '24px sans-serif';
        const lines = [
          'Trồng thêm nhiều cây xanh quanh trường',
          'Bỏ rác đúng nơi quy định',
          'Tiết kiệm điện và nước sạch'
        ];
        lines.forEach((line, i) => {
          const prefix = state.bullets ? '•  ' : '';
          sctx.fillText(prefix + line, 56, 168 + i * 58);
        });

        sTex.needsUpdate = true;
      };
      drawSlide();

      const applyToggle = (fmt, btnEl) => {
        if (fmt === 'bold') state.bold = !state.bold;
        if (fmt === 'italic') state.italic = !state.italic;
        if (fmt === 'underline') state.underline = !state.underline;
        if (fmt === 'bullets') state.bullets = !state.bullets;
        if (fmt === 'color') state.colorIdx = (state.colorIdx + 1) % colors.length;
        if (btnEl && fmt !== 'color') btnEl.classList.toggle('active', state[fmt]);
        drawSlide();
      };
      window.__b8Toggle = applyToggle;

      const refreshControls = () => {
        ctx.setControls([
          {
            label: '📄 Kiểu bạn An (Thô)',
            onClick: () => {
              state.bold = false; state.italic = false; state.underline = false; state.bullets = false; state.colorIdx = 0;
              drawSlide();
              ctx.setStatus('Trang chiếu chưa định dạng (Kiểu bạn An)', 'Chữ đều nhau, không in đậm, không gạch đầu dòng nên khó nhìn ý chính.');
            }
          },
          {
            label: '✨ Kiểu bạn Khoa (Chuẩn đẹp)',
            primary: true,
            onClick: () => {
              state.bold = true; state.italic = false; state.underline = false; state.bullets = true; state.colorIdx = 1;
              drawSlide();
              ctx.setStatus('Trang chiếu đã định dạng (Kiểu bạn Khoa)', 'Tiêu đề in đậm nổi bật kết hợp Bullets giúp người xem nắm ý ngay lập tức!');
              if (ctx.awardQuest) ctx.awardQuest('tin4-b8');
            }
          }
        ]);
      };
      refreshControls();
    }
  },

  // ================= PAGE 4: BÀI 9 - HIỆU ỨNG CHUYỂN TRANG (RẠP CHIẾU 3D) =================
  LESSON_BAI9_TRANSITIONS,

  // ================= PAGE 5: BÀI 14 (HK2) - LẬP TRÌNH TRỰC QUAN SCRATCH 3D =================
  LESSON_BAI14_SCRATCH
];

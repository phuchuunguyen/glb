import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function makePlaqueTex(title, subtitle, bg = '#1e293b', accent = '#f59e0b') {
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
  ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
  ctx.fillText(subtitle, 30, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeKeycapTex(label, bgHex, fgHex = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.fillStyle = fgHex;
  ctx.font = label.length > 2 ? '800 30px "Be Vietnam Pro", sans-serif' : '800 58px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSearchScreenTex(query, results) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('🌐 Tìm kiếm Internet · Tin học 5', 20, 35);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.fillRect(20, 72, 472, 44);
  ctx.strokeRect(20, 72, 472, 44);
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText('🔍 ' + query, 32, 101);

  results.forEach((line, idx) => {
    const y = 148 + idx * 54;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(20, y - 24, 472, 44);
    ctx.fillStyle = '#0369a1';
    ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('✓ ' + line, 32, y + 4);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlobeTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#0284c7');
  g.addColorStop(0.5, '#0369a1');
  g.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized emerald continents
  ctx.fillStyle = '#22c55e';
  const blobs = [
    [95, 92, 58, 34], [140, 165, 36, 44], [255, 86, 54, 30],
    [275, 150, 40, 42], [365, 95, 76, 42], [418, 178, 42, 26]
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle lat/lon network grid
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 32; y < 256; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// 1. TIN HỌC 3 · KẾT NỐI TRI THỨC (INTERACTIVE 3D LESSONS)
// =========================================================================
export const LESSONS_TIN3 = [
  // PAGE 0: MỤC LỤC 3D TIN HỌC 3
  {
    id: 't3-muc-luc',
    shortTitle: 'Mục lục',
    fullTitle: 'Tin học 3 · Sống Động',
    statusTitle: 'Mục lục 3D · Tin học 3 đã mở khóa!',
    statusBody: 'Chạm vào bệ Đèn Giao Thông 3D (Bài 1) hoặc Bàn Phím Cơ 3D (Bài 7) để bắt đầu khám phá.',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span class="page-kicker" style="margin:0;">KẾT NỐI TRI THỨC · TIN HỌC 3</span>
        <span style="font-size:11px; font-weight:800; color:#0f766e; background:#ccfbf1; padding:3px 9px; border-radius:99px;">ĐÃ MỞ KHÓA 3D</span>
      </div>
      <h1 class="page-h1" style="margin-bottom:6px;">Mục lục Tin học 3</h1>
      <p class="page-lead" style="margin-bottom:16px;">Làm quen với thông tin, quyết định và luyện tập gõ bàn phím 10 ngón trực tiếp trên mô hình 3D sống động!</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button class="quiz-opt" data-goto="1" style="display:flex; align-items:center; gap:12px; padding:12px;">
          <span style="width:36px; height:36px; border-radius:10px; background:#0284c7; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">01</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong>Thông tin và Quyết định</strong><span style="font-size:11px; color:#64748b;">Tr. 6–7</span></div>
            <div style="font-size:12px; color:#5b6475;">Mô hình Ngã tư &amp; Đèn giao thông 3D tương tác + Giọng đọc MP3.</div>
          </div>
        </button>
        <button class="quiz-opt" data-goto="2" style="display:flex; align-items:center; gap:12px; padding:12px; border:1.5px solid #0f766e; background:linear-gradient(135deg,#f0fdfa,#ccfbf1);">
          <span style="width:36px; height:36px; border-radius:10px; background:#0f766e; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">07</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong style="color:#115e59;">⌨️ Luyện gõ bàn phím 10 ngón 3D</strong><span style="font-size:11px; color:#0f766e; font-weight:700;">Tr. 34–37</span></div>
            <div style="font-size:12px; color:#115e59;">Bàn phím cơ 3D phân màu ngón tay — bấm trực tiếp hoặc gõ phím thật!</div>
          </div>
        </button>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      el.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => ctx.goToPage(Number(btn.dataset.goto)));
      });
    },
    buildModel: (stage, ctx) => {
      const tray = new THREE.Mesh(
        new RoundedBoxGeometry(2.88, 0.04, 3.65, 2, 0.015),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
      );
      tray.position.set(0, 0.02, 0.05);
      tray.receiveShadow = true;
      stage.modelGroup.add(tray);

      const pedestals = [
        { page: 1, x: 0, z: -0.82, color: 0x0284c7, hex: '#38bdf8', title: 'BÀI 1 · TIN HỌC 3', sub: 'Đèn giao thông 3D' },
        { page: 2, x: 0, z:  0.90, color: 0x0f766e, hex: '#2dd4bf', title: 'BÀI 7 · TIN HỌC 3', sub: 'Bàn phím 10 ngón 3D' }
      ];
      const minis = [];

      pedestals.forEach((p, idx) => {
        const g = new THREE.Group();
        g.position.set(p.x, 0.04, p.z);
        const base = new THREE.Mesh(
          new RoundedBoxGeometry(2.32, 0.16, 1.46, 3, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.52 })
        );
        base.position.y = 0.08;
        base.castShadow = true;
        base.receiveShadow = true;
        g.add(base);

        const rim = new THREE.Mesh(
          new RoundedBoxGeometry(2.24, 0.03, 1.38, 2, 0.01),
          new THREE.MeshBasicMaterial({ color: p.color })
        );
        rim.position.y = 0.165;
        g.add(rim);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(1.52, 0.36),
          new THREE.MeshBasicMaterial({ map: makePlaqueTex(p.title, p.sub, '#1e293b', p.hex) })
        );
        plaque.rotation.x = -Math.PI / 2;
        plaque.position.set(0, 0.184, 0.45);
        g.add(plaque);

        const mini = new THREE.Group();
        if (idx === 0) {
          // Mini Traffic Light
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.56, 10), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 }));
          pole.position.y = 0.28;
          const box = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.36, 0.14, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
          box.position.y = 0.54;
          [0xef4444, 0xfacc15, 0x22c55e].forEach((c, li) => {
            const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), new THREE.MeshBasicMaterial({ color: c }));
            lamp.position.set(0, 0.64 - li * 0.10, 0.075);
            mini.add(lamp);
          });
          mini.add(pole, box);
        } else {
          // Mini Mechanical Keyboard
          const kb = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.08, 0.46, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
          kb.position.y = 0.06;
          const colors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7];
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 8; c++) {
              const k = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 0.10), new THREE.MeshStandardMaterial({ color: colors[c % colors.length] }));
              k.position.set(-0.42 + c * 0.12, 0.12, -0.12 + r * 0.12);
              mini.add(k);
            }
          }
          mini.add(kb);
        }
        mini.position.set(0, 0.20, -0.15);
        g.add(mini);
        minis.push({ mesh: mini, baseY: 0.20, phase: idx * 1.6 });

        stage.registerClick(g, () => ctx.goToPage(p.page));
        stage.modelGroup.add(g);
      });

      stage.onUpdate((t) => {
        minis.forEach((it) => {
          it.mesh.rotation.y = Math.sin(t * 0.9 + it.phase) * 0.35;
          it.mesh.position.y = it.baseY + Math.sin(t * 2.0 + it.phase) * 0.025;
        });
      });
      ctx.setControls([]);
    }
  },

  // PAGE 1: BÀI 1 · THÔNG TIN VÀ QUYẾT ĐỊNH (3D TRAFFIC LIGHT DIORAMA)
  {
    id: 't3-bai-1',
    shortTitle: 'Bài 1',
    fullTitle: 'Thông tin & Quyết định',
    statusTitle: 'Tin học 3 · Bài 1: Quan sát Đèn giao thông 3D',
    statusBody: 'Thử đổi tín hiệu Đỏ – Vàng – Xanh trên đèn giao thông 3D và quan sát xe điện quyết định dừng hay đi!',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang SGK gốc</button>
          <button class="fmt-btn" data-tab="quiz">✏️ Bài tập nhận ⭐</button>
        </div>
        <button class="fmt-btn" id="btn-audio-t3b1" data-audio="assets/audio/t3_b1.mp3">🔊 Nghe giảng</button>
      </div>
      <div id="tab-sgk-t3b1">
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <button class="fmt-btn active" data-img="assets/pages/t3_p6.png">Trang 6</button>
          <button class="fmt-btn" data-img="assets/pages/t3_p7.png">Trang 7</button>
        </div>
        <img id="sgk-img-t3b1" src="assets/pages/t3_p6.png" alt="SGK Tin học 3 trang 6"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25);" />
      </div>
      <div id="tab-quiz-t3b1" class="hidden">
        <div class="page-kicker">Tin học 3 · Chủ đề 1 · Trang 6–7</div>
        <h1 class="page-h1">Thông tin và Quyết định</h1>
        <p class="page-lead">Hằng ngày, em tiếp nhận thông tin xung quanh để đưa ra quyết định phù hợp và an toàn.</p>
        <div class="quiz-box">
          <div class="quiz-q">Câu hỏi nhận ⭐: Khi đi tới ngã tư thấy đèn tín hiệu chuyển sang MÀU ĐỎ, em ra quyết định gì?</div>
          <button class="quiz-opt" data-ans="wrong">A. Đi thật nhanh qua ngã tư</button>
          <button class="quiz-opt" data-ans="right">B. Dừng lại trước vạch kẻ đường chờ đèn xanh</button>
          <button class="quiz-opt" data-ans="wrong">C. Rẽ sang làn đường ngược chiều</button>
        </div>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      const sgk = el.querySelector('#tab-sgk-t3b1');
      const quiz = el.querySelector('#tab-quiz-t3b1');
      el.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          sgk.classList.toggle('hidden', b.dataset.tab !== 'sgk');
          quiz.classList.toggle('hidden', b.dataset.tab !== 'quiz');
        });
      });
      const img = el.querySelector('#sgk-img-t3b1');
      el.querySelectorAll('[data-img]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-img]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          if (img) img.src = b.dataset.img;
        });
      });
      const aud = el.querySelector('#btn-audio-t3b1');
      if (aud) aud.addEventListener('click', () => ctx.toggleAudio(aud.dataset.audio, aud));
      el.querySelectorAll('[data-ans]').forEach((opt) => {
        opt.addEventListener('click', () => {
          const ok = opt.dataset.ans === 'right';
          opt.classList.add(ok ? 'correct' : 'wrong');
          if (ok) {
            ctx.setStatus('🎉 Chính xác! Thông tin Đèn Đỏ → Quyết định Dừng lại!', 'Em đã hiểu rõ mối quan hệ giữa Thông tin và Quyết định!');
            if (ctx.awardQuest) ctx.awardQuest('tin3-b1');
          } else {
            ctx.setStatus('🤔 Thử lại nhé!', 'Đèn đỏ báo hiệu phải dừng lại để đảm bảo an toàn giao thông.');
          }
        });
      });
    },
    buildModel: (stage, ctx) => {
      // Asphalt road diorama with crosswalk & grass verge
      const base = new THREE.Mesh(
        new RoundedBoxGeometry(2.75, 0.14, 3.25, 2, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x3b8c47, roughness: 0.9 })
      );
      base.position.y = 0.07;
      base.receiveShadow = true;
      stage.modelGroup.add(base);

      const road = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.04, 3.16),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      road.position.set(-0.22, 0.15, 0);
      road.receiveShadow = true;
      stage.modelGroup.add(road);

      // Zebra crosswalk stripes
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      for (let i = 0; i < 5; i++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.42), stripeMat);
        st.position.set(-0.70 + i * 0.24, 0.175, -0.35);
        stage.modelGroup.add(st);
      }

      // 3D Traffic Signal Pole & Glowing Lamps
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 1.55, 14),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.3 })
      );
      pole.position.set(0.82, 0.88, -0.45);
      pole.castShadow = true;
      const head = new THREE.Mesh(
        new RoundedBoxGeometry(0.36, 0.88, 0.30, 3, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      head.position.set(0.82, 1.48, -0.45);
      head.castShadow = true;
      stage.modelGroup.add(pole, head);

      const lampMats = {
        red:    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5, roughness: 0.2 }),
        yellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.08, roughness: 0.2 }),
        green:  new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.08, roughness: 0.2 })
      };
      const lampSpecs = [
        { key: 'red', y: 1.72 },
        { key: 'yellow', y: 1.48 },
        { key: 'green', y: 1.24 }
      ];
      let signal = 'red';
      const setSignal = (sig) => {
        signal = sig;
        lampMats.red.emissiveIntensity = sig === 'red' ? 1.8 : 0.06;
        lampMats.yellow.emissiveIntensity = sig === 'yellow' ? 1.8 : 0.06;
        lampMats.green.emissiveIntensity = sig === 'green' ? 1.8 : 0.06;
        ctx.sound.playClick();
        if (sig === 'red') {
          ctx.setStatus('🔴 Thông tin: ĐÈN ĐỎ → Quyết định: DỪNG LẠI!', 'Xe điện đã phanh an toàn trước vạch kẻ đường.');
        } else if (sig === 'yellow') {
          ctx.setStatus('🟡 Thông tin: ĐÈN VÀNG → Quyết định: ĐI CHẬM LẠI!', 'Chuẩn bị dừng xe an toàn trước ngã tư.');
        } else {
          ctx.setStatus('🟢 Thông tin: ĐÈN XANH → Quyết định: TIẾP TỤC ĐI!', 'Xe điện di chuyển êm ái qua ngã tư!');
          if (ctx.awardQuest) ctx.awardQuest('tin3-b1');
        }
      };

      lampSpecs.forEach((ls) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), lampMats[ls.key]);
        bulb.position.set(0.82, ls.y, -0.30);
        stage.registerClick(bulb, () => setSignal(ls.key));
        stage.modelGroup.add(bulb);
      });

      // Cute 3D Mini Electric Car on the road
      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new RoundedBoxGeometry(0.56, 0.24, 0.92, 3, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.25 })
      );
      body.position.y = 0.20;
      const cabin = new THREE.Mesh(
        new RoundedBoxGeometry(0.46, 0.20, 0.48, 2, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.15, metalness: 0.1 })
      );
      cabin.position.set(0, 0.36, 0.04);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
      [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 14), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.10, wz);
        car.add(w);
      });
      car.add(body, cabin);
      car.position.set(-0.22, 0.17, 0.95);
      car.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      stage.modelGroup.add(car);

      stage.onUpdate((t) => {
        if (signal === 'green') {
          car.position.z -= 0.022;
          if (car.position.z < -1.15) car.position.z = 1.25;
        } else if (signal === 'yellow') {
          if (car.position.z > 0.36 || car.position.z < -0.1) {
            car.position.z -= 0.008;
            if (car.position.z < -1.15) car.position.z = 1.25;
          }
        } else {
          // Stop smoothly before crosswalk (z = 0.42)
          if (car.position.z > 0.44) car.position.z -= 0.012;
        }
        car.position.y = 0.17 + Math.abs(Math.sin(t * (signal === 'green' ? 14 : 3))) * 0.006;
      });

      ctx.setControls([
        { label: '🔴 Bật Đèn Đỏ', onClick: () => setSignal('red') },
        { label: '🟡 Bật Đèn Vàng', onClick: () => setSignal('yellow') },
        { label: '🟢 Bật Đèn Xanh', primary: true, onClick: () => setSignal('green') }
      ]);
    }
  },

  // PAGE 2: BÀI 7 · LUYỆN GÕ BÀN PHÍM 10 NGÓN 3D
  {
    id: 't3-bai-7',
    shortTitle: 'Bài 7',
    fullTitle: 'Bàn phím 10 ngón 3D',
    statusTitle: 'Tin học 3 · Bài 7: Luyện gõ bàn phím cơ 3D',
    statusBody: 'Bấm trực tiếp vào phím phát sáng vàng trên bàn phím 3D (hoặc gõ trên bàn phím máy tính của em)!',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang SGK gốc</button>
          <button class="fmt-btn" data-tab="practice">⌨️ Luyện gõ 10 ngón</button>
        </div>
      </div>
      <div id="tab-sgk-t3b7">
        <div style="display:flex; gap:5px; margin-bottom:8px; flex-wrap:wrap;">
          <button class="fmt-btn active" data-img="assets/pages/t3_p34.png">Tr. 34</button>
          <button class="fmt-btn" data-img="assets/pages/t3_p35.png">Tr. 35</button>
          <button class="fmt-btn" data-img="assets/pages/t3_p36.png">Tr. 36</button>
          <button class="fmt-btn" data-img="assets/pages/t3_p37.png">Tr. 37</button>
        </div>
        <img id="sgk-img-t3b7" src="assets/pages/t3_p34.png" alt="SGK Tin học 3 trang 34"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25);" />
      </div>
      <div id="tab-practice-t3b7" class="hidden">
        <div class="page-kicker">Tin học 3 · Bài 7 · Hàng phím cơ sở</div>
        <h1 class="page-h1">Đặt tay lên hàng phím cơ sở</h1>
        <p class="page-lead">Hai phím có gai <strong>F</strong> và <strong>J</strong> là nơi đặt hai ngón trỏ. Hãy gõ đúng 5 phím đang sáng vàng trên bàn phím 3D để nhận ngôi sao ⭐!</p>
        <div class="quiz-box" style="text-align:center;">
          <div style="font-size:12px; font-weight:700; color:#475569;">PHÍM CẦN GÕ TIẾP THEO</div>
          <div id="t3-kb-target" style="font-size:44px; font-weight:900; color:#0f766e; font-family:'JetBrains Mono',monospace; margin:6px 0;">F</div>
          <div id="t3-kb-progress" style="font-size:13px; font-weight:700; color:#1f4e78;">Tiến độ: 0 / 5 phím đúng ⭐</div>
        </div>
      </div>
    `,
    bindLeftEvents: (el) => {
      const sgk = el.querySelector('#tab-sgk-t3b7');
      const prac = el.querySelector('#tab-practice-t3b7');
      el.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          sgk.classList.toggle('hidden', b.dataset.tab !== 'sgk');
          prac.classList.toggle('hidden', b.dataset.tab !== 'practice');
        });
      });
      const img = el.querySelector('#sgk-img-t3b7');
      el.querySelectorAll('[data-img]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-img]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          if (img) img.src = b.dataset.img;
        });
      });
    },
    buildModel: (stage, ctx) => {
      const kbGroup = new THREE.Group();
      kbGroup.position.set(0, 0.08, 0.12);
      kbGroup.rotation.x = 0.14;
      stage.modelGroup.add(kbGroup);

      // Sleek aluminum mechanical keyboard chassis
      const chassis = new THREE.Mesh(
        new RoundedBoxGeometry(2.86, 0.18, 1.48, 3, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 })
      );
      chassis.castShadow = true;
      chassis.receiveShadow = true;
      kbGroup.add(chassis);

      // Color-coded 10-finger zones
      const fingerHex = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e', '#06b6d4', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
      const rows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';', 'G', 'H'],
        ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/']
      ];
      // Standard home-row layout for row 1
      rows[1] = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'];

      const practiceSeq = ['F', 'J', 'D', 'K', 'A', 'S', 'L'];
      let seqIdx = 0;
      let hits = 0;
      const keyMap = new Map();

      const updateHighlight = () => {
        const target = practiceSeq[seqIdx % practiceSeq.length];
        keyMap.forEach((entry, ch) => {
          const isTarget = ch === target;
          entry.sideMat.emissive.setHex(isTarget ? 0xfacc15 : 0x000000);
          entry.sideMat.emissiveIntensity = isTarget ? 0.95 : 0;
        });
        const tEl = document.getElementById('t3-kb-target');
        const pEl = document.getElementById('t3-kb-progress');
        if (tEl) tEl.textContent = target;
        if (pEl) pEl.textContent = hits >= 5 ? '⭐ Hoàn thành xuất sắc 5/5 phím!' : `Tiến độ: ${hits} / 5 phím đúng ⭐`;
      };

      const pressKey = (ch) => {
        const upper = ch.toUpperCase();
        const entry = keyMap.get(upper);
        if (!entry) return;
        stage.tween(entry.mesh.position, { y: 0.105 }, 70, () => {
          stage.tween(entry.mesh.position, { y: 0.155 }, 110);
        });
        const target = practiceSeq[seqIdx % practiceSeq.length];
        if (upper === target) {
          hits += 1;
          seqIdx += 1;
          if (ctx.sound.playStarCollect) ctx.sound.playStarCollect();
          else ctx.sound.playClick();
          ctx.setStatus(`✅ Gõ chuẩn phím "${upper}"! (${hits}/5)`, hits >= 5 ? '⭐ Em đã chinh phục hàng phím cơ sở!' : `Tiếp theo: bấm phím "${practiceSeq[seqIdx % practiceSeq.length]}" đang phát sáng!`);
          if (hits === 5 && ctx.awardQuest) ctx.awardQuest('tin3-b7');
          updateHighlight();
        } else {
          ctx.sound.playClick();
          ctx.setStatus(`⌨️ Em vừa bấm phím "${upper}"`, `Hãy bấm đúng phím "${target}" đang sáng vàng trên hàng cơ sở nhé!`);
        }
      };

      rows.forEach((rowKeys, rIdx) => {
        rowKeys.forEach((ch, cIdx) => {
          const bg = fingerHex[cIdx % fingerHex.length];
          const topTex = makeKeycapTex(ch, bg);
          const sideMat = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.4 });
          const topMat = new THREE.MeshBasicMaterial({ map: topTex });
          const keyMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.225, 0.11, 0.225),
            [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
          );
          const kx = -1.18 + cIdx * 0.262 + rIdx * 0.04;
          const kz = -0.44 + rIdx * 0.295;
          keyMesh.position.set(kx, 0.155, kz);
          keyMesh.castShadow = true;
          kbGroup.add(keyMesh);

          // Tactile homing bump on F and J!
          if (ch === 'F' || ch === 'J') {
            const bump = new THREE.Mesh(
              new THREE.BoxGeometry(0.08, 0.015, 0.02),
              new THREE.MeshBasicMaterial({ color: 0xfef08a })
            );
            bump.position.set(0, 0.06, 0.065);
            keyMesh.add(bump);
          }

          keyMap.set(ch, { mesh: keyMesh, sideMat });
          stage.registerClick(keyMesh, () => pressKey(ch));
        });
      });

      // Spacebar
      const spaceMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 });
      const spaceBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.11, 0.22),
        [spaceMat, spaceMat, new THREE.MeshBasicMaterial({ map: makeKeycapTex('SPACE', '#0f766e') }), spaceMat, spaceMat, spaceMat]
      );
      spaceBar.position.set(0, 0.155, 0.48);
      spaceBar.castShadow = true;
      kbGroup.add(spaceBar);
      stage.registerClick(spaceBar, () => {
        ctx.sound.playClick();
        stage.tween(spaceBar.position, { y: 0.105 }, 70, () => stage.tween(spaceBar.position, { y: 0.155 }, 110));
      });

      // Listen to real physical keyboard while on this lesson!
      const onKeyDown = (e) => {
        if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (keyMap.has(e.key.toUpperCase())) pressKey(e.key.toUpperCase());
      };
      if (window.__t3KbListener) window.removeEventListener('keydown', window.__t3KbListener);
      window.__t3KbListener = onKeyDown;
      window.addEventListener('keydown', onKeyDown);

      updateHighlight();

      ctx.setControls([
        { label: '⌨️ Gõ thử phím sáng', primary: true, onClick: () => pressKey(practiceSeq[seqIdx % practiceSeq.length]) },
        { label: '🔄 Luyện lại từ đầu', onClick: () => { hits = 0; seqIdx = 0; updateHighlight(); ctx.sound.playClick(); } }
      ]);
    }
  }
];

// =========================================================================
// 2. TIN HỌC 5 · KẾT NỐI TRI THỨC (INTERACTIVE 3D LESSONS)
// =========================================================================
export const LESSONS_TIN5 = [
  // PAGE 0: MỤC LỤC 3D TIN HỌC 5
  {
    id: 't5-muc-luc',
    shortTitle: 'Mục lục',
    fullTitle: 'Tin học 5 · Sống Động',
    statusTitle: 'Mục lục 3D · Tin học 5 đã mở khóa!',
    statusBody: 'Chạm vào bệ Rô-bốt Sáng Tạo (Bài 1) hoặc Địa Cầu Internet 3D (Bài 8) để trải nghiệm!',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span class="page-kicker" style="margin:0;">KẾT NỐI TRI THỨC · TIN HỌC 5</span>
        <span style="font-size:11px; font-weight:800; color:#7e22ce; background:#f3e8ff; padding:3px 9px; border-radius:99px;">ĐÃ MỞ KHÓA 3D</span>
      </div>
      <h1 class="page-h1" style="margin-bottom:6px;">Mục lục Tin học 5</h1>
      <p class="page-lead" style="margin-bottom:16px;">Khám phá khả năng kỳ diệu của máy tính, điều khiển Rô-bốt 3D và tìm kiếm thông tin trên mạng Internet toàn cầu!</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button class="quiz-opt" data-goto="1" style="display:flex; align-items:center; gap:12px; padding:12px;">
          <span style="width:36px; height:36px; border-radius:10px; background:#7c3aed; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">01</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong>Em có thể làm gì với máy tính?</strong><span style="font-size:11px; color:#64748b;">Tr. 19</span></div>
            <div style="font-size:12px; color:#5b6475;">Điều khiển Rô-bốt 3D vượt mê cung về Cúp Vàng + Giọng đọc MP3.</div>
          </div>
        </button>
        <button class="quiz-opt" data-goto="2" style="display:flex; align-items:center; gap:12px; padding:12px; border:1.5px solid #0284c7; background:linear-gradient(135deg,#f0f9ff,#e0f2fe);">
          <span style="width:36px; height:36px; border-radius:10px; background:#0284c7; color:#fff; display:grid; place-items:center; font-weight:800; flex-shrink:0;">08</span>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between;"><strong style="color:#0369a1;">🌐 Tìm kiếm thông tin &amp; Internet 3D</strong><span style="font-size:11px; color:#0284c7; font-weight:700;">Tr. 44–46</span></div>
            <div style="font-size:12px; color:#0369a1;">Địa cầu Internet 3D phát gói tin qua vệ tinh &amp; máy chủ toàn cầu!</div>
          </div>
        </button>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      el.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => ctx.goToPage(Number(btn.dataset.goto)));
      });
    },
    buildModel: (stage, ctx) => {
      const tray = new THREE.Mesh(
        new RoundedBoxGeometry(2.88, 0.04, 3.65, 2, 0.015),
        new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.78 })
      );
      tray.position.set(0, 0.02, 0.05);
      tray.receiveShadow = true;
      stage.modelGroup.add(tray);

      const pedestals = [
        { page: 1, x: 0, z: -0.82, color: 0x7c3aed, hex: '#c084fc', title: 'BÀI 1 · TIN HỌC 5', sub: 'Rô-bốt Mê Cung 3D' },
        { page: 2, x: 0, z:  0.90, color: 0x0284c7, hex: '#38bdf8', title: 'BÀI 8 · TIN HỌC 5', sub: 'Địa cầu Internet 3D' }
      ];
      const minis = [];

      pedestals.forEach((p, idx) => {
        const g = new THREE.Group();
        g.position.set(p.x, 0.04, p.z);
        const base = new THREE.Mesh(
          new RoundedBoxGeometry(2.32, 0.16, 1.46, 3, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.52 })
        );
        base.position.y = 0.08;
        base.castShadow = true;
        base.receiveShadow = true;
        g.add(base);

        const rim = new THREE.Mesh(
          new RoundedBoxGeometry(2.24, 0.03, 1.38, 2, 0.01),
          new THREE.MeshBasicMaterial({ color: p.color })
        );
        rim.position.y = 0.165;
        g.add(rim);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(1.52, 0.36),
          new THREE.MeshBasicMaterial({ map: makePlaqueTex(p.title, p.sub, '#1e293b', p.hex) })
        );
        plaque.rotation.x = -Math.PI / 2;
        plaque.position.set(0, 0.184, 0.45);
        g.add(plaque);

        const mini = new THREE.Group();
        if (idx === 0) {
          const head = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.24, 0.24, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
          head.position.y = 0.44;
          const body = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.28, 0.22, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0xc4b5fd }));
          body.position.y = 0.18;
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          visor.position.set(0, 0.45, 0.12);
          mini.add(head, body, visor);
        } else {
          const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), new THREE.MeshStandardMaterial({ map: makeGlobeTex(), roughness: 0.45 }));
          globe.position.y = 0.34;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.015, 8, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          ring.position.y = 0.34;
          ring.rotation.x = Math.PI / 2.6;
          mini.add(globe, ring);
        }
        mini.position.set(0, 0.20, -0.15);
        g.add(mini);
        minis.push({ mesh: mini, baseY: 0.20, phase: idx * 1.4 });

        stage.registerClick(g, () => ctx.goToPage(p.page));
        stage.modelGroup.add(g);
      });

      stage.onUpdate((t) => {
        minis.forEach((it) => {
          it.mesh.rotation.y = t * 0.7 + it.phase;
          it.mesh.position.y = it.baseY + Math.sin(t * 2.1 + it.phase) * 0.025;
        });
      });
      ctx.setControls([]);
    }
  },

  // PAGE 1: BÀI 1 · RÔ-BỐT MÊ CUNG 3D
  {
    id: 't5-bai-1',
    shortTitle: 'Bài 1',
    fullTitle: 'Rô-bốt Sáng Tạo 3D',
    statusTitle: 'Tin học 5 · Bài 1: Điều khiển Rô-bốt về Cúp Vàng',
    statusBody: 'Bấm các nút điều khiển ⬆️ ⬇️ ⬅️ ➡️ để dẫn Rô-bốt tránh chướng ngại vật và chạm vào Ngôi sao vàng!',
    renderLeftHTML: () => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="fmt-btn active" data-tab="sgk">📖 Trang SGK gốc</button>
          <button class="fmt-btn" data-tab="info">🤖 Nhiệm vụ Rô-bốt</button>
        </div>
        <button class="fmt-btn" id="btn-audio-t5b1" data-audio="assets/audio/t5_b1.mp3">🔊 Nghe giảng</button>
      </div>
      <div id="tab-sgk-t5b1">
        <img src="assets/pages/t5_p19.png" alt="SGK Tin học 5 trang 19"
             style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25);" />
      </div>
      <div id="tab-info-t5b1" class="hidden">
        <div class="page-kicker">Tin học 5 · Bài 1 · Trang 19</div>
        <h1 class="page-h1">Em có thể làm gì với máy tính?</h1>
        <p class="page-lead">Máy tính giúp em học tập, vẽ tranh, làm bài trình chiếu, tìm kiếm thông tin và lập trình điều khiển Rô-bốt thông minh!</p>
        <div class="quiz-box">
          <div class="quiz-q">🎯 Nhiệm vụ nhận ⭐:</div>
          <p style="margin:0; font-size:13px; color:#334155;">Dùng 4 nút hướng ở thanh điều khiển phía dưới để đưa Rô-bốt từ góc dưới-trái vượt qua 3 khối tường đỏ tới Cúp Vàng ở góc trên-phải!</p>
        </div>
      </div>
    `,
    bindLeftEvents: (el, ctx) => {
      const sgk = el.querySelector('#tab-sgk-t5b1');
      const info = el.querySelector('#tab-info-t5b1');
      el.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-tab]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          sgk.classList.toggle('hidden', b.dataset.tab !== 'sgk');
          info.classList.toggle('hidden', b.dataset.tab !== 'info');
        });
      });
      const aud = el.querySelector('#btn-audio-t5b1');
      if (aud) aud.addEventListener('click', () => ctx.toggleAudio(aud.dataset.audio, aud));
    },
    buildModel: (stage, ctx) => {
      const board = new THREE.Mesh(
        new RoundedBoxGeometry(2.6, 0.14, 2.6, 3, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.65 })
      );
      board.position.y = 0.07;
      board.receiveShadow = true;
      stage.modelGroup.add(board);

      const cell = 0.56;
      const toWorld = (gx, gz) => ({ x: (gx - 1.5) * cell, z: (gz - 1.5) * cell });
      const walls = new Set(['1,2', '1,1', '2,1']);

      for (let gx = 0; gx < 4; gx++) {
        for (let gz = 0; gz < 4; gz++) {
          const p = toWorld(gx, gz);
          const isGoal = gx === 3 && gz === 0;
          const tile = new THREE.Mesh(
            new THREE.BoxGeometry(cell - 0.05, 0.03, cell - 0.05),
            new THREE.MeshStandardMaterial({
              color: isGoal ? 0xfef08a : ((gx + gz) % 2 === 0 ? 0xe0e7ff : 0xc7d2fe),
              roughness: 0.6
            })
          );
          tile.position.set(p.x, 0.155, p.z);
          stage.modelGroup.add(tile);

          if (walls.has(`${gx},${gz}`)) {
            const w = new THREE.Mesh(
              new RoundedBoxGeometry(0.42, 0.34, 0.42, 2, 0.04),
              new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
            );
            w.position.set(p.x, 0.34, p.z);
            w.castShadow = true;
            stage.modelGroup.add(w);
          }
        }
      }

      // Golden Goal Trophy at (3, 0)
      const gPos = toWorld(3, 0);
      const trophy = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.65, metalness: 0.8, roughness: 0.2 })
      );
      trophy.position.set(gPos.x, 0.42, gPos.z);
      stage.modelGroup.add(trophy);

      // Cute 3D Robot at (0, 3)
      const robot = new THREE.Group();
      const rBody = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.30, 0.24, 2, 0.04), new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 }));
      rBody.position.y = 0.22;
      const rHead = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.24, 0.24, 2, 0.04), new THREE.MeshStandardMaterial({ color: 0xddd6fe, roughness: 0.3 }));
      rHead.position.y = 0.50;
      const rEyes = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      rEyes.position.set(0, 0.51, 0.12);
      robot.add(rBody, rHead, rEyes);
      robot.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      let rx = 0, rz = 3;
      const p0 = toWorld(rx, rz);
      robot.position.set(p0.x, 0.17, p0.z);
      stage.modelGroup.add(robot);

      const moveRobot = (dx, dz) => {
        const nx = rx + dx;
        const nz = rz + dz;
        if (nx < 0 || nx > 3 || nz < 0 || nz > 3 || walls.has(`${nx},${nz}`)) {
          ctx.sound.playClick();
          ctx.setStatus('🚧 Gặp chướng ngại vật!', 'Hãy thử rẽ hướng khác để tránh khối đỏ nhé!');
          return;
        }
        rx = nx; rz = nz;
        const target = toWorld(rx, rz);
        robot.rotation.y = Math.atan2(dx, dz);
        stage.tween(robot.position, { x: target.x, z: target.z }, 240);
        ctx.sound.playStep(0);
        if (rx === 3 && rz === 0) {
          ctx.setStatus('🏆 Rô-bốt đã về đích xuất sắc!', 'Em vừa hoàn thành thử thách điều khiển Rô-bốt Tin học 5!');
          if (ctx.awardQuest) ctx.awardQuest('tin5-b1');
        }
      };

      stage.onUpdate((t) => {
        trophy.rotation.y = t * 1.8;
        trophy.position.y = 0.42 + Math.sin(t * 3.0) * 0.05;
      });

      ctx.setControls([
        { label: '⬆️ Lên', primary: true, onClick: () => moveRobot(0, -1) },
        { label: '⬇️ Xuống', onClick: () => moveRobot(0, 1) },
        { label: '⬅️ Trái', onClick: () => moveRobot(-1, 0) },
        { label: '➡️ Phải', onClick: () => moveRobot(1, 0) },
        { label: '🔄 Đặt lại', onClick: () => { rx = 0; rz = 3; const p = toWorld(rx, rz); stage.tween(robot.position, { x: p.x, z: p.z }, 240); } }
      ]);
    }
  },

  // PAGE 2: BÀI 8 · ĐỊA CẦU INTERNET 3D & TÌM KIẾM THÔNG TIN
  {
    id: 't5-bai-8',
    shortTitle: 'Bài 8',
    fullTitle: 'Tìm kiếm & Internet 3D',
    statusTitle: 'Tin học 5 · Bài 8: Mạng Internet & Tìm kiếm Thông tin',
    statusBody: 'Bấm "🔍 Gửi từ khóa tìm kiếm" để xem gói tin 3D bay từ Laptop qua Vệ tinh đến Máy chủ Toàn cầu!',
    renderLeftHTML: () => `
      <div style="display:flex; gap:5px; margin-bottom:8px; flex-wrap:wrap;">
        <button class="fmt-btn active" data-img="assets/pages/t5_p44.png">Trang 44</button>
        <button class="fmt-btn" data-img="assets/pages/t5_p45.png">Trang 45</button>
        <button class="fmt-btn" data-img="assets/pages/t5_p46.png">Trang 46</button>
      </div>
      <img id="sgk-img-t5b8" src="assets/pages/t5_p44.png" alt="SGK Tin học 5 trang 44"
           style="width:100%; border-radius:6px; border:1px solid rgba(120,95,65,0.25);" />
    `,
    bindLeftEvents: (el) => {
      const img = el.querySelector('#sgk-img-t5b8');
      el.querySelectorAll('[data-img]').forEach((b) => {
        b.addEventListener('click', () => {
          el.querySelectorAll('[data-img]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          if (img) img.src = b.dataset.img;
        });
      });
    },
    buildModel: (stage, ctx) => {
      // Orbiting 3D Internet Globe in the center
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 28, 22),
        new THREE.MeshStandardMaterial({ map: makeGlobeTex(), roughness: 0.42, metalness: 0.1 })
      );
      globe.position.set(0, 0.92, -0.25);
      globe.castShadow = true;
      stage.modelGroup.add(globe);

      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.96, 0.015, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      );
      orbitRing.position.copy(globe.position);
      orbitRing.rotation.x = Math.PI / 2.4;
      stage.modelGroup.add(orbitRing);

      // Orbiting Satellite
      const satPivot = new THREE.Group();
      satPivot.position.copy(globe.position);
      const sat = new THREE.Group();
      const sCore = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 }));
      const sWing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.14), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 }));
      sat.add(sCore, sWing);
      sat.position.set(0.96, 0.15, 0);
      satPivot.add(sat);
      stage.modelGroup.add(satPivot);

      // Student Laptop on front-left
      const laptop = new THREE.Group();
      laptop.position.set(-0.78, 0.08, 0.92);
      laptop.rotation.y = 0.35;
      const lBase = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.06, 0.56, 2, 0.015), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 }));
      const lLid = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.54, 0.04, 2, 0.015), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      lLid.position.set(0, 0.28, -0.26);
      lLid.rotation.x = -0.18;
      const scrMat = new THREE.MeshBasicMaterial({
        map: makeSearchScreenTex('Bấm nút tìm kiếm bên dưới...', ['Thư viện tri thức Internet', 'Sách giáo khoa Tin học 5', 'Bản đồ Việt Nam 3D'])
      });
      const lScr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), scrMat);
      lScr.position.set(0, 0.28, -0.236);
      lScr.rotation.x = -0.18;
      laptop.add(lBase, lLid, lScr);
      stage.modelGroup.add(laptop);

      // Server Rack on front-right
      const server = new THREE.Mesh(
        new RoundedBoxGeometry(0.46, 0.72, 0.42, 2, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 })
      );
      server.position.set(0.95, 0.40, 0.65);
      server.castShadow = true;
      for (let i = 0; i < 4; i++) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22c55e : 0x38bdf8 }));
        led.position.set(0, 0.22 - i * 0.14, 0.215);
        server.add(led);
      }
      stage.modelGroup.add(server);

      // Glowing Data Packet sphere that zips along the network!
      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 14, 12),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      packet.visible = false;
      stage.modelGroup.add(packet);

      const queries = [
        { q: 'Lịch sử Hồ Gươm Hà Nội', res: ['Hồ Hoàn Kiếm – Di tích lịch sử', 'Sự tích trả gươm thần Vua Lê', 'Ảnh đẹp Tháp Rùa & Cầu Thê Húc'] },
        { q: 'Vườn quốc gia Phong Nha', res: ['Di sản thiên nhiên thế giới UNESCO', 'Hang Sơn Đoòng kỳ vĩ Quảng Bình', 'Hệ sinh thái rừng nhiệt đới'] },
        { q: 'Cách bảo vệ môi trường xanh', res: ['Phân loại rác thải tái chế tại nhà', 'Trồng thêm cây xanh sân trường', 'Tiết kiệm điện và nước sạch'] }
      ];
      let qIdx = 0;

      const sendSearch = () => {
        const item = queries[qIdx % queries.length];
        qIdx += 1;
        ctx.sound.playClick();
        packet.visible = true;
        packet.position.set(-0.78, 0.40, 0.72);
        ctx.setStatus(`🔍 Đang gửi từ khóa "${item.q}"...`, 'Gói tin đang truyền qua Địa cầu Internet đến Máy chủ tìm kiếm!');
        stage.tween(packet.position, { x: 0, y: 1.55, z: -0.25 }, 420, () => {
          stage.tween(packet.position, { x: 0.95, y: 0.65, z: 0.65 }, 420, () => {
            packet.material.color.setHex(0x38bdf8);
            stage.tween(packet.position, { x: -0.78, y: 0.40, z: 0.72 }, 460, () => {
              packet.visible = false;
              packet.material.color.setHex(0xfacc15);
              scrMat.map = makeSearchScreenTex(item.q, item.res);
              scrMat.needsUpdate = true;
              if (ctx.sound.playStarCollect) ctx.sound.playStarCollect();
              ctx.setStatus(`✅ Đã nhận kết quả cho "${item.q}"!`, 'Mạng Internet giúp tìm kiếm tri thức trên toàn thế giới trong tích tắc!');
              if (ctx.awardQuest) ctx.awardQuest('tin5-b1');
            });
          });
        });
      };

      stage.onUpdate((t) => {
        globe.rotation.y = t * 0.45;
        satPivot.rotation.y = t * 1.15;
      });

      ctx.setControls([
        { label: '🔍 Gửi từ khóa tìm kiếm', primary: true, onClick: sendSearch }
      ]);
    }
  }
];

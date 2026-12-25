// Authentic Live 2D Scratch Stage with 4 Animated Characters, Rainbow Pen, Missions & Confetti

import { analyzeProgramFeatures, stepStarCatcher, nextStarPosition } from './scratch_logic.js?v=61';

const PEN_HEX = ['#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#0284c7', '#ec4899'];
const CAT_HEX = ['#ff941a', '#38bdf8', '#f472b6', '#4ade80', '#a78bfa'];
const SPRITE_NAMES = { cat: 'Mèo Scratch', robot: 'Rô-bốt Tí Hon', dog: 'Cún Vàng', rocket: 'Phi thuyền' };

export class Scratch2DStage {
  constructor(canvas, sound) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound;
    this.backdrop = 'grid';
    this.spriteType = 'cat';
    this.speedMul = 1;
    this.activeMission = 0; // 0=free, 1=square, 2=collect star, 3=rainbow
    this.starTarget = { x: 90, y: 0, collected: false };
    this.confetti = [];
    this.running = false;
    this.score = 0;
    this.showScoreVar = false;
    this.gameMode = false;
    this.gameFeatures = { hasKeyControl: false, hasTouchStar: false, hasEdgeBounce: false };
    this.gameStar = { x: 115, y: 65, seq: 0, active: false };
    this.keysDown = { left: false, right: false, up: false, down: false };
    this._rafGame = null;
    this.onScoreChange = null;
    this._bindKeyboard();
    this.reset();
  }

  _bindKeyboard() {
    if (typeof window === 'undefined' || this._kbBound) return;
    this._kbBound = true;
    const mapKey = (k) => {
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
      if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
      if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
      if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
      return null;
    };
    window.addEventListener('keydown', (e) => {
      if (!this.gameMode) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const dir = mapKey(e.key);
      if (dir) {
        e.preventDefault();
        this.keysDown[dir] = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      const dir = mapKey(e.key);
      if (dir) this.keysDown[dir] = false;
    });
  }

  setVirtualKey(dir, pressed) {
    if (dir in this.keysDown) this.keysDown[dir] = Boolean(pressed);
  }

  stopGameMode() {
    this.gameMode = false;
    this.keysDown = { left: false, right: false, up: false, down: false };
    if (this._rafGame) {
      cancelAnimationFrame(this._rafGame);
      this._rafGame = null;
    }
    const pad = document.getElementById('sc-dpad-bar');
    if (pad) pad.classList.add('hidden');
  }

  reset() {
    this.stopGameMode();
    this.running = false;
    this.cat = {
      x: 0,
      y: 0,
      dir: 90,
      scale: 1.0,
      tintIdx: 0,
      walkPhase: 0,
      speech: ''
    };
    this.penDown = false;
    this.penColorIdx = 0;
    this.penSize = 4;
    this.trails = [];
    this.score = 0;
    this.showScoreVar = false;
    this.gameStar = { x: 115, y: 65, seq: 0, active: false };
    this.starTarget.collected = false;
    this.confetti = [];
    this.updateHUD();
    this.draw();
  }

  setBackdrop(mode) { this.backdrop = mode; this.draw(); }
  setSprite(type) {
    this.spriteType = type;
    const nameEl = document.getElementById('sc-sprite-name');
    if (nameEl) nameEl.textContent = SPRITE_NAMES[type] || 'Mèo Scratch';
    this.draw();
  }
  setSpeed(mul) { this.speedMul = mul; }
  setMission(num) {
    this.activeMission = num;
    this.starTarget.collected = false;
    this.draw();
  }

  updateHUD() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('sc-info-x', Math.round(this.cat.x));
    set('sc-info-y', Math.round(this.cat.y));
    set('sc-info-size', Math.round(this.cat.scale * 100));
    set('sc-info-dir', `${Math.round(((this.cat.dir % 360) + 360) % 360)}°`);
    const penEl = document.getElementById('sc-info-pen');
    if (penEl) {
      penEl.textContent = this.penDown ? 'Bút: Đặt ✏️' : 'Bút: Nhấc';
      penEl.style.color = this.penDown ? PEN_HEX[this.penColorIdx % PEN_HEX.length] : '#64748b';
    }
  }

  toCanvas(sx, sy) {
    return [this.canvas.width / 2 + sx, this.canvas.height / 2 - sy];
  }

  drawBackdrop(ctx, w, h) {
    if (this.backdrop === 'park') {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#7dd3fc'); sky.addColorStop(0.68, '#e0f2fe'); sky.addColorStop(1, '#dcfce7');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(w - 58, 52, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.beginPath(); ctx.ellipse(110, h - 25, 190, 68, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(w - 90, h - 18, 210, 62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92400e'; ctx.fillRect(46, h - 125, 16, 56);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.arc(54, h - 140, 32, 0, Math.PI * 2); ctx.fill();
    } else if (this.backdrop === 'space') {
      const sp = ctx.createLinearGradient(0, 0, 0, h);
      sp.addColorStop(0, '#0f172a'); sp.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = sp; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 40; i++) {
        ctx.fillRect((i * 97) % w, (i * 53) % h, (i % 3) + 1, (i % 3) + 1);
      }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(82, 74, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(82, 74, 42, 10, -0.3, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(76, 151, 255, 0.16)'; ctx.lineWidth = 1;
      for (let x = 20; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 25; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(76, 151, 255, 0.42)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.fillStyle = '#3b82f6'; ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillText('y', w / 2 + 6, 14); ctx.fillText('x', w - 14, h / 2 - 6);
    }

    // Draw collectible Star Target for Mission 2!
    if (this.activeMission === 2 && !this.starTarget.collected) {
      const [tx, ty] = this.toCanvas(this.starTarget.x, this.starTarget.y);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 18 : 8;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  drawSprite(ctx) {
    const [cx, cy] = this.toCanvas(this.cat.x, this.cat.y);
    const sc = this.cat.scale;
    const coat = CAT_HEX[this.cat.tintIdx % CAT_HEX.length];
    const stride = Math.sin(this.cat.walkPhase) * 10;
    const facingLeft = ((this.cat.dir % 360) + 360) % 360 > 180;

    ctx.save();
    ctx.translate(cx, cy);
    const rad = ((this.cat.dir - 90) * Math.PI) / 180;
    ctx.rotate(rad);
    if (facingLeft && this.spriteType !== 'rocket') ctx.scale(1, -1);
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;

    if (this.spriteType === 'robot') {
      // Cute STEM Robot
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10 - stride * 0.4, 14, 7, 13); ctx.strokeRect(-10 - stride * 0.4, 14, 7, 13);
      ctx.fillRect(3 + stride * 0.4, 14, 7, 13); ctx.strokeRect(3 + stride * 0.4, 14, 7, 13);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(-15, -6, 30, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-8, 0, 16, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(-16, -28, 32, 22, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(-12, -23, 24, 12, 4); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(-5, -17, 3, 0, Math.PI * 2); ctx.arc(5, -17, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -36); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -37, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (this.spriteType === 'dog') {
      // Cute Golden Puppy
      const fur = '#eab308';
      ctx.beginPath(); ctx.moveTo(-14, 6); ctx.quadraticCurveTo(-26, -2 + stride * 0.5, -24, -12); ctx.lineWidth = 5; ctx.strokeStyle = fur; ctx.stroke();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#1e293b';
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.ellipse(-7 - stride * 0.5, 20, 6, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(7 + stride * 0.5, 20, 6, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 7, 15, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, -13, 17, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Floppy brown ear
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(-8, -11, 6, 12, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(7, -15, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(8.5, -15, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -11, 3.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (this.spriteType === 'rocket') {
      // Sleek Space Rocket pointing right (+X)
      // Flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-34 - Math.abs(stride) * 0.8, 0); ctx.lineTo(-20, 6); ctx.closePath(); ctx.fill();
      // Fins
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-16, -9); ctx.lineTo(-24, -19); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, 9); ctx.lineTo(-24, 19); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Fuselage
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(2, 0, 24, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(6, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Classic Scratch Cat
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.quadraticCurveTo(-28, 2 + Math.sin(this.cat.walkPhase * 0.8) * 5, -26, -12);
      ctx.lineWidth = 6; ctx.strokeStyle = '#1e293b'; ctx.stroke();
      ctx.lineWidth = 3.5; ctx.strokeStyle = coat; ctx.stroke();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#1e293b';

      ctx.fillStyle = coat;
      ctx.beginPath(); ctx.ellipse(-6 - stride * 0.5, 22, 6, 9, -stride * 0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 8, 13, 15, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath(); ctx.ellipse(4, 10, 7, 10, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = coat;
      ctx.beginPath(); ctx.ellipse(6 + stride * 0.6, 22, 6, 9, stride * 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10 - stride * 0.4, 8, 5, 9, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -16); ctx.lineTo(-16, -32); ctx.lineTo(-2, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(14, -33); ctx.lineTo(15, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(2, -13, 18, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(6, -8, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, -15, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(13, -15, 4.2, 5.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(5.5, -14.5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14.5, -14.5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, -10, 2.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -7, 4, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(16, -9); ctx.lineTo(25, -11); ctx.moveTo(16, -6); ctx.lineTo(25, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(-16, -11); ctx.moveTo(-7, -6); ctx.lineTo(-16, -5); ctx.stroke();
    }

    ctx.restore();

    if (this.cat.speech) {
      ctx.save();
      ctx.font = 'bold 13px "Be Vietnam Pro", sans-serif';
      const pad = 12;
      const tw = Math.min(220, ctx.measureText(this.cat.speech).width + pad * 2);
      const bx = Math.max(8, Math.min(this.canvas.width - tw - 8, cx - tw / 2));
      const by = Math.max(8, cy - 68 * sc);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 30, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(this.cat.speech, bx + tw / 2, by + 15);
      ctx.restore();
    }
  }

  spawnConfetti() {
    this.confetti = [];
    for (let i = 0; i < 45; i++) {
      this.confetti.push({
        x: this.canvas.width / 2 + (Math.random() - 0.5) * 140,
        y: this.canvas.height / 2,
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 5,
        col: PEN_HEX[i % PEN_HEX.length],
        size: 5 + Math.random() * 4
      });
    }
    const tick = () => {
      if (this.confetti.length === 0) return;
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx; c.y += c.vy; c.vy += 0.22;
        if (c.y > this.canvas.height + 10) this.confetti.splice(i, 1);
      }
      this.draw();
      if (this.confetti.length > 0) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  draw() {
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    this.drawBackdrop(ctx, w, h);

    for (const tr of this.trails) {
      const [x1, y1] = this.toCanvas(tr.x1, tr.y1);
      const [x2, y2] = this.toCanvas(tr.x2, tr.y2);
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = tr.width;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    if (this.gameStar.active) {
      const [gx, gy] = this.toCanvas(this.gameStar.x, this.gameStar.y);
      ctx.save();
      ctx.translate(gx, gy);
      const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.12;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 18 : 8;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    this.drawSprite(ctx);

    // Authentic Scratch orange Variable monitor badge ("Điểm") on top-left of canvas
    if (this.showScoreVar) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(10, 10, 118, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Điểm', 20, 30);
      ctx.fillStyle = '#ff8c1a';
      ctx.beginPath();
      ctx.roundRect(68, 14, 52, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(this.score), 94, 30);
      ctx.restore();
    }

    if (this.gameMode) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(w - 190, 10, 180, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
      ctx.fillText('🎮 Dùng phím mũi tên / nút!', w - 180, 27);
      ctx.restore();
    }

    for (const c of this.confetti) {
      ctx.fillStyle = c.col;
      ctx.fillRect(c.x, c.y, c.size, c.size * 0.65);
    }
  }

  async animateMove(distPx, baseDuration = 400) {
    const durationMs = Math.max(120, baseDuration / this.speedMul);
    const startX = this.cat.x, startY = this.cat.y;
    const rad = ((90 - this.cat.dir) * Math.PI) / 180;
    const tx = Math.max(-195, Math.min(195, startX + Math.cos(rad) * distPx));
    const ty = Math.max(-135, Math.min(135, startY + Math.sin(rad) * distPx));

    const t0 = performance.now();
    this.sound.playStep(0);
    setTimeout(() => { if (this.running) this.sound.playStep(50); }, durationMs * 0.35);
    setTimeout(() => { if (this.running) this.sound.playStep(0); }, durationMs * 0.7);

    let trailIdx = -1;
    if (this.penDown) {
      trailIdx = this.trails.length;
      this.trails.push({ x1: startX, y1: startY, x2: startX, y2: startY, color: PEN_HEX[this.penColorIdx % PEN_HEX.length], width: this.penSize });
    }

    return new Promise((resolve) => {
      const frame = (now) => {
        if (!this.running) return resolve();
        const p = Math.min(1, (now - t0) / durationMs);
        this.cat.x = startX + (tx - startX) * p;
        this.cat.y = startY + (ty - startY) * p;
        this.cat.walkPhase += 0.45 * this.speedMul;
        if (trailIdx >= 0) {
          this.trails[trailIdx].x2 = this.cat.x;
          this.trails[trailIdx].y2 = this.cat.y;
        }
        // Check Mission 2 star collision!
        if (this.activeMission === 2 && !this.starTarget.collected) {
          const d = Math.hypot(this.cat.x - this.starTarget.x, this.cat.y - this.starTarget.y);
          if (d < 34) {
            this.starTarget.collected = true;
            this.sound.playNote();
          }
        }
        this.updateHUD();
        this.draw();
        if (p < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  }

  async runProgram(program, onHighlightRow, onMissionCheck) {
    this.reset();
    this.running = true;
    const wait = (ms) => new Promise(r => setTimeout(r, Math.max(60, ms / this.speedMul)));
    const usedColors = new Set();

    const execOne = async (idx) => {
      if (!this.running) return;
      const blk = program[idx];
      if (!blk) return;
      if (onHighlightRow) onHighlightRow(idx);

      if (blk.type === 'event') {
        this.sound.playClick(); await wait(150);
      } else if (blk.type === 'clear') {
        this.trails = []; this.draw(); await wait(150);
      } else if (blk.type === 'pen') {
        this.penDown = true; this.sound.playPen(); this.updateHUD(); await wait(160);
      } else if (blk.type === 'penup') {
        this.penDown = false; this.updateHUD(); await wait(140);
      } else if (blk.type === 'color') {
        this.penColorIdx = (blk.val ?? 0) % PEN_HEX.length;
        this.updateHUD(); await wait(130);
      } else if (blk.type === 'nextcolor') {
        this.penColorIdx = (this.penColorIdx + 1) % PEN_HEX.length;
        this.updateHUD(); await wait(100);
      } else if (blk.type === 'pensize') {
        this.penSize = Math.max(1, Math.min(12, blk.val ?? 4)); await wait(120);
      } else if (blk.type === 'move') {
        if (this.penDown) usedColors.add(this.penColorIdx);
        const px = ((blk.val ?? 10) / 10) * 90;
        await this.animateMove(px, 380);
      } else if (blk.type === 'turn' || blk.type === 'turnL') {
        const deg = blk.val ?? 90;
        this.cat.dir += blk.type === 'turn' ? deg : -deg;
        this.sound.playTurn(); this.updateHUD(); this.draw(); await wait(210);
      } else if (blk.type === 'goto') {
        const sx = this.cat.x, sy = this.cat.y;
        this.cat.x = Math.max(-195, Math.min(195, (blk.x ?? 0) * 3));
        this.cat.y = Math.max(-135, Math.min(135, (blk.y ?? 0) * 3));
        if (this.penDown) {
          usedColors.add(this.penColorIdx);
          this.trails.push({ x1: sx, y1: sy, x2: this.cat.x, y2: this.cat.y, color: PEN_HEX[this.penColorIdx % PEN_HEX.length], width: this.penSize });
        }
        this.updateHUD(); this.draw(); await wait(220);
      } else if (blk.type === 'point') {
        this.cat.dir = blk.val ?? 90; this.updateHUD(); this.draw(); await wait(180);
      } else if (blk.type === 'size') {
        this.cat.scale = Math.max(0.5, Math.min(1.6, (blk.val ?? 100) / 100)); this.updateHUD(); this.draw(); await wait(180);
      } else if (blk.type === 'catcolor') {
        this.cat.tintIdx = (this.cat.tintIdx + 1) % CAT_HEX.length; this.draw(); await wait(180);
      } else if (blk.type === 'meow') {
        this.sound.playMeow(); await wait(300);
      } else if (blk.type === 'note') {
        this.sound.playNote(); await wait(340);
      } else if (blk.type === 'wait') {
        await wait(Math.min(2000, Math.max(150, (blk.val ?? 0.5) * 1000)));
      } else if (blk.type === 'say' || blk.type === 'think') {
        this.cat.speech = (blk.type === 'think' ? '💭 ' : '') + (blk.val || 'Xin chào!');
        this.sound.playMeow(); this.draw(); await wait(550);
      } else if (blk.type === 'resetscore') {
        this.score = 0;
        this.showScoreVar = true;
        this.sound.playClick();
        this.draw();
        await wait(140);
      } else if (blk.type === 'addscore') {
        this.score += Number(blk.val ?? 1);
        this.showScoreVar = true;
        if (this.sound.playStarCollect) this.sound.playStarCollect();
        else this.sound.playNote();
        this.draw();
        if (this.onScoreChange) this.onScoreChange(this.score);
        await wait(180);
      } else if (blk.type === 'spawnstar') {
        this.gameStar.active = true;
        this.gameStar.seq += 1;
        const nextPos = nextStarPosition(this.gameStar.seq, this.cat.x, this.cat.y);
        this.gameStar.x = nextPos.x;
        this.gameStar.y = nextPos.y;
        this.sound.playClick();
        this.draw();
        await wait(160);
      } else if (blk.type === 'touchstar' || blk.type === 'ifedge' || blk.type === 'keyctrl') {
        this.showScoreVar = true;
        if (blk.type === 'touchstar') this.gameStar.active = true;
        this.draw();
        await wait(110);
      }
    };

    const features = analyzeProgramFeatures(program);
    this.gameFeatures = features;
    if (features.hasScoreVar) this.showScoreVar = true;
    if (features.hasSpawnStar) this.gameStar.active = true;

    for (let i = 0; i < program.length; i++) {
      if (!this.running) break;
      if (program[i].type === 'repeat') {
        if (onHighlightRow) onHighlightRow(i);
        const times = Math.max(1, Math.min(12, program[i].val ?? 4));
        const next3 = program[i + 3] && program[i + 3].type === 'nextcolor';
        const bodyEnd = Math.min(program.length - 1, i + (next3 ? 3 : 2));
        for (let l = 0; l < times; l++) {
          for (let j = i + 1; j <= bodyEnd; j++) {
            if (!this.running) break;
            await execOne(j);
          }
        }
        i = bodyEnd;
      } else {
        await execOne(i);
      }
    }
    if (onHighlightRow) onHighlightRow(-1);
    this.running = false;

    // Launch live interactive Star Catcher Mini-Game if program includes arrow-key control!
    if (features.hasKeyControl) {
      this._startInteractiveMiniGame(features);
    }

    // Auto-grade active mission!
    if (this.activeMission > 0 && onMissionCheck) {
      let passed = false;
      if (this.activeMission === 1) passed = this.trails.length >= 4;
      if (this.activeMission === 2) passed = this.starTarget.collected;
      if (this.activeMission === 3) passed = this.trails.length >= 5 && usedColors.size >= 3;
      if (passed) {
        this.sound.playNote();
        this.spawnConfetti();
      }
      onMissionCheck(this.activeMission, passed);
    }
  }

  _startInteractiveMiniGame(features) {
    this.gameMode = true;
    this.showScoreVar = true;
    if (features.hasTouchStar || features.hasSpawnStar) this.gameStar.active = true;
    const pad = document.getElementById('sc-dpad-bar');
    if (pad) pad.classList.remove('hidden');

    const loop = () => {
      if (!this.gameMode) return;
      const prevX = this.cat.x;
      const prevY = this.cat.y;
      const res = stepStarCatcher(
        {
          x: this.cat.x,
          y: this.cat.y,
          dir: this.cat.dir,
          score: this.score,
          starX: this.gameStar.x,
          starY: this.gameStar.y,
          starSeq: this.gameStar.seq
        },
        this.keysDown,
        {
          speed: 4.5 * this.speedMul,
          bounceOnEdge: features.hasEdgeBounce,
          checkStar: this.gameStar.active && features.hasTouchStar
        }
      );

      this.cat.x = res.state.x;
      this.cat.y = res.state.y;
      this.cat.dir = res.state.dir;
      if (res.moved) {
        this.cat.walkPhase += 0.35;
        if (this.penDown) {
          this.trails.push({
            x1: prevX, y1: prevY, x2: this.cat.x, y2: this.cat.y,
            color: PEN_HEX[this.penColorIdx % PEN_HEX.length], width: this.penSize
          });
        }
      }
      if (res.caughtStar) {
        this.score = res.state.score;
        this.gameStar.x = res.state.starX;
        this.gameStar.y = res.state.starY;
        this.gameStar.seq = res.state.starSeq;
        this.cat.speech = `+1 Điểm! (${this.score} ★)`;
        if (this.sound.playStarCollect) this.sound.playStarCollect();
        else this.sound.playNote();
        this.spawnConfetti();
        if (this.onScoreChange) this.onScoreChange(this.score);
      }
      this.updateHUD();
      this.draw();
      this._rafGame = requestAnimationFrame(loop);
    };
    this._rafGame = requestAnimationFrame(loop);
  }
}

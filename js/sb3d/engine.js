import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  makeSurface, makeBumblebee, makeGroundBeetle, makeDragonfly,
  makeInsectView, makeInsectGroup
} from '../../vendor/animajs_071/src/index.js';
import { loadInsectWorld } from '../../vendor/animajs_071/src/loader.js';
import { buildCozyStudyEnvironment } from './desk_world.js?v=89';
import { buildDeskAquarium } from './aquarium.js?v=72';
import { computeNextWalkPosition, detectWalkZone, shouldAutoOpenWindow } from './room_walk_math.js?v=86';

function createRichWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Rich warm honey-oak base
  const plankCount = 8;
  const plankH = c.height / plankCount;
  const plankTones = ['#c78b52', '#be8148', '#cc9259', '#b87a42', '#c4884f', '#b5773f', '#c98e55', '#bd8047'];

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    ctx.fillStyle = plankTones[p % plankTones.length];
    ctx.fillRect(0, y0, c.width, plankH);

    // Organic horizontal wood fibers
    for (let i = 0; i < 95; i++) {
      const fy = y0 + Math.random() * (plankH - 4);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 48, 16, 0.14)' : 'rgba(255, 224, 180, 0.09)';
      ctx.lineWidth = 0.8 + Math.random() * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      const amp = 2 + Math.random() * 4;
      for (let x = 0; x <= c.width; x += 64) {
        ctx.lineTo(x, fy + Math.sin(x * 0.012 + i) * amp);
      }
      ctx.stroke();
    }

    // Plank seam shadow + top highlight bevel
    ctx.fillStyle = 'rgba(62, 30, 10, 0.34)';
    ctx.fillRect(0, y0 + plankH - 3, c.width, 3);
    ctx.fillStyle = 'rgba(255, 232, 198, 0.18)';
    ctx.fillRect(0, y0, c.width, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.4);
  tex.anisotropy = 8;
  return tex;
}

function createSharpenedPencil(colorHex) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 1.35, 6),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
  );
  shaft.castShadow = true;
  g.add(shaft);

  const woodCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xe6c293, roughness: 0.75 })
  );
  woodCone.position.y = 0.765;
  g.add(woodCone);

  const lead = new THREE.Mesh(
    new THREE.ConeGeometry(0.013, 0.06, 10),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  lead.position.y = 0.84;
  g.add(lead);

  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.75, roughness: 0.25 })
  );
  ferrule.position.y = -0.71;
  g.add(ferrule);

  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.65 })
  );
  eraser.position.y = -0.79;
  g.add(eraser);

  return g;
}

export class BookStage {
  constructor(canvasEl, cssLayerEl) {
    this.canvas = canvasEl;
    this.cssLayer = cssLayerEl;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc48b55);
    this.scene.fog = new THREE.Fog(0xc48b55, 22, 68);

    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 220);
    this.camera.position.set(0, 6.6, 5.4);

    // Detect software WebGL (SwiftShader/llvmpipe/WARP) to pace rendering cleanly without changing scene content
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;

    // CSS3D Renderer for sharp left-page HTML
    this.cssScene = new THREE.Scene();
    this.cssRenderer = new CSS3DRenderer();
    this.cssRenderer.setSize(window.innerWidth, window.innerHeight);
    this.cssLayer.appendChild(this.cssRenderer.domElement);

    // OrbitControls — generous natural viewing range so users can smoothly look up at wall/window/board & around desk
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = true;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.minAzimuthAngle = -Math.PI * 0.78;
    this.controls.maxAzimuthAngle = Math.PI * 0.78;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 12.5;
    this.controls.target.set(0, 0.28, 0.15);

    // Free-roam 3D exploration state (Arrow keys / WASD + on-screen walk pad)
    this.walkInput = { forward: false, backward: false, left: false, right: false, up: false, down: false };
    this.isFreeRoam = false;
    this.currentWalkZone = 'room';
    this.onWalkZoneChange = null;
    this.onWalkStart = null;
    this._lastFrameTime = performance.now();
    this._walkDirScratch = new THREE.Vector3();

    // State
    this.isBookOpen = false;
    this.coverPivot = null;
    this.modelGroup = new THREE.Group();
    this.modelGroup.position.set(1.72, 0.23, 0);
    this.scene.add(this.modelGroup);

    this.leftPageEl = document.createElement('div');
    this.leftPageEl.className = 'book-page-dom';
    this.cssObject = new CSS3DObject(this.leftPageEl);
    this.cssObject.scale.set(0.005, 0.005, 0.005);
    this.cssObject.position.set(-1.72, 0.245, 0);
    this.cssObject.rotation.x = -Math.PI / 2;
    this.cssObject.visible = false;
    this.cssScene.add(this.cssObject);

    // Razor-sharp CSS3D Right Textbook Page (matches left page clarity & contrast 100%!)
    this.rightPageEl = document.createElement('div');
    this.rightPageEl.className = 'book-page-dom book-page-right-dom';
    this.rightCssObject = new CSS3DObject(this.rightPageEl);
    this.rightCssObject.scale.set(0.005, 0.005, 0.005);
    this.rightCssObject.position.set(1.72, 0.265, 0);
    this.rightCssObject.rotation.x = -Math.PI / 2;
    this.rightCssObject.visible = false;
    this.cssScene.add(this.rightCssObject);

    // True CSS3D Two-Sided Page-Flip Leaf hinged at spine (sits cleanly ABOVE both CSS3D pages!)
    this.cssFlipPivot = new THREE.Group();
    this.cssFlipPivot.position.set(0, 0.285, 0);
    this.cssFlipPivot.visible = false;
    this.cssScene.add(this.cssFlipPivot);

    this.flipFrontEl = document.createElement('div');
    this.flipFrontEl.className = 'book-flip-face book-flip-front';
    this.flipFrontEl.innerHTML = '<div class="flip-page-inner"></div><div class="flip-shade"></div>';
    this.flipFrontObj = new CSS3DObject(this.flipFrontEl);
    this.flipFrontObj.scale.set(0.005, 0.005, 0.005);
    this.flipFrontObj.position.set(1.72, 0, 0);
    this.flipFrontObj.rotation.set(-Math.PI / 2, 0, 0);

    this.flipBackEl = document.createElement('div');
    this.flipBackEl.className = 'book-flip-face book-flip-back';
    this.flipBackEl.innerHTML = '<div class="flip-page-inner"></div><div class="flip-shade"></div>';
    this.flipBackObj = new CSS3DObject(this.flipBackEl);
    this.flipBackObj.scale.set(0.005, 0.005, 0.005);
    this.flipBackObj.position.set(1.72, 0, 0);
    this.flipBackObj.rotation.set(-Math.PI / 2, Math.PI, 0);

    this.cssFlipPivot.add(this.flipFrontObj, this.flipBackObj);
    this._activeFlip = null;
    this._setFlipVisible(false);

    this.tweens = [];
    this.updateCallbacks = [];
    this.clickableMeshes = [];
    this.deskClickables = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this._buildLighting();
    this._buildDesk();
    buildCozyStudyEnvironment(this);
    buildDeskAquarium(this);
    this._buildBook();
    this._initAnimaWildlife();
    this._bindEvents();
    this._animate();
  }

  async _initAnimaWildlife() {
    try {
      const models = await loadInsectWorld(
        new URL('../../vendor/animajs/assets/insects.glb', import.meta.url),
        new URL('../../vendor/animajs/assets/insects-far.glb', import.meta.url)
      );
      const animaRoot = new THREE.Group();
      // Scale metres -> desk world units (14x makes 2-3cm insects ~0.3-0.45 desk units)
      const S = 14.0;
      this.scene.add(animaRoot);

      // Open wooden desk spot on the front-left/bottom-left so the beetle crawls visibly on the wood!
      const deskGround = makeSurface({ origin: new THREE.Vector3(-4.1 / S, 0.002, 1.1 / S) });
      // 3 wide-ranging bumblebees gliding smoothly & periodically perching on the Coffee Tree blossoms and Aquarium glass rim!
      const beeBases = [
        { cx: 3.15, cy: 1.52, cz: -2.85, rx: 1.05, ry: 0.20, rz: 0.58, wx: 0.42, wz: 0.56, ph: 0.0, period: 13.0, perch: [3.12, 1.44, -2.92] }, // Coffee tree blossom
        { cx: 1.95, cy: 1.38, cz: -2.65, rx: 1.15, ry: 0.18, rz: 0.50, wx: 0.36, wz: 0.48, ph: 2.1, period: 14.5, perch: [1.06, 1.01, -2.83] }, // Aquarium front-right glass rim (feet flush on rim!)
        { cx: 3.55, cy: 1.44, cz: -2.25, rx: 0.90, ry: 0.20, rz: 0.65, wx: 0.46, wz: 0.38, ph: 4.2, period: 15.0, perch: [3.44, 1.30, -2.86] }  // Coffee tree leaf/branch
      ];
      const flowerSockets = beeBases.map(b =>
        makeSurface({ origin: new THREE.Vector3(b.cx / S, b.cy / S, b.cz / S) }).sample(0, 0, 0)
      );
      // Wide open air above the entire upper desk (stacked books <-> aquarium <-> Doraemon clock <-> coffee tree)
      const airPlane = makeSurface({ origin: new THREE.Vector3(0.32 / S, 1.42 / S, -2.62 / S) });

      const beetleMotion = makeGroundBeetle({ ground: deskGround });
      const beeMotions = flowerSockets.map((sock, idx) =>
        makeBumblebee({
          model: models.get('bumblebee'),
          flower: () => sock,
          home: sock,
          phase: idx * 2.15
        })
      );
      // Period 7.0s synced with 14.0s landing cycle so dragonfly approaches aquarium naturally without jerking!
      const dfMotion = makeDragonfly({ water: airPlane, length: 0.42, width: 0.18, clearance: 0.04, period: 7.0 });

      const beetleBatch = makeInsectGroup(animaRoot, models.get('ground-beetle'), 1);
      const beeBatch = makeInsectGroup(animaRoot, models.get('bumblebee'), 3);
      const dfBatch = makeInsectGroup(animaRoot, models.get('dragonfly'), 1);
      [beetleBatch, beeBatch, dfBatch].forEach(b => {
        for (const p of b.parts) {
          p.mesh.castShadow = !p.side;
          p.mesh.frustumCulled = false;
        }
      });

      const wind = new THREE.Vector3(0.3, 0, 0.1);

      this.deskAnimCallbacks = this.deskAnimCallbacks || [];
      this.deskAnimCallbacks.push((t) => {
        // Continuously glide bee sockets along smooth 3D curves for silky-smooth wide flight!
        flowerSockets.forEach((sock, i) => {
          const b = beeBases[i];
          sock.position.set(
            (b.cx + Math.sin(t * b.wx + b.ph) * b.rx) / S,
            (b.cy + Math.sin(t * 0.85 + b.ph) * b.ry) / S,
            (b.cz + Math.cos(t * b.wz + b.ph) * b.rz) / S
          );
          sock.up.set(0.05 * Math.sin(t * 1.6 + i), 1, 0.04 * Math.cos(t * 1.4 + i)).normalize();
        });

        animaRoot.scale.setScalar(1);
        animaRoot.updateMatrixWorld(true);

        beetleBatch.reset();
        beetleBatch.place(beetleMotion({ seconds: t, wind }));
        beetleBatch.finish();

        beeBatch.reset();
        const quint = (u) => u * u * u * (u * (u * 6 - 15) + 10);
        const yUp = new THREE.Vector3(0, 1, 0);
        beeMotions.forEach((bm, idx) => {
          const b = beeBases[idx];
          const bPose = bm({ seconds: t + idx * 1.4, wind });
          if (bPose && bPose.position) {
            // Smooth flight -> gentle 1.6s descent -> 4.0s REAL perch (wings stop, flight = 0!) on coffee tree or aquarium rim -> 1.4s lift-off!
            const cyc = (t + idx * 4.5) % b.period;
            let bBlend = 0;
            if (cyc >= 5.5 && cyc < 7.1) bBlend = quint((cyc - 5.5) / 1.6);
            else if (cyc >= 7.1 && cyc < 11.1) bBlend = 1;
            else if (cyc >= 11.1 && cyc < 12.5) bBlend = quint(1 - (cyc - 11.1) / 1.4);

            if (bBlend > 0.001) {
              const pTarget = new THREE.Vector3(b.perch[0] / S, b.perch[1] / S, b.perch[2] / S);
              bPose.position.lerp(pTarget, bBlend);
              const pFwd = new THREE.Vector3(-0.35, 0.02, 0.94).normalize();
              bPose.forward.lerp(pFwd, bBlend).normalize();
              bPose.up.lerp(yUp, bBlend).normalize();
              if (bPose.across) bPose.across.crossVectors(bPose.forward, bPose.up).normalize();
              bPose.pitch *= (1 - bBlend);
              bPose.bank *= (1 - bBlend);
              bPose.flight *= (1 - bBlend);
            }
          }
          beeBatch.place(bPose);
        });
        beeBatch.finish();

        dfBatch.reset();
        const dfPose = dfMotion({ seconds: t, wind });
        // 13s natural cycle: 0..5.0s wide patrol -> 5.0..6.8s silky descent -> 6.8..11.4s REAL 4.6s calm perch (flight = 0!) on front-center glass rim (y=0.93) -> 11.4..13s lift-off!
        if (dfPose && dfPose.position) {
          const cycle = t % 13.0;
          let blend = 0;
          if (cycle >= 5.0 && cycle < 6.8) {
            blend = quint((cycle - 5.0) / 1.8);
          } else if (cycle >= 6.8 && cycle < 11.4) {
            blend = 1;
          } else if (cycle >= 11.4) {
            blend = quint(1 - (cycle - 11.4) / 1.6);
          }
          if (blend > 0.001) {
            // Rim is at y=0.92, z=-2.83; scaled dragonfly (0.68x) thorax sits at y=1.05 so all 6 leg tips touch flush ON TOP of the glass rim!
            const perchPos = new THREE.Vector3(0.24 / S, 1.05 / S, -2.83 / S);
            dfPose.position.lerp(perchPos, blend);
            const perchFwd = new THREE.Vector3(0.84, 0.03, 0.54).normalize();
            dfPose.forward.lerp(perchFwd, blend).normalize();
            dfPose.up.lerp(yUp, blend).normalize();
            if (dfPose.across) dfPose.across.crossVectors(dfPose.forward, dfPose.up).normalize();
            dfPose.pitch *= (1 - blend);
            dfPose.bank *= (1 - blend);
            dfPose.flight *= (1 - blend);
          }
          dfPose.scale = 0.68;
        }
        dfBatch.place(dfPose);
        dfBatch.finish();

        animaRoot.scale.setScalar(S);
        animaRoot.updateMatrixWorld(true);
      });
    } catch (err) {
      console.warn('animaJS wildlife skipped:', err);
    }
  }

  _buildLighting() {
    // Warm sunlit room fill
    const hemi = new THREE.HemisphereLight(0xfff4df, 0x7c4d28, 0.75);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    // Golden afternoon sunlight key light
    const sun = new THREE.DirectionalLight(0xffebd0, 2.3);
    this.sunLight = sun;
    sun.position.set(5.5, 9.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 26;
    const d = 7.5;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 3;
    this.scene.add(sun);

    // Warm desk lamp bounce from upper-left
    const lampLight = new THREE.PointLight(0xffb45c, 2.2, 12);
    lampLight.position.set(-4.5, 3.0, -2.8);
    this.fillLampLight = lampLight;
    this.scene.add(lampLight);

    // Subtle cool rim light from back-right for 3D separation
    const rim = new THREE.DirectionalLight(0xdbeafe, 0.45);
    rim.position.set(-5, 4, -6);
    this.rimLight = rim;
    this.scene.add(rim);
  }

  _buildDesk() {
    const woodTex = createRichWoodTexture();
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(14.52, 0.4, 12.82),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.68, metalness: 0.04 })
    );
    // Clamped strictly inside Lớp 4A walls (x ∈ [-7.26, +7.26], z ∈ [-5.12, +7.70]) so zero slab sticks out into the campus!
    desk.position.set(0, -0.2, 1.29);
    desk.receiveShadow = true;
    this.scene.add(desk);

    // 1. Hyper-Detailed Hollow Ceramic Desk Organizer & Realistic Stationery (top-left)
    const cupGroup = new THREE.Group();
    cupGroup.position.set(-4.2, 0, -2.7);

    // Hollow sculpted ceramic cup using LatheGeometry (real thick rounded rim + deep hollow cavity!)
    const cupProfile = [
      new THREE.Vector2(0.0,  0.0),
      new THREE.Vector2(0.35, 0.0),
      new THREE.Vector2(0.38, 0.06),
      new THREE.Vector2(0.43, 0.88),
      new THREE.Vector2(0.42, 0.96),
      new THREE.Vector2(0.38, 0.98),
      new THREE.Vector2(0.35, 0.94),
      new THREE.Vector2(0.31, 0.10),
      new THREE.Vector2(0.0,  0.10)
    ];
    const cupGeo = new THREE.LatheGeometry(cupProfile, 36);
    const cupCeramicMat = new THREE.MeshStandardMaterial({ color: 0xc24d36, roughness: 0.32, metalness: 0.06 });
    const cupMesh = new THREE.Mesh(cupGeo, cupCeramicMat);
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;
    cupGroup.add(cupMesh);

    // Brushed-gold base ring & decorative middle fluted collar
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.82, roughness: 0.24 });
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.022, 12, 32), goldTrimMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.05;
    const midBand = new THREE.Mesh(new THREE.CylinderGeometry(0.422, 0.415, 0.06, 32, 1, true), goldTrimMat);
    midBand.position.y = 0.72;
    cupGroup.add(baseRing, midBand);

    // Subtle vertical fluted ceramic ribs around the cup
    const ribMat = new THREE.MeshStandardMaterial({ color: 0xb3432e, roughness: 0.38 });
    for (let r = 0; r < 14; r++) {
      const a = (r / 14) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.60, 6), ribMat);
      rib.position.set(Math.cos(a) * 0.405, 0.39, Math.sin(a) * 0.405);
      cupGroup.add(rib);
    }

    // A. Two Realistic Hexagonal Wooden Pencils (yellow & teal)
    [
      { col: 0xf59e0b, x: -0.14, z: -0.06, rx: 0.14, rz: 0.16, y: 0.86 },
      { col: 0x0d9488, x:  0.04, z: -0.15, rx: -0.12, rz: -0.08, y: 0.90 }
    ].forEach(pSpec => {
      const p = createSharpenedPencil(pSpec.col);
      p.position.set(pSpec.x, pSpec.y, pSpec.z);
      p.rotation.set(pSpec.rx, 0, pSpec.rz);
      cupGroup.add(p);
    });

    // B. Realistic Ballpoint Pen (navy barrel, chrome clip, silver clicker!)
    const penGroup = new THREE.Group();
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });
    const penBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 1.25, 14),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.12 })
    );
    const penGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.040, 0.040, 0.30, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 })
    );
    penGrip.position.y = 0.25;
    const penClicker = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.12, 12), chromeMat);
    penClicker.position.y = 0.67;
    const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.32, 0.022), chromeMat);
    penClip.position.set(0.042, 0.44, 0);
    penGroup.add(penBody, penGrip, penClicker, penClip);
    penGroup.position.set(0.16, 0.82, 0.06);
    penGroup.rotation.set(-0.14, 0.4, -0.18);
    cupGroup.add(penGroup);

    // C. Chunky Chisel-Tip Highlighter Marker (vibrant coral-orange with cap)
    const hlGroup = new THREE.Group();
    const hlBody = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 1.05, 0.075, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34 })
    );
    const hlCap = new THREE.Mesh(
      new RoundedBoxGeometry(0.118, 0.30, 0.082, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    hlCap.position.y = 0.56;
    hlGroup.add(hlBody, hlCap);
    hlGroup.position.set(-0.10, 0.76, 0.14);
    hlGroup.rotation.set(0.16, -0.35, 0.14);
    cupGroup.add(hlGroup);

    // D. Wooden School Ruler with crisp painted cm tick marks!
    const rCan = document.createElement('canvas');
    rCan.width = 64; rCan.height = 256;
    const rCtx = rCan.getContext('2d');
    rCtx.fillStyle = '#e6c28b';
    rCtx.fillRect(0, 0, 64, 256);
    rCtx.fillStyle = '#5c3a1e';
    for (let y = 12; y < 248; y += 10) {
      const len = y % 50 === 12 ? 26 : 14;
      rCtx.fillRect(0, y, len, 2);
    }
    const rTex = new THREE.CanvasTexture(rCan);
    rTex.colorSpace = THREE.SRGBColorSpace;
    const cupRuler = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 1.55, 0.025),
      new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.65 })
    );
    cupRuler.position.set(0.08, 0.92, -0.04);
    cupRuler.rotation.set(-0.12, 0.25, -0.14);
    cupRuler.castShadow = true;
    cupGroup.add(cupRuler);

    // E. Mini Craft Scissors peeking out of the cup!
    const scisGroup = new THREE.Group();
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38 });
    [-0.07, 0.07].forEach(hx => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 10, 20), handleMat);
      loop.position.set(hx, 0.62, 0);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.55, 0.012), chromeMat);
      blade.position.set(hx * 0.3, 0.28, 0);
      scisGroup.add(loop, blade);
    });
    scisGroup.position.set(-0.16, 0.58, -0.10);
    scisGroup.rotation.set(0.10, 0.65, 0.20);
    cupGroup.add(scisGroup);

    this.scene.add(cupGroup);

    // 2. Realistic Stacked Hardcover Books using REAL Vietnamese Textbook Cover Images!
    const stackLoader = new THREE.TextureLoader();
    const pageStripeCan = document.createElement('canvas');
    pageStripeCan.width = 64; pageStripeCan.height = 64;
    const psCtx = pageStripeCan.getContext('2d');
    psCtx.fillStyle = '#f6efe0';
    psCtx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 4) {
      psCtx.fillStyle = 'rgba(130, 100, 65, 0.28)';
      psCtx.fillRect(0, y, 64, 1);
    }
    const pageStripeTex = new THREE.CanvasTexture(pageStripeCan);
    pageStripeTex.wrapS = pageStripeTex.wrapT = THREE.RepeatWrapping;
    pageStripeTex.repeat.set(2, 2);

    const stackSpecs = [
      { col: 0x1e4e79, img: 'assets/covers/cong_nghe.jpg', rot: -0.05 },
      { col: 0xb45309, img: 'assets/covers/toan.jpg',      rot:  0.04 },
      { col: 0xb91c1c, img: 'assets/covers/tieng_viet.jpg',rot: -0.02 }
    ];
    stackSpecs.forEach((sp, i) => {
      const bg = new THREE.Group();
      bg.position.set(-2.15, 0.14 + i * 0.28, -3.25);
      bg.rotation.y = sp.rot;

      const cMat = new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.5 });
      const realTex = stackLoader.load(sp.img);
      realTex.colorSpace = THREE.SRGBColorSpace;
      realTex.anisotropy = 8;
      const topCoverMat = new THREE.MeshStandardMaterial({ map: realTex, roughness: 0.42 });
      const pMat = new THREE.MeshStandardMaterial({ map: pageStripeTex, roughness: 0.85 });
      const goldBand = new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.7, roughness: 0.28 });

      const pages = new THREE.Mesh(new RoundedBoxGeometry(1.72, 0.21, 2.25, 2, 0.02), pMat);
      pages.position.x = 0.04;
      const topC = new THREE.Mesh(
        new THREE.BoxGeometry(1.82, 0.04, 2.36),
        [cMat, cMat, topCoverMat, cMat, cMat, cMat]
      );
      topC.position.y = 0.115;
      const botC = new THREE.Mesh(new RoundedBoxGeometry(1.82, 0.04, 2.36, 2, 0.015), cMat);
      botC.position.y = -0.115;
      const spineC = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.27, 2.36, 3, 0.03), cMat);
      spineC.position.x = -0.88;

      [-0.75, 0.75].forEach(rz => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), goldBand);
        rib.position.set(-0.88, 0, rz);
        bg.add(rib);
      });

      [pages, topC, botC, spineC].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
      bg.add(pages, topC, botC, spineC);
      this.scene.add(bg);
    });

    // Detailed Reading Glasses resting on top book
    const glassGroup = new THREE.Group();
    glassGroup.position.set(-2.15, 0.87, -3.25);
    glassGroup.rotation.y = 0.12;
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.28 });
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1 });
    [-0.22, 0.22].forEach(gx => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 28), frameMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.x = gx;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), lensMat);
      lens.rotation.x = -Math.PI / 2;
      lens.position.x = gx;
      glassGroup.add(rim, lens);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    glassGroup.add(bridge);
    this.scene.add(glassGroup);

    // 3. Detailed Potted Coffee Tree (Cây Cà Phê Tây Nguyên cành lả trong chậu gốm!)
    const coffeeGroup = new THREE.Group();
    coffeeGroup.position.set(3.25, 0, -3.05);

    const potMat = new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.72 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.56, 24), potMat);
    pot.position.y = 0.28;
    pot.castShadow = true;
    pot.receiveShadow = true;
    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.46, 0.11, 24), potMat);
    potRim.position.y = 0.54;
    potRim.castShadow = true;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: 0x3e2718, roughness: 0.96 })
    );
    soil.position.y = 0.57;
    coffeeGroup.add(pot, potRim, soil);

    // Swaying tree canopy group
    const treeCanopy = new THREE.Group();
    treeCanopy.position.set(0, 0.56, 0);
    coffeeGroup.add(treeCanopy);

    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b6e35, roughness: 0.34, metalness: 0.05, side: THREE.DoubleSide });
    const youngLeafMat = new THREE.MeshStandardMaterial({ color: 0x349c4b, roughness: 0.36, side: THREE.DoubleSide });
    const cherryRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.08 });
    const cherryGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 });
    const blossomMat = new THREE.MeshStandardMaterial({ color: 0xfffef7, roughness: 0.4, emissive: 0xfef3c7, emissiveIntensity: 0.22 });

    // Curved central woody trunk
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.03, 0.38, 0.02),
      new THREE.Vector3(-0.02, 0.78, -0.01),
      new THREE.Vector3(0.02, 1.05, 0.02)
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.052, 8, false), barkMat);
    trunk.castShadow = true;
    treeCanopy.add(trunk);

    // Helper: realistic glossy pointed coffee leaf
    const leafGeo = new THREE.SphereGeometry(0.11, 10, 8);
    leafGeo.scale(0.55, 0.14, 1.55);

    // 5 gracefully arching/drooping ("cành lả") coffee branches radiating outward
    const branchSpecs = [
      { y: 0.38, yaw: 0.3, len: 0.58, droop: -0.14 },
      { y: 0.46, yaw: 2.3, len: 0.56, droop: -0.15 },
      { y: 0.55, yaw: 4.3, len: 0.54, droop: -0.12 },
      { y: 0.72, yaw: 1.2, len: 0.48, droop: -0.08 },
      { y: 0.80, yaw: 3.4, len: 0.46, droop: -0.07 },
      { y: 0.94, yaw: 5.4, len: 0.34, droop:  0.02 }
    ];

    branchSpecs.forEach((b, bIdx) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(0, b.y, 0);
      bGroup.rotation.y = b.yaw;

      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(b.len * 0.45, 0.09, 0),
        new THREE.Vector3(b.len * 0.85, 0.02 + b.droop * 0.5, 0),
        new THREE.Vector3(b.len, b.droop, 0)
      ]);
      const branchMesh = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 10, 0.02, 6, false), barkMat);
      branchMesh.castShadow = true;
      bGroup.add(branchMesh);

      // Opposite pairs of glossy coffee leaves + ripe cherries & white blossoms along each branch!
      for (let k = 1; k <= 3; k++) {
        const u = k / 3.3;
        const pt = bCurve.getPoint(u);
        [-1, 1].forEach((side) => {
          const lf = new THREE.Mesh(leafGeo, k === 3 ? youngLeafMat : leafMat);
          lf.position.copy(pt).add(new THREE.Vector3(0.03, 0.02, side * 0.1));
          lf.rotation.y = side * 0.72;
          lf.rotation.x = side * 0.22;
          lf.rotation.z = -0.22 - u * 0.18; // graceful drooping leaf tip!
          lf.castShadow = true;
          bGroup.add(lf);
        });

        // Cluster of ripe red/gold coffee cherries at node 1 & 2
        if (k <= 2) {
          for (let c = 0; c < 3; c++) {
            const cherry = new THREE.Mesh(
              new THREE.SphereGeometry(0.034, 8, 8),
              (bIdx + c) % 4 === 0 ? cherryGoldMat : cherryRedMat
            );
            cherry.position.copy(pt).add(new THREE.Vector3((c - 1) * 0.03, -0.025, (c % 2 === 0 ? 1 : -1) * 0.035));
            bGroup.add(cherry);
          }
        }
        // White star-like coffee blossom at outer node for the bumblebees!
        if (k === 2 || k === 3) {
          const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), blossomMat);
          fl.position.copy(pt).add(new THREE.Vector3(0.02, 0.045, 0));
          bGroup.add(fl);
        }
      }
      treeCanopy.add(bGroup);
    });

    // Top crown leaves + blossom
    for (let i = 0; i < 4; i++) {
      const topLeaf = new THREE.Mesh(leafGeo, youngLeafMat);
      topLeaf.position.set(Math.cos(i * 1.57) * 0.1, 1.06, Math.sin(i * 1.57) * 0.1);
      topLeaf.rotation.y = i * 1.57;
      topLeaf.rotation.z = -0.35;
      treeCanopy.add(topLeaf);
    }
    const topBlossom = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), blossomMat);
    topBlossom.position.set(0.02, 1.12, 0.02);
    treeCanopy.add(topBlossom);

    this.scene.add(coffeeGroup);
    this.deskAnimCallbacks = this.deskAnimCallbacks || [];
    this.deskAnimCallbacks.push((t) => {
      // Gentle tropical breeze swaying the coffee tree!
      treeCanopy.rotation.z = Math.sin(t * 1.35) * 0.032;
      treeCanopy.rotation.x = Math.cos(t * 1.05) * 0.022;
    });

    // 4. Hollow Ceramic Coffee Mug with NHP V2 Logo + Visible Dark Coffee + Rising Steam!
    const mugGroup = new THREE.Group();
    mugGroup.position.set(4.55, 0, -2.55);
    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x9c6e44, roughness: 0.9 })
    );
    coaster.position.y = 0.02;
    coaster.receiveShadow = true;

    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.22, side: THREE.DoubleSide });
    const mugOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.68, 32, 1, true), ceramicMat);
    mugOuter.position.y = 0.36;
    mugOuter.castShadow = true;
    const mugBottom = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), ceramicMat);
    mugBottom.rotation.x = Math.PI / 2;
    mugBottom.position.y = 0.025;
    const mugLip = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.026, 12, 32), ceramicMat);
    mugLip.rotation.x = Math.PI / 2;
    mugLip.position.y = 0.7;

    // Visible glossy dark espresso/coffee + golden crema ring inside hollow mug!
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.33, 28),
      new THREE.MeshStandardMaterial({ color: 0x2c150a, roughness: 0.12, metalness: 0.12 })
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.61;
    const crema = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.32, 28),
      new THREE.MeshBasicMaterial({ color: 0x8b5a2b, transparent: true, opacity: 0.55 })
    );
    crema.rotation.x = -Math.PI / 2;
    crema.position.y = 0.614;

    // Official NHP V2 Transparent Logo decal curved smoothly onto the front of the mug!
    const mugLogoTex = new THREE.TextureLoader().load('assets/nhp_logo_transparent_512px.png');
    mugLogoTex.colorSpace = THREE.SRGBColorSpace;
    const mugDecal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.366, 0.346, 0.42, 24, 1, true, -0.58, 1.16),
      new THREE.MeshBasicMaterial({ map: mugLogoTex, transparent: true, depthWrite: false })
    );
    mugDecal.position.y = 0.36;

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.036, 10, 20, Math.PI),
      ceramicMat
    );
    handle.position.set(0.35, 0.36, 0);
    handle.rotation.z = -Math.PI / 2;

    // Soft rising coffee steam wisps
    const steamCan = document.createElement('canvas');
    steamCan.width = 64; steamCan.height = 64;
    const stCtx = steamCan.getContext('2d');
    const stGrad = stCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
    stGrad.addColorStop(0, 'rgba(255,255,255,0.65)');
    stGrad.addColorStop(0.5, 'rgba(255,250,240,0.28)');
    stGrad.addColorStop(1, 'rgba(255,255,255,0)');
    stCtx.fillStyle = stGrad;
    stCtx.fillRect(0, 0, 64, 64);
    const steamTex = new THREE.CanvasTexture(steamCan);

    const steamPuffs = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.45, depthWrite: false }));
      sp.userData = { phase: i / 6, driftX: (i % 2 === 0 ? 1 : -1) * 0.05 };
      sp.position.set(0, 0.72 + (i / 6) * 0.65, 0);
      mugGroup.add(sp);
      steamPuffs.push(sp);
    }

    mugGroup.add(coaster, mugOuter, mugBottom, mugLip, coffee, crema, mugDecal, handle);
    this.scene.add(mugGroup);

    this.deskAnimCallbacks = this.deskAnimCallbacks || [];
    this.deskAnimCallbacks.push((t) => {
      steamPuffs.forEach((sp) => {
        const cycle = (t * 0.32 + sp.userData.phase) % 1;
        sp.position.y = 0.68 + cycle * 0.78;
        sp.position.x = Math.sin(t * 1.4 + sp.userData.phase * 6) * 0.07 + sp.userData.driftX * cycle;
        sp.position.z = Math.cos(t * 1.1 + sp.userData.phase * 5) * 0.05;
        const sc = 0.16 + cycle * 0.34;
        sp.scale.set(sc, sc * 1.25, 1);
        sp.material.opacity = Math.sin(cycle * Math.PI) * 0.48;
      });
    });

    // 5. Sticky note with subtle lines + 2 sharpened pencils lying on desk
    const nc = document.createElement('canvas');
    nc.width = 128; nc.height = 128;
    const nctx = nc.getContext('2d');
    nctx.fillStyle = '#fef08a';
    nctx.fillRect(0, 0, 128, 128);
    nctx.fillStyle = 'rgba(120, 90, 20, 0.35)';
    [32, 54, 76, 98].forEach(y => nctx.fillRect(16, y, 88 - (y % 20), 4));
    const noteTex = new THREE.CanvasTexture(nc);
    noteTex.colorSpace = THREE.SRGBColorSpace;
    const note = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.012, 0.82),
      new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.88 })
    );
    note.position.set(0.42, 0.006, -2.92);
    note.rotation.y = 0.14;
    note.receiveShadow = true;
    this.scene.add(note);

    const deskPen1 = createSharpenedPencil(0x2563eb);
    deskPen1.rotation.z = Math.PI / 2;
    deskPen1.rotation.y = 0.12;
    deskPen1.position.set(-0.65, 0.04, -2.88);
    const deskPen2 = createSharpenedPencil(0xfacc15);
    deskPen2.rotation.z = Math.PI / 2;
    deskPen2.rotation.y = -0.15;
    deskPen2.position.set(-0.48, 0.04, -2.65);
    this.scene.add(deskPen1, deskPen2);

    // 6. Cute Doraemon-Style 3D Twin-Bell Alarm Clock (sky-blue shell, red 3D nose, whiskers, red collar + golden bell!)
    const clockGroup = new THREE.Group();
    clockGroup.position.set(2.08, 0, -3.02);
    clockGroup.rotation.y = -0.22;

    const doraBlueMat = new THREE.MeshStandardMaterial({ color: 0x0096e6, roughness: 0.26, metalness: 0.08 });
    const doraWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32 });
    const doraRedMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.28, metalness: 0.08 });
    const doraGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.22 });
    const doraChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });

    // Rounded sky-blue Doraemon clock housing
    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.26, 32), doraBlueMat);
    clockBody.rotation.x = Math.PI / 2;
    clockBody.position.y = 0.49;
    clockBody.castShadow = true;
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.032, 12, 32), doraWhiteMat);
    clockRim.position.set(0, 0.49, 0.125);

    // Custom painted Doraemon clock dial (eyes, whiskers, smile, 12-3-6-9 numerals!)
    const dialCan = document.createElement('canvas');
    dialCan.width = 256; dialCan.height = 256;
    const dctx = dialCan.getContext('2d');
    dctx.fillStyle = '#0096e6';
    dctx.fillRect(0, 0, 256, 256);
    dctx.fillStyle = '#ffffff';
    dctx.beginPath(); dctx.arc(128, 140, 102, 0, Math.PI * 2); dctx.fill();
    // Cute oval eyes at top
    dctx.strokeStyle = '#1e293b'; dctx.lineWidth = 4;
    dctx.fillStyle = '#ffffff';
    dctx.beginPath(); dctx.ellipse(106, 54, 20, 25, 0, 0, Math.PI * 2); dctx.fill(); dctx.stroke();
    dctx.beginPath(); dctx.ellipse(150, 54, 20, 25, 0, 0, Math.PI * 2); dctx.fill(); dctx.stroke();
    dctx.fillStyle = '#0f172a';
    dctx.beginPath(); dctx.arc(112, 56, 7, 0, Math.PI * 2); dctx.fill();
    dctx.beginPath(); dctx.arc(144, 56, 7, 0, Math.PI * 2); dctx.fill();
    dctx.fillStyle = '#ffffff';
    dctx.beginPath(); dctx.arc(114, 53, 2.5, 0, Math.PI * 2); dctx.fill();
    dctx.beginPath(); dctx.arc(142, 53, 2.5, 0, Math.PI * 2); dctx.fill();
    // Whiskers (3 left, 3 right)
    dctx.strokeStyle = '#334155'; dctx.lineWidth = 3;
    [[54, 118, 92, 126], [50, 138, 90, 138], [54, 158, 92, 150],
     [202, 118, 164, 126], [206, 138, 166, 138], [202, 158, 164, 150]].forEach(([x1, y1, x2, y2]) => {
      dctx.beginPath(); dctx.moveTo(x1, y1); dctx.lineTo(x2, y2); dctx.stroke();
    });
    // Happy smile curve
    dctx.strokeStyle = '#e11d48'; dctx.lineWidth = 4;
    dctx.beginPath(); dctx.arc(128, 156, 48, 0.22 * Math.PI, 0.78 * Math.PI); dctx.stroke();
    // Crisp hour tick dots
    dctx.fillStyle = '#0284c7';
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      dctx.beginPath();
      dctx.arc(128 + Math.cos(a) * 86, 138 + Math.sin(a) * 86, h % 3 === 0 ? 5.5 : 3, 0, Math.PI * 2);
      dctx.fill();
    }

    const dialTex = new THREE.CanvasTexture(dialCan);
    dialTex.colorSpace = THREE.SRGBColorSpace;
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.41, 32), new THREE.MeshBasicMaterial({ map: dialTex }));
    dial.position.set(0, 0.49, 0.133);

    // Iconic 3D shiny red Doraemon nose right at clock center!
    const doraNose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 14), doraRedMat);
    doraNose.position.set(0, 0.51, 0.16);

    // Red collar + golden Doraemon bell at bottom front!
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 10, 24, Math.PI * 0.55), doraRedMat);
    collar.rotation.z = Math.PI * 1.22;
    collar.position.set(0, 0.38, 0.13);
    const doraBell = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), doraGoldMat);
    doraBell.position.set(0, 0.11, 0.18);
    const bellStripe = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 20), doraRedMat);
    bellStripe.rotation.x = Math.PI / 2;
    bellStripe.position.set(0, 0.11, 0.18);

    // Live moving clock hands (centered on nose!)
    const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.28, 0.012), doraRedMat);
    secHand.position.set(0, 0.51, 0.145);
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.22, 0.014), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    minHand.position.set(0, 0.51, 0.142);

    // Twin sky-blue alarm bells on top + chrome striker hammer + cute white stubby feet!
    const hammerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8), doraChromeMat);
    hammerStem.position.set(0, 0.99, 0);
    const hammerTop = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), doraGoldMat);
    hammerTop.position.set(0, 1.07, 0);

    [-0.28, 0.28].forEach(bx => {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), doraBlueMat);
      bell.position.set(bx, 0.88, 0);
      bell.rotation.z = -bx * 1.4;
      bell.castShadow = true;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), doraWhiteMat);
      foot.scale.set(1.15, 0.65, 1.25);
      foot.position.set(bx * 0.85, 0.06, 0.02);
      clockGroup.add(bell, foot);
    });
    clockGroup.add(clockBody, clockRim, dial, doraNose, collar, doraBell, bellStripe, secHand, minHand, hammerStem, hammerTop);
    this.scene.add(clockGroup);

    // 7. Wooden School Ruler + Dual Eraser right at center-top of desk
    const rulerCan = document.createElement('canvas');
    rulerCan.width = 512; rulerCan.height = 64;
    const rctx = rulerCan.getContext('2d');
    rctx.fillStyle = '#e5bd7c';
    rctx.fillRect(0, 0, 512, 64);
    rctx.fillStyle = '#4a3219';
    for (let x = 16; x < 496; x += 12) {
      const h = x % 48 === 16 ? 24 : 13;
      rctx.fillRect(x, 0, 2, h);
    }
    const rulerTex = new THREE.CanvasTexture(rulerCan);
    rulerTex.colorSpace = THREE.SRGBColorSpace;
    const ruler = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.03, 0.34),
      new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.72 })
    );
    ruler.position.set(0.05, 0.015, -2.55);
    ruler.rotation.y = -0.05;
    ruler.castShadow = true;
    ruler.receiveShadow = true;
    this.scene.add(ruler);

    // Dual-color school eraser
    const erRed = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.11, 0.2, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.85 }));
    erRed.position.set(1.42, 0.055, -2.55);
    const erBlue = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.11, 0.2, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.85 }));
    erBlue.position.set(1.64, 0.055, -2.55);
    erRed.castShadow = erBlue.castShadow = true;
    this.scene.add(erRed, erBlue);

    let doraRingTimer = 0;
    this.registerDeskClick(clockGroup, () => {
      doraRingTimer = 1.9;
      if (window.superbookSound && window.superbookSound.playAlarmRing) {
        window.superbookSound.playAlarmRing();
      }
      if (window.superbookShowToast) {
        window.superbookShowToast('⏰ Reng reng reng! Đồng hồ Doraemon chúc em học giỏi mỗi ngày!');
      }
    });

    this.deskAnimCallbacks = this.deskAnimCallbacks || [];
    this.deskAnimCallbacks.push((t) => {
      secHand.rotation.z = -t * 0.8;
      minHand.rotation.z = -t * 0.04;
      if (doraRingTimer > 0) {
        doraRingTimer = Math.max(0, doraRingTimer - 0.016);
        clockGroup.rotation.z = Math.sin(t * 48) * 0.14;
        clockGroup.position.y = Math.abs(Math.sin(t * 24)) * 0.10;
        hammerTop.position.x = Math.sin(t * 62) * 0.08;
      } else {
        clockGroup.rotation.z *= 0.85;
        clockGroup.position.y *= 0.85;
        hammerTop.position.x *= 0.85;
      }
    });
  }

  _buildBook() {
    this.bookGroup = new THREE.Group();
    this.scene.add(this.bookGroup);

    const coverMat = new THREE.MeshStandardMaterial({ color: 0x16324f, roughness: 0.52 });
    const endpaperMat = new THREE.MeshStandardMaterial({ color: 0xefe5d0, roughness: 0.85 });

    // Striated stacked-paper edge texture
    const ec = document.createElement('canvas');
    ec.width = 64; ec.height = 64;
    const ectx = ec.getContext('2d');
    ectx.fillStyle = '#f5eedc';
    ectx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 3) {
      ectx.fillStyle = y % 6 === 0 ? 'rgba(130, 105, 75, 0.3)' : 'rgba(180, 155, 120, 0.14)';
      ectx.fillRect(0, y, 64, 1);
    }
    const edgeTex = new THREE.CanvasTexture(ec);
    edgeTex.wrapS = edgeTex.wrapT = THREE.RepeatWrapping;
    edgeTex.repeat.set(3, 2);

    const pageTopMat = new THREE.MeshStandardMaterial({ color: 0xf8f0df, roughness: 0.88 });
    const pageEdgeMat = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.85 });

    const makeCurvedPageMesh = (isRight) => {
      const geo = new THREE.BoxGeometry(3.35, 0.16, 4.35, 24, 1, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y > 0) {
          const x = pos.getX(i);
          const u = isRight ? (x + 1.675) / 3.35 : (1.675 - x) / 3.35;
          const arch = Math.sin(u * Math.PI) * 0.045 - (1 - u) * 0.035;
          pos.setY(i, y + arch);
        }
      }
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, [
        pageEdgeMat, pageEdgeMat, pageTopMat, pageTopMat, pageEdgeMat, pageEdgeMat
      ]);
    };

    const rightCover = new THREE.Mesh(new RoundedBoxGeometry(3.52, 0.08, 4.56, 2, 0.02), coverMat);
    rightCover.position.set(1.76, 0.04, 0);
    rightCover.castShadow = true;
    rightCover.receiveShadow = true;
    this.bookGroup.add(rightCover);

    const rightPages = makeCurvedPageMesh(true);
    rightPages.position.set(1.70, 0.15, 0);
    rightPages.castShadow = true;
    rightPages.receiveShadow = true;
    this.bookGroup.add(rightPages);

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.56, 16), coverMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.set(0, 0.09, 0);
    spine.castShadow = true;
    this.bookGroup.add(spine);

    const gutter = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 4.35),
      new THREE.MeshBasicMaterial({ color: 0x7c5f3f, transparent: true, opacity: 0.28 })
    );
    gutter.rotation.x = -Math.PI / 2;
    gutter.position.set(0, 0.215, 0);
    this.bookGroup.add(gutter);

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.014, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })
    );
    ribbon.position.set(0.04, 0.015, 2.52);
    this.bookGroup.add(ribbon);

    this.leftPages = makeCurvedPageMesh(false);
    this.leftPages.position.set(-1.70, 0.15, 0);
    this.leftPages.castShadow = true;
    this.leftPages.receiveShadow = true;
    this.leftPages.visible = false;
    this.bookGroup.add(this.leftPages);

    this.coverPivot = new THREE.Group();
    this.coverPivot.position.set(0, 0.24, 0);
    this.bookGroup.add(this.coverPivot);

    const loader = new THREE.TextureLoader();
    this._coverLoader = loader;
    const coverTex = loader.load('assets/pages/c4.png');
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.center.set(0.5, 0.5);
    coverTex.repeat.set(-1, -1);

    this.bookCoverMat = coverMat;
    this.frontCoverFaceMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.42 });

    const frontCover = new THREE.Mesh(
      new THREE.BoxGeometry(3.52, 0.08, 4.56),
      [
        coverMat, coverMat, endpaperMat,
        this.frontCoverFaceMat,
        coverMat, coverMat
      ]
    );
    frontCover.position.set(-1.76, -0.18, 0);
    frontCover.castShadow = true;
    frontCover.userData.isClosedCover = true;
    this.frontCoverMesh = frontCover;
    this.coverPivot.add(frontCover);

    this.coverPivot.rotation.z = -Math.PI;
    this.modelGroup.visible = false;
  }

  setBookCover(coverUrl, spineHex = 0x16324f) {
    if (!this.frontCoverFaceMat || !this._coverLoader) return;
    const tex = this._coverLoader.load(coverUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.center.set(0.5, 0.5);
    tex.repeat.set(-1, -1);
    this.frontCoverFaceMat.map = tex;
    this.frontCoverFaceMat.needsUpdate = true;
    if (this.bookCoverMat) this.bookCoverMat.color.setHex(spineHex);
  }

  _setFlipVisible(visible) {
    if (!this.cssFlipPivot) return;
    this.cssFlipPivot.visible = visible;
    this.flipFrontObj.visible = visible;
    this.flipBackObj.visible = visible;
    this.flipFrontEl.style.display = visible ? 'block' : 'none';
    this.flipBackEl.style.display = visible ? 'block' : 'none';
  }

  flipPage(direction = 1, opts = {}) {
    if (!this.isBookOpen || !this.cssFlipPivot) return;
    const { frontImg = null, backImg = null, duration = 820, onMid = null, onDone = null } = opts;

    const frontInner = this.flipFrontEl.querySelector('.flip-page-inner');
    const backInner = this.flipBackEl.querySelector('.flip-page-inner');

    const renderFace = (el, imgUrl) => {
      if (imgUrl) {
        el.innerHTML = `<img src="${imgUrl}" alt="" />`;
      } else {
        el.innerHTML = `<div class="flip-paper-lines"></div>`;
      }
    };

    if (direction > 0) {
      // Turning Right -> Left: front shows outgoing right page, back shows incoming left page
      renderFace(frontInner, frontImg);
      renderFace(backInner, backImg || frontImg);
    } else {
      // Turning Left -> Right: back shows outgoing left page, front shows incoming right page
      renderFace(backInner, frontImg);
      renderFace(frontInner, backImg || frontImg);
    }

    this._setFlipVisible(true);
    const startAngle = direction > 0 ? 0 : Math.PI;
    this.cssFlipPivot.rotation.z = startAngle;
    this.flipFrontEl.style.display = startAngle < Math.PI / 2 ? 'block' : 'none';
    this.flipBackEl.style.display = startAngle >= Math.PI / 2 ? 'block' : 'none';

    this._activeFlip = {
      dir: direction > 0 ? 1 : -1,
      startTime: performance.now(),
      duration,
      midFired: false,
      onMid,
      onDone
    };
  }

  _updatePageFlip(now) {
    if (!this._activeFlip) return;
    const fl = this._activeFlip;
    const p = Math.min(1, (now - fl.startTime) / fl.duration);
    // Silky Apple-Books-style ease: smooth lift, graceful arc, gentle landing
    const ease = p < 0.5
      ? 4 * p * p * p
      : 1 - Math.pow(-2 * p + 2, 3) / 2;

    const angle = fl.dir > 0 ? ease * Math.PI : (1 - ease) * Math.PI;
    this.cssFlipPivot.rotation.z = angle;

    // Show ONLY the upward-facing side so zero backface bleed or mirroring can ever occur
    const showFront = angle < Math.PI / 2;
    this.flipFrontObj.visible = showFront;
    this.flipBackObj.visible = !showFront;
    this.flipFrontEl.style.display = showFront ? 'block' : 'none';
    this.flipBackEl.style.display = !showFront ? 'block' : 'none';

    // Subtle lift at spine + realistic paper shading & sheen as page arcs through 90deg
    const bell = Math.sin(p * Math.PI);
    this.cssFlipPivot.position.y = 0.285 + bell * 0.045;

    const frontShade = this.flipFrontEl.querySelector('.flip-shade');
    const backShade = this.flipBackEl.querySelector('.flip-shade');
    if (frontShade) frontShade.style.opacity = String((Math.sin(angle) * 0.42).toFixed(3));
    if (backShade) backShade.style.opacity = String((Math.sin(angle) * 0.38).toFixed(3));

    if (!fl.midFired && p >= 0.48) {
      fl.midFired = true;
      if (fl.onMid) fl.onMid();
    }

    if (p >= 1) {
      this._activeFlip = null;
      this._setFlipVisible(false);
      this.cssFlipPivot.position.y = 0.285;
      if (fl.onDone) fl.onDone();
    }
  }

  openBook(onComplete) {
    if (this.isBookOpen) return;
    this.isBookOpen = true;
    this.leftPages.visible = true;
    this.leftPageEl.style.transition = 'opacity 0.55s ease';
    this.leftPageEl.style.opacity = '0';
    this.modelGroup.scale.set(0.01, 0.01, 0.01);

    // Smooth quintic ease-in-out cover opening + synchronized camera glide
    this.tween(this.coverPivot.rotation, { z: 0 }, 1150, () => {
      if (onComplete) onComplete();
      this.cssObject.visible = true;
      this.modelGroup.visible = true;
      requestAnimationFrame(() => { this.leftPageEl.style.opacity = '1'; });
      this.tween(this.modelGroup.scale, { x: 1, y: 1, z: 1 }, 620, null, 'easeOutBack');
    }, 'easeInOutQuint');

    this.setCameraPreset('book', 1150);
  }

  closeBook() {
    this.isBookOpen = false;
    this.cssObject.visible = false;
    if (this.rightCssObject) this.rightCssObject.visible = false;
    this._setFlipVisible(false);
    this._activeFlip = null;
    this.modelGroup.visible = false;
    this.leftPages.visible = false;
    this.coverPivot.rotation.z = -Math.PI;
    // Start slightly higher & glide gently into the closed cover view
    this.camera.position.set(1.7, 7.2, 6.2);
    this.controls.target.set(1.7, 0.25, 0);
    this.tween(this.camera.position, { x: 1.7, y: 5.3, z: 4.35 }, 900, null, 'easeInOutQuint');
  }

  setCameraPreset(mode, duration = 780) {
    const presets = {
      book: { pos: new THREE.Vector3(0.05, 6.55, 5.35), target: new THREE.Vector3(0, 0.25, 0.15), fov: 38 },
      text: { pos: new THREE.Vector3(-1.72, 4.65, 1.85), target: new THREE.Vector3(-1.72, 0.24, 0.1), fov: 38 },
      model: { pos: new THREE.Vector3(2.15, 3.55, 3.65), target: new THREE.Vector3(1.72, 0.62, -0.05), fov: 38 },
      'scratch-build': { pos: new THREE.Vector3(1.65, 3.35, 3.95), target: new THREE.Vector3(1.65, 0.72, 0.62), fov: 38 },
      window: { pos: new THREE.Vector3(-2.85, 2.08, -5.22), target: new THREE.Vector3(-2.85, -0.05, -13.2), fov: 53 },
      door: { pos: new THREE.Vector3(-2.25, 0.78, -10.65), target: new THREE.Vector3(0.95, 2.35, -5.35), fov: 60 },
      sports: { pos: new THREE.Vector3(3.05, 3.45, -5.05), target: new THREE.Vector3(8.55, -0.95, -11.95), fov: 55 },
      gate: { pos: new THREE.Vector3(9.15, 2.38, -10.85), target: new THREE.Vector3(16.8, 0.88, -11.85), fov: 56 },
      town: { pos: new THREE.Vector3(15.2, 2.55, -8.8), target: new THREE.Vector3(24.0, 1.35, -10.4), fov: 56 },
      'food-table': { pos: new THREE.Vector3(21.80, -1.12, -8.86), target: new THREE.Vector3(22.50, -1.52, -9.28), fov: 44 },
      coffee: { pos: new THREE.Vector3(10.2, 4.25, -9.6), target: new THREE.Vector3(21.4, 2.25, -24.5), fov: 55 },
      roam: { pos: new THREE.Vector3(-1.45, 2.52, 2.25), target: new THREE.Vector3(-2.75, 2.05, -2.6), fov: 46 }
    };
    const isWindow = mode === 'window' || mode === 'door' || mode === 'sports' || mode === 'gate' || mode === 'town' || mode === 'food-table' || mode === 'coffee';
    const isExplorer = isWindow || mode === 'roam';
    this.currentPreset = mode;
    this.isFreeRoam = mode === 'roam' || mode === 'door' || mode === 'sports' || mode === 'gate' || mode === 'town' || mode === 'food-table' || mode === 'coffee';
    if (this.controls) {
      if (isExplorer) {
        this.controls.minPolarAngle = 0.12;
        this.controls.maxPolarAngle = Math.PI * 0.86;
        this.controls.minAzimuthAngle = -Infinity;
        this.controls.maxAzimuthAngle = Infinity;
        this.controls.minDistance = 0.35;
        this.controls.maxDistance = 14.0;
      } else {
        this.controls.minPolarAngle = 0.14;
        this.controls.maxPolarAngle = Math.PI * 0.56;
        this.controls.minAzimuthAngle = -Math.PI * 0.78;
        this.controls.maxAzimuthAngle = Math.PI * 0.78;
        this.controls.minDistance = 1.6;
        this.controls.maxDistance = 12.5;
      }
    }
    if (this.setWindowOpen) this.setWindowOpen(isExplorer);
    const p = presets[mode] || presets.book;
    this.tween(this.camera.position, { x: p.pos.x, y: p.pos.y, z: p.pos.z }, duration, null, 'easeInOutQuint');
    this.tween(this.controls.target, { x: p.target.x, y: p.target.y, z: p.target.z }, duration, null, 'easeInOutQuint');
    this.tween(this.camera, { fov: p.fov || 38 }, duration, () => {
      this.camera.updateProjectionMatrix();
    }, 'easeInOutQuint');
    const presetZoneMap = { window: 'courtyard', door: 'veranda', sports: 'soccer', gate: 'gate', town: 'town', 'food-table': 'town', coffee: 'highway' };
    const nextZone = presetZoneMap[mode] || detectWalkZone(p.pos);
    if (nextZone !== this.currentWalkZone) {
      this.currentWalkZone = nextZone;
      if (this.onWalkZoneChange) this.onWalkZoneChange(nextZone);
    }
  }

  setWalkInput(dir, active) {
    if (!(dir in this.walkInput)) return;
    const wasActive = this.walkInput[dir];
    this.walkInput[dir] = Boolean(active);
    if (active && !wasActive) {
      // Cancel any running camera preset tween immediately so walking feels instantaneous
      for (let i = this.tweens.length - 1; i >= 0; i--) {
        const o = this.tweens[i].obj;
        if (o === this.camera.position || o === this.controls.target) {
          this.tweens.splice(i, 1);
        }
      }
      if (!this.isFreeRoam) {
        this.isFreeRoam = true;
        if (this.controls) {
          this.controls.minPolarAngle = 0.12;
          this.controls.maxPolarAngle = Math.PI * 0.86;
          this.controls.minAzimuthAngle = -Infinity;
          this.controls.maxAzimuthAngle = Infinity;
          this.controls.minDistance = 0.35;
          this.controls.maxDistance = 14.0;
        }
        if (this.camera.fov < 45) {
          this.tween(this.camera, { fov: 46 }, 420, () => this.camera.updateProjectionMatrix(), 'easeOutCubic');
        }
        if (this.onWalkStart) this.onWalkStart();
      }
    }
  }

  clearWalkInput() {
    for (const k of Object.keys(this.walkInput)) this.walkInput[k] = false;
  }

  _stepFreeWalk(dt) {
    const inp = this.walkInput;
    if (!inp.forward && !inp.backward && !inp.left && !inp.right && !inp.up && !inp.down) return;

    this.camera.getWorldDirection(this._walkDirScratch);

    // Pull OrbitControls target smoothly into natural head-pivot distance so mouse drag feels like looking around 360°
    const targetDist = this.camera.position.distanceTo(this.controls.target);
    if (targetDist > 2.35) {
      const pull = Math.min(1, dt * 7.5);
      const desiredTarget = this.camera.position.clone().addScaledVector(this._walkDirScratch, 1.85);
      this.controls.target.lerp(desiredTarget, pull);
    }

    const res = computeNextWalkPosition({
      pos: this.camera.position,
      forwardDir: this._walkDirScratch,
      input: inp,
      dt,
      moveSpeed: 3.6,
      verticalSpeed: 2.3,
    });

    if (res.moved) {
      this.camera.position.set(res.x, res.y, res.z);
      this.controls.target.x += res.dx;
      this.controls.target.y += res.dy;
      this.controls.target.z += res.dz;

      // Auto-swing casement sashes open as the user walks toward the window!
      if (shouldAutoOpenWindow(this.camera.position) && this.setWindowOpen && this.isWindowOpen && !this.isWindowOpen()) {
        this.setWindowOpen(true);
      }

      const nextZone = detectWalkZone(this.camera.position);
      if (nextZone !== this.currentWalkZone) {
        this.currentWalkZone = nextZone;
        if (this.onWalkZoneChange) this.onWalkZoneChange(nextZone);
      }
    }
  }

  spawnBookFireworks() {
    const burstGroup = new THREE.Group();
    burstGroup.position.set(1.65, 1.45, 0.05);
    this.scene.add(burstGroup);
    const colors = [0xfacc15, 0x38bdf8, 0xf43f5e, 0x4ade80, 0xc084fc, 0xfb923c];
    const geo = new THREE.OctahedronGeometry(0.068, 0);
    const particles = [];
    for (let i = 0; i < 34; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 });
      const m = new THREE.Mesh(geo, mat);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.75;
      const spd = 0.032 + Math.random() * 0.045;
      m.userData = {
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd + 0.035,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        life: 1.0
      };
      burstGroup.add(m);
      particles.push(m);
    }
    const tick = () => {
      let alive = false;
      for (const p of particles) {
        if (p.userData.life <= 0) continue;
        alive = true;
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.0016;
        p.userData.life -= 0.018;
        p.rotation.x += 0.14;
        p.rotation.y += 0.12;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        p.material.opacity = Math.max(0, p.userData.life);
      }
      if (alive) {
        requestAnimationFrame(tick);
      } else {
        this.scene.remove(burstGroup);
        geo.dispose();
        particles.forEach((p) => p.material.dispose());
      }
    };
    requestAnimationFrame(tick);
  }

  clearModel() {
    while (this.modelGroup.children.length > 0) {
      this.modelGroup.remove(this.modelGroup.children[0]);
    }
    this.clickableMeshes = [];
    this.updateCallbacks = [];
  }

  hideRightPage() {
    if (!this.rightCssObject) return;
    this.rightPageEl.style.opacity = '0';
    this.rightPageEl.style.pointerEvents = 'none';
    setTimeout(() => {
      if (this.rightPageEl.style.opacity === '0') {
        this.rightCssObject.visible = false;
      }
    }, 260);
  }

  // Clean Real-Book Spread Renderer: ZERO ugly top tab bars, pure edge-to-edge SGK pages!
  showRealBookSpread(spreads, spreadIdx, lessonTitle, onPop, onSpreadChange) {
    this.clearModel();
    this.modelGroup.position.set(1.72, 0.23, 0);
    this.modelGroup.scale.set(1, 1, 1);

    const sp = spreads[spreadIdx] || spreads[0];
    const hasPrev = spreadIdx > 0;
    const hasNext = spreadIdx < spreads.length - 1;

    // 1. Clean Left Page (pure edge-to-edge SGK image, subtle corner "← Trang trước" only if spreadIdx > 0)
    if (sp.leftImg) {
      this.leftPageEl.classList.add('book-page-clean');
      this.leftPageEl.innerHTML = `
        <div class="sgk-pure-page sgk-pure-left">
          <img class="sgk-pure-img" src="${sp.leftImg}" alt="${lessonTitle}" />
          ${hasPrev ? `<button class="sgk-corner-nav sgk-corner-prev" type="button" title="Lật về trang trước">← ${spreads[spreadIdx - 1].label}</button>` : ''}
        </div>
      `;
      const prevBtn = this.leftPageEl.querySelector('.sgk-corner-prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (onSpreadChange) onSpreadChange(spreadIdx - 1, -1);
        });
      }
    }

    // 2. Clean Right Page (pure consecutive SGK image OR clean worksheet HTML, NEVER duplicate of left!)
    this.rightPageEl.classList.add('book-page-clean');
    if (sp.rightImg) {
      this.rightPageEl.innerHTML = `
        <div class="sgk-pure-page sgk-pure-right" title="Bấm vào hình sách để mô hình 3D từ từ nổi lên">
          <img class="sgk-pure-img" src="${sp.rightImg}" alt="${lessonTitle}" />
          <div class="sgk-right-corner-actions">
            ${hasNext ? `<button class="sgk-corner-nav sgk-corner-next" type="button">${spreads[spreadIdx + 1].label} →</button>` : ''}
            <button class="sgk-pop-fab" type="button">✨ Nổi mô hình 3D</button>
          </div>
        </div>
      `;
    } else if (sp.rightHTML) {
      this.rightPageEl.innerHTML = `
        <div class="sgk-pure-page sgk-pure-right sgk-worksheet-page">
          <div class="sgk-worksheet-body">${sp.rightHTML}</div>
          <div class="sgk-right-corner-actions">
            ${hasNext ? `<button class="sgk-corner-nav sgk-corner-next" type="button">${spreads[spreadIdx + 1].label} →</button>` : ''}
            <button class="sgk-pop-fab" type="button">✨ Nổi mô hình 3D</button>
          </div>
        </div>
      `;
      if (sp.bindRight) sp.bindRight(this.rightPageEl);
    }

    const nextBtn = this.rightPageEl.querySelector('.sgk-corner-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onSpreadChange) onSpreadChange(spreadIdx + 1, 1);
      });
    }

    const popFab = this.rightPageEl.querySelector('.sgk-pop-fab');
    const rightWrap = this.rightPageEl.querySelector('.sgk-pure-right');
    const triggerPop = (e) => {
      if (e.target.closest('button') && !e.target.closest('.sgk-pop-fab')) return;
      e.stopPropagation();
      if (onPop) onPop();
    };
    if (sp.rightImg && rightWrap) rightWrap.addEventListener('click', triggerPop);
    if (popFab) popFab.addEventListener('click', triggerPop);

    this.rightCssObject.visible = true;
    this.rightPageEl.style.transition = 'opacity 0.35s ease';
    this.rightPageEl.style.opacity = '0';
    this.rightPageEl.style.pointerEvents = 'auto';
    requestAnimationFrame(() => {
      this.rightPageEl.style.opacity = '1';
    });
  }

  // Slow, graceful, staggered 3D Pop-Up bloom from the textbook page!
  animatePopUp3D(buildFn) {
    this.hideRightPage();
    this.clearModel();
    buildFn();

    // Expanding magic ripple ring on the page surface
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false
    });
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 44), rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(0, 0.06, 0);
    ripple.scale.set(0.2, 0.2, 1);
    this.modelGroup.add(ripple);
    this.tween(ripple.scale, { x: 4.8, y: 4.8 }, 1150, () => {
      this.modelGroup.remove(ripple);
    }, 'easeOutQuart');
    this.tween(rippleMat, { opacity: 0 }, 1150, null, 'easeOutQuart');

    // Graceful, slow upward unfolding of the entire 3D diorama (1.45s easeOutQuart)
    this.modelGroup.scale.set(0.92, 0.006, 0.92);
    this.modelGroup.position.set(1.72, 0.215, 0);
    this.tween(this.modelGroup.scale, { x: 1, y: 1, z: 1 }, 1450, null, 'easeOutQuart');
    this.tween(this.modelGroup.position, { y: 0.23 }, 1450, null, 'easeOutQuart');
  }

  // Smoothly fold 3D model back down into the flat textbook page
  foldDown3D(onDone) {
    this.tween(this.modelGroup.scale, { x: 0.94, y: 0.006, z: 0.94 }, 720, () => {
      if (onDone) onDone();
    }, 'easeInOutQuint');
  }

  registerClick(mesh, handler) {
    mesh.userData.onClick = handler;
    this.clickableMeshes.push(mesh);
  }

  registerDeskClick(mesh, handler) {
    mesh.userData.onClick = handler;
    this.deskClickables.push(mesh);
  }

  onUpdate(fn) {
    this.updateCallbacks.push(fn);
  }

  tween(obj, targetProps, duration = 600, onDone = null, easing = 'easeOutCubic') {
    // Cancel any existing conflicting tween on the same object & keys for silky-smooth motion
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      if (this.tweens[i].obj === obj) {
        for (const k of Object.keys(targetProps)) delete this.tweens[i].targetProps[k];
        if (Object.keys(this.tweens[i].targetProps).length === 0) this.tweens.splice(i, 1);
      }
    }
    const startProps = {};
    for (const k of Object.keys(targetProps)) startProps[k] = obj[k];
    this.tweens.push({ obj, startProps, targetProps, duration, startTime: performance.now(), onDone, easing });
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.cssRenderer.setSize(window.innerWidth, window.innerHeight);
    });

    let downPos = { x: 0, y: 0 };
    this.canvas.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return;

      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      if (!this.isBookOpen) {
        const hits = this.raycaster.intersectObject(this.frontCoverMesh, false);
        if (hits.length > 0 && this.onCoverClick) this.onCoverClick();
        return;
      }

      const allClickables = [...this.clickableMeshes, ...this.deskClickables];
      if (allClickables.length > 0) {
        const hits = this.raycaster.intersectObjects(allClickables, true);
        if (hits.length > 0) {
          let curr = hits[0].object;
          while (curr) {
            if (curr.userData && curr.userData.onClick) {
              curr.userData.onClick();
              break;
            }
            curr = curr.parent;
          }
        }
      }
    });
  }

  _afterDraw(cb) {
    const gl = this.renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      this._frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this._frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this._frameId = window.setTimeout(cb, 80);
      }
    };
    this._frameId = window.setTimeout(poll, 5);
  }

  _animate() {
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (now - this._lastFrameTime) * 0.001));
    this._lastFrameTime = now;
    const t = now * 0.001;

    let fovDirty = false;
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      const p = Math.min(1, (now - tw.startTime) / tw.duration);
      let ease = 1 - Math.pow(1 - p, 3);
      if (tw.easing === 'easeOutQuart') {
        ease = 1 - Math.pow(1 - p, 4);
      } else if (tw.easing === 'easeInOutQuint') {
        ease = p < 0.5 ? 16 * p * p * p * p * p : 1 - Math.pow(-2 * p + 2, 5) / 2;
      } else if (tw.easing === 'easeOutBack') {
        const c1 = 1.4, c3 = c1 + 1;
        ease = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
      }
      for (const k of Object.keys(tw.targetProps)) {
        tw.obj[k] = tw.startProps[k] + (tw.targetProps[k] - tw.startProps[k]) * ease;
        if (tw.obj === this.camera && k === 'fov') fovDirty = true;
      }
      if (p >= 1) {
        this.tweens.splice(i, 1);
        if (tw.onDone) tw.onDone();
      }
    }
    if (fovDirty) this.camera.updateProjectionMatrix();

    this._stepFreeWalk(dt);

    for (const fn of this.updateCallbacks) fn(t);
    if (this.deskAnimCallbacks) {
      for (const fn of this.deskAnimCallbacks) fn(t);
    }
    this._updatePageFlip(now);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.cssRenderer.render(this.cssScene, this.camera);

    if (this.isSoftwareGl) {
      this._afterDraw(() => this._animate());
    } else {
      this._frameId = requestAnimationFrame(() => this._animate());
    }
  }
}

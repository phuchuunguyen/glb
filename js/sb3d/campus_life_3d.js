import * as THREE from 'three';
import { loadBlenderGLB } from './blender_assets.js?v=81';
import {
  POOL_LANES,
  createSoccerMatchState,
  stepSoccerMatch,
  triggerUserKick,
  createSwimLessonState,
  stepSwimLesson,
  triggerSwimCheer,
} from './campus_life_math.js?v=77';

/**
 * Living animated characters & sports simulations for TRƯỜNG TH&THCS IA GRAI:
 *  1. Real 3v3 Mini Soccer Match (articulated student players dribbling, passing, shooting, goalie diving, live scoreboard & confetti!)
 *  2. Real 4-Lane Student Swimming Lesson (freestyle arm strokes, breaststroke sweeps, kickboard flutter kick, splash rings, wake foam & swim coach!)
 *  3. Living Courtyard Students (đá cầu shuttlecock rally, nhảy dây swinging jump rope, Green Library readers & recess joggers!)
 */

// ================= SHARED RADIAL TEXTURES & COMPOSITE ARTICULATED STUDENT BUILDER =================

function makeSoftCircleTex(innerRgba, midRgba) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
  g.addColorStop(0.0, innerRgba);
  g.addColorStop(0.55, midRgba);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SHARED_SHADOW_TEX = makeSoftCircleTex('rgba(15,23,42,0.44)', 'rgba(15,23,42,0.16)');
const SHARED_SPLASH_TEX = makeSoftCircleTex('rgba(255,255,255,0.88)', 'rgba(224,242,254,0.45)');

/**
 * Builds a high-craft articulated 3D student (or coach) with smooth CapsuleGeometry anatomy,
 * articulated knees & elbows, expressive face (sclera, iris, eyebrows, smile, ears), layered
 * hair/bangs or glossy swim cap & goggles, and bottom-center pivot strictly at y = 0.
 * Returns { root, bodyPivot, headPivot, leftArm, rightArm, leftElbow, rightElbow, leftLeg, rightLeg, leftKnee, rightKnee }.
 */
export function createArticulatedStudent({
  shirtHex = 0xf8fafc,
  shortHex = 0x1e3a8a,
  shoeHex = 0x0f172a,
  skinHex = 0xf6c59f,
  hairHex = 0x1c1917,
  redScarf = false,
  stripeHex = null,
  ponytail = false,
  swimCapHex = null,
  goggles = false,
  scale = 1.0,
  withShadow = true,
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const isSwimmer = swimCapHex !== null;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.64, metalness: 0.02 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.62 });
  const shortMat = new THREE.MeshStandardMaterial({ color: shortHex, roughness: 0.72 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.76 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.50, metalness: 0.08 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.72, metalness: 0.06 });
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0xc24156 });

  if (withShadow) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.48),
      new THREE.MeshBasicMaterial({ map: SHARED_SHADOW_TEX, transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.015;
    root.add(sh);
  }

  // Body pivot sits at hip height (y = 0.45) so feet touch exact y = 0!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.45;
  root.add(bodyPivot);

  // Articulated 2-segment Left & Right Legs (Hip -> Thigh -> Knee -> Calf -> Sock + Sculpted Sneaker)
  const buildLeg = (sideX) => {
    const hip = new THREE.Group();
    hip.position.set(sideX, 0, 0);

    const shortLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.08, 5, 10), shortMat);
    shortLeg.position.y = -0.065;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.11, 5, 10), skinMat);
    thigh.position.y = -0.145;
    hip.add(shortLeg, thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.22, 0);
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.115, 5, 10), skinMat);
    calf.position.y = -0.095;
    knee.add(calf);

    if (isSwimmer) {
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.065, 4, 8), skinMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(0, -0.195, 0.032);
      knee.add(foot);
    } else {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.065, 8), sockMat);
      sock.position.y = -0.165;
      const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.065, 5, 8), shoeMat);
      shoeUpper.rotation.x = Math.PI / 2;
      shoeUpper.scale.set(1.0, 1.0, 0.78);
      shoeUpper.position.set(0, -0.198, 0.026);
      const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.020, 0.152), soleMat);
      shoeSole.position.set(0, -0.220, 0.026);
      knee.add(sock, shoeUpper, shoeSole);
    }

    return { hip, knee };
  };
  const legL = buildLeg(-0.072);
  const legR = buildLeg(0.072);
  const leftLeg = legL.hip;
  const rightLeg = legR.hip;
  const leftKnee = legL.knee;
  const rightKnee = legR.knee;
  bodyPivot.add(leftLeg, rightLeg);

  // Smooth Organic Torso (contoured pelvis + tapered chest capsule + collar + optional stripe)
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.112, 0.07, 6, 12), shortMat);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.scale.set(0.86, 0.92, 0.72);
  pelvis.position.y = 0.025;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.118, 0.165, 6, 12), shirtMat);
  torso.scale.set(1.12, 1.0, 0.72);
  torso.position.y = 0.215;

  const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.118, 0.032, 12), shortMat);
  waistBelt.scale.set(1.04, 1.0, 0.70);
  waistBelt.position.y = 0.085;
  bodyPivot.add(pelvis, torso, waistBelt);

  if (stripeHex !== null) {
    const stripeMat = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.52 });
    const chestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.126, 0.072, 12), stripeMat);
    chestBand.scale.set(1.06, 1.0, 0.72);
    chestBand.position.y = 0.23;
    bodyPivot.add(chestBand);
  }

  // Iconic Vietnamese Red Pioneer Scarf ("Khăn quàng đỏ") sculpted smoothly around collar!
  if (redScarf) {
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.56 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.020, 7, 14), scarfMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.352, 0.0);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), scarfMat);
    knot.position.set(0, 0.335, 0.082);
    const tailL = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.125, 4), scarfMat);
    tailL.rotation.x = Math.PI;
    tailL.rotation.z = 0.18;
    tailL.position.set(-0.020, 0.270, 0.086);
    const tailR = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.115, 4), scarfMat);
    tailR.rotation.x = Math.PI;
    tailR.rotation.z = -0.22;
    tailR.position.set(0.022, 0.275, 0.085);
    const backTri = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.155, 3), scarfMat);
    backTri.rotation.x = Math.PI;
    backTri.position.set(0, 0.278, -0.085);
    bodyPivot.add(collar, knot, tailL, tailR, backTri);
  }

  // Articulated 2-segment Left & Right Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  const buildArm = (sideX) => {
    const sh = new THREE.Group();
    sh.position.set(sideX, 0.335, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.072, 5, 8), isSwimmer ? skinMat : shirtMat);
    sleeve.position.y = -0.048;
    const upperSkin = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.065, 5, 8), skinMat);
    upperSkin.position.y = -0.105;
    sh.add(sleeve, upperSkin);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.155, 0);
    sh.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.095, 5, 8), skinMat);
    forearm.position.y = -0.072;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 7), skinMat);
    hand.scale.set(0.88, 1.08, 0.78);
    hand.position.y = -0.148;
    elbow.add(forearm, hand);

    return { sh, elbow };
  };
  const armL = buildArm(-0.162);
  const armR = buildArm(0.162);
  const leftArm = armL.sh;
  const rightArm = armR.sh;
  const leftElbow = armL.elbow;
  const rightElbow = armR.elbow;
  bodyPivot.add(leftArm, rightArm);

  // Expressive Head Pivot (neck + contoured head + ears + eyes with sclera/iris + brows + blush + smile + layered hair)
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.388;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.068, 10), skinMat);
  neck.position.y = 0.025;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 14), skinMat);
  head.scale.set(0.96, 1.04, 0.96);
  head.position.y = 0.148;
  headPivot.add(neck, head);

  // Subtle ears, expressive eyes (white sclera + dark iris + white catchlight), eyebrows, cheeks & smile
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), skinMat);
    ear.scale.set(0.55, 1.0, 0.75);
    ear.position.set(side * 0.122, 0.142, 0.0);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 6), scleraMat);
    sclera.scale.set(1.05, 1.0, 0.55);
    sclera.position.set(side * 0.044, 0.156, 0.115);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.014, 7, 6), irisMat);
    iris.position.set(side * 0.044, 0.156, 0.123);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.009, 0.008), hairMat);
    brow.position.set(side * 0.044, 0.184, 0.118);
    brow.rotation.z = side * -0.10;

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), blushMat);
    cheek.scale.set(1.2, 0.65, 0.35);
    cheek.position.set(side * 0.068, 0.128, 0.106);

    headPivot.add(ear, sclera, iris, brow, cheek);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), skinMat);
  nose.position.set(0, 0.136, 0.128);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 5, 10, Math.PI), mouthMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, 0.112, 0.118);
  headPivot.add(nose, smile);

  if (swimCapHex !== null) {
    const capMat = new THREE.MeshPhysicalMaterial({
      color: swimCapHex, roughness: 0.25, metalness: 0.05, clearcoat: 0.75, clearcoatRoughness: 0.2,
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.139, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), capMat);
    cap.scale.set(0.97, 1.04, 0.98);
    cap.position.y = 0.154;
    headPivot.add(cap);
    if (goggles) {
      const gogFrame = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
      const gogLens = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8, roughness: 0.10, metalness: 0.55, clearcoat: 1.0,
      });
      [-0.045, 0.045].forEach((gx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.007, 6, 12), gogFrame);
        rim.position.set(gx, 0.156, 0.129);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 10), gogLens);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(gx, 0.156, 0.126);
        headPivot.add(rim, lens);
      });
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.011, 6, 16), gogFrame);
      strap.rotation.x = Math.PI / 2;
      strap.position.y = 0.156;
      headPivot.add(strap);
    }
  } else {
    // Layered stylized Vietnamese student hair: crown + swept front bangs + nape back
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.140, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.scale.set(0.98, 1.04, 1.0);
    hairCap.position.set(0, 0.158, -0.010);
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.130, 12, 10), hairMat);
    hairBack.scale.set(0.92, 0.85, 0.72);
    hairBack.position.set(0, 0.135, -0.045);
    const bangs = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.12, 5, 8), hairMat);
    bangs.rotation.z = Math.PI / 2 + 0.12;
    bangs.scale.set(0.85, 1.0, 0.65);
    bangs.position.set(0.012, 0.222, 0.086);
    headPivot.add(hairCap, hairBack, bangs);

    if (ponytail) {
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.028, 0.010, 6, 10),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
      );
      tie.position.set(0, 0.165, -0.135);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.12, 5, 8), hairMat);
      tail.position.set(0, 0.105, -0.165);
      tail.rotation.x = 0.35;
      headPivot.add(tie, tail);
    }
  }
  bodyPivot.add(headPivot);

  // Seamlessly upgrade procedural student meshes to Blender 5.2.3 sculpted PBR GLB while preserving all animation pivots!
  loadBlenderGLB('assets/models/student_realistic.glb?v=82').then((src) => {
    if (!src) return;
    const glb = src.clone(true);
    const matMap = new Map();
    const getRecoloredMat = (mat) => {
      if (!mat) return mat;
      if (matMap.has(mat.name)) return matMap.get(mat.name);
      const c = mat.clone();
      if (c.name === 'M_Skin') c.color.setHex(skinHex);
      else if (c.name === 'M_Shirt') c.color.setHex(shirtHex);
      else if (c.name === 'M_Shorts') c.color.setHex(shortHex);
      else if (c.name === 'M_Stripe' && stripeHex !== null) c.color.setHex(stripeHex);
      else if (c.name === 'M_Shoe') c.color.setHex(shoeHex);
      else if (c.name === 'M_Hair') c.color.setHex(hairHex);
      else if (c.name === 'M_SwimCap' && swimCapHex !== null) c.color.setHex(swimCapHex);
      matMap.set(mat.name, c);
      return c;
    };

    glb.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material = Array.isArray(o.material)
          ? o.material.map(getRecoloredMat)
          : getRecoloredMat(o.material);
        if (isSwimmer && (o.name === 'LeftSleeve' || o.name === 'RightSleeve')) {
          o.material = matMap.get('M_Skin') || o.material;
        }
        if (isSwimmer && /(Sock|Shoe|Sole)$/.test(o.name)) {
          o.visible = false;
        }
      }
    });

    const toggleNode = (name, show) => {
      const n = glb.getObjectByName(name);
      if (n) n.visible = show;
    };
    toggleNode('RedScarf', Boolean(redScarf));
    toggleNode('ChestStripe', stripeHex !== null);
    toggleNode('HairShort', !isSwimmer);
    toggleNode('HairPonytail', !isSwimmer && Boolean(ponytail));
    toggleNode('SwimCap', isSwimmer);
    toggleNode('Goggles', isSwimmer && Boolean(goggles));

    const pivotPairs = [
      ['HeadPivot', headPivot],
      ['LeftElbow', leftElbow],
      ['RightElbow', rightElbow],
      ['LeftArm', leftArm],
      ['RightArm', rightArm],
      ['LeftKnee', leftKnee],
      ['RightKnee', rightKnee],
      ['LeftLeg', leftLeg],
      ['RightLeg', rightLeg],
      ['BodyPivot', bodyPivot],
    ];
    const keepSet = new Set([bodyPivot, headPivot, leftArm, rightArm, leftElbow, rightElbow, leftLeg, rightLeg, leftKnee, rightKnee]);
    const glbPivotNames = new Set(pivotPairs.map(([n]) => n));

    // Clear old procedural meshes from each pivot (keeping nested pivot groups intact)
    for (const [, targetPivot] of pivotPairs) {
      for (let i = targetPivot.children.length - 1; i >= 0; i--) {
        const ch = targetPivot.children[i];
        if (!keepSet.has(ch)) targetPivot.remove(ch);
      }
    }
    // Move Blender GLB children into matching live animation pivots
    for (const [glbName, targetPivot] of pivotPairs) {
      const srcNode = glb.getObjectByName(glbName);
      if (!srcNode) continue;
      const children = [...srcNode.children];
      for (const ch of children) {
        if (!glbPivotNames.has(ch.name)) {
          targetPivot.add(ch);
        }
      }
    }
  });

  return {
    root,
    bodyPivot,
    headPivot,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
  };
}

// ================= 1. REAL 3v3 MINI SOCCER MATCH RIG =================

function createScoreboardCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { c, ctx, tex };
}

function redrawScoreboard(sb, redScore, blueScore, flashTeam) {
  const { ctx, c, tex } = sb;
  const w = c.width;
  const h = c.height;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = flashTeam ? '#fde047' : '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.fillText(flashTeam ? '⚽ VÀO RỒI!! GOAL!! ⚽' : 'BẢNG TỈ SỐ · SÂN BÓNG MINI', w / 2, 36);

  // Red box
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(28, 66, 178, 98);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  ctx.fillText('ĐỘI ĐỎ', 117, 92);
  ctx.font = 'bold 54px "Segoe UI", monospace';
  ctx.fillText(String(redScore), 117, 138);

  // Colon
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 52px "Segoe UI", monospace';
  ctx.fillText(':', w / 2, 124);

  // Blue box
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(306, 66, 178, 98);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  ctx.fillText('ĐỘI XANH', 395, 92);
  ctx.font = 'bold 54px "Segoe UI", monospace';
  ctx.fillText(String(blueScore), 395, 138);

  tex.needsUpdate = true;
}

export function buildLiveSoccerMatch(soccerGroup, soccerBall, stage, maxAniso = 8) {
  const match = createSoccerMatchState(202509);
  const turfY = 0.075;

  // Dynamic Live Scoreboard mounted along rear sideline beside the team bench!
  const sb = createScoreboardCanvas();
  sb.tex.anisotropy = maxAniso;
  redrawScoreboard(sb, 0, 0, null);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 });
  const sbGroup = new THREE.Group();
  sbGroup.position.set(1.85, 0.05, -2.58);
  [-0.56, 0.56].forEach((px) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.38, 8), poleMat);
    p.position.set(px, 0.69, 0);
    sbGroup.add(p);
  });
  const sbBox = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.62, 0.09), poleMat);
  sbBox.position.set(0, 1.32, 0);
  const sbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.54),
    new THREE.MeshBasicMaterial({ map: sb.tex, fog: false })
  );
  sbFace.position.set(0, 1.32, 0.052);
  sbGroup.add(sbBox, sbFace);
  soccerGroup.add(sbGroup);

  // Build all 6 articulated 3v3 student soccer players!
  const playerVisuals = match.players.map((p, idx) => {
    const isRed = p.team === 'red';
    const isGK = p.role === 'gk';
    const avatar = createArticulatedStudent({
      shirtHex: isGK ? (isRed ? 0x84cc16 : 0xf59e0b) : (isRed ? 0xdc2626 : 0x2563eb),
      shortHex: isGK ? 0x0f172a : (isRed ? 0x991b1b : 0x1e3a8a),
      stripeHex: isGK ? 0x0f172a : (isRed ? 0xfacc15 : 0xffffff),
      shoeHex: isRed ? 0xfef08a : 0x38bdf8,
      hairHex: idx % 2 === 0 ? 0x1c1917 : 0x3f2314,
      ponytail: !isGK && idx % 3 === 1,
      scale: 0.78,
      withShadow: true,
    });
    avatar.root.position.set(p.x, turfY, p.z);
    soccerGroup.add(avatar.root);
    return { sim: p, avatar };
  });

  // Goal Celebration Golden Confetti Burst (reused zero-GC pool!)
  const confettiGroup = new THREE.Group();
  confettiGroup.visible = false;
  const confGeo = new THREE.BoxGeometry(0.055, 0.055, 0.018);
  const confColors = [0xfacc15, 0xef4444, 0x38bdf8, 0x4ade80, 0xf97316];
  const confetti = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(
      confGeo,
      new THREE.MeshBasicMaterial({ color: confColors[i % confColors.length] })
    );
    confettiGroup.add(m);
    confetti.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0 });
  }
  soccerGroup.add(confettiGroup);

  const spawnGoalConfetti = (goalSideX) => {
    confettiGroup.visible = true;
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      const ang = (i / confetti.length) * Math.PI * 2;
      c.mesh.position.set(goalSideX, 0.65, (i % 5 - 2) * 0.14);
      c.vx = Math.cos(ang) * (0.6 + (i % 4) * 0.25);
      c.vy = 1.6 + (i % 3) * 0.55;
      c.vz = Math.sin(ang) * (0.6 + (i % 5) * 0.22);
      c.life = 1.8;
    }
  };

  // Wire clicking the 3D soccer ball to blast an exciting curved super-shot!
  if (stage.registerDeskClick) {
    stage.registerDeskClick(soccerBall, () => {
      triggerUserKick(match);
      if (window.superbookSound && window.superbookSound.playClick) {
        window.superbookSound.playClick();
      }
      if (window.superbookShowToast) {
        window.superbookShowToast('⚽ SÚT BÓNG! Cú sút xa siêu đẳng trên Sân bóng mini Trường TH&THCS Ia Grai!');
      }
    });
  }

  let lastFlashState = false;
  let lastRed = 0;
  let lastBlue = 0;

  return {
    match,
    update(t, dt, recessEnergy = 1.0) {
      const { scoredTeam } = stepSoccerMatch(match, dt, recessEnergy);

      if (scoredTeam) {
        spawnGoalConfetti(scoredTeam === 'red' ? 3.05 : -3.05);
        if (window.superbookSound && window.superbookSound.playClick) {
          window.superbookSound.playClick();
        }
      }

      const isFlashing = match.goalFlashTimer > 0;
      if (match.redScore !== lastRed || match.blueScore !== lastBlue || isFlashing !== lastFlashState) {
        lastRed = match.redScore;
        lastBlue = match.blueScore;
        lastFlashState = isFlashing;
        redrawScoreboard(sb, match.redScore, match.blueScore, isFlashing ? match.lastGoalTeam : null);
      }

      // Sync soccer ball position & authentic rolling spin!
      soccerBall.position.set(match.ball.x, match.ball.y, match.ball.z);
      soccerBall.rotation.z = match.ball.spinZ;
      soccerBall.rotation.x = match.ball.spinX;

      // Sync every articulated student player (running stride, kicking swing, diving keeper, goal jump!)
      for (const pv of playerVisuals) {
        const p = pv.sim;
        const av = pv.avatar;
        const spd = Math.hypot(p.vx, p.vz);
        const celebrating = match.celebrateTimer > 0 && p.team === match.lastGoalTeam;

        const hopY = celebrating ? Math.abs(Math.sin(p.stride)) * 0.16 : Math.abs(Math.sin(p.stride)) * Math.min(0.05, spd * 0.025);
        av.root.position.set(p.x, turfY + hopY, p.z);
        av.root.rotation.y = p.facing;

        // Goalkeeper sideways dive tilt!
        av.bodyPivot.rotation.z = p.role === 'gk' ? p.dive * 0.85 : 0;
        av.bodyPivot.rotation.x = Math.min(0.22, spd * 0.09);

        const swingAmp = Math.min(0.82, spd * 0.44);
        const runSin = Math.sin(p.stride) * swingAmp;

        if (celebrating) {
          av.leftArm.rotation.x = -2.65 + Math.sin(t * 11) * 0.25;
          av.rightArm.rotation.x = -2.65 - Math.sin(t * 11) * 0.25;
          av.leftElbow.rotation.x = -0.25;
          av.rightElbow.rotation.x = -0.25;
          av.leftLeg.rotation.x = runSin * 0.35;
          av.rightLeg.rotation.x = -runSin * 0.35;
          av.leftKnee.rotation.x = 0.25;
          av.rightKnee.rotation.x = 0.25;
        } else if (p.role === 'gk' && Math.abs(p.dive) > 0.25) {
          av.leftArm.rotation.x = -2.2;
          av.rightArm.rotation.x = -2.2;
          av.leftElbow.rotation.x = -0.18;
          av.rightElbow.rotation.x = -0.18;
          av.leftLeg.rotation.x = 0.25;
          av.rightLeg.rotation.x = -0.25;
          av.leftKnee.rotation.x = 0.45;
          av.rightKnee.rotation.x = 0.35;
        } else {
          av.leftLeg.rotation.x = runSin;
          av.rightLeg.rotation.x = p.kickAnim > 0.05 ? -Math.sin(p.kickAnim * Math.PI) * 1.15 : -runSin;
          // Natural running knee flexion & athletic bent elbows!
          av.leftKnee.rotation.x = Math.max(0.06, runSin * 0.85 + 0.18);
          av.rightKnee.rotation.x = p.kickAnim > 0.05 ? 0.15 : Math.max(0.06, -runSin * 0.85 + 0.18);
          av.leftArm.rotation.x = -runSin * 0.85;
          av.rightArm.rotation.x = runSin * 0.85;
          av.leftElbow.rotation.x = -0.58 - Math.max(0, -runSin) * 0.35;
          av.rightElbow.rotation.x = -0.58 - Math.max(0, runSin) * 0.35;
        }
      }

      // Update goal celebration confetti particles
      if (confettiGroup.visible) {
        let alive = false;
        for (const c of confetti) {
          if (c.life > 0) {
            alive = true;
            c.life -= dt;
            c.vy -= 4.8 * dt;
            c.mesh.position.x += c.vx * dt;
            c.mesh.position.y = Math.max(0.10, c.mesh.position.y + c.vy * dt);
            c.mesh.position.z += c.vz * dt;
            c.mesh.rotation.x += dt * 7;
            c.mesh.rotation.y += dt * 5;
          }
        }
        if (!alive) confettiGroup.visible = false;
      }
    },
  };
}

// ================= 2. REAL 4-LANE STUDENT SWIMMING LESSON RIG =================

export function buildLiveSwimLesson(poolGroup, waterMesh, stage) {
  const swimState = createSwimLessonState();

  const splashRingGeo = new THREE.RingGeometry(0.08, 0.20, 16);
  splashRingGeo.rotateX(-Math.PI / 2);

  // Build 4 articulated student swimmers inside the 4 clear lanes!
  const swimmerVisuals = swimState.swimmers.map((s) => {
    const holder = new THREE.Group();
    const av = createArticulatedStudent({
      shirtHex: s.suitHex,
      shortHex: s.suitHex,
      shoeHex: 0xf6c59f, // Barefoot in pool!
      swimCapHex: s.capHex,
      goggles: true,
      scale: 0.76,
      withShadow: false,
    });

    // Recline character horizontally in prone swimming posture (head forward along +Z of holder!)
    av.root.position.set(0, -0.02, -0.34);
    av.root.rotation.x = Math.PI / 2 - 0.14;
    holder.add(av.root);

    // Optional bright yellow foam kickboard gripped out in front by the beginner swimmer!
    let kickboard = null;
    if (s.kickboardHex !== null) {
      kickboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.045, 0.38),
        new THREE.MeshStandardMaterial({ color: s.kickboardHex, roughness: 0.48 })
      );
      kickboard.position.set(0, 0.03, 0.56);
      holder.add(kickboard);
    }

    // Animated water splash rings (at hands + kicking feet) & trailing foam wake!
    const splashFrontMat = new THREE.MeshBasicMaterial({
      map: SHARED_SPLASH_TEX, color: 0xffffff, transparent: true, opacity: 0.65, depthWrite: false, fog: false,
    });
    const splashBackMat = new THREE.MeshBasicMaterial({
      map: SHARED_SPLASH_TEX, color: 0xe0f2fe, transparent: true, opacity: 0.72, depthWrite: false, fog: false,
    });
    const splashFront = new THREE.Mesh(splashRingGeo, splashFrontMat);
    splashFront.position.set(0, 0.015, 0.28);
    const splashBack = new THREE.Mesh(splashRingGeo, splashBackMat);
    splashBack.position.set(0, 0.015, -0.42);

    // 3 trailing white foam wake discs behind kicking feet
    const wakeDiscs = [];
    for (let w = 0; w < 3; w++) {
      const wm = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24 - w * 0.04, 0.24 - w * 0.04),
        new THREE.MeshBasicMaterial({ map: SHARED_SPLASH_TEX, transparent: true, opacity: 0.45 - w * 0.10, depthWrite: false, fog: false })
      );
      wm.rotation.x = -Math.PI / 2;
      wm.position.set(0, 0.012, -0.58 - w * 0.24);
      holder.add(wm);
      wakeDiscs.push(wm);
    }

    holder.add(splashFront, splashBack);
    holder.position.set(s.x, POOL_LANES.waterY, s.z);
    poolGroup.add(holder);

    return { sim: s, holder, av, kickboard, splashFront, splashBack, wakeDiscs };
  });

  // Swim Instructor / Coach standing attentively on the front-right pool deck watching the swimmers!
  const coach = createArticulatedStudent({
    shirtHex: 0x0284c7,
    shortHex: 0x0f172a,
    stripeHex: 0xfef08a,
    shoeHex: 0xf8fafc,
    hairHex: 0x1c1917,
    scale: 0.94,
    withShadow: true,
  });
  coach.root.position.set(2.35, 0.16, 2.08);
  coach.root.rotation.y = Math.PI - 0.35;
  // Coach's red wooden clipboard in left hand
  const clipboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.22, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })
  );
  clipboard.position.set(0, -0.28, 0.08);
  coach.leftArm.add(clipboard);
  poolGroup.add(coach.root);

  // Clicking pool water cheers on the swimmers for an energetic sprint!
  if (stage.registerDeskClick && waterMesh) {
    stage.registerDeskClick(waterMesh, () => {
      triggerSwimCheer(swimState);
      if (window.superbookSound && window.superbookSound.playWaterDrop) {
        window.superbookSound.playWaterDrop();
      } else if (window.superbookSound && window.superbookSound.playClick) {
        window.superbookSound.playClick();
      }
      if (window.superbookShowToast) {
        window.superbookShowToast('🏊 Cố lên các bạn nhỏ! Lớp học bơi Trường TH&THCS Ia Grai đang bơi sải & bơi ếch cực đỉnh!');
      }
    });
  }

  return {
    swimState,
    update(t, dt) {
      stepSwimLesson(swimState, dt);

      for (const sv of swimmerVisuals) {
        const s = sv.sim;
        const av = sv.av;
        sv.holder.position.set(s.x, POOL_LANES.waterY + Math.sin(t * 3.0 + s.lane) * 0.008, s.z);
        // Smoothly orient swimmer along travel direction (+X => rotY = +PI/2, -X => rotY = -PI/2)
        const targetYaw = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        sv.holder.rotation.y = targetYaw;

        // Torso roll & breathing head movement
        av.bodyPivot.rotation.y = s.bodyRoll;
        av.headPivot.rotation.y = s.headYaw;
        av.headPivot.rotation.x = -0.35 - s.headLift;

        if (s.stroke === 'freestyle') {
          // Authentic full-circle alternating overhead freestyle arms!
          av.leftArm.rotation.x = s.leftArmRot;
          av.rightArm.rotation.x = s.rightArmRot;
          av.leftArm.rotation.z = 0.14;
          av.rightArm.rotation.z = -0.14;
          av.leftLeg.rotation.x = s.kickWave * 0.42;
          av.rightLeg.rotation.x = -s.kickWave * 0.42;
        } else if (s.stroke === 'breaststroke') {
          // Authentic symmetrical breaststroke arm sweep + frog kick!
          av.leftArm.rotation.x = -2.35 + s.leftArmRot * 0.55;
          av.rightArm.rotation.x = -2.35 + s.rightArmRot * 0.55;
          av.leftArm.rotation.z = 0.22 + Math.max(0, s.leftArmRot) * 0.85;
          av.rightArm.rotation.z = -0.22 - Math.max(0, s.rightArmRot) * 0.85;
          av.leftLeg.rotation.z = 0.12 + Math.max(0, s.kickWave) * 0.42;
          av.rightLeg.rotation.z = -0.12 - Math.max(0, s.kickWave) * 0.42;
          av.leftLeg.rotation.x = s.kickWave * 0.25;
          av.rightLeg.rotation.x = s.kickWave * 0.25;
        } else {
          // Kickboard beginner: both arms outstretched holding foam kickboard, rapid flutter kick!
          av.leftArm.rotation.x = -2.88;
          av.rightArm.rotation.x = -2.88;
          av.leftArm.rotation.z = -0.06;
          av.rightArm.rotation.z = 0.06;
          av.leftLeg.rotation.x = s.kickWave * 0.48;
          av.rightLeg.rotation.x = -s.kickWave * 0.48;
        }

        // Animated water splash rings & trailing bubble wake!
        const fPulse = (t * 2.4 + s.lane * 0.7) % 1;
        const bPulse = (t * 3.1 + s.lane * 0.9) % 1;
        sv.splashFront.scale.setScalar(0.65 + fPulse * 1.15);
        sv.splashFront.material.opacity = (1 - fPulse) * 0.65 * s.splash;
        sv.splashBack.scale.setScalar(0.75 + bPulse * 1.25);
        sv.splashBack.material.opacity = (1 - bPulse) * 0.75 * s.splash;

        sv.wakeDiscs.forEach((wd, wIdx) => {
          const wPhase = (t * 2.2 + wIdx * 0.33 + s.lane) % 1;
          wd.position.z = -0.46 - wPhase * 0.75;
          wd.scale.setScalar(0.65 + wPhase * 0.9);
          wd.material.opacity = (1 - wPhase) * 0.48;
        });
      }

      // Coach turns gently watching the swimmers & raises right arm to guide cadence
      coach.root.rotation.y = Math.PI - 0.35 + Math.sin(t * 0.7) * 0.45;
      coach.leftArm.rotation.x = -0.85;
      coach.rightArm.rotation.x = -0.55 - Math.abs(Math.sin(t * (swimState.boostTimer > 0 ? 4.5 : 1.6))) * 0.95;
    },
  };
}

// ================= 3. LIVING COURTYARD STUDENTS & RECESS GAMES =================

export function buildCourtyardStudents(outdoorGroup) {
  const studentsGroup = new THREE.Group();
  outdoorGroup.add(studentsGroup);
  const groundY = -0.32;

  // ---- A. 2 Students playing Đá Cầu (Shuttlecock!) in the central courtyard ----
  const dcA = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, shoeHex: 0x2563eb, scale: 0.78,
  });
  dcA.root.position.set(-3.45, groundY, -8.15);
  dcA.root.rotation.y = Math.PI / 2 - 0.1;

  const dcB = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, shoeHex: 0xef4444, ponytail: true, scale: 0.76,
  });
  dcB.root.position.set(-1.95, groundY, -8.00);
  dcB.root.rotation.y = -Math.PI / 2 + 0.1;
  studentsGroup.add(dcA.root, dcB.root);

  // Colorful Vietnamese Shuttlecock ("Quả cầu đá") arcing back and forth!
  const shuttlecock = new THREE.Group();
  const scBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.022, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  );
  const scFeather = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.12, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
  );
  scFeather.rotation.x = Math.PI;
  scFeather.position.y = 0.07;
  shuttlecock.add(scBase, scFeather);
  studentsGroup.add(shuttlecock);

  // ---- B. 3 Students playing Nhảy Dây (Jump Rope!) on the left-center courtyard ----
  const jrLeft = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, ponytail: true, shoeHex: 0xec4899, scale: 0.76,
  });
  jrLeft.root.position.set(-6.15, groundY, -8.15);
  jrLeft.root.rotation.y = Math.PI / 2;

  const jrRight = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, shoeHex: 0x10b981, scale: 0.76,
  });
  jrRight.root.position.set(-4.65, groundY, -8.15);
  jrRight.root.rotation.y = -Math.PI / 2;

  const jrJumper = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, ponytail: true, shoeHex: 0xf59e0b, scale: 0.74,
  });
  jrJumper.root.position.set(-5.40, groundY, -8.15);
  jrJumper.root.rotation.y = 0.15;
  studentsGroup.add(jrLeft.root, jrRight.root, jrJumper.root);

  // Dynamic swinging jump rope line (17 vertices updated zero-GC each frame!)
  const ropeSegs = 16;
  const ropePosArr = new Float32Array((ropeSegs + 1) * 3);
  const ropeGeo = new THREE.BufferGeometry();
  ropeGeo.setAttribute('position', new THREE.BufferAttribute(ropePosArr, 3));
  const jumpRopeLine = new THREE.Line(
    ropeGeo,
    new THREE.LineBasicMaterial({ color: 0xfacc15 })
  );
  studentsGroup.add(jumpRopeLine);

  // ---- C. 2 Students Reading Quietly inside the Green Library (Thư viện xanh!) ----
  const readerA = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, ponytail: true, scale: 0.74, withShadow: false,
  });
  // Seated comfortably at the Green Library reading bench with natural bent knees & elbows!
  readerA.root.position.set(-9.05, groundY + 0.10, -7.25);
  readerA.root.rotation.y = Math.PI + 0.28;
  readerA.leftLeg.rotation.x = -1.45;
  readerA.rightLeg.rotation.x = -1.45;
  readerA.leftKnee.rotation.x = 1.38;
  readerA.rightKnee.rotation.x = 1.38;
  readerA.leftArm.rotation.x = -0.55;
  readerA.rightArm.rotation.x = -0.55;
  readerA.leftElbow.rotation.x = -0.75;
  readerA.rightElbow.rotation.x = -0.75;

  const readerB = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, scale: 0.74, withShadow: false,
  });
  readerB.root.position.set(-9.42, groundY + 0.10, -8.40);
  readerB.root.rotation.y = 0.28;
  readerB.leftLeg.rotation.x = -1.45;
  readerB.rightLeg.rotation.x = -1.45;
  readerB.leftKnee.rotation.x = 1.38;
  readerB.rightKnee.rotation.x = 1.38;
  readerB.leftArm.rotation.x = -0.55;
  readerB.rightArm.rotation.x = -0.55;
  readerB.leftElbow.rotation.x = -0.75;
  readerB.rightElbow.rotation.x = -0.75;
  studentsGroup.add(readerA.root, readerB.root);

  // ---- D. 2 Cheerful Students Walking / Jogging Across the Courtyard Walkway ----
  const walkerA = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, shoeHex: 0x3b82f6, scale: 0.76,
  });
  const walkerB = createArticulatedStudent({
    shirtHex: 0xffffff, shortHex: 0x1e3a8a, redScarf: true, ponytail: true, shoeHex: 0xf43f5e, scale: 0.74,
  });
  studentsGroup.add(walkerA.root, walkerB.root);

  let dcPhase = 0;
  let jrPhase = 0;
  let walkPhase = 0;

  return {
    setVisible(vis) {
      studentsGroup.visible = vis;
    },
    update(t, dt, energyBoost = 1.0) {
      if (!studentsGroup.visible) return;
      const spdMul = energyBoost;

      // 1. Đá cầu shuttlecock rally!
      dcPhase += dt * 1.15 * spdMul;
      const pingPong = dcPhase % 2;
      const u = pingPong < 1 ? pingPong : 2 - pingPong; // 0 -> 1 -> 0
      const arcH = Math.sin(u * Math.PI);
      const sx = -3.28 + u * 1.18;
      const sz = -8.12 + u * 0.12;
      const sy = groundY + 0.22 + arcH * 0.92;
      shuttlecock.position.set(sx, sy, sz);
      shuttlecock.rotation.z = (pingPong < 1 ? -0.35 : 0.35) * Math.cos(u * Math.PI);
      shuttlecock.rotation.y = t * 5.0;

      // Players lift their kicking leg cleanly when shuttlecock arrives near them!
      const kickA = u < 0.16 ? Math.sin((1 - u / 0.16) * Math.PI) : 0;
      const kickB = u > 0.84 ? Math.sin(((u - 0.84) / 0.16) * Math.PI) : 0;
      dcA.rightLeg.rotation.x = -kickA * 1.05;
      dcA.leftArm.rotation.x = -0.35 - kickA * 0.5;
      dcA.rightArm.rotation.x = 0.25 + kickA * 0.35;
      dcB.rightLeg.rotation.x = -kickB * 1.05;
      dcB.leftArm.rotation.x = -0.35 - kickB * 0.5;
      dcB.rightArm.rotation.x = 0.25 + kickB * 0.35;

      // 2. Nhảy dây (Jump Rope) synchronized rope arc & jumper hop!
      jrPhase += dt * 4.4 * spdMul;
      const ropeSin = Math.sin(jrPhase);
      const ropeCos = Math.cos(jrPhase);
      jrLeft.rightArm.rotation.x = -0.9 + ropeSin * 0.32;
      jrRight.leftArm.rotation.x = -0.9 + ropeSin * 0.32;

      // Jumper hops right as rope sweeps underneath (when ropeCos < -0.2)!
      const hop = Math.max(0, -ropeCos) * 0.22;
      jrJumper.root.position.y = groundY + hop;
      jrJumper.leftLeg.rotation.x = hop * 1.4;
      jrJumper.rightLeg.rotation.x = hop * 1.4;
      jrJumper.leftArm.rotation.z = 0.32 + hop * 1.1;
      jrJumper.rightArm.rotation.z = -0.32 - hop * 1.1;

      const posAttr = ropeGeo.attributes.position;
      for (let i = 0; i <= ropeSegs; i++) {
        const f = i / ropeSegs;
        const rx = -6.02 + f * 1.24;
        const arch = Math.sin(f * Math.PI);
        const ry = groundY + 0.50 + arch * ropeCos * 0.48;
        const rz = -8.15 + arch * ropeSin * 0.52;
        posAttr.setXYZ(i, rx, Math.max(groundY + 0.02, ry), rz);
      }
      posAttr.needsUpdate = true;

      // 3. Green Library readers nod gently while reading
      readerA.headPivot.rotation.x = 0.35 + Math.sin(t * 1.4) * 0.06;
      readerB.headPivot.rotation.x = 0.35 + Math.cos(t * 1.2) * 0.06;

      // 4. Strolling/jogging pair looping happily between courtyard & walkway toward the school gate!
      walkPhase += dt * 0.28 * spdMul;
      const loopA = walkPhase % (Math.PI * 2);
      const wx = 0.35 + Math.sin(loopA) * 2.15;
      const wz = -11.45 + Math.cos(loopA * 2) * 0.28;
      const dwx = Math.cos(loopA) * 2.15;
      const dwz = -Math.sin(loopA * 2) * 0.56;
      const wYaw = Math.atan2(dwx, dwz);
      const stride = Math.sin(t * 7.2 * spdMul) * 0.55;

      walkerA.root.position.set(wx, groundY + Math.abs(stride) * 0.03, wz);
      walkerA.root.rotation.y = wYaw;
      walkerA.leftLeg.rotation.x = stride;
      walkerA.rightLeg.rotation.x = -stride;
      walkerA.leftKnee.rotation.x = Math.max(0.05, stride * 0.7 + 0.12);
      walkerA.rightKnee.rotation.x = Math.max(0.05, -stride * 0.7 + 0.12);
      walkerA.leftArm.rotation.x = -stride * 0.75;
      walkerA.rightArm.rotation.x = stride * 0.75;
      walkerA.leftElbow.rotation.x = -0.35;
      walkerA.rightElbow.rotation.x = -0.35;

      walkerB.root.position.set(wx - 0.34, groundY + Math.abs(stride) * 0.03, wz + 0.22);
      walkerB.root.rotation.y = wYaw;
      walkerB.leftLeg.rotation.x = -stride;
      walkerB.rightLeg.rotation.x = stride;
      walkerB.leftKnee.rotation.x = Math.max(0.05, -stride * 0.7 + 0.12);
      walkerB.rightKnee.rotation.x = Math.max(0.05, stride * 0.7 + 0.12);
      walkerB.leftArm.rotation.x = stride * 0.75;
      walkerB.rightArm.rotation.x = -stride * 0.75;
      walkerB.leftElbow.rotation.x = -0.35;
      walkerB.rightElbow.rotation.x = -0.35;
    },
  };
}

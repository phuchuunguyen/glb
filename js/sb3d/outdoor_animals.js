import * as THREE from 'three';
import {
  makeSurface,
  makeAnimalMotion,
  makeAnimalGroup,
} from '../../vendor/animajs_071/src/index.js';
import { loadAnimalWorld } from '../../vendor/animajs_071/src/loader.js';
import { sampleGiaLaiElevation } from './gialai_terrain_math.js?v=83';

const GROUND_Y = -0.35;
const COURTYARD_Y = -0.32;

/**
 * Populates the TRƯỜNG TH&THCS IA GRAI courtyard, Gia Lai Town Street, and
 * lowered highland meadows with authentic animated 3D animals from animaJS:
 *  - 2 playful Puppies ('puppy' — courtyard & Bánh Mì / Phở Khô street apron)
 *  - 1 Café Cat ('persian-cat' / 'norwegian-forest-cat' outside Cà Phê Phố Núi)
 *  - 1 Mother Hen ('hen') + 2 Chicks ('chick') foraging by the garden edge
 *  - 3 Domestic Pigeons ('domestic-pigeon') foraging in the school courtyard
 *  - 2 Highland Cows ('jersey' & 'brown-swiss') grazing on the green meadow
 */
export function buildOutdoorAnimaAnimals(outdoorGroup, stage) {
  const animalsRoot = new THREE.Group();
  outdoorGroup.add(animalsRoot);

  const updaters = [];
  const wind = new THREE.Vector3(0.16, 0, 0.08);

  (async () => {
    try {
      const [compLib, catLib, poultryLib] = await Promise.all([
        loadAnimalWorld(
          new URL('../../vendor/animajs/assets/animals-companions.glb?v=86', import.meta.url),
          new URL('../../vendor/animajs/assets/animals-companions-far.glb?v=86', import.meta.url)
        ),
        loadAnimalWorld(
          new URL('../../vendor/animajs/assets/animals-cats.glb?v=86', import.meta.url),
          new URL('../../vendor/animajs/assets/animals-cats-far.glb?v=86', import.meta.url)
        ),
        loadAnimalWorld(
          new URL('../../vendor/animajs/assets/animals-poultry.glb?v=86', import.meta.url),
          new URL('../../vendor/animajs/assets/animals-poultry-far.glb?v=86', import.meta.url)
        ),
      ]);

      const spawnPatrolAnimal = ({
        model,
        scale = 1.0,
        waypoints,
        speed = 0.55,
        moveActivity = 'walk',
        idleActivity = 'sit',
        idleDuration = 2.8,
        useTerrain = false,
        yOffset = 0.0,
        phase = 0.0,
        toastMsg = null,
        soundKind = null,
      }) => {
        if (!model || !waypoints || waypoints.length === 0) return;

        const holder = new THREE.Group();
        animalsRoot.add(holder);

        const ground = makeSurface({
          origin: new THREE.Vector3(0, 0, 0),
          forward: new THREE.Vector3(1, 0, 0),
        });

        const state = {
          curX: waypoints[0][0],
          curZ: waypoints[0][1],
          vx: 0,
          vz: 0,
          curT: 0,
          wpIdx: 0,
          idleTimer: phase % 1.5,
          headingX: 0,
          headingZ: 1,
          joyTimer: 0,
        };

        const dynamicPath = (sampleT, out) => {
          const delta = sampleT - state.curT;
          out.set(
            (state.curX + state.vx * delta) / scale,
            (state.curZ + state.vz * delta) / scale
          );
        };

        let moveMotion;
        try {
          moveMotion = makeAnimalMotion({ model, ground, activity: moveActivity, path: dynamicPath, phase });
        } catch (_) {
          moveMotion = makeAnimalMotion({ model, ground, activity: 'walk', path: dynamicPath, phase });
        }
        let restMotion = moveMotion;
        try {
          restMotion = makeAnimalMotion({ model, ground, activity: idleActivity, phase: phase + 0.35 });
        } catch (_) {
          try {
            restMotion = makeAnimalMotion({ model, ground, activity: 'idle', phase: phase + 0.35 });
          } catch (__) {
            restMotion = moveMotion;
          }
        }

        const batch = makeAnimalGroup(holder, model, 1);
        for (const p of batch.parts) {
          p.mesh.frustumCulled = false;
          p.mesh.castShadow = false;
        }

        let hitbox = null;
        if (toastMsg && stage && stage.registerDeskClick) {
          hitbox = new THREE.Mesh(
            new THREE.SphereGeometry(Math.max(0.38, 0.34 * scale), 8, 6),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
          );
          animalsRoot.add(hitbox);
          stage.registerDeskClick(hitbox, () => {
            state.joyTimer = 1.6;
            if (window.superbookSound) {
              if (soundKind === 'dog' && window.superbookSound.playDogBark) window.superbookSound.playDogBark();
              else if (soundKind === 'cat' && window.superbookSound.playCatMeow) window.superbookSound.playCatMeow();
              else if (window.superbookSound.playClick) window.superbookSound.playClick();
            }
            if (window.superbookShowToast) window.superbookShowToast(toastMsg);
          });
        }

        updaters.push((t, dt) => {
          state.curT = t;
          if (state.joyTimer > 0) state.joyTimer = Math.max(0, state.joyTimer - dt);

          let pose;
          if (waypoints.length === 1 || state.idleTimer > 0) {
            state.idleTimer = Math.max(0, state.idleTimer - dt);
            state.vx = 0;
            state.vz = 0;
            pose = restMotion({ seconds: t, wind });
            if (state.idleTimer <= 0 && waypoints.length > 1) {
              state.wpIdx = (state.wpIdx + 1) % waypoints.length;
            }
          } else {
            const target = waypoints[state.wpIdx];
            const dx = target[0] - state.curX;
            const dz = target[1] - state.curZ;
            const dist = Math.hypot(dx, dz);
            if (dist < 0.14) {
              state.idleTimer = idleDuration;
              state.vx = 0;
              state.vz = 0;
              pose = restMotion({ seconds: t, wind });
            } else {
              const ux = dx / dist;
              const uz = dz / dist;
              state.vx = ux * speed;
              state.vz = uz * speed;
              state.curX += state.vx * dt;
              state.curZ += state.vz * dt;
              state.headingX += (ux - state.headingX) * Math.min(1, dt * 6.5);
              state.headingZ += (uz - state.headingZ) * Math.min(1, dt * 6.5);
              pose = moveMotion({ seconds: t, wind });
            }
          }

          const baseGroundY = useTerrain
            ? GROUND_Y + sampleGiaLaiElevation(state.curX, state.curZ) + yOffset
            : COURTYARD_Y + yOffset;

          if (pose && pose.position) {
            const bounce = state.joyTimer > 0 ? Math.abs(Math.sin(state.joyTimer * 11.0)) * 0.14 : 0;
            const exactY = baseGroundY + pose.position.y * scale + bounce;
            pose.position.set(state.curX, exactY, state.curZ);
            const hLen = Math.hypot(state.headingX, state.headingZ) || 1;
            pose.forward.set(state.headingX / hLen, 0, state.headingZ / hLen);
            pose.scale = scale;
          }
          if (hitbox) {
            hitbox.position.set(state.curX, baseGroundY + 0.30 * scale, state.curZ);
          }
          batch.reset();
          batch.place(pose);
          batch.finish();
        });
      };

      // 1. TWO PLAYFUL PUPPIES ('puppy' from animals-companions.glb!)
      const puppyModel = compLib.get('puppy');
      if (puppyModel) {
        // Street Food Puppy greeting students on the safe shop apron by Quán Phở Khô & Tiệm Bánh Mì!
        spawnPatrolAnimal({
          model: puppyModel,
          scale: 1.55,
          waypoints: [
            [22.10, -8.85],
            [22.12, -7.45],
            [22.05, -10.05],
          ],
          speed: 0.72,
          moveActivity: 'trot',
          idleActivity: 'sit',
          idleDuration: 3.2,
          useTerrain: true,
          yOffset: 0.08,
          phase: 0.3,
          soundKind: 'dog',
          toastMsg: '🐶 Gâu gâu! Bé Cún Phố Núi chạy lon ton đón học sinh trước quán Phở Khô & Bánh Mì Gia Lai!',
        });

        // School Courtyard Puppy near the stone bench & flagpole!
        spawnPatrolAnimal({
          model: puppyModel,
          scale: 1.48,
          waypoints: [
            [-3.05, -7.65],
            [-1.65, -7.85],
            [-2.45, -6.95],
          ],
          speed: 0.68,
          moveActivity: 'trot',
          idleActivity: 'sit',
          idleDuration: 3.5,
          useTerrain: false,
          yOffset: 0.01,
          phase: 1.8,
          soundKind: 'dog',
          toastMsg: '🐶 Bé Cún Sân Trường vẫy đuôi mừng các bạn nhỏ giờ ra chơi!',
        });
      }

      // 2. HIGHLAND CAFÉ CAT ('norwegian-forest-cat' / 'persian-cat' outside Cà Phê Phố Núi)
      const catModel = catLib.get('norwegian-forest-cat') || catLib.get('persian-cat');
      if (catModel) {
        spawnPatrolAnimal({
          model: catModel,
          scale: 1.65,
          waypoints: [
            [22.18, -16.35],
            [22.22, -17.55],
          ],
          speed: 0.45,
          moveActivity: 'walk',
          idleActivity: 'sit',
          idleDuration: 4.5,
          useTerrain: true,
          yOffset: 0.08,
          phase: 0.9,
          soundKind: 'cat',
          toastMsg: '🐱 Meo meo~! Chú mèo nằm sưởi nắng trước hiên Quán Cà Phê Phố Núi Ia Grai!',
        });
      }

      // 3. MOTHER HEN & 2 CHICKS foraging peacefully along the sunny Gia Lai roadside garden!
      const henModel = poultryLib.get('hen');
      const chickModel = poultryLib.get('chick');
      if (henModel) {
        spawnPatrolAnimal({
          model: henModel,
          scale: 1.55,
          waypoints: [
            [21.95, -13.15],
            [22.45, -13.85],
            [21.75, -14.15],
          ],
          speed: 0.34,
          moveActivity: 'walk',
          idleActivity: 'forage',
          idleDuration: 3.4,
          useTerrain: true,
          yOffset: 0.02,
          phase: 0.5,
          toastMsg: '🐔 Cô Gà Mái đang dẫn đàn gà con kiếm mồi bên vệ cỏ đường đất đỏ Gia Lai!',
        });
      }
      if (chickModel) {
        [
          { dx: 0.38, dz: 0.28, ph: 1.1 },
          { dx: -0.32, dz: 0.42, ph: 2.3 },
        ].forEach((ck) => {
          spawnPatrolAnimal({
            model: chickModel,
            scale: 1.85,
            waypoints: [
              [21.95 + ck.dx, -13.15 + ck.dz],
              [22.45 + ck.dx, -13.85 + ck.dz],
              [21.75 + ck.dx, -14.15 + ck.dz],
            ],
            speed: 0.36,
            moveActivity: 'walk',
            idleActivity: 'forage',
            idleDuration: 2.8,
            useTerrain: true,
            yOffset: 0.02,
            phase: ck.ph,
          });
        });
      }

      // 4. DOMESTIC PIGEONS foraging in the school courtyard!
      const pigeonModel = poultryLib.get('domestic-pigeon');
      if (pigeonModel) {
        [
          { wps: [[-2.15, -9.85], [-1.35, -10.15]], ph: 0.4 },
          { wps: [[-1.05, -9.55], [-0.45, -9.95]], ph: 1.9 },
        ].forEach((pg) => {
          spawnPatrolAnimal({
            model: pigeonModel,
            scale: 1.65,
            waypoints: pg.wps,
            speed: 0.30,
            moveActivity: 'walk',
            idleActivity: 'forage',
            idleDuration: 3.0,
            useTerrain: false,
            yOffset: 0.01,
            phase: pg.ph,
            toastMsg: '🕊️ Đàn chim bồ câu hiền hòa nhặt thóc trên sân gạch Trường TH&THCS Ia Grai!',
          });
        });
      }

      // 5. HIGHLAND GRAZING COWS ('jersey' & 'brown-swiss') on the green Gia Lai meadow!
      const cowA = compLib.get('jersey') || compLib.get('brown-swiss');
      const cowB = compLib.get('brown-swiss') || cowA;
      if (cowA) {
        spawnPatrolAnimal({
          model: cowA,
          scale: 0.92,
          waypoints: [
            [18.6, -23.4],
            [19.8, -24.2],
          ],
          speed: 0.22,
          moveActivity: 'walk',
          idleActivity: 'graze',
          idleDuration: 6.5,
          useTerrain: true,
          yOffset: 0.02,
          phase: 0.7,
          toastMsg: '🐄 Đàn bò thong thả gặm cỏ bên triền đồi xanh mát ngoại ô phố núi Gia Lai!',
        });
      }
      if (cowB) {
        spawnPatrolAnimal({
          model: cowB,
          scale: 0.88,
          waypoints: [
            [-14.2, -19.8],
            [-12.8, -20.6],
          ],
          speed: 0.20,
          moveActivity: 'walk',
          idleActivity: 'graze',
          idleDuration: 7.2,
          useTerrain: true,
          yOffset: 0.02,
          phase: 2.4,
          toastMsg: '🐄 Bò vàng Tây Nguyên nhẩn nha gặm cỏ dưới nắng chiều!',
        });
      }
    } catch (err) {
      console.warn('Outdoor animaJS animals skipped:', err);
    }
  })();

  return {
    group: animalsRoot,
    update(t, dt, isRain, isNight) {
      animalsRoot.visible = !isRain;
      if (isRain) return;
      const stepDt = isNight ? dt * 0.45 : dt;
      for (const fn of updaters) fn(t, stepDt);
    },
  };
}

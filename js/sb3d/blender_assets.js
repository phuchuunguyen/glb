import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
const gltfCache = new Map();

/**
 * Loads a Blender-exported GLB once and caches the Promise<{ scene, animations }>.
 * For skinned/animated characters, clone via `cloneSkinnedGLB(gltf.scene)`!
 */
export function loadBlenderGLTF(url) {
  if (!gltfCache.has(url)) {
    const p = loader.loadAsync(url).then((gltf) => {
      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      return { scene: gltf.scene, animations: gltf.animations || [] };
    }).catch((err) => {
      console.warn('[BlenderAssets] Fallback to procedural for', url, err);
      return null;
    });
    gltfCache.set(url, p);
  }
  return gltfCache.get(url);
}

/**
 * Convenience helper returning just the cached scene Object3D.
 */
export function loadBlenderGLB(url) {
  return loadBlenderGLTF(url).then((res) => (res ? res.scene : null));
}

export function cloneSkinnedGLB(scene) {
  return SkeletonUtils.clone(scene);
}

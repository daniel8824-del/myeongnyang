import * as THREE from 'three';
// 물에 비친 배. 물낯(높이 0)을 거울 삼아 아래로 뒤집은 카메라로 배만 다시 그리고, 바다가 그 그림을 물결 기울기만큼 흩뜨려 읽는다
export const MIR = { on: { value: 0 }, tR: { value: null }, uRM: { value: new THREE.Matrix4() }, uRf: { value: 0 } };
export function makeMirror(R, scene, cam, lights) {
  const T = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), v = new THREE.PerspectiveCamera(), p = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(), c0 = new THREE.Color(), bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); v.layers.set(1); for (const l of lights) l.layers.enable(1); MIR.tR.value = T.texture;
  return { draw(w, h, k) { MIR.uRf.value = k ? 1 : 0; if (!k) return; w = Math.max(8, Math.round(w * k)); h = Math.max(8, Math.round(h * k)); if (T.width !== w || T.height !== h) T.setSize(w, h);
    cam.getWorldPosition(p); cam.getWorldDirection(d); up.set(0, 1, 0).applyQuaternion(cam.quaternion); v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z).negate(); v.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); v.projectionMatrixInverse.copy(cam.projectionMatrixInverse); MIR.uRM.value.copy(bias).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const was = R.getRenderTarget(), sh = R.shadowMap.autoUpdate, a = R.getClearAlpha(); R.getClearColor(c0); R.shadowMap.autoUpdate = false; MIR.on.value = 1; R.setRenderTarget(T); R.setClearColor(0, 0); R.clear(); R.render(scene, v); MIR.on.value = 0; R.setClearColor(c0, a); R.shadowMap.autoUpdate = sh; R.setRenderTarget(was); } };
}

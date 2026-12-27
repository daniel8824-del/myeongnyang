import * as THREE from 'three';
import { G, AX, landDist, height } from './geo.js';
// 숲. 소나무를 한 그루씩 심고, 그 자리를 그림(tW)에도 적어 땅이 숲 그늘로 어두워지게 한다.
// 땅의 나무 자리와 모양은 어림이다(그날의 숲을 적은 기록은 없다)
export const WOOD = { x: -1900, y: -4600, w: 6800, n: 1024 };
const hh = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hh(i, j) * (1 - f) + hh(i + 1, j) * f) * (1 - g) + (hh(i, j + 1) * (1 - f) + hh(i + 1, j + 1) * f) * g; };
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ground = (x, y, m) => Math.min(m * 0.16, 1.7) + ss(4, 70, m) * height(x, y);
/** 숲의 짙기 0~1. 언덕과 비탈에 모이고, 들과 물가에는 드문드문 */
const wood = (x, y, m) => { const b = vn(x / 330, y / 330) * 0.55 + vn(x / 104 + 7, y / 104) * 0.30 + vn(x / 29, y / 29 + 3) * 0.15; return ss(0.47, 0.57, b + ss(8, 46, height(x, y)) * 0.24 - 0.04) * ss(9, 24, m); };
export function plant() {
  const { x: X0, y: Y0, w: WW, n: N } = WOOD, g = WW / N, map = new Uint8Array(N * N * 2), splat = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = X0 + (i + 0.5) * g, y = Y0 + (j + 0.5) * g, m = landDist(x, y); if (m > 5) map[(j * N + i) * 2] = wood(x, y, m) * 255; }
  // 칸마다 조금씩 비껴 심는다. 물가에서 멀어질수록 드물게(멀리서는 땅의 숲빛이 대신한다)
  const cells = new Map(), st = 6.2, C = 340; let n = 0;
  for (let j = 0; j * st < WW; j++) for (let i = 0; i * st < WW; i++) { const r = hh(i, j * 3 + 1), x = X0 + (i + 0.1 + 0.8 * hh(i + 91, j)) * st, y = Y0 + (j + 0.1 + 0.8 * hh(i, j + 57)) * st; const u = Math.min(N - 1, ((x - X0) / g) | 0), v = Math.min(N - 1, ((y - Y0) / g) | 0), k = map[(v * N + u) * 2] / 255; const m = landDist(x, y); if (m < 9) continue; const p = k > 0.05 ? k * (0.16 + 0.84 * Math.exp(-Math.max(0, m - 50) / 34)) : 0.010; if (r > p) continue;
    const s = (k > 0.3 ? 2.5 : 1.9) + hh(i + 5, j + 11) ** 1.5 * 2.3, key = Math.floor((x - X0) / C) + Math.floor((y - Y0) / C) * 1000, q = G.c * G.r, at = Math.floor((y - G.y0) / G.g) * G.c + Math.floor((x - G.x0) / G.g); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(x, y, ground(x, y, m), s, G.S[at] > 0 ? 1 : G.S[q + at] > 0 ? -1 : 0); n++;
    { const fx = (x - X0) / g - 0.5, fy = (y - Y0) / g - 0.5, a = fx | 0, b = fy | 0, A = fx - a, B = fy - b, w = Math.min(1, (s * s * 3.4) / (g * g)); for (const [o, c] of [[0, (1 - A) * (1 - B)], [1, A * (1 - B)], [N, (1 - A) * B], [N + 1, A * B]]) { const z = b * N + a + o; if (z >= 0 && z < splat.length) splat[z] += w * c; } } }
  for (let i = 0; i < splat.length; i++) map[i * 2 + 1] = Math.min(1, splat[i]) * 255;
  const t = new THREE.DataTexture(map, N, N, THREE.RGFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return { t, cells, n };
}
// 소나무 한 그루: 굽은 줄기와 납작한 가지 뭉치. 크기 1 = 수관 반지름 1, 키 약 2.6
function pine(lo) {
  const P = [], N = [], K = [], add = (g, cx, cy, cz, sx, sy, sz, bark, seed) => { g = g.index ? g.toNonIndexed() : g; const a = g.attributes.position; for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const l = Math.hypot(x, y, z) || 1; let k = 1; if (!bark) k = 1 + 0.20 * Math.sin(x * 5.3 + seed) * Math.cos(z * 4.7 - seed) + 0.12 * Math.sin(y * 7.9 + x * 6.1 + seed * 2); const px = cx + x * sx * k, py = cy + y * sy * k * (bark || y > 0 ? 1 : 0.55), pz = cz + z * sz * k; P.push(px, py, pz); if (bark) N.push(x / l, 0, z / l); else { const n = new THREE.Vector3(x / sx * 0.6 + px * 0.5, y / sy * 0.75 + (py - 1.35) * 0.35, z / sz * 0.6 + pz * 0.5).normalize(); N.push(n.x, n.y, n.z); } K.push(bark ? 0 : 0.45 + 0.55 * ss(0.95, 2.55, py + y * 0.25)); } };
  if (lo) { add(new THREE.IcosahedronGeometry(1, 1), 0, 1.72, 0, 1.02, 0.80, 1.02, false, 1.3); }
  else { add(new THREE.CylinderGeometry(0.055, 0.10, 1.7, 5, 1, true), 0.04, 0.75, 0, 1, 1, 1, true, 0); const L = [[0, 2.12, 0.05, 0.62, 0.36], [0.52, 1.74, 0.20, 0.56, 0.30], [-0.46, 1.82, 0.32, 0.54, 0.30], [0.08, 1.66, -0.58, 0.58, 0.30], [-0.52, 1.50, -0.28, 0.46, 0.26], [0.42, 1.44, -0.34, 0.42, 0.24], [0.02, 1.52, 0.62, 0.46, 0.26]]; L.forEach(([x, y, z, r, h], i) => add(new THREE.IcosahedronGeometry(1, 1), x, y, z, r, h, r * (0.9 + 0.2 * ((i * 7) % 3) / 2), false, i * 2.1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); return g;
}
export function makeTrees(mat, plan) {
  const M = mat('attribute vec4 iA; attribute float iK,aK; varying vec3 w,n2,o; varying float vk,vl; void main(){ vec2 c=iA.xy+AX*uShift*iK; float k=h2(floor(iA.xy*3.)); vec3 p=position; float a=k*41.; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a)); p.y*=.86+.42*fract(k*17.); p.xz*=.86+.3*fract(k*29.); p.xz=R*p.xz; n2=normal; n2.xz=R*n2.xz; o=p*3.+k*50.; p.x+=sin(uT*1.3+k*30.)*.02*p.y; p*=iA.w; w=vec3(c.x,iA.z-.25,-c.y)+p; vk=k; vl=aK; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    `varying vec3 w,n2,o; varying float vk,vl; void main(){ vec3 n=normalize(n2),v=cameraPosition-w; float D=length(v); v/=D; float k=vn(o.xz*1.3+o.y*1.1)*.5+vn(o.xz*3.9-o.y*3.1)*.5; float near=1.-smoothstep(260.,900.,D);
      if(vl>.01&&near>.0){ float ed=abs(dot(normalize(cross(dFdx(w),dFdy(w))),v)); if(ed<.52*near*vn(o.xy*4.7+o.z*3.3)*1.25-.05) discard; }
      vec3 c=mix(vec3(.022,.036,.018),vec3(.062,.076,.032),clamp(vk*.55+k*.5,0.,1.)); float au=fract(vk*7.31); c=mix(c,vec3(.120,.082,.030),smoothstep(.86,.95,au)*.75); c=mix(c,vec3(.105,.040,.020),smoothstep(.965,.985,au)*.7);
      if(vl<.01) c=vec3(.085,.052,.036)*(.6+.6*k); else c*=(.34+.80*vl)*(.62+.62*k); float sun=max(dot(n,uSun)*.78+.22,0.)*(vl<.01?.5:.35+.65*vl); float bk=pow(max(dot(-v,uSun),0.),4.)*.35*vl; vec3 l=c*(uSunC*(sun+bk)*1.35+uAmb*(.45+.5*n.y*vl)); gl_FragColor=vec4(haze(l,w),1.); }`, { side: THREE.DoubleSide });
  const hi = pine(false), lo = pine(true), root = new THREE.Group(), L = [];
  for (const a of plan.cells.values()) { const n = a.length / 5, A = new Float32Array(n * 4), K = new Float32Array(n); let x = 0, y = 0, z = 0; const ord = Array.from({ length: n }, (_, i) => i).sort((p, q) => hh(p, 3) - hh(q, 3)); ord.forEach((s, i) => { A.set(a.slice(s * 5, s * 5 + 4), i * 4); K[i] = a[s * 5 + 4]; x += a[s * 5] / n; y += a[s * 5 + 1] / n; z += a[s * 5 + 2] / n; }); const ia = new THREE.InstancedBufferAttribute(A, 4), ik = new THREE.InstancedBufferAttribute(K, 1), mk = (b) => { const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'aK']) g.setAttribute(k, b.attributes[k]); g.setAttribute('iA', ia); g.setAttribute('iK', ik); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, z, -y), 340); const m = new THREE.Mesh(g, M); root.add(m); return m; }; L.push({ n, c: new THREE.Vector3(x, z, -y), h: mk(hi), l: mk(lo) }); }
  let keep = 1, near = 620; root.lod = (cam, zoom = 1) => { for (const c of L) { const d = c.c.distanceTo(cam.position) * zoom, h = d < near; c.h.visible = h; c.l.visible = !h && d < 5200; const f = keep * (d > 2200 ? 0.6 : 1); c.h.geometry.instanceCount = c.l.geometry.instanceCount = Math.ceil(c.n * f); } };
  root.quality = (k) => { keep = [0.3, 0.6, 1][k]; near = [0, 380, 620][k]; }; root.total = plan.n; return root;
}

import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import B from './terrain.data.js';
import W from './flow.data.js';
// 땅 자료. 좌표는 x 동쪽, y 북쪽(m), 원점은 가장 좁은 곳의 가운데. 화면에서는 (x, 높이, -y)
const un = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return gunzipSync(a); };
const s = un(B.S), h = un(B.H), v = un(W.F), e = un(W.E);
export const G = { ...B, S: new Int8Array(s.buffer, s.byteOffset, s.length), H: new Int16Array(h.slice().buffer), V: new Int8Array(v.buffer, v.byteOffset, v.length), E: new Int8Array(e.buffer, e.byteOffset, e.length) };
delete G.s;
const [hx, hy] = B.narrow.haenam, l = Math.hypot(hx, hy);
export const AX = [hx / l, hy / l], REAL = B.narrow.width_m; // 물길을 가로지르는 방향(진도에서 해남 쪽), 지금 지도에서 잰 폭
export const DN = [-AX[1], AX[0]]; // 물길을 따라 북서쪽
const lerp2 = (get, u, v, c, r) => { u = Math.max(0, Math.min(c - 1.001, u)); v = Math.max(0, Math.min(r - 1.001, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j; return (get(i, j) * (1 - a) + get(i + 1, j) * a) * (1 - b) + (get(i, j + 1) * (1 - a) + get(i + 1, j + 1) * a) * b; };
const sd = (k, x, y) => lerp2((i, j) => G.S[k * G.c * G.r + j * G.c + i], (x - G.x0) / G.g - 0.5, (y - G.y0) / G.g - 0.5, G.c, G.r);
/** 땅까지의 거리(m). + 는 땅 안, - 는 물 위. shift 는 양쪽 땅을 민 거리(폭 바꾸기) */
export const landDist = (x, y, shift = 0) => Math.max(sd(0, x - AX[0] * shift, y - AX[1] * shift), sd(1, x + AX[0] * shift, y + AX[1] * shift), sd(2, x, y));
export const height = (x, y) => lerp2((i, j) => G.H[j * G.hc + i] / 10, (x - G.hx) / G.hs, (y - G.hy) / G.hs, G.hc, G.hr);
/** 물의 흐름(진도대교 아래 관측 자리의 유속 = 1). + 물살일 때 흐르는 방향. ebb 는 남동쪽으로 흐를 때의 모양 */
export const flow = (x, y, ebb = false) => [0, 1].map((k) => lerp2((i, j) => (ebb ? G.E : G.V)[(j * G.fc + i) * 2 + k] / 80, (x - G.x0) / G.fg - 0.5, (y - G.y0) / G.fg - 0.5, G.fc, G.fr));

import * as BT from './battle.js';
import { U } from './world.js';
// 소리. 녹음 파일 없이 셈으로 물결을 만들어 Web Audio 로 낸다. 음색과 북의 장단은 짐작이다
// 기록에 있는 것만 낸다: 총통(地玄字), 8번의 나팔(角), 14번의 북(鼓). 거기에 바다와 노 젓는 물소리. 비명, 고함, 음악, 조총 소리는 없다
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LEAD = [0, 1, 2, 4, 5]; // 북을 울리는 배: 대장선, 안위, 김응함, 송여종, 정응두(열세 척을 다 겹치면 뭉개진다)
const BEAT = Array.from({ length: 7 }, (_, m) => [[0, 1], [0.6, 0.7], [1.2, 0.85], [1.5, 0.6], [1.8, 0.75]].map(([b, v]) => [0.4 + m * 2.4 + b, v])).flat();
const cue = (at, by) => (a, b, s) => at.flatMap(([l, v]) => by.map((i, j) => [s.t0 + l + j * 0.012, i, v])).filter(([t]) => t >= a && t < b).map(([t, i, v]) => { const p = BT.pose(i, t); return { t, i, v, x: p.x, y: p.y }; });
// 노가 물에 드는 때: 그려진 노(fleet.js 의 sin(uT*2.3+배*0.7))가 물에 닿는 순간. u 는 그림 시계와 장면 시계의 차이
const oars = (a, b, s, u) => { const o = [], c = (t, i) => Math.floor((2.3 * (t + u) + 0.7 * i) / TAU - 0.25); for (let i = 0; i < BT.N; i++) for (let n = c(a, i) + 1, m = c(b, i); n <= m; n++) { const t = clamp(((n + 0.25) * TAU - 0.7 * i) / 2.3 - u, a, b), p = BT.pose(i, t); if (!p || p.act === 0 || p.act === 5 || p.br > 0) continue; const { x, y } = p, q = BT.pose(i, t + 0.1); if (q && Math.hypot(q.x - x, q.y - y) > 0.15) o.push({ t, i, x, y }); } return o; };
// 어느 장면에서 어떤 소리가 언제 나는가. 표는 이것 하나다. [소리, 장면, (a, b, 장면) 사이에 나는 것들]
const SCORE = [
  ['sea', /./, (a) => [{ t: a, v: BT.current(a) }]],
  ['oar', /./, oars],
  ['gun', /./, (a, b) => BT.shots.filter((e) => e.t >= a && e.t < b).map((e) => ({ t: e.t, i: e.q, x: e.x, y: e.y }))],
  ['horn', /^S08$/, cue([[0.4, 0.9], [3.9, 1]], [0])],
  ['drum', /^S14$/, cue(BEAT, LEAD)],
];
/** 시각 t0 부터 t1 앞까지 나야 하는 소리. 소리를 켜지 않아도 셈할 수 있다 */
export const sounds = (t0, t1, u = 0) => BT.SC.flatMap((s) => { const a = Math.max(t0, s.t0), b = Math.min(t1, s.t0 + s.dur); return a < b ? SCORE.filter((r) => r[1].test(s.id)).flatMap(([k, , f]) => f(a, b, s, u).map((e) => ({ k, ...e }))) : []; }).sort((a, b) => a.t - b.t);

// 물결 만들기. r 은 정해진 차례로 나오는 0~1 의 수, z 는 소리의 높낮이
const sr = 24000, dice = (n) => () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296), ex = Math.exp, low = (f) => { let y = 0, k = 1 - ex((-TAU * f) / sr); return (x) => (y += (x - y) * k); };
const wave = (sec, f) => (r, z) => { const a = new Float32Array(Math.round(sec * sr)), g = f(r, z); let m = 0; for (let i = 0; i < a.length; i++) { a[i] = g(i / sr) * Math.min(1, (sec - i / sr) * 12); m = Math.max(m, Math.abs(a[i])); } for (let i = 0; i < a.length; i++) a[i] /= m; return a; };
const boom = (r, z) => { const A = low(2600), A2 = low(620), B = low(210), C = low(210); let p = 0; return (t) => { p += (TAU * z * (52 + 95 * ex(-t / 0.06))) / sr; const w = r() * 2 - 1; return (1 - ex(-t / 0.0012)) * (0.62 * Math.tanh(3 * Math.sin(p)) * ex(-t / 0.28) + 1.3 * A(w) * ex(-t / 0.035) + 3.6 * A2(w) * ex(-t / 0.15) + 5 * C(B(w)) * (0.5 * ex(-t / 0.75) + 0.35 * ex(-(((t - 0.62) / 0.2) ** 2)))); }; };
const skin = (r, z) => { const A = low(1500); let p = 0; return (t) => { p += (TAU * z * (122 + 40 * ex(-t / 0.04))) / sr; return (1 - ex(-t / 0.0015)) * (Math.tanh(1.7 * Math.sin(p)) * ex(-t / 0.22) + 0.6 * Math.sin(p * 1.59) * ex(-t / 0.13) + 0.45 * Math.sin(p * 2.3) * ex(-t / 0.09) + 2 * A(r() * 2 - 1) * ex(-t / 0.022)); }; };
const blow = (sec) => (r, z) => { const A = low(1500); let p = 0; return (t) => { p += (TAU * z * 208 * (1 - 0.08 * ex(-t / 0.08)) * (1 + 0.004 * Math.sin(TAU * 5.1 * t) * clamp(t - 0.6, 0, 1))) / sr; const e = (1 - ex(-t / 0.09)) * clamp((sec - t) / 0.4, 0, 1) * (0.86 + 0.14 * Math.sin((Math.PI * t) / sec)); let y = 0; for (let n = 1; n < 13; n++) y += Math.sin(p * n + n * n) * n ** -0.5 * ex(-n * 0.17 * (2 - e)); return e * y + 0.05 * e * A(r() * 2 - 1); }; };
const dip = (r, z) => { const A = low(z * 1500), B = low(z * 330), at = [0, 1, 2, 3, 4].map((j) => j * 0.035 + r() * 0.03); return (t) => { const w = r() * 2 - 1, y = A(w) - B(w); return y * at.reduce((s, o) => s + (t > o ? (1 - ex((o - t) / 0.018)) * ex((o - t) / 0.12) : 0), 0); }; };
const surf = (r) => { const n = 10 * sr, x = sr, a = new Float32Array(n + x), A = low(300), B = low(1900), C = low(520), f = r() * TAU; for (let i = 0; i < n + x; i++) { const t = i / sr, w = r() * 2 - 1; a[i] = 1.5 * A(w) + 0.5 * (B(w) - C(w)) * (0.55 + 0.3 * Math.sin((TAU * 2 * t) / 10 + f) + 0.15 * Math.sin((TAU * 5 * t) / 10 + 2 * f)); } for (let i = 0; i < x; i++) { const k = i / x; a[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return a.subarray(0, n); }; // 끝과 처음을 겹쳐 이어 돌려도 자국이 없다
// 소리마다: 크기, 한꺼번에 나는 수, 사라지는 빠르기(초), 들리는 거리(m), 물결과 높낮이 벌
const KIND = {
  gun: { g: 1, max: 10, tau: 0.45, far: 9e3, w: wave(2.8, boom), z: [0.86, 0.95, 1.04, 1.15] },
  horn: { g: 0.5, max: 2, tau: 9, far: 9e3, w: wave(3, blow(3)), z: [1] },
  drum: { g: 0.62, max: 10, tau: 0.3, far: 9e3, w: wave(1.3, skin), z: [0.9, 1, 1.08] },
  oar: { g: 0.11, max: 6, tau: 0.2, far: 260, w: wave(0.7, dip), z: [0.8, 0.95, 1.1, 1.3] },
};
let ctx = null, on = false, was = false, bus, main, sea, voices = [], last = 0, tm = 0, seaV = -1;
const glide = (p, v, sec) => { p.cancelScheduledValues(ctx.currentTime); p.setTargetAtTime(v, ctx.currentTime, sec / 4); };
const newBus = () => { bus = ctx.createGain(); bus.connect(main); voices = []; };
function open() { ctx = new (window.AudioContext || window.webkitAudioContext)(); const buf = (...c) => { const b = ctx.createBuffer(c.length, c[0].length, sr); c.forEach((a, i) => b.copyToChannel(a, i)); return b; };
  // 물결은 하나씩 나눠 만든다. 한꺼번에 만들면 켜는 순간 화면이 멈칫한다
  const jobs = [], hue = []; for (const n of [5, 9]) jobs.push(() => hue.push(surf(dice(n)))); jobs.push(() => { const s = ctx.createBufferSource(); s.buffer = buf(...hue); s.loop = true; s.connect(sea); s.start(); }); for (const k in KIND) { KIND[k].b = []; KIND[k].z.forEach((z, i) => jobs.push(() => { KIND[k].b[i] = buf(KIND[k].w(dice(i * 77 + k.length), z)); })); } const work = () => { const j = jobs.shift(); if (j) { j(); setTimeout(work); } }; setTimeout(work);
  // 모두 더한 뒤 압축기를 지나고, 마지막 곡선이 0.6 위를 부드럽게 눌러 0.89 를 넘지 못한다
  main = ctx.createGain(); main.gain.value = 0; const cp = ctx.createDynamicsCompressor(), lim = ctx.createWaveShaper(); cp.threshold.value = -15; cp.ratio.value = 5; cp.knee.value = 12; cp.attack.value = 0.003; cp.release.value = 0.2; lim.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.35 * Math.tanh((a - 0.6) / 0.35)); }); main.connect(cp).connect(lim).connect(ctx.destination);
  sea = ctx.createGain(); sea.gain.value = 0; sea.connect(main); newBus(); }
/** 나던 총통, 북, 나팔, 노 소리를 거둔다 */
function cut(sec) { if (!voices.length) return; const b = bus; glide(b.gain, 0, sec); setTimeout(() => b.disconnect(), sec * 2e3); newBus(); }
/** 값을 바꿔 보는 화면으로 갈 때: 나던 전투 소리만 거두고 바다는 둔다 */
export const hush = () => cut(0.25);
/** 물살 v(m/s)에 맞춘 바다 소리 */
export function swell(v) { v = Math.min(4, Math.abs(v)); if (!on || Math.abs(v - seaV) < 0.05) return; seaV = v; glide(sea.gain, 0.075 * (0.5 + v / 8), 2); }
function sing(e, cam, wait) { const K = KIND[e.k], B = K.b[Math.floor(e.t * 97 + e.i) % K.z.length]; if (!B) return; const c = cam.position, m = cam.matrixWorld.elements, X = e.x - c.x, Y = 4 - c.y, Z = -e.y - c.z, d = Math.hypot(X, Y, Z); if (d > K.far) return; const t = ctx.currentTime + wait, g = K.g * (e.v || 1) * (250 / (250 + d)), at = (v) => v.g * ex(-Math.max(0, t - v.t) / K.tau); voices = voices.filter((v) => v.end > t);
  const same = voices.filter((v) => v.k === e.k); if (same.length >= K.max) { const w = same.reduce((a, b) => (at(b) < at(a) ? b : a)); if (at(w) >= g) return; glide(w.G.gain, 0, 0.06); w.end = 0; } // 자리가 차면 가장 작아진 소리를 거두고 넣는다
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), G = ctx.createGain(), P = ctx.createStereoPanner(); s.buffer = B; f.frequency.value = clamp(9e5 / d, 220, 16000); f.Q.value = 0.3; G.gain.value = g; P.pan.value = (0.7 * (X * m[0] + Y * m[1] + Z * m[2])) / d; s.connect(f).connect(G).connect(P).connect(bus); s.start(t); voices.push({ k: e.k, t, g, G, end: t + s.buffer.duration }); }
const PLAY = { sea: (e) => swell(e.v), gun: sing, horn: sing, drum: sing, oar: sing };
/** 장면 시계가 t0 에서 t1 로 흐른 만큼만 소리를 낸다. 앞에서 이어지지 않으면(건너뜀, 되돌림) 나던 소리를 거두고 여기서 다시 잇는다 */
export function step(t0, t1, cam, leap) { if (was) { if (leap || Math.abs(t0 - last) > 1e-3) cut(leap ? 0.4 : 0.08); for (const e of sounds(t0, t1, U.uT.value - t1)) PLAY[e.k](e, cam, e.t - t0); } last = t1; }
/** 그림이 흐르는 동안만 소리가 난다. 멈추면 잦아든 뒤 소리 장치도 쉰다 */
export function live(v) { v = on && v && !document.hidden; if (v === was) return; was = v; clearTimeout(tm); if (v) ctx.resume(); else { cut(0.25); tm = setTimeout(() => ctx.suspend(), 700); } glide(main.gain, v ? 1 : 0, v ? 0.4 : 0.35); }
/** 단추 잇기. 단추가 없는 옛 index.html 에서는 아무 일도 하지 않는다 */
export function button(b) { if (!b) return; if (!(window.AudioContext || window.webkitAudioContext)) { b.hidden = true; return; } b.onclick = () => { if (!ctx) open(); on = !on; seaV = -1; b.textContent = on ? '소리 끄기' : '소리 켜기'; b.setAttribute('aria-pressed', on); }; document.addEventListener('visibilitychange', () => { if (document.hidden) live(false); }); }

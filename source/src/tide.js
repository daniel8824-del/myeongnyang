import { CONFIG as C, STILL, speedOf } from './config.js';
import { landDist, flow } from './geo.js';
import { IN } from './times.js';
import { SC, N, NJ, TOTAL, pose, sceneAt } from './battle.js';
// 해전 장면(5~15번)의 물살: 바다 위 화살표의 자리와 작은 지도 아래의 물살 칸. 모두 시각 t 하나로 정해진다
const speed = (h) => speedOf(h, 0); // 「그날의 해전」은 늘 2011년 연구의 값
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// 때는 장면 한가운데의 햇빛 시각을 곧게 잇고, 물살은 그때의 speed 하나로 정한다(화살표, 곡선의 점, 말, 값을 바꿔 보기가 모두 같은 값). 10번 끝 무렵 물이 멈추었다가 11번에서 돌아선다. RUN 은 그때까지 물이 흘러간 양(0.1초 간격)
const MID = SC.filter((s) => IN.test(s.id)).map((s) => ({ t: s.t0 + s.dur / 2, hour: Math.min(s.hour, C.hour.max) }));
const hourAt = (t) => { const i = MID.findIndex((m) => m.t > t), b = MID[i < 0 ? MID.length - 1 : i], a = MID[i < 0 ? MID.length - 1 : Math.max(0, i - 1)]; return a.hour + (b.hour - a.hour) * (a === b ? 0 : (t - a.t) / (b.t - a.t)); };
const T0 = SC.find((s) => IN.test(s.id)).t0, RUN = [0]; for (let i = 0; T0 + i * 0.1 < TOTAL; i++) RUN.push(RUN[i] + speed(hourAt(T0 + (i + 0.5) * 0.1)) * 0.1);
export function tideAt(t) { if (!IN.test(SC[sceneAt(t)].id)) return null; const hour = hourAt(t), f = Math.max(0, (t - T0) * 10), j = Math.min(RUN.length - 2, f | 0); return { v: speed(hour), hour, run: RUN[j] + (RUN[j + 1] - RUN[j]) * (f - j) }; }
export const say = (v) => (Math.abs(v) < STILL ? '거의 멈췄습니다' : v > 0 ? '일본 배를 밀어 줍니다' : '일본 배를 막아섭니다');
// 화살표가 떠가는 길: 바다에 고르게 뿌린 점마다 물길을 따라 앞뒤로 이은 줄. 점의 차례는 앞에서 몇 개만 써도 고르게 퍼진다
const LIFE = 220, STEP = 12, FAST = 5;
const PATH = (() => { const o = []; for (let i = 0; o.length < 420; i++) { const x = -1100 + 1350 * ((0.5 + i * 0.7548776662) % 1), y = -350 + 1650 * ((0.5 + i * 0.569840291) % 1); if (landDist(x, y) > -14 || Math.hypot(...flow(x, y)) < 0.1) continue; const p = new Float32Array((STEP * 2 + 1) * 2); for (const s of [-1, 1]) { let X = x, Y = y; for (let j = 0; j <= STEP; j++) { p.set([X, Y], (STEP + s * j) * 2); const [u, v] = flow(X, Y); X += (s * u * LIFE) / STEP / 2; Y += (s * v * LIFE) / STEP / 2; } } o.push(p); } return o; })();
/** 시각 t 에 보이는 화살표마다 put(x, y, 방향, 크기, 세기). 배와 뭍에 가까우면 작아져 사라지고, 멀거나 낮게 볼수록 크고, 멀수록 드물다 */
export function stream(t, cam, put) {
  const q = tideAt(t), a = q ? Math.abs(q.v) : 0; if (a < STILL) return;
  const S = []; for (let i = 0; i < N; i++) { const p = pose(i, t); if (p) S.push([p.x, p.y, Math.sin(p.h), Math.cos(p.h), i < NJ ? 16.5 : 10.8, i < NJ ? 8.3 : 7.1]); }
  PATH.forEach((p, i) => {
    const u = (((i * 0.618034 + (q.run * FAST) / LIFE) % 1) + 1) % 1, f = u * STEP * 2, j = Math.min(STEP * 2 - 1, f | 0) * 2, w = f - j / 2, x = p[j] + (p[j + 2] - p[j]) * w, y = p[j + 1] + (p[j + 3] - p[j + 1]) * w;
    const D = Math.hypot(x - cam.position.x, -y - cam.position.z, cam.position.y), far = D * (cam.aspect < 0.9 ? 0.55 : 1), share = (0.3 + 0.5 * Math.min(1, a / 4)) * Math.min(1, (400 / far) ** 2);
    let k = smooth(0, 0.06, share - i / PATH.length) * smooth(70, 170, D) * Math.min(1, u * 8, (1 - u) * 8) * smooth(STILL - 0.12, STILL + 0.15, a) * clamp(far / 410, 0.45, 2.6) * (cam.aspect < 0.9 ? 0.68 : 1) * clamp((0.35 * D) / cam.position.y, 1, 1.9) * (0.6 + a * 0.17); if (k < 0.05) return;
    const s = 1.5 + a * 0.6, L = 7 * k * (0.7 + s * 0.2); k *= smooth(-6 - L, -20 - L, landDist(x, y));
    let gap = 1e9; for (const b of S) { const X = x - b[0], Y = y - b[1]; if (X * X + Y * Y > 6400) continue; const m = clamp(X * b[2] + Y * b[3], -b[4], b[4]); gap = Math.min(gap, Math.hypot(X - b[2] * m, Y - b[3] * m) - b[5]); }
    k *= smooth(L, L + 10, gap); if (k < 0.05) return;
    const [U, V] = flow(x, y); put(x, y, Math.atan2(U, V) + (q.v < 0 ? Math.PI : 0), k, s);
  });
}
// 물살 칸. index.html 에 자리가 없어도 스스로 붙는다
export function makePanel() {
  const W = 170, H = 58, X = (h) => ((h - C.hour.min) / (C.hour.max - C.hour.min)) * W, Y = (v) => 3 + ((4.1 - v) / 6.95) * (H - 6), P = [C.hour.min, ...C.current.map((c) => c[0]).filter((h) => h > C.hour.min && h < C.hour.max), C.hour.max].map((h) => X(h).toFixed(1) + ' ' + Y(speed(h)).toFixed(1)).join(' L');
  const st = document.createElement('style'), e = document.createElement('div'); e.id = 'tide'; e.hidden = true;
  st.textContent = '#tide{position:fixed;left:0;top:0;width:190px;padding:7px 10px 8px;box-sizing:border-box;border-radius:6px;background:rgba(9,15,19,.72);color:#f4f1ea;pointer-events:none;font-size:12.5px;line-height:1.4;word-break:keep-all}#tide svg{display:block;width:100%;overflow:visible}#tide text{font-size:10px;fill:#c9c6bd}#tide p{margin:3px 0 0;font-size:12.5px;font-weight:700;white-space:nowrap;color:#fbf9f3}#tide small{display:block;font-size:10.5px;color:#bdbab1}@media(max-width:900px),(max-height:620px){#tide{width:164px;padding:5px 9px 6px}#tide text{font-size:11.5px}#tide p{font-size:11.5px;margin:2px 0 0}#tide small{font-size:10px}}@media(max-width:360px){#tide svg{display:none}#tide{width:auto;padding:3px 9px}#tide p,#tide small{display:inline;margin:0 5px 0 0}}#tide[hidden]{display:none}';
  e.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (H + 13) + '" aria-hidden="true"><path d="M0 ' + Y(0) + ' L' + P + ' L' + W + ' ' + Y(0) + 'Z" fill="rgba(230,236,255,.16)"/><path d="M0 ' + Y(0) + 'H' + W + '" stroke="rgba(244,241,234,.45)" stroke-dasharray="2 3"/><path d="M' + P + '" fill="none" stroke="#e6ecff" stroke-width="1.6"/><text x="0" y="10">북서쪽</text><text x="0" y="' + (H - 7) + '">남동쪽</text><text x="0" y="' + (H + 11) + '">7시</text><text x="' + X(12) + '" y="' + (H + 11) + '" text-anchor="middle">12시</text><text x="' + W + '" y="' + (H + 11) + '" text-anchor="end">14시 반</text><g><path d="M0 0V' + H + '" stroke="#e8a552" stroke-opacity=".7"/><circle r="4" fill="#e8a552"/></g></svg><p></p><small>2011년 연구의 어림, 일기에는 없음</small>';
  document.head.append(st); document.getElementById('map').after(e); const [g, dot, p] = ['g', 'circle', 'p'].map((s) => e.querySelector(s)), R = (i) => document.getElementById(i).getBoundingClientRect();
  return {
    draw(q) { e.hidden = !q; if (!q) return; const s = '물살이 ' + say(q.v); if (p.textContent !== s) p.textContent = s; g.setAttribute('transform', 'translate(' + X(q.hour).toFixed(1) + ' 0)'); dot.setAttribute('cy', Y(speed(q.hour)).toFixed(1)); },
    /** 지도 아래에 둔다. 거기가 모자라면 왼쪽 위, 지도가 없는 작은 화면은 오른쪽 위(14번의 부서진 배를 가리지 않는 쪽). 그래도 걸리면 감춘다 */
    place(boxes) {
      if (e.hidden) return null; const w = e.offsetWidth, h = e.offsetHeight, m = R('map'), o = R('osm'), l = R('tabs'), y = (o.top < innerHeight / 2 ? o.bottom : l.bottom) + 6, x = innerWidth - l.left - w;
      const at = (m.width ? [[m.right - w, m.bottom + 8], [l.left, y]] : [[x, R('tools').bottom + 6], [x, y]]).find((q) => q[1] + h < innerHeight && !boxes.some((r) => q[0] < r.right + 4 && q[0] + w > r.left - 4 && q[1] < r.bottom + 4 && q[1] + h > r.top - 4));
      e.style.visibility = at ? '' : 'hidden'; if (!at) return null; const [left, top] = at.map(Math.round); e.style.transform = 'translate(' + left + 'px,' + top + 'px)'; return { left, top, right: left + w, bottom: top + h, width: w };
    },
  };
}

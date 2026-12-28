// 방법과 검증: 계산한 방법, 견준 결과, 한계, 참고문헌을 한 화면에 모은다. 그림의 선은 sim.tide 가 그 자리에서 계산한 값
{
  const $ = (i) => document.getElementById(i), sim = window.sim, NS = 'http://www.w3.org/2000/svg';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const sv = (tag, at = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
  const link = (text, href) => el('a', { textContent: text, href, target: '_blank', rel: 'noreferrer' });
  const table = (head, rows, cap) => el('div', { className: 'tw' }, el('table', {}, ...(cap ? [el('caption', { textContent: cap })] : []), el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { textContent: h, scope: 'col' })))), el('tbody', {}, ...rows.map((r) => el('tr', {}, ...r.map((c, i) => (i ? el('td', { textContent: c }) : el('th', { textContent: c, scope: 'row' }))))))));
  const P = (t) => el('p', { textContent: t }), H = (t) => el('h3', { textContent: t }), list = (xs) => el('ul', {}, ...xs.map((x) => el('li', {}, ...[].concat(x))));
  const clock = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

  // 그림 1. 울돌목의 물살과 물높이
  function chart(kind, series, y0, y1, step, unit, dots = []) {
    const W = 760, HH = 300, L = 46, R = 30, T = 14, B = 34, X = (h) => L + ((h - 5) / 15) * (W - L - R), Y = (v) => T + ((y1 - v) / (y1 - y0)) * (HH - T - B), g = sv('svg', { viewBox: `0 0 ${W} ${HH}`, role: 'img', 'aria-label': kind });
    for (let v = y0; v <= y1 + 1e-9; v += step) g.append(sv('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: Math.abs(v) < 1e-9 ? 'ax' : 'gr' }), sv('text', { x: L - 8, y: Y(v) + 5, 'text-anchor': 'end' }, String(v)));
    for (let h = 6; h <= 20; h += 2) g.append(sv('text', { x: X(h), y: HH - 10, 'text-anchor': 'middle' }, h + '시'));
    for (const s of series) g.append(sv('path', { d: s.pts.map(([h, v], i) => (i ? 'L' : 'M') + X(h).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), class: 'ln', stroke: s.color, ...(s.dash ? { 'stroke-dasharray': s.dash } : {}) }));
    for (const d of dots) g.append(sv('circle', { cx: X(d[0]), cy: Y(d[1]), r: 5, fill: d[2], class: 'dt' }));
    const cur = sv('line', { y1: T, y2: HH - B, class: 'cr', visibility: 'hidden' }), tip = el('div', { className: 'tip', hidden: true }), box = el('div', { className: 'plot' }, g, tip); g.append(cur);
    const move = (e) => { const r = g.getBoundingClientRect(), h = Math.max(5, Math.min(20, 5 + (((e.clientX - r.left) / r.width) * W - L) / (W - L - R) * 15)); cur.setAttribute('x1', X(h)); cur.setAttribute('x2', X(h)); cur.setAttribute('visibility', 'visible'); tip.hidden = false; tip.replaceChildren(el('b', { textContent: clock(h) }), ...series.map((s) => { let i = 0; while (i < s.pts.length - 2 && s.pts[i + 1][0] < h) i++; const [a, b] = [s.pts[i], s.pts[i + 1]], k = (h - a[0]) / (b[0] - a[0]); return el('span', { textContent: k < 0 || k > 1 ? s.name + ' 값 없음' : `${s.name} ${(a[1] + (b[1] - a[1]) * k).toFixed(1)} ${unit}` }); })); tip.style.left = Math.min(r.width - 210, Math.max(0, e.clientX - r.left + 12)) + 'px'; };
    g.addEventListener('pointermove', move); g.addEventListener('pointerdown', move); g.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); tip.hidden = true; });
    return el('div', {}, el('div', { className: 'lg' }, ...series.map((s) => el('span', {}, sv('svg', { width: 26, height: 10 }, sv('line', { x1: 0, x2: 26, y1: 5, y2: 5, stroke: s.color, 'stroke-width': 2.5, ...(s.dash ? { 'stroke-dasharray': s.dash } : {}) })), s.name))), box);
  }
  const C = ['#3987e5', '#d95926', '#199e70'];
  const run = (kind, day) => Array.from({ length: 91 }, (_, i) => [5 + i / 6, sim.tide(kind, day, 5 + i / 6)]);

  // 그림 2. 계산한 흐름
  function map(ebb) {
    const cv = el('canvas', { width: 520, height: 480 }), c = cv.getContext('2d'), X0 = -1900, X1 = 2000, Y1 = 2400, S = 520 / (X1 - X0), YB = Y1 - 480 / S, im = c.createImageData(520, 480), v = ebb ? 2.83 : 4.05, ramp = [[16, 32, 48], [24, 79, 149], [57, 135, 229], [158, 197, 244], [240, 247, 255]];
    for (let j = 0; j < 480; j++) for (let i = 0; i < 520; i++) { const x = X0 + i / S, y = Y1 - j / S, o = (j * 520 + i) * 4; let col = [74, 78, 70]; if (sim.land(x, y) < 0) { const [a, b] = sim.flowAt(x, y, ebb), k = Math.min(3.999, Math.hypot(a, b) * v * 0.9), n = Math.floor(k); col = ramp[n].map((q, m) => q + (ramp[n + 1][m] - q) * (k - n)); } im.data.set([...col, 255], o); }
    c.putImageData(im, 0, 0); c.strokeStyle = c.fillStyle = '#ffd9a3'; c.lineWidth = 1.6;
    for (let y = Y1 - 130; y > YB; y -= 190) for (let x = X0 + 100; x < X1; x += 190) { if (sim.land(x, y) > -25) continue; let [a, b] = sim.flowAt(x, y, ebb), m = Math.hypot(a, b) * v; if (m < 0.12) continue; const u = (ebb ? -1 : 1) * a / Math.hypot(a, b), w = (ebb ? -1 : 1) * b / Math.hypot(a, b), l = 8 + m * 6, px = (x - X0) * S, py = (Y1 - y) * S, qx = px + u * l, qy = py - w * l; c.beginPath(); c.moveTo(px - u * l, py + w * l); c.lineTo(qx, qy); c.moveTo(qx - u * 6 - w * 4, qy + w * 6 - u * 4); c.lineTo(qx, qy); c.lineTo(qx - u * 6 + w * 4, qy + w * 6 + u * 4); c.stroke(); }
    c.font = '700 17px "Apple SD Gothic Neo","Malgun Gothic",sans-serif'; c.textAlign = 'center'; for (const [n, x, y] of [['물목', 0, 0], ['양도', -330, 1480], ['우수영 앞바다', 330, 1250], ['관측 A', 482, -584]]) { const px = (x - X0) * S, py = (Y1 - y) * S; c.strokeStyle = 'rgba(8,14,18,.85)'; c.lineWidth = 4; c.strokeText(n, px, py - 9); c.fillStyle = '#fff'; c.fillText(n, px, py - 9); if (n !== '양도') { c.beginPath(); c.arc(px, py, 4, 0, 7); c.stroke(); c.fill(); } }
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', ebb ? '남동쪽으로 흐를 때 계산한 물살 지도' : '북서쪽으로 흐를 때 계산한 물살 지도'); return el('figure', {}, el('figcaption', { textContent: ebb ? '남동쪽으로 2.83 m/s일 때' : '북서쪽으로 4.05 m/s일 때' }), cv);
  }

  const { PAPER } = window;
  function build() {
    const mine = run('current', 26), old = run('current', 25), read = sim.config.current.map(([h, v]) => [h, v]);
    return [
      el('p', { className: 'ab', textContent: PAPER.summary }),
      H('1. 방법'), ...PAPER.method.map(([h, t]) => el('div', { className: 'md' }, el('h4', { textContent: h }), P(t))),
      H('2. 검증 결과'), el('h4', { textContent: '그림 1. 1597년 음력 9월 16일 울돌목의 물살 (진도대교 아래 관측 자리, m/s. 위쪽이 북서쪽 흐름)' }),
      chart('울돌목 물살의 시간 변화', [{ name: '다시 계산, 10월 26일', color: C[0], pts: mine }, { name: '다시 계산, 10월 25일', color: C[1], pts: old, dash: '7 5' }, { name: '2011년 연구 (그림에서 읽음)', color: C[2], pts: read, dash: '2 4' }], -4, 5, 1, 'm/s'),
      el('h4', { textContent: '그림 2. 같은 날의 물높이 (평균 바닷물 높이에서, m)' }), chart('울돌목 물높이의 시간 변화', [{ name: '다시 계산, 10월 26일', color: C[0], pts: run('level', 26) }, { name: '다시 계산, 10월 25일', color: C[1], pts: run('level', 25), dash: '7 5' }], -2, 2, 1, 'm'),
      table(...PAPER.tide), P(PAPER.tideNote), table(...PAPER.checks),
      el('h4', { textContent: '그림 3. 2차원 천수 방정식으로 계산한 흐름 (밝을수록 빠름. 0에서 4.4 m/s 이상까지)' }), el('div', { className: 'maps' }, map(false), map(true)), table(...PAPER.flow), P(PAPER.flowNote),
      H('3. 배의 치수'), table(...PAPER.ships), P(PAPER.shipNote),
      H('4. 한계'), list(PAPER.limits),
      H('5. 참고문헌'), el('h4', { textContent: '사료' }), list(PAPER.primary.map(([t, u]) => (u ? link(t, u) : t))), el('h4', { textContent: '연구' }), list(PAPER.refs.map(([t, u, n]) => [u ? link(t, u) : t, n ? el('small', { textContent: ' ' + n }) : ''])), el('h4', { textContent: '공개 자료와 프로그램, 이용 조건' }), list(PAPER.open.map(([t, u, n]) => [link(t, u), el('small', { textContent: ' ' + n })])),
      P(PAPER.cite),
    ];
  }
  let made = false; window.openPaper = () => { sim.pause(); if (!made) { $('pp-b').replaceChildren(...build()); made = true; } $('paper').showModal(); $('paper').scrollTop = 0; };
  $('b-paper').onclick = window.openPaper; $('pp-x').onclick = () => $('paper').close();
}

import * as THREE from 'three';
import { PDIM, DECK } from './ships.js';
// 배 살펴보기: 물살이 약한 우수영 앞바다에 배를 한두 척만 띄우고, 부분의 이름과 치수를 붙인다
export const SV = { on: false, ship: 'pk', x: 330, y: 1250, h: 0.6 };
const Y1 = PDIM.hull - PDIM.draft;
// 부분: 이름표 글자, 배 안의 자리(오른쪽, 위, 앞)
const PARTS = {
  pk: [['1 뱃머리', 0, 3.1, 14.4], ['2 옆판 7단', -3.9, 2.2, 6], ['3 방패판', -4.6, Y1 + 0.9, -4], ['4 노', -7.4, 0.9, 3.2], ['5 장대', 0, DECK + 5.4, -2.2], ['6 눕힌 돛대', 0.6, DECK + 1.6, 9], ['7 솟은 꼬리', -2.6, 8.6, -17]],
  sk: [['1 뾰족한 뱃머리', 0, 3.4, 9.6], ['2 상자꼴 위층', -3.2, 3.4, 1], ['3 뒤쪽 다락', 0, 6.3, -5.8], ['4 노', -5.6, 0.8, -1]],
};
const LINES = {
  pk: [[[-6.4, Y1, 15.45], [-6.4, Y1, -15.45], (PDIM.deck).toFixed(1) + ' m'], [[-PDIM.beam / 2, 0.8, 17.6], [PDIM.beam / 2, 0.8, 17.6], PDIM.beam.toFixed(1) + ' m'], [[5.6, 0, 12.4], [5.6, DECK, 12.4], '물 위 약 ' + DECK.toFixed(1) + ' m']],
  sk: [[[-5.2, 2.6, 10.1], [-5.2, 2.6, -10.9], '21 m'], [[-3.25, 0.7, 12.2], [3.25, 0.7, 12.2], '6.5 m'], [[4.2, 0, 7], [4.2, 3.95, 7], '물 위 약 4 m']],
};
const at = (s, [x, y, z]) => { const c = Math.cos(SV.h), n = Math.sin(SV.h), o = SV.ship === 'both' ? (s === 'pk' ? -14 : 14) : 0, X = -x + o; return [SV.x + X * c + z * n, SV.y - X * n + z * c, y]; };
export const shown = () => (SV.ship === 'both' ? ['pk', 'sk'] : [SV.ship]);
export const place = (s) => at(s, [0, 0, 0]);
export function points() { const o = []; for (const s of shown()) { if (SV.ship !== 'both') for (const [n, x, y, z] of PARTS[s]) o.push([n, at(s, [x, y, z]), 'pt']); for (const [a, b, n] of LINES[s]) o.push([n, at(s, a.map((v, i) => (v + b[i]) / 2)), 'dm']); } return o; }
export function makeLines(scene) { const g = new THREE.BufferGeometry(), m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffd9a3', depthTest: false, transparent: true, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m);
  return () => { m.visible = SV.on; if (!SV.on) return; const P = [], push = (p) => P.push(p[0], p[2], -p[1]); for (const s of shown()) for (const [a, b] of LINES[s]) { push(at(s, a)); push(at(s, b)); const k = [0, 1, 2].map((i) => Math.abs(a[i] - b[i])), up = k[1] > 0.1 ? [0.5, 0, 0] : [0, 0.5, 0]; for (const q of [a, b]) { push(at(s, q.map((v, i) => v - up[i]))); push(at(s, q.map((v, i) => v + up[i]))); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }; }

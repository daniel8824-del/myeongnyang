// 숫자는 모두 여기 한곳에만 있다. 정본: research/facts.md 의 「시뮬레이션 숫자 표」 (2026-12-26)
export const CONFIG = {
  width: { min: 100, max: 600, value: 294, real: 294 },          // 물길 폭(m). 가장 좁은 곳 약 294 m
  hour: { min: 7, max: 14.5, value: 10.25 },                     // 전투 시각
  enemy: { min: 30, max: 333, value: 133, marks: [130, 133, 200, 333] }, // 일본 배(척). 기록마다 다르다
  gap: { min: 4, max: 30, value: 12 },                           // 노 저을 간격(m). 가정값
  joseon: 13,                                                    // 조선 싸움배(척)
  enemyShip: { beam: 6.5, length: 21 },                          // 일본 배(세키부네). 도쿄도 문화재 신쇼인 1/25 모형을 25배 한 추정값
  ship: { beam: 8.7, length: 32 },                                // 판옥선 복원 추정값
  // 물살(m/s). + 는 북서쪽(일본 함대를 밀어 줌), - 는 남동쪽(막아섬). 2011년 한 연구가 계산한 값을 논문 그림 3(c)에서 읽은 점. 사이는 직선으로 잇는다
  current: [[6.53, 0], [7, 0.7], [8, 2.2], [9, 3.4], [10.2, 4.1], [11, 3.2], [11.5, 2.1], [12, 0.8], [12.3, 0], [12.5, -0.5], [13, -1.6], [13.5, -2.3], [14, -2.7], [14.7, -2.8]],
};
export const STILL = 0.15; // 물살이 이보다 약하면(m/s) 멈춘 것으로 본다
export const speed = (h) => { const a = CONFIG.current; let i = 0; while (i < a.length - 2 && a[i + 1][0] <= h) i++; const p = a[i], q = a[i + 1]; let t = Math.max(0, Math.min(1, (h - p[0]) / (q[0] - p[0]))); return p[1] + (q[1] - p[1]) * t; };
export function calc(s) { const n = Math.max(1, Math.floor(s.width / (CONFIG.enemyShip.beam + s.gap))), front = Math.min(n, s.enemy); return { fit: n, abreast: front, waiting: s.enemy - front, current: speed(s.hour) }; }

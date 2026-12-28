// 근거 보기와 탐구하기. 3차원 화면은 sim.js 의 window.sim 으로만 다룬다
{
  const $ = (i) => document.getElementById(i), sim = window.sim, body = document.body;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  // ── 근거 보기 ─────────────────────────────
  const KINDS = [['r', '기록에 있는 것'], ['d', '갈리는 것'], ['g', '짐작해서 그린 것']];
  const SHORT = { 나: '일기 초고 나', 가: '일기 초고 가', 2011: '2011년 연구', 2015: '2015년 연구', 전서: '이충무공전서의 일기', 기사: '전서 설명 기사', 행록: '이분의 행록', 이항복: '이항복의 충민사기', 해남: '해남현지', 윤휴: '윤휴의 글', 장소: '장소 학설 기사', 장계: '이순신의 보고', 임원빈: '임원빈 발표', 홍순재: '홍순재 2025', 정완희: '2014년 전투 모형 연구', 소천: '오가와 2021', 도도: '도도가 각서', 고산: '고산공실록', 모리: '모리가의 보고', 택리지: '택리지 소개 글', 계산: '이 시뮬레이션의 계산', 철쇄: '쇠사슬 논문', 일본: '일본어 백과' };
  const source = (key) => { const [name, url] = window.SOURCES[key]; const kid = url ? el('a', { href: url, target: '_blank', rel: 'noreferrer', textContent: name }) : name; return el('li', {}, kid); };
  function evidence() {
    const scene = sim.get().scene - 1, e = window.EVIDENCE[scene], used = new Set();
    $('ev-t').textContent = `${scene + 1}번째 장면의 근거`;
    const out = KINDS.filter(([k]) => e[k].length).map(([k, name]) => {
      const list = el('ul');
      for (const [text, ...keys] of e[k]) { keys.forEach((s) => used.add(s)); list.append(el('li', {}, text, keys.length ? el('small', { textContent: ' ' + keys.map((s) => (SHORT[s] || s)).join(' · ') }) : '')); }
      return el('section', { className: 'k-' + k }, el('h3', { textContent: name }), list);
    });
    if (used.size) out.push(el('details', {}, el('summary', { textContent: '출처 자세히' }), el('ul', {}, ...[...used].map(source))));
    $('ev-b').replaceChildren(...out); $('ev-b').scrollTop = 0;
  }
  const showEv = (on) => { $('ev').hidden = !on; $('b-ev').setAttribute('aria-pressed', on); body.classList.toggle('ev', on); if (on) { evidence(); sim.pause(); } sim.tick(0); };
  $('b-ev').onclick = () => showEv($('ev').hidden);
  $('ev-x').onclick = () => { showEv(false); $('b-ev').focus(); };
  addEventListener('sim-scene', () => { if (!$('ev').hidden) evidence(); });

  // ── 물살 연구 고르기 ───────────────────────
  let research = 0;
  function setResearch(i) { research = [0, 1, 2].includes(i) ? i : 0; sim.study(research); for (const b of document.querySelectorAll('[data-research]')) b.setAttribute('aria-pressed', +b.dataset.research === research); }
  for (const b of document.querySelectorAll('[data-research]')) b.onclick = () => setResearch(+b.dataset.research);

  // ── 탐구하기 ──────────────────────────────
  const STEPS = ['예상', '실험', '기록', '설명'], BASE = { hour: 10.25, width: 294, enemy: 133, gap: 12 };
  const Q = [
    { id: 'enemy', name: '배의 수', ask: '일본 배가 133척이 아니라 333척이었다면, 나란히 지나가는 배도 늘어났을까요?', pick: ['늘어난다', '그대로다', '줄어든다'],
      guide: '일본 배를 133척으로 두고 한 번, 333척으로 바꾸고 한 번 적어 보세요.', ctl: ['enemy'],
      limit: '이 셈은 물길의 폭만 따집니다. 뒤에서 기다리던 배가 바꿔 들어오는 것, 군사들의 지친 정도와 두려움은 들어 있지 않습니다.' },
    { id: 'width', name: '물길의 폭', ask: '물길이 두 배로 넓었다면, 나란히 지나가는 배는 얼마나 늘어났을까요?', pick: ['거의 그대로다', '두 배쯤 된다', '네 배쯤 된다'],
      guide: '물길 폭을 실제 값 294 m로 두고 한 번, 두 배인 588 m로 바꾸고 한 번 적어 보세요.', ctl: ['width'],
      limit: '배와 배 사이의 간격은 가정한 값입니다. 물길이 넓어지면 물살도 달라지지만, 이 셈에서는 물살이 그대로입니다.' },
    { id: 'hour', name: '싸운 시각', ask: '물살만 본다면, 몇 시에 싸우는 것이 조선 배에게 가장 유리했을까요?', pick: ['오전 9시쯤', '낮 12시 반쯤', '오후 2시쯤'],
      guide: '시각을 골라 적고, 같은 시각을 다른 연구의 물살로 바꿔 한 번 더 적어 보세요.', ctl: ['hour'],
      limit: '모두 그날 잰 값이 아니라 계산한 값입니다. 「다시 계산」은 이 시뮬레이션을 만들며 한 것입니다. 일기와 보고에는 싸우는 동안 물살이 바뀌었다는 말이 없습니다.' },
    { id: 'place', name: '싸움터', ask: '기록과 지형에 가장 잘 맞는 싸움터는 어디일까요?', pick: ['물목', '우수영 앞바다', '양도 둘레', '둘 사이', '벽파정 앞바다'],
      guide: '자리를 하나씩 고르면 배가 그곳으로 옮겨집니다. 단서를 읽고, 세 곳 이상 판단해 보세요.', need: 3, judge: ['잘 맞는다', '애매하다', '맞지 않는다'],
      items: ['A', 'B', 'C', 'D', 'P'].map((k) => ({ site: k, name: window.PLACES[k].name })),
      limit: '폭은 지금의 바닷가로 잰 값입니다. 1597년과 다를 수 있습니다. 학자들도 아직 한 곳으로 의견을 모으지 못했습니다.' },
    { id: 'chain', name: '쇠사슬', ask: '울돌목에 쇠사슬을 쳐서 적선을 뒤집었다는 이야기는 사실일까요?', pick: ['사실이다', '사실이 아니다', '아직 알 수 없다'],
      guide: '기록 카드를 하나씩 읽고, 이 기록이 쇠사슬 이야기를 어떻게 만드는지 판단해 보세요. 네 장 이상 읽어야 합니다.', need: 4, judge: ['뒷받침한다', '의심하게 한다', '이것만으로는 모른다'],
      items: window.CHAIN, limit: '기록에 없다고 해서 없었던 일이라고 바로 말할 수는 없습니다. 다만 싸운 사람이 쓴 글과 오래 뒤에 쓴 글은 무게가 다릅니다.' },
  ];
  // 단서를 읽고 판단하는 질문의 지금 보고 있는 카드
  let card = 0;
  const siteOf = (k) => sim.sites[k], m10 = (v) => Math.round(v / 10) * 10, flowAt = (k) => Math.max(1, Math.round((siteOf(k).flow / siteOf('A').flow) * 100));
  const BACK = ['옛 기록', '연구자의 글과 계산', '이 화면의 셈'];
  const fresh = () => ({ q: 0, step: 0, name: '', open: false, research: 0, a: Q.map(() => ({ pick: -1, why: '', rows: [], text: '', back: [], ask: '' })) });
  const KEY = 'myeongnyang-study-1';
  let st = fresh();
  const load = (s) => { try { if (s && Array.isArray(s.a) && s.a.length <= Q.length) st = { ...fresh(), ...s, a: fresh().a.map((d, i) => ({ ...d, ...(s.a[i] || {}) })) }; } catch {} };
  try { load(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch {}
  st.open = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const cur = () => st.a[st.q];
  const clock = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}시${m % 60 ? ` ${m % 60}분` : ''}`; };
  const flowText = (v) => (Math.abs(v) < 0.15 ? '거의 멈춤' : `${Math.abs(v).toFixed(1)} m/s ${v > 0 ? '일본 배를 밀어 줌' : '일본 배를 막아섬'}`);
  const YEAR = ['2011년 연구', '2015년 연구', '다시 계산'];
  const year = (r) => YEAR[r.research || 0];
  // 질문에 필요한 칸만 표에 보인다
  const { PLACES, CHAIN } = window, COLS = { enemy: [['일본 배', (r) => r.enemy + '척'], ['나란히', (r) => r.abreast + '척'], ['기다림', (r) => r.waiting + '척']], width: [['물길 폭', (r) => r.width + ' m'], ['나란히', (r) => r.abreast + '척'], ['기다림', (r) => r.waiting + '척']], hour: [['시각', (r) => clock(r.hour)], ['계산한 연구', year], ['물살', (r) => flowText(r.current)]],
    place: [['자리', (r) => PLACES[Q[3].items[r.i].site].name], ['가장 짧은 폭', (r) => m10(siteOf(Q[3].items[r.i].site).width) + ' m'], ['내 판단', (r) => Q[3].judge[r.j]]], chain: [['기록', (r) => CHAIN[r.i].name], ['쓴 때', (r) => CHAIN[r.i].when.split(',')[0]], ['내 판단', (r) => Q[4].judge[r.j]]] };
  const enough = () => cur().rows.length >= (Q[st.q].need || 2);
  const done = (i) => { const c = cur(); return [c.pick >= 0, enough(), enough(), !!c.text.trim()][i]; };

  function table(rows, onDrop) {
    const cols = COLS[Q[st.q].id], t = el('table'), head = el('tr', {}, ...cols.map(([n]) => el('th', { textContent: n })));
    if (onDrop) head.append(el('th', { ariaLabel: '지우기' }));
    t.append(el('thead', {}, head), el('tbody', {}, ...rows.map((r, i) => { const tr = el('tr', {}, ...cols.map(([, f]) => el('td', { textContent: f(r) }))); if (onDrop) tr.append(el('td', {}, el('button', { textContent: '지우기', onclick: () => onDrop(i) }))); return tr; })));
    return t;
  }
  const field = (id, label, value, on, hint = '') => { const t = el('textarea', { id, value, rows: 3, placeholder: hint, oninput: () => { on(t.value); save(); marks(); } }); return el('div', { className: 'fd' }, el('label', { htmlFor: id, textContent: label }), t); };
  const marks = () => { document.querySelectorAll('#steps button').forEach((b, i) => { b.setAttribute('aria-current', i === st.step ? 'step' : 'false'); b.classList.toggle('ok', done(i)); b.disabled = (i > 0 && !done(0)) || (i > 1 && !enough()); }); const n = $('a-next'); if (n) n.disabled = !done(st.step); $('a-see').disabled = !enough(); };

  function render() {
    const q = Q[st.q], c = cur(), out = [];
    body.dataset.step = st.step + 1; body.dataset.q = q.id;
    for (const b of document.querySelectorAll('#qs button')) b.setAttribute('aria-pressed', +b.dataset.q === st.q);
    out.push(el('p', { className: 'ask', textContent: q.ask }));
    if (st.step === 0) {
      out.push(el('div', { className: 'pick', role: 'group', ariaLabel: '내 예상' }, ...q.pick.map((p, i) => { const b = el('button', { textContent: p, onclick: () => { c.pick = i; save(); b.parentNode.querySelectorAll('button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); marks(); } }); b.setAttribute('aria-pressed', c.pick === i); return b; })),
        field('f-why', '왜 그렇게 생각했나요?', c.why, (v) => (c.why = v)), el('button', { id: 'a-next', className: 'go', textContent: '실험하러 가기', onclick: () => go(1) }));
    } else if (st.step === 1) {
      out.push(el('p', { textContent: q.guide })); if (q.judge) out.push(judge(q, c)); $('a-msg').textContent = c.rows.length ? `${c.rows.length}번 적었습니다.` : '아직 적은 결과가 없습니다.'; if (q.judge) $('a-msg').textContent = `${q.items.length}개 가운데 ${c.rows.length}개를 판단했습니다.` + (enough() ? '' : ` ${q.need - c.rows.length}개 더 판단해 주세요.`);
    } else if (st.step === 2) {
      out.push(el('p', {}, el('b', { textContent: '내 예상: ' }), q.pick[c.pick]), table(c.rows, (i) => { c.rows.splice(i, 1); save(); if (!enough()) st.step = 1; render(); }), el('p', { textContent: q.judge ? '처음 생각이 바뀌었나요? 어떤 단서 때문인지 찾아보세요.' : '예상과 같았나요? 달랐다면 어디가 달랐는지 찾아보세요.' }), el('div', { className: 'acts' }, el('button', { id: 'a-next', className: 'go', textContent: '설명하기', onclick: () => go(3) }), el('button', { textContent: '더 실험하기', onclick: () => go(1) })));
    } else {
      out.push(table(c.rows), field('f-text', q.judge ? '내 결론과 그 근거를 써 보세요.' : '실험으로 알게 된 것을 설명해 보세요.', c.text, (v) => (c.text = v)),
        el('div', { className: 'fd' }, el('span', { textContent: '무엇을 근거로 썼나요?' }), el('div', { className: 'pick', role: 'group', ariaLabel: '쓴 근거' }, ...BACK.map((n) => { const b = el('button', { textContent: n, onclick: () => { c.back = c.back.includes(n) ? c.back.filter((x) => x !== n) : [...c.back, n]; b.setAttribute('aria-pressed', c.back.includes(n)); save(); } }); b.setAttribute('aria-pressed', c.back.includes(n)); return b; }))),
        el('p', { className: 'limit' }, el('b', { textContent: q.judge ? '생각할 점 ' : '이 셈이 모르는 것 ' }), q.limit),
        field('f-ask', '아직 확실히 알 수 없는 것은 무엇인가요?', c.ask, (v) => (c.ask = v)),
        (() => { const i = el('input', { id: 'f-name', type: 'text', maxLength: 30, value: st.name, oninput: () => { st.name = i.value; save(); } }); return el('div', { className: 'fd' }, el('label', { htmlFor: 'f-name', textContent: '이름이나 모둠 (안 적어도 됩니다)' }), i); })(),
        el('button', { id: 'a-next', className: 'go', textContent: '결과지 만들기', onclick: sheet }), el('p', { className: 'msg', textContent: '적은 내용은 이 브라우저에만 남습니다.' }));
    }
    $('act-b').replaceChildren(...out); marks(); sim.tick(0);
  }
  const clues = (k) => { const p = PLACES[k], w = siteOf(k), li = (t) => el('li', { textContent: t }); return [
    el('p', { className: 'msg', textContent: p.who }),
    el('dl', {}, ...[['가장 짧은 폭', `약 ${m10(w.width)} m`], ['우수영까지', `약 ${(w.camp / 1000).toFixed(1)} km`], ['물살', k === 'A' ? '가장 셈 (기준)' : `약 ${flowAt(k)}% (물목 = 100%)`]].map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })))),
    el('h4', { textContent: '맞는 점' }), el('ul', {}, ...p.yes.map(li)), el('h4', { textContent: '걸리는 점' }), el('ul', {}, ...p.no.map(li)), from(p.src)]; };
  const from = (keys) => el('p', { className: 'msg' }, '출처: ', ...keys.flatMap((k, i) => { const [, url] = window.SOURCES[k], n = SHORT[k] || k; return [i ? ' · ' : '', url ? el('a', { href: url, target: '_blank', rel: 'noreferrer', textContent: n }) : n]; }));
  function judge(q, c) {
    const it = q.items[card] || q.items[0], had = c.rows.find((r) => r.i === card);
    if (it.site) sim.theory({ site: it.site, enemy: 133 });
    const pick = (names, on, press, cls, label) => el('div', { className: cls, role: 'group', ariaLabel: label }, ...names.map((n, i) => { const b = el('button', { textContent: n, onclick: () => press(i) }); b.setAttribute('aria-pressed', on(i)); return b; }));
    return el('div', { className: 'jd' }, pick(q.items.map((x, i) => (q.id === 'chain' ? i + 1 + '' : x.name)), (i) => i === card, (i) => { card = i; render(); }, 'chips', q.id === 'chain' ? '기록 카드' : '싸움터'),
      el('div', { className: 'card' }, el('h3', { textContent: it.name }), ...(it.site ? clues(it.site) : [el('p', { className: 'msg', textContent: it.when }), el('p', { textContent: it.text }), from([it.src])])),
      el('p', {}, el('b', { textContent: q.id === 'chain' ? '이 기록은 쇠사슬 이야기를' : '이 자리는 기록과' })),
      pick(q.judge, (i) => had?.j === i, (j) => { if (had) had.j = j; else { c.rows.push({ i: card, j }); c.rows.sort((a, b) => a.i - b.i); } save(); render(); }, 'pick', '내 판단'));
  }
  function go(i) { st.step = i; save(); $('ui').classList.remove('fold'); $('fold').textContent = '접기'; render(); $('ui').scrollTop = 0; }
  function record() {
    const g = sim.get(), r = { hour: g.hour, width: g.width, enemy: g.enemy, gap: g.gap, abreast: g.abreast, waiting: g.waiting, current: g.current, research }, c = cur(), same = (x) => COLS[Q[st.q].id].every(([, f]) => f(x) === f(r));
    if (c.rows.some(same)) { $('a-msg').textContent = '이미 적은 결과입니다. 값을 바꾸고 다시 적어 보세요.'; return; }
    if (c.rows.length >= 8) { $('a-msg').textContent = '여덟 번까지 적을 수 있습니다. 기록에서 하나를 지워 주세요.'; return; }
    c.rows.push(r); save(); marks(); $('a-msg').textContent = `${c.rows.length}번째 결과를 적었습니다.` + (enough() ? '' : ' 값을 바꿔 한 번 더 적어 보세요.');
  }
  $('a-rec').onclick = record; $('a-see').onclick = () => go(2);
  // 질문을 새로 고르면 그날의 값에서 시작한다
  const question = (i) => { st.q = i; const c = cur(); card = 0; sim.theory(null); st.step = c.text ? 3 : enough() ? 2 : c.pick >= 0 ? 1 : 0; sim.set(BASE); setResearch(0); save(); render(); };
  Q.forEach((q, i) => { const b = el('button', { textContent: q.name, onclick: () => question(i) }); b.dataset.q = i; $('qs').append(b); });
  STEPS.forEach((n, i) => $('steps').append(el('li', {}, el('button', { textContent: n, onclick: () => go(i) }))));
  function openStudy(on) {
    st.open = on; if (on) openLib(false); body.classList.toggle('study', on); $('b-study').setAttribute('aria-pressed', on);
    if (on) { showEv(false); if (sim.get().mode !== 'lab') sim.mode('lab'); document.querySelector('[data-mode-btn=lab]').setAttribute('aria-pressed', false); render(); }
  }
  $('b-study').onclick = () => { if (st.open) return; sim.theory(null); openStudy(true); sim.set(BASE); setResearch(0); };
  for (const b of document.querySelectorAll('[data-mode-btn]')) b.addEventListener('click', () => { openStudy(false); openLib(false); sim.theory(null); showEv(false); if (b.dataset.modeBtn === 'battle') setResearch(0); });

  // ── 사료실 ────────────────────────────────
  const { DIARY, COMPARE, NUMBERS, UNKNOWN } = window, lib = { ship: 'pk', open: false, tab: 0, book: '나', topic: 0, site: 'sim', enemy: 133, hour: 11 }, LIB = ['원문 읽기', '기록 견주기', '설 바꾸기', '배 살펴보기', '방법과 검증', '모르는 것'];
  const chips = (names, on, press, label) => el('div', { className: 'chips', role: 'group', ariaLabel: label }, ...names.map((n, i) => { const b = el('button', { textContent: n, onclick: () => { press(i); library(); } }); b.setAttribute('aria-pressed', on(i)); return b; }));
  const han = (t) => el('p', { className: 'han', lang: 'zh-Hant', textContent: t });
  const PAGE = [
    () => { const d = DIARY[lib.book]; return [el('p', { textContent: '이순신은 같은 날의 일기를 두 벌 남겼습니다. 싸움에 관한 문장을 골라 원문과 함께 읽습니다.' }), chips(['초고 나', '초고 가'], (i) => (i ? '가' : '나') === lib.book, (i) => (lib.book = i ? '가' : '나'), '일기 고르기'), el('p', { className: 'msg', textContent: d.about }),
      ...d.rows.map(([day, text, ko, n]) => { const x = el('article', {}, el('b', { className: 'day', textContent: (/월/.test(day) ? '' : '9월 ') + day }), han(text), el('p', { textContent: ko })); if (n) x.append(el('button', { className: 'to', textContent: `${n}번째 장면 보기`, onclick: () => { openLib(false); sim.theory(null); sim.scene(n); sim.pause(); showEv(true); } })); return x; }),
      el('p', { className: 'msg' }, '원문: 국가유산포털 난중일기 원문텍스트 ', ...d.links.flatMap(([n, url], i) => [i ? ' · ' : '', el('a', { href: url, target: '_blank', rel: 'noreferrer', textContent: n })]), '. 우리말은 이 시뮬레이션을 만들며 AI가 옮긴 것으로, 전문가의 감수를 받지 않았습니다.')]; },
    () => { const c = COMPARE[lib.topic], out = [chips(COMPARE.map((x) => x.name), (i) => i === lib.topic, (i) => (lib.topic = i), '견줄 것 고르기'), el('p', { textContent: c.note })];
      if (c.bars) out.push(el('ul', { className: 'bars' }, ...c.bars.map(([who, v, text, key]) => { const i = el('i'); i.style.width = v / 5 + '%'; const [, url] = window.SOURCES[key]; return el('li', {}, el('span', {}, url ? el('a', { href: url, target: '_blank', rel: 'noreferrer', textContent: who }) : who), el('b', { textContent: text }), i); })));
      out.push(...c.rows.map(([key, text, raw]) => { const [, url] = window.SOURCES[key], n = SHORT[key] || key; return el('article', {}, el('b', { className: 'day' }, url ? el('a', { href: url, target: '_blank', rel: 'noreferrer', textContent: n }) : n), el('p', { textContent: text }), ...(raw ? [han(raw)] : [])); })); return out; },
    () => { sim.theory({ site: lib.site, enemy: lib.enemy }); sim.set({ hour: lib.hour }); const ks = Object.keys(PLACES), hs = [[8, '8시'], [10.25, '10시 15분'], [11, '11시'], [12.5, '12시 반'], [14, '14시']], g = sim.get();
      const rs = el('div', { className: 'chips', role: 'group', ariaLabel: '물살 연구' }, ...YEAR.map((n, i) => { const b = el('button', { textContent: n, onclick: () => { setResearch(i); library(); } }); b.setAttribute('aria-pressed', research === i); return b; }));
      return [el('p', { textContent: '학자마다 다르게 보는 자리에 배를 놓아 봅니다. 지도 위의 점과 배의 줄은 짐작입니다.' }),
        el('h4', { textContent: '싸운 곳' }), chips(ks.map((k) => PLACES[k].name), (i) => ks[i] === lib.site, (i) => (lib.site = ks[i]), '싸운 곳'), el('div', { className: 'card' }, ...clues(lib.site)),
        el('h4', { textContent: '일본 배의 수' }), chips(NUMBERS.map((n) => n[0] + '척'), (i) => NUMBERS[i][0] === lib.enemy, (i) => (lib.enemy = NUMBERS[i][0]), '일본 배의 수'), el('p', { className: 'msg', textContent: NUMBERS.find((n) => n[0] === lib.enemy)[1] + '. 조선 싸움배는 이순신의 보고에 따라 13척입니다.' }),
        el('h4', { textContent: '물살' }), rs, chips(hs.map((h) => h[1]), (i) => hs[i][0] === lib.hour, (i) => (lib.hour = hs[i][0]), '시각'), el('p', {}, el('b', { textContent: `관측 자리에서 ${flowText(g.current)}` }), Math.abs(g.current) < 0.15 ? '' : `. 이 자리는 약 ${(Math.abs(g.current) * siteOf(lib.site)[g.current < 0 ? 'ebb' : 'flow']).toFixed(1)} m/s로 계산됩니다.`), el('p', { className: 'msg', textContent: '관측 자리는 진도대교 아래입니다. 다른 자리의 물살은 2차원 천수 방정식으로 계산했고, 수심은 가정했습니다. 「다시 계산」은 음력 날짜의 간지에 맞는 10월 26일로 이 시뮬레이션에서 다시 돌린 값입니다. 흰 화살표가 물이 흐르는 쪽입니다.' })]; },
    () => { sim.yard(lib.ship); const S = window.SHIPS, k = ['pk', 'sk', 'both'], s = S[lib.ship]; return [el('p', { textContent: '배를 끌어서 돌리고, 오른쪽 위의 단추로 옆과 위에서 볼 수 있습니다.' }), chips(['판옥선', '세키부네', '나란히 견주기'], (i) => k[i] === lib.ship, (i) => (lib.ship = k[i]), '배 고르기'), el('p', { textContent: s.about }),
      ...s.parts.map(([n, how, t]) => el('article', {}, el('b', { className: 'day', textContent: n }), el('p', { textContent: t }), el('small', { className: 'how-' + how[0], textContent: how[1] }))), ...(s.src ? [from(s.src)] : [])]; },
    () => [el('p', { textContent: '물살, 해와 달, 배의 치수를 어떻게 계산했고 무엇과 견주었는지, 한계와 참고문헌은 무엇인지 큰 화면에 모았습니다.' }), el('button', { className: 'go', textContent: '방법과 검증 열기', onclick: () => window.openPaper() })],
    () => [el('p', { textContent: '이 시뮬레이션이 답하지 못하는 것들입니다. 장면마다의 짐작은 「근거 보기」에 있습니다.' }), ...UNKNOWN.flatMap(([h, xs]) => [el('h4', { textContent: h }), el('ul', {}, ...xs.map((t) => el('li', { textContent: t })))])],
  ];
  function library() { document.querySelectorAll('#lib-t button').forEach((b, i) => b.setAttribute('aria-pressed', i === lib.tab)); if (lib.tab !== 2) sim.theory(null); if (lib.tab !== 3) sim.yard(null); body.classList.toggle('yard', lib.tab === 3); $('lib-b').replaceChildren(...PAGE[lib.tab]()); sim.tick(0); }
  LIB.forEach((n, i) => $('lib-t').append(el('button', { textContent: n, onclick: () => { lib.tab = i; library(); $('ui').scrollTop = 0; } })));
  function openLib(on) { if (on === lib.open) return; lib.open = on; body.classList.toggle('lib', on); $('b-lib').setAttribute('aria-pressed', on); if (on) { openStudy(false); showEv(false); if (sim.get().mode !== 'lab') sim.mode('lab'); document.querySelector('[data-mode-btn=lab]').setAttribute('aria-pressed', false); $('ui').classList.remove('fold'); $('fold').textContent = '접기'; library(); $('ui').scrollTop = 0; } else { sim.yard(null); body.classList.remove('yard'); setResearch(0); } }
  $('b-lib').onclick = () => openLib(true);

  // ── 결과지 ────────────────────────────────
  const lines = () => { const q = Q[st.q], c = cur(), cols = COLS[q.id]; return { q, c, cols, name: st.name.trim(), day: new Date().toLocaleDateString('ko-KR') }; };
  function asText() { const { q, c, cols, name, day } = lines(); return ['명량 해전 탐구 결과지', [name, day].filter(Boolean).join(' · '), '', '질문: ' + q.ask, '', '[예상] ' + q.pick[c.pick], c.why.trim(), '', '[실험과 기록]', ...c.rows.map((r, i) => `${i + 1}. ` + cols.map(([n, f]) => `${n} ${f(r)}`).join(', ')), '', '[설명] ' + c.text.trim(), c.back.length ? '쓴 근거: ' + c.back.join(', ') : '', c.ask.trim() ? '아직 알 수 없는 것: ' + c.ask.trim() : '', '', (q.judge ? '생각할 점: ' : '이 셈이 모르는 것: ') + q.limit].filter((x, i, a) => x || a[i - 1]).join('\n'); }
  function picture() {
    const { q, c, cols, name, day } = lines(), W = 1000, M = 64, cv = el('canvas'), F = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
    const pass = (g, paint) => {
      let y = M;
      const text = (s, size, o = {}) => { g.font = `${o.bold ? 700 : 400} ${size}px ${F}`; g.fillStyle = o.color || '#10161a'; const max = W - M * 2 - (o.x || 0); for (const para of String(s).split('\n')) { let line = ''; const put = () => { if (paint) g.fillText(line, M + (o.x || 0), y + size); y += size * 1.5; }; for (const w of para.split(/(?<= )/)) { if (g.measureText(line + w).width <= max) { line += w; continue; } if (line) { put(); line = ''; } for (const ch of w) { if (g.measureText(line + ch).width > max) { put(); line = ''; } line += ch; } } put(); } y += o.after ?? 8; };
      const head = (n) => { y += 14; if (paint) { g.fillStyle = '#1f4e79'; g.fillRect(M, y, W - M * 2, 2); } y += 12; text(n, 26, { bold: true, color: '#1f4e79' }); };
      text('명량 해전 탐구 결과지', 42, { bold: true, after: 2 }); text([name, day].filter(Boolean).join(' · '), 20, { color: '#5b6268', after: 14 }); text(q.ask, 26, { bold: true });
      head('예상'); text(q.pick[c.pick], 24, { bold: true }); if (c.why.trim()) text(c.why.trim(), 22);
      head('실험과 기록'); const cw = (W - M * 2) / cols.length, row = (cells, bold) => { g.font = `${bold ? 700 : 400} 21px ${F}`; g.fillStyle = bold ? '#5b6268' : '#10161a'; if (paint) cells.forEach((s, i) => g.fillText(s, M + cw * i, y + 24, cw - 10)); y += 38; if (paint) { g.fillStyle = '#d5dade'; g.fillRect(M, y - 4, W - M * 2, 1); } }; row(cols.map((x) => x[0]), true); c.rows.forEach((r) => row(cols.map((x) => x[1](r)))); y += 10;
      head('설명'); text(c.text.trim(), 22); if (c.back.length) text('쓴 근거: ' + c.back.join(', '), 20, { color: '#5b6268' }); if (c.ask.trim()) { text('아직 알 수 없는 것', 21, { bold: true, after: 0 }); text(c.ask.trim(), 22); }
      y += 14; text((q.judge ? '생각할 점: ' : '이 셈이 모르는 것: ') + q.limit, 18, { color: '#5b6268' }); return Math.ceil(y + M - 20);
    };
    const g = cv.getContext('2d'); cv.width = W; const H = pass(g, false); cv.height = H; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); pass(g, true); return cv;
  }
  function sheet() { $('sh-i').src = picture().toDataURL('image/png'); $('sh-i').alt = asText(); $('sh-m').textContent = ''; $('sheet').showModal(); }
  $('sh-x').onclick = () => $('sheet').close();
  $('sh-c').onclick = async () => { try { await navigator.clipboard.writeText(asText()); $('sh-m').textContent = '글로 복사했습니다. 문서나 메신저에 붙여 넣으세요.'; } catch { $('sh-m').textContent = '복사하지 못했습니다. 그림을 저장해 주세요.'; } };

  // ── 새 판이 올라와 페이지가 다시 열려도 보던 것을 되살린다 ──
  const hot = window.claude?.hot;
  if (hot) {
    hot.snapshot?.(() => ({ ...sim.get(), research, ev: !$('ev').hidden, study: st, lib }));
    const back = (s) => {
      if (!s?.running) return;
      sim.start(); load(s.study); const open = !!s.study?.open;
      if (s.mode === 'lab') { sim.mode('lab'); if (open) openStudy(true); else if (s.lib?.open) { Object.assign(lib, s.lib, { open: false }); openLib(true); return; } sim.set({ hour: s.hour, width: s.width, enemy: s.enemy, gap: s.gap }); setResearch(s.research); }
      else { sim.seek(s.t); if (!s.playing) sim.pause(); if (s.ev) showEv(true); }
    };
    if (hot.ready) hot.ready(back); else back(hot.data);
  }
}
// 근거 상자가 자막을 가리지 않게 자막의 위쪽 자리를 잰다
{
  const cap = document.getElementById('cap'), fit = () => document.body.style.setProperty('--cap', Math.round(cap.getBoundingClientRect().top) + 'px'), capSize = new ResizeObserver(fit);
  capSize.observe(cap); addEventListener('resize', fit);
}

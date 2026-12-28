// 「이야기가 된 바다」로 들어가는 입구. 이 파일을 부르는 index.html 의 한 줄만 지우면 입구가 사라지고 나머지는 그대로다.
// sim.js 보다 먼저 불러야 한다. 이야기를 보는 동안 해전의 그리기를 멈춰 두었다가 돌아오면 이어 간다.
{
  const raf = window.requestAnimationFrame.bind(window); let open = false, held = [], frame = null, box = null, from = null;
  window.requestAnimationFrame = (f) => (open ? (held.push(f), 0) : raf(f));
  const css = document.createElement('style'); css.textContent = `
#story-box{position:fixed;inset:0;z-index:50;background:#0b1216;color:#d6d4cc;display:grid;place-content:center;justify-items:center;gap:10px}#story-box iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none}#story-box.on iframe{opacity:1;pointer-events:auto}
#story-start{font-size:16px;padding:10px 24px;border:1.5px solid rgba(244,241,234,.75);border-radius:99px;color:#f4f1ea}#story-start:hover{background:rgba(244,241,234,.16)}
#story-start small{display:block;font-weight:500;font-size:13px;color:#d6d4cc}
@media(max-width:430px){#tabs{gap:11px!important;left:12px!important}#tabs button{font-size:13px!important;letter-spacing:-.03em;white-space:nowrap}}`; document.head.append(css);
  const button = (id, text) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; return b; };
  const close = () => { if (!open) return; open = false; box.remove(); box = frame = null; const q = held; held = []; q.forEach((f) => raf(f)); from?.focus({ preventScroll: true }); };
  const show = (e) => {
    if (open) return; from = e.currentTarget; try { window.sim?.pause(); } catch {}
    // 멈춘 뒤 한 번 더 돌아야 소리가 함께 꺼진다
    raf(() => raf(() => { open = true; }));
    box = document.createElement('section'); box.id = 'story-box'; box.setAttribute('aria-label', '이야기가 된 바다'); const p = document.createElement('p'); p.textContent = '바다를 여는 중입니다.';
    const back = button('story-back', '그날의 해전으로 돌아가기'); back.onclick = close; frame = document.createElement('iframe'); frame.src = 'story.html'; frame.title = '이야기가 된 바다'; box.append(p, back, frame); document.body.append(box); const mine = box; setTimeout(() => { if (box === mine && !mine.classList.contains('on')) p.textContent = '아직 열리지 않았습니다. 조금 더 기다리거나 해전으로 돌아갈 수 있습니다.'; }, 12000);
  };
  addEventListener('message', (e) => { if (!frame || e.source !== frame.contentWindow) return; if (e.data === 'story:ready') { box.classList.add('on'); frame.contentWindow.postMessage('story:host', '*'); frame.focus(); } if (e.data === 'story:close') close(); });
  const a = button('story-start', '이야기가 된 바다'); const s = document.createElement('small'); s.textContent = '우리가 아는 명량은 언제 만들어졌을까'; a.append(s); a.onclick = show; document.getElementById('cover')?.append(a);
  const t = button('b-story', '이야기가 된 바다'); t.onclick = show; document.getElementById('tabs')?.append(t);
}

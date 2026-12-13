{
const CH = window.CHAPTERS || [];
const app = document.getElementById('app');
const KEY = 'circuitApp.v1';
const STAGES = [['concept', '개념 정리'], ['easy', '쉬운 문제'], ['past', '기출 유형']];

// ---------- 저장 ----------
let st = { done: {}, best: {}, wrong: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) st = Object.assign(st, s); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function stageState(ch, s) {
  const k = ch.id + '-' + s;
  if (s === 'concept') return st.done[k] ? 'd' : '';
  const b = st.best[k];
  if (b == null) return '';
  return b === ch[s].length ? 'd' : 'p';
}
function totalProgress() {
  let n = 0, d = 0;
  CH.forEach(ch => STAGES.forEach(([s]) => { n++; if (stageState(ch, s) === 'd') d++; }));
  return n ? Math.round(d / n * 100) : 0;
}

// ---------- 홈 ----------
const heroSvg = `
<svg viewBox="0 0 360 220" role="img" aria-label="전지, 저항, 전구가 연결된 회로 그림">
  <path id="wire" d="M60 40 H300 V180 H60 Z" fill="none" stroke="#141414" stroke-width="6" stroke-linejoin="round"/>
  <rect x="40" y="88" width="40" height="44" fill="#ffd400"/>
  <line x1="44" y1="98" x2="76" y2="98" stroke="#141414" stroke-width="6"/>
  <line x1="52" y1="112" x2="68" y2="112" stroke="#141414" stroke-width="6"/>
  <line x1="44" y1="124" x2="76" y2="124" stroke="#141414" stroke-width="6" opacity="0"/>
  <text x="18" y="96" font-size="18" font-weight="900" fill="#141414">+</text>
  <text x="20" y="124" font-size="18" font-weight="900" fill="#141414">−</text>
  <text x="92" y="116" font-size="14" font-weight="700" fill="#141414">전지 E</text>
  <rect x="140" y="28" width="80" height="24" fill="#ffd400"/>
  <path d="M140 40 l8 -12 l10 24 l10 -24 l10 24 l10 -24 l10 24 l8 -12 h4" fill="none" stroke="#141414" stroke-width="5" stroke-linejoin="round"/>
  <text x="152" y="76" font-size="14" font-weight="700" fill="#141414">저항 R</text>
  <rect x="280" y="86" width="40" height="48" fill="#ffd400"/>
  <circle cx="300" cy="110" r="20" fill="#fff" stroke="#141414" stroke-width="5"/>
  <path d="M287 97 L313 123 M313 97 L287 123" stroke="#141414" stroke-width="4"/>
  <text x="232" y="150" font-size="14" font-weight="700" fill="#141414">전구</text>
  <text x="150" y="208" font-size="14" font-weight="700" fill="#141414">I = V ÷ R</text>
  ${[0, 1, 2, 3, 4, 5].map(i => `<circle r="6" fill="#1f5bff"><animateMotion dur="6s" repeatCount="indefinite" begin="-${i}s"><mpath href="#wire"/></animateMotion></circle>`).join('')}
</svg>`;

function home() {
  const pct = totalProgress();
  const cards = CH.map(ch => `
    <a class="ch" href="#ch-${ch.id}">
      <span class="no">${ch.id}</span>
      <h3>${esc(ch.title)}</h3>
      <p>${esc(ch.sub)}</p>
      <div class="dots">${STAGES.map(([s, l], i) => `<span class="${stageState(ch, s)}">${i + 1} ${l}</span>`).join('')}</div>
    </a>`).join('');
  const nw = Object.keys(st.wrong).length;
  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>회로이론,<br>중학생도 할 수 있다</h1>
        <p>옴의 법칙부터 3상 교류까지 ${CH.length}개 단원. 단원마다 세 단계로 차근차근 올라가요.</p>
        <div class="steps"><span><b>1</b>개념 정리</span><span><b>2</b>쉬운 문제</span><span><b>3</b>기출 유형</span></div>
        <div class="meter"><i style="width:${pct}%"></i></div>
        <div class="meter-l">전체 진도 ${pct}%${nw ? ` · 오답노트 ${nw}문제` : ''}</div>
      </div>
      ${heroSvg}
    </section>
    <div class="sec-h"><h2>단원 고르기</h2><small>검정 = 완료 · 노랑 = 다시 도전</small></div>
    <div class="grid">${cards}</div>`;
}

// ---------- 단원 ----------
function chHead(ch, stage) {
  return `
  <section class="ch-head">
    <a class="back" href="#home">← 단원 목록</a>
    <h1>${ch.id}. ${esc(ch.title)}</h1>
    <p>${esc(ch.sub)}</p>
    <nav class="tabs">${STAGES.map(([s, l], i) =>
      `<a href="#ch-${ch.id}${s === 'concept' ? '' : '-' + s}" class="${s === stage ? 'on' : ''}"><b>${i + 1}</b>${l}</a>`).join('')}</nav>
  </section>`;
}

function concept(ch) {
  const secs = ch.concept.map((c, i) => `
    <article class="c-sec">
      <h3><em>${i + 1}</em>${esc(c.h)}</h3>
      <p>${c.p}</p>
      ${c.f ? `<div class="formula">${c.f}</div>` : ''}
    </article>`).join('');
  app.innerHTML = chHead(ch, 'concept') + secs + `
    <div class="next"><button class="btn" id="read">개념 다 읽었어요 → 쉬운 문제 풀기</button></div>`;
  document.getElementById('read').onclick = () => {
    st.done[ch.id + '-concept'] = true; save();
    location.hash = `ch-${ch.id}-easy`;
  };
}

// ---------- 문제 풀이 ----------
function quiz(ch, stage, only) {
  // only: 오답만 다시 풀 때 문제 번호 목록
  const all = ch[stage];
  const list = only ? only.map(i => ({ q: all[i], i })) : all.map((q, i) => ({ q, i }));
  let n = 0, score = 0, picked = null, hint = false;

  function draw() {
    if (n >= list.length) return finish();
    const { q, i } = list[n];
    const pct = Math.round(n / list.length * 100);
    const shown = picked !== null;
    const right = picked === q.a;
    app.innerHTML = chHead(ch, stage) + `
      <div class="qbar"><div class="meter"><i style="width:${pct}%"></i></div><span>${n + 1} / ${list.length}</span></div>
      <article class="qcard">
        <span class="qtag ${stage === 'past' ? 'past' : ''}">${stage === 'past' ? '기출 유형' : '쉬운 문제'} ${i + 1}</span>
        <div class="qtext">${esc(q.q)}</div>
        <div class="opts">${q.o.map((o, k) => {
          let c = '';
          if (shown && k === q.a) c = 'ok'; else if (shown && k === picked) c = 'bad';
          return `<button class="opt ${c}" data-k="${k}" ${shown ? 'disabled' : ''}><i>${k + 1}</i><span>${esc(o)}</span></button>`;
        }).join('')}</div>
        ${hint && !shown ? `<div class="hint"><b>힌트</b> ${esc(q.h)}</div>` : ''}
        ${shown ? `<div class="expl ${right ? '' : 'no'}"><strong>${right ? '정답이에요!' : `아쉬워요. 정답은 ${'①②③④'[q.a]}`}</strong>${esc(q.e)}</div>` : ''}
        <div class="qtools">
          ${shown ? '<span></span>' : `<button class="btn alt" id="hint" ${hint ? 'disabled' : ''}>힌트 보기</button>`}
          ${shown ? `<button class="btn" id="go">${n + 1 < list.length ? '다음 문제 →' : '결과 보기'}</button>` : ''}
        </div>
      </article>`;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      picked = +b.dataset.k;
      const wk = `${ch.id}-${stage}-${i}`;
      if (picked === q.a) { score++; delete st.wrong[wk]; } else st.wrong[wk] = Date.now();
      save(); draw();
    });
    const h = document.getElementById('hint'); if (h) h.onclick = () => { hint = true; draw(); };
    const g = document.getElementById('go'); if (g) g.onclick = () => { n++; picked = null; hint = false; draw(); window.scrollTo(0, 0); };
  }

  function finish() {
    const k = ch.id + '-' + stage;
    if (!only) { st.best[k] = Math.max(st.best[k] || 0, score); save(); }
    const perfect = score === list.length;
    const wrongIdx = list.filter(({ i }) => st.wrong[`${ch.id}-${stage}-${i}`]).map(({ i }) => i);
    const nextCh = CH.find(c => c.id === ch.id + 1);
    const nextBtn = stage === 'easy'
      ? `<a class="btn" href="#ch-${ch.id}-past">3단계 기출 유형 도전 →</a>`
      : nextCh ? `<a class="btn" href="#ch-${nextCh.id}">다음 단원: ${esc(nextCh.title)} →</a>` : `<a class="btn" href="#home">전 단원 완료! 처음으로</a>`;
    app.innerHTML = chHead(ch, stage) + `
      <section class="result">
        <div class="big">${score} / ${list.length}</div>
        <p>${perfect ? '완벽해요! 다음 단계로 넘어가도 좋아요.' : score >= list.length / 2 ? '잘했어요! 틀린 문제만 한 번 더 풀어 볼까요?' : '괜찮아요. 개념을 한 번 더 읽고 다시 풀어 봐요.'}</p>
        <div class="row">
          ${wrongIdx.length ? `<button class="btn alt" id="retry">틀린 문제 다시 풀기 (${wrongIdx.length})</button>` : ''}
          ${!perfect ? `<a class="btn alt" href="#ch-${ch.id}">개념 다시 보기</a>` : ''}
          ${nextBtn}
        </div>
      </section>`;
    const r = document.getElementById('retry'); if (r) r.onclick = () => quiz(ch, stage, wrongIdx);
  }
  draw();
}

// ---------- 오답노트 ----------
function notes() {
  const items = Object.keys(st.wrong).map(k => {
    const [c, s, i] = k.split('-'); const ch = CH.find(x => x.id === +c);
    const q = ch && ch[s] && ch[s][+i];
    return q ? { k, ch, s, i: +i, q, t: st.wrong[k] } : null;
  }).filter(Boolean).sort((a, b) => a.ch.id - b.ch.id || a.i - b.i);
  app.innerHTML = `
    <div class="sec-h"><h2>오답노트</h2><small>${items.length}문제 · 다시 맞히면 자동으로 빠져요</small></div>
    ${items.length ? items.map(x => `
      <article class="note">
        <div class="meta">${x.ch.id}단원 ${esc(x.ch.title)} · ${x.s === 'past' ? '기출 유형' : '쉬운 문제'} ${x.i + 1}</div>
        <div class="q">${esc(x.q.q)}</div>
        <div class="a">정답: ${'①②③④'[x.q.a]} ${esc(x.q.o[x.q.a])}</div>
        <div class="e">${esc(x.q.e)}</div>
        <div class="row"><button data-c="${x.ch.id}" data-s="${x.s}" data-i="${x.i}">이 단원 틀린 문제 다시 풀기</button></div>
      </article>`).join('') : '<p class="empty">틀린 문제가 없어요. 문제를 풀면 틀린 문제가 여기에 모여요.</p>'}`;
  app.querySelectorAll('.note button').forEach(b => b.onclick = () => {
    const ch = CH.find(x => x.id === +b.dataset.c), s = b.dataset.s;
    const idx = items.filter(x => x.ch.id === ch.id && x.s === s).map(x => x.i);
    quiz(ch, s, idx); window.scrollTo(0, 0);
  });
}

// ---------- 라우팅 (#home, #ch-3, #ch-3-easy, #ch-3-past, #notes) ----------
function route() {
  const h = location.hash.slice(1) || 'home';
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (h === 'notes' ? 'notes' : 'home')));
  const m = h.match(/^ch-(\d+)(?:-(easy|past))?$/);
  if (m) {
    const ch = CH.find(c => c.id === +m[1]);
    if (ch) { m[2] ? quiz(ch, m[2]) : concept(ch); window.scrollTo(0, 0); return; }
  }
  if (h === 'notes') notes(); else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
}

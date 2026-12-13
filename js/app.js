{
const SUBJ = window.SUBJ || [];
const app = document.getElementById('app');
const KEY = 'circuitApp.v1';
const N = ['①', '②', '③', '④'];
const stagesOf = s => s.kind === '실기'
  ? [['concept', '개념 정리'], ['easy', '쉬운 문제'], ['prac', '실기 유형']]
  : [['concept', '개념 정리'], ['easy', '쉬운 문제'], ['past', '기출 유형']];
const subj = id => SUBJ.find(s => s.id === id);
const unitOf = (s, id) => s && s.units.find(u => u.id === +id);

// ---------- 저장 (예전 회로이론 진도 이어받기) ----------
let st = { done: {}, best: {}, wrong: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) st = Object.assign(st, s); } catch (e) {}
['done', 'best', 'wrong'].forEach(g => Object.keys(st[g]).forEach(k => {
  if (/^\d+-/.test(k)) { st[g]['circuit-' + k] = st[g][k]; delete st[g][k]; }
}));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stars = n => `<span class="stars" title="빈출도">${'★'.repeat(n || 2)}${'☆'.repeat(3 - (n || 2))}</span>`;

function stageState(s, u, stage) {
  const k = `${s.id}-${u.id}-${stage}`;
  if (stage === 'concept') return st.done[k] ? 'd' : '';
  const b = st.best[k];
  if (b == null) return '';
  return b >= u[stage].length ? 'd' : 'p';
}
function progress(list) {
  let n = 0, d = 0;
  list.forEach(s => s.units.forEach(u => stagesOf(s).forEach(([g]) => { n++; if (stageState(s, u, g) === 'd') d++; })));
  return n ? Math.round(d / n * 100) : 0;
}
const qCount = s => s.units.reduce((a, u) => a + u.easy.length + (u.past || u.prac || []).length, 0);

// ---------- 홈 ----------
const heroSvg = `
<svg viewBox="0 0 360 220" role="img" aria-label="전지, 저항, 전구가 연결된 회로 그림">
  <path id="wire" d="M60 40 H300 V180 H60 Z" fill="none" stroke="#141414" stroke-width="6" stroke-linejoin="round"/>
  <rect x="40" y="88" width="40" height="44" fill="#ffd400"/>
  <line x1="44" y1="98" x2="76" y2="98" stroke="#141414" stroke-width="6"/>
  <line x1="52" y1="112" x2="68" y2="112" stroke="#141414" stroke-width="6"/>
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

function subjCard(s) {
  const p = progress([s]);
  return `<a class="ch subj" href="#s-${s.id}">
    <span class="kind ${s.kind === '실기' ? 'sil' : ''}">${s.kind}</span>
    <h3>${esc(s.name)}</h3>
    <p>${esc(s.desc)}</p>
    <div class="mini"><div class="meter"><i style="width:${p}%"></i></div><span>${p}%</span></div>
    <small>${s.units.length}단원 · ${qCount(s)}문제</small>
  </a>`;
}

function home() {
  const pct = progress(SUBJ);
  const nw = Object.keys(st.wrong).length;
  const total = SUBJ.reduce((a, s) => a + qCount(s), 0);
  const pil = SUBJ.filter(s => s.kind === '필기'), sil = SUBJ.filter(s => s.kind === '실기');
  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>전기산업기사,<br>중학생도 할 수 있다</h1>
        <p>필기 5과목과 실기 계산까지 ${total}문제. 단원마다 세 단계로 차근차근 올라가요.</p>
        <div class="steps"><span><b>1</b>개념 정리</span><span><b>2</b>쉬운 문제</span><span><b>3</b>기출 유형</span></div>
        <div class="meter"><i style="width:${pct}%"></i></div>
        <div class="meter-l">전체 진도 ${pct}%${nw ? ` · 오답노트 ${nw}문제` : ''}</div>
      </div>
      ${heroSvg}
    </section>
    <div class="sec-h"><h2>필기</h2><small>과목당 100점 중 40점 이상, 평균 60점 이상 합격</small></div>
    <div class="grid">${pil.map(subjCard).join('')}</div>
    <div class="sec-h"><h2>실기</h2><small>필답형 — 풀이 과정과 단위까지 쓰는 연습</small></div>
    <div class="grid">${sil.map(subjCard).join('')}</div>`;
}

// ---------- 과목 ----------
function subjectPage(s) {
  const cards = s.units.map(u => `
    <a class="ch" href="#${s.id}-${u.id}">
      <span class="no">${u.id}</span>
      <h3>${esc(u.title)}</h3>
      <p>${esc(u.sub)}</p>
      <div class="dots">${stagesOf(s).map(([g, l], i) => `<span class="${stageState(s, u, g)}">${i + 1} ${l}</span>`).join('')}</div>
    </a>`).join('');
  const isPil = s.kind === '필기';
  app.innerHTML = `
    <section class="ch-head pad">
      <a class="back" href="#home">← 과목 목록</a>
      <h1>${esc(s.name)}</h1>
      <p>${esc(s.desc)} · ${s.units.length}단원 · ${qCount(s)}문제</p>
      ${isPil ? `<div class="mock"><a class="btn dark" href="#${s.id}-mock">기출 유형 모의고사 20문제</a><a class="btn ghost" href="#${s.id}-hot">★★★ 빈출만 풀기</a></div>` : ''}
    </section>
    <div class="sec-h"><h2>단원 고르기</h2><small>검정 = 완료 · 노랑 = 다시 도전</small></div>
    <div class="grid">${cards}</div>`;
}

function chHead(s, u, stage) {
  return `
  <section class="ch-head">
    <a class="back" href="#s-${s.id}">← ${esc(s.name)}</a>
    <h1>${u.id}. ${esc(u.title)}</h1>
    <p>${esc(u.sub)}</p>
    <nav class="tabs">${stagesOf(s).map(([g, l], i) =>
      `<a href="#${s.id}-${u.id}${g === 'concept' ? '' : '-' + g}" class="${g === stage ? 'on' : ''}"><b>${i + 1}</b>${l}</a>`).join('')}</nav>
  </section>`;
}

function concept(s, u) {
  const secs = u.concept.map((c, i) => `
    <article class="c-sec">
      <h3><em>${i + 1}</em>${esc(c.h)}</h3>
      ${c.p ? `<p>${c.p}</p>` : ''}
      ${c.f ? `<div class="formula">${c.f}</div>` : ''}
    </article>`).join('');
  app.innerHTML = chHead(s, u, 'concept') + secs + `
    <div class="next"><button class="btn" id="read">개념 다 읽었어요 → 쉬운 문제 풀기</button></div>`;
  document.getElementById('read').onclick = () => {
    st.done[`${s.id}-${u.id}-concept`] = true; save();
    location.hash = `${s.id}-${u.id}-easy`;
  };
}

// ---------- 객관식 풀이 ----------
// items: [{ s, u, g(stage), i, q }], ctx: { head, best(key), title, back }
function quiz(items, ctx) {
  let n = 0, score = 0, picked = null, hint = false;
  function draw() {
    if (n >= items.length) return finish();
    const it = items[n], q = it.q;
    if (!it.ord) { it.ord = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [it.ord[i], it.ord[j]] = [it.ord[j], it.ord[i]]; } }
    const shown = picked !== null, right = picked === q.a;
    const tag = it.g === 'past' ? `기출 유형 ${stars(q.s)}` : '쉬운 문제';
    app.innerHTML = ctx.head + `
      <div class="qbar"><div class="meter"><i style="width:${Math.round(n / items.length * 100)}%"></i></div><span>${n + 1} / ${items.length}</span></div>
      <article class="qcard">
        <span class="qtag ${it.g === 'past' ? 'past' : ''}">${tag}</span>
        ${ctx.mixed ? `<span class="from">${esc(it.u.id + '. ' + it.u.title)}</span>` : ''}
        <div class="qtext">${esc(q.q)}</div>
        <div class="opts">${it.ord.map((k, pos) => {
          let c = '';
          if (shown && k === q.a) c = 'ok'; else if (shown && k === picked) c = 'bad';
          return `<button class="opt ${c}" data-k="${k}" ${shown ? 'disabled' : ''}><i>${pos + 1}</i><span>${esc(q.o[k])}</span></button>`;
        }).join('')}</div>
        ${hint && !shown ? `<div class="hint"><b>힌트</b> ${esc(q.h)}</div>` : ''}
        ${shown ? `<div class="expl ${right ? '' : 'no'}"><strong>${right ? '정답이에요!' : `아쉬워요. 정답은 ${N[it.ord.indexOf(q.a)]}`}</strong>${esc(q.e)}</div>` : ''}
        <div class="qtools">
          ${shown ? '<span></span>' : `<button class="btn alt" id="hint" ${hint ? 'disabled' : ''}>힌트 보기</button>`}
          ${shown ? `<button class="btn" id="go">${n + 1 < items.length ? '다음 문제 →' : '결과 보기'}</button>` : ''}
        </div>
      </article>`;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      picked = +b.dataset.k;
      const wk = `${it.s.id}-${it.u.id}-${it.g}-${it.i}`;
      if (picked === q.a) { score++; delete st.wrong[wk]; } else st.wrong[wk] = Date.now();
      save(); draw();
    });
    const h = document.getElementById('hint'); if (h) h.onclick = () => { hint = true; draw(); };
    const g = document.getElementById('go'); if (g) g.onclick = () => { n++; picked = null; hint = false; draw(); window.scrollTo(0, 0); };
  }
  function finish() {
    if (ctx.best) { st.best[ctx.best] = Math.max(st.best[ctx.best] || 0, score); save(); }
    const perfect = score === items.length;
    const wrong = items.filter(it => st.wrong[`${it.s.id}-${it.u.id}-${it.g}-${it.i}`]);
    const pct = Math.round(score / items.length * 100);
    app.innerHTML = ctx.head + `
      <section class="result">
        <div class="big">${score} / ${items.length}</div>
        <p>${ctx.mixed ? `${pct}점 — ${pct >= 60 ? '합격선(60점) 통과!' : pct >= 40 ? '과락은 면했어요. 60점까지 조금만 더!' : '과락(40점 미만)이에요. 틀린 단원 개념부터 다시 봐요.'}` :
          perfect ? '완벽해요! 다음 단계로 넘어가도 좋아요.' : score >= items.length / 2 ? '잘했어요! 틀린 문제만 한 번 더 풀어 볼까요?' : '괜찮아요. 개념을 한 번 더 읽고 다시 풀어 봐요.'}</p>
        <div class="row">
          ${wrong.length ? `<button class="btn alt" id="retry">틀린 문제 다시 풀기 (${wrong.length})</button>` : ''}
          ${ctx.next || ''}
        </div>
      </section>`;
    const r = document.getElementById('retry'); if (r) r.onclick = () => { quiz(wrong, Object.assign({}, ctx, { best: null })); window.scrollTo(0, 0); };
  }
  draw();
}

function unitQuiz(s, u, g) {
  const items = u[g].map((q, i) => ({ s, u, g, i, q }));
  const idx = s.units.indexOf(u), nu = s.units[idx + 1];
  const next = g === 'easy'
    ? `<a class="btn" href="#${s.id}-${u.id}-${s.kind === '실기' ? 'prac' : 'past'}">3단계 도전 →</a>`
    : nu ? `<a class="btn" href="#${s.id}-${nu.id}">다음 단원: ${esc(nu.title)} →</a>` : `<a class="btn" href="#s-${s.id}">과목 목록으로</a>`;
  quiz(items, { head: chHead(s, u, g), best: `${s.id}-${u.id}-${g}`, next: `<a class="btn alt" href="#${s.id}-${u.id}">개념 다시 보기</a>` + next });
}

function mock(s, hot) {
  let pool = [];
  s.units.forEach(u => u.past.forEach((q, i) => pool.push({ s, u, g: 'past', i, q })));
  if (hot) pool = pool.filter(it => it.q.s === 3);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const items = hot ? pool : pool.slice(0, 20);
  const head = `<section class="ch-head pad"><a class="back" href="#s-${s.id}">← ${esc(s.name)}</a>
    <h1>${hot ? '빈출 문제 모음' : '모의고사'}</h1><p>${esc(s.name)} · ${hot ? `★★★ ${items.length}문제` : '기출 유형 무작위 20문제'}</p></section>`;
  quiz(items, { head, mixed: true, next: `<a class="btn" href="#s-${s.id}">과목 목록으로</a>` });
}

// ---------- 실기 풀이 ----------
function practice(s, u, only) {
  const all = u.prac;
  const list = (only || all.map((_, i) => i));
  let n = 0, score = 0, state = null; // state: null | {ok, val}
  const head = chHead(s, u, 'prac');
  function draw() {
    if (n >= list.length) return finish();
    const i = list[n], p = all[i];
    app.innerHTML = head + `
      <div class="qbar"><div class="meter"><i style="width:${Math.round(n / list.length * 100)}%"></i></div><span>${n + 1} / ${list.length}</span></div>
      <article class="qcard">
        <span class="qtag past">실기 유형 ${i + 1}</span>
        <div class="qtext">${esc(p.q)}</div>
        <p class="paper">연습장에 <b>식 → 대입 → 답(단위)</b> 순서로 풀어 보세요.</p>
        ${state ? '' : `
        <form class="ansrow" id="f">
          <label for="v">내 답</label>
          <input id="v" inputmode="decimal" autocomplete="off" placeholder="숫자만 입력">
          <span class="unit">${esc(p.u)}</span>
          <button class="btn" type="submit">채점</button>
        </form>
        <div class="qtools"><button class="btn alt" id="peek">답 안 쓰고 풀이 보기</button><span></span></div>`}
        ${state ? `
        <div class="expl ${state.ok === false ? 'no' : ''}">
          <strong>${state.ok === true ? '정답이에요!' : state.ok === false ? `아쉬워요. 내 답 ${esc(state.val)}${esc(p.u)}` : '풀이'}</strong>
          정답: <b>${esc(p.ans)}</b>
          <ol class="steps-list">${p.st.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
          ${p.tip ? `<div class="tipline"><b>채점 포인트</b> ${esc(p.tip)}</div>` : ''}
        </div>
        ${state.ok === null ? `<div class="qtools"><button class="btn alt" data-m="0">틀렸어요</button><button class="btn" data-m="1">맞았어요</button></div>` :
          `<div class="qtools"><span></span><button class="btn" id="go">${n + 1 < list.length ? '다음 문제 →' : '결과 보기'}</button></div>`}` : ''}
      </article>`;
    const wk = `${s.id}-${u.id}-prac-${i}`;
    const mark = ok => { if (ok) { score++; delete st.wrong[wk]; } else st.wrong[wk] = Date.now(); save(); };
    const f = document.getElementById('f');
    if (f) f.onsubmit = e => {
      e.preventDefault();
      const raw = document.getElementById('v').value.replace(/,/g, '').trim();
      const v = parseFloat(raw);
      if (!raw || isNaN(v)) { document.getElementById('v').focus(); return; }
      const ok = Math.abs(v - p.num) <= Math.abs(p.num) * 0.01 + 0.005;
      mark(ok); state = { ok, val: raw }; draw();
    };
    const pk = document.getElementById('peek'); if (pk) pk.onclick = () => { state = { ok: null }; draw(); };
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mark(b.dataset.m === '1'); state = { ok: b.dataset.m === '1', val: '' }; next(); });
    const g = document.getElementById('go'); if (g) g.onclick = next;
    const v = document.getElementById('v'); if (v && n > 0) v.focus({ preventScroll: true });
  }
  function next() { n++; state = null; draw(); window.scrollTo(0, 0); }
  function finish() {
    const k = `${s.id}-${u.id}-prac`;
    if (!only) { st.best[k] = Math.max(st.best[k] || 0, score); save(); }
    const wrong = list.filter(i => st.wrong[`${s.id}-${u.id}-prac-${i}`]);
    const idx = s.units.indexOf(u), nu = s.units[idx + 1];
    app.innerHTML = head + `
      <section class="result">
        <div class="big">${score} / ${list.length}</div>
        <p>${score === list.length ? '완벽해요! 실기도 문제없어요.' : '틀린 문제는 풀이 단계를 따라 연습장에 다시 써 보세요.'}</p>
        <div class="row">
          ${wrong.length ? `<button class="btn alt" id="retry">틀린 문제 다시 풀기 (${wrong.length})</button>` : ''}
          ${nu ? `<a class="btn" href="#${s.id}-${nu.id}">다음 단원: ${esc(nu.title)} →</a>` : `<a class="btn" href="#home">처음으로</a>`}
        </div>
      </section>`;
    const r = document.getElementById('retry'); if (r) r.onclick = () => { practice(s, u, wrong); window.scrollTo(0, 0); };
  }
  draw();
}

// ---------- 오답노트 ----------
function notes() {
  const items = Object.keys(st.wrong).map(k => {
    const m = k.match(/^([a-z]+)-(\d+)-(easy|past|prac)-(\d+)$/); if (!m) return null;
    const s = subj(m[1]), u = unitOf(s, m[2]), q = u && u[m[3]] && u[m[3]][+m[4]];
    return q ? { s, u, g: m[3], i: +m[4], q } : null;
  }).filter(Boolean).sort((a, b) => SUBJ.indexOf(a.s) - SUBJ.indexOf(b.s) || a.u.id - b.u.id || a.i - b.i);
  const label = g => g === 'past' ? '기출 유형' : g === 'prac' ? '실기 유형' : '쉬운 문제';
  app.innerHTML = `
    <div class="sec-h"><h2>오답노트</h2><small>${items.length}문제 · 다시 맞히면 자동으로 빠져요</small></div>
    ${items.length ? items.map((x, n) => `
      <article class="note">
        <div class="meta">${esc(x.s.name)} · ${x.u.id}단원 ${esc(x.u.title)} · ${label(x.g)} ${x.i + 1}</div>
        <div class="q">${esc(x.q.q)}</div>
        <div class="a">정답: ${x.g === 'prac' ? esc(x.q.ans) : `${N[x.q.a]} ${esc(x.q.o[x.q.a])}`}</div>
        <div class="e">${x.g === 'prac' ? esc(x.q.st.join(' → ')) : esc(x.q.e)}</div>
        <div class="row"><button data-n="${n}">이 단원 틀린 문제 다시 풀기</button></div>
      </article>`).join('') : '<p class="empty">틀린 문제가 없어요. 문제를 풀면 틀린 문제가 여기에 모여요.</p>'}`;
  app.querySelectorAll('.note button').forEach(b => b.onclick = () => {
    const x = items[+b.dataset.n];
    const same = items.filter(y => y.s === x.s && y.u === x.u && y.g === x.g);
    if (x.g === 'prac') practice(x.s, x.u, same.map(y => y.i));
    else quiz(same, { head: chHead(x.s, x.u, x.g), next: `<a class="btn" href="#notes">오답노트로</a>` });
    window.scrollTo(0, 0);
  });
}

// ---------- 라우팅 ----------
// #home  #s-circuit  #circuit-3  #circuit-3-easy  #circuit-3-past  #silgi-2-prac  #circuit-mock  #circuit-hot  #notes
function route() {
  let h = location.hash.slice(1) || 'home';
  if (/^ch-\d+/.test(h)) h = 'circuit-' + h.slice(3); // 예전 주소
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (h === 'notes' ? 'notes' : 'home')));
  let m, s;
  if ((m = h.match(/^s-([a-z]+)$/)) && (s = subj(m[1]))) subjectPage(s);
  else if ((m = h.match(/^([a-z]+)-(mock|hot)$/)) && (s = subj(m[1])) && s.kind === '필기') mock(s, m[2] === 'hot');
  else if ((m = h.match(/^([a-z]+)-(\d+)(?:-(easy|past|prac))?$/)) && (s = subj(m[1])) && unitOf(s, m[2])) {
    const u = unitOf(s, m[2]), g = m[3];
    if (!g) concept(s, u);
    else if (g === 'prac' && u.prac) practice(s, u);
    else if (u[g]) unitQuiz(s, u, g);
    else concept(s, u);
  }
  else if (h === 'notes') notes();
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
}

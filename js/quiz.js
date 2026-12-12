/* Wissensquiz mit Abteilungen, Fortschritt und Wiederholung (Lernkartei-Prinzip). */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const CATS = window.QUIZ;
  const ALL = [];
  CATS.forEach(c => c.q.forEach((q, i) => ALL.push({ id: c.id + '-' + i, cat: c, q: q[0], a: q[1], ex: q[2], src: q[3], sura: q[4] })));
  window.QUIZ_ALL = ALL;

  let round = null; /* { list, i, right, wrong, title, back, answered, order } */

  const rec = (ctx, id) => (ctx.st.quiz[id] || { box: 0, seen: 0, right: 0, wrong: 0 });
  const isSafe = (ctx, id) => rec(ctx, id).box >= 2;
  const catStats = (ctx, c) => {
    const items = ALL.filter(x => x.cat === c);
    return { total: items.length, safe: items.filter(x => isSafe(ctx, x.id)).length, seen: items.filter(x => rec(ctx, x.id).seen).length };
  };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function pick(ctx, pool, n) {
    const score = x => {
      const r = rec(ctx, x.id);
      if (r.seen && r.box === 0) return 0;      /* Fehler zuerst */
      if (!r.seen) return 1;                     /* dann neue */
      return 2 + r.box;                          /* dann wackelige */
    };
    return shuffle(pool).sort((a, b) => score(a) - score(b)).slice(0, n);
  }

  function start(ctx, list, title, back) {
    if (!list.length) return;
    round = { list, i: 0, right: 0, wrong: 0, title, back, answered: false, order: null };
    ctx.go('quiz');
  }

  M.wissen = function (ctx, arg) {
    const { st, esc, view, band } = ctx;
    st.quiz = st.quiz || {};
    if (arg) return category(ctx, CATS.find(c => c.id === arg) || CATS[0]);
    const safe = ALL.filter(x => isSafe(ctx, x.id)).length;
    const mistakes = ALL.filter(x => { const r = rec(ctx, x.id); return r.seen && r.box === 0; });
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Wissensquiz</span><span>${ALL.length} Fragen mit Quellen</span></div>
      <h1 class="display">Wissen</h1>
      <div class="meter" style="margin-top:18px"><div class="meter-top"><span>Sicher beherrscht</span><span>${safe} von ${ALL.length}</span></div><div class="bar-light"><i style="width:${safe / ALL.length * 100}%"></i></div></div>
      <button class="btn solid block" id="mix" style="margin-top:18px">Lernrunde starten · 10 Fragen</button>
      ${mistakes.length ? `<button class="btn block" id="fix" style="margin-top:10px">Fehler wiederholen · ${mistakes.length}</button>` : ''}
      <div class="h2">Abteilungen</div>
      <div class="list" style="margin-top:6px">
        ${CATS.map(c => { const s = catStats(ctx, c); return `
          <a href="#wissen-${c.id}" class="cat-row">
            <span><span style="display:block">${esc(c.name)}</span><span class="mini-bar"><i style="width:${s.safe / s.total * 100}%"></i></span></span>
            <span class="hint"><span class="ar-small" lang="ar">${c.ar}</span> ${s.safe}/${s.total} <span class="arrow">→</span></span>
          </a>`; }).join('')}
      </div>
      <p class="source" style="margin-top:16px">Eine Frage gilt als sicher, wenn du sie zweimal hintereinander richtig beantwortet hast. Falsch beantwortete Fragen kommen in der nächsten Runde zuerst wieder.</p>
    </div>`;
    document.getElementById('mix').onclick = () => start(ctx, pick(ctx, ALL, 10), 'Lernrunde', 'wissen');
    const fix = document.getElementById('fix');
    if (fix) fix.onclick = () => start(ctx, shuffle(mistakes).slice(0, 15), 'Fehler wiederholen', 'wissen');
  };

  function category(ctx, c) {
    const { view, band, esc } = ctx;
    const s = catStats(ctx, c);
    const items = ALL.filter(x => x.cat === c);
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#wissen" style="text-decoration:none">← Wissen</a><span lang="ar" class="ar-small" style="letter-spacing:0">${c.ar}</span></div>
      <h1 class="display" style="font-size:40px">${esc(c.name)}</h1>
      <p class="sub" style="margin-top:10px">${esc(c.intro)}</p>
      <div class="meter" style="margin-top:14px"><div class="meter-top"><span>Sicher</span><span>${s.safe} von ${s.total}</span></div><div class="bar-light"><i style="width:${s.safe / s.total * 100}%"></i></div></div>
      <button class="btn solid block" id="go10" style="margin-top:18px">10 Fragen üben</button>
      <button class="btn block" id="goall" style="margin-top:10px">Alle ${s.total} der Reihe nach</button>
      <div class="h2">Fragen</div>
      <div class="qlist">
        ${items.map(x => { const r = rec(ctx, x.id); const mark = !r.seen ? '○' : r.box >= 2 ? '●' : r.box === 0 ? '✕' : '◐';
          return `<div class="qrow"><span class="qmark ${r.box >= 2 ? 'ok' : r.seen && r.box === 0 ? 'bad' : ''}" aria-hidden="true">${mark}</span><span>${esc(x.q)}</span></div>`; }).join('')}
      </div>
      <p class="source">● sicher · ◐ einmal richtig · ✕ zuletzt falsch · ○ neu</p>
    </div>`;
    document.getElementById('go10').onclick = () => start(ctx, pick(ctx, items, 10), c.name, 'wissen-' + c.id);
    document.getElementById('goall').onclick = () => start(ctx, items.slice(), c.name, 'wissen-' + c.id);
  }

  M.quiz = function (ctx) {
    const { view, esc, st } = ctx;
    if (!round) return ctx.go('wissen');
    if (round.i >= round.list.length) return result(ctx);
    const x = round.list[round.i];
    if (!round.order) round.order = shuffle([0, 1, 2, 3]);
    const pct = round.i / round.list.length * 100;
    view.innerHTML = `
    <div class="page quiz-page">
      <div class="eyebrow"><a href="#${round.back}" style="text-decoration:none">← Beenden</a><span>${esc(round.title)} · ${round.i + 1} / ${round.list.length}</span></div>
      <div class="bar-light" style="margin-top:10px"><i style="width:${pct}%"></i></div>
      <div class="q-cat">${esc(x.cat.name)}</div>
      <h1 class="q-text">${esc(x.q)}</h1>
      <div class="answers">
        ${round.order.map(k => `<button class="answer" data-k="${k}">${esc(x.a[k])}</button>`).join('')}
      </div>
      <div id="feedback"></div>
    </div>`;
    view.querySelectorAll('.answer').forEach(b => b.onclick = () => {
      if (round.answered) return;
      round.answered = true;
      const k = +b.dataset.k, ok = k === 0;
      const r = Object.assign({ box: 0, seen: 0, right: 0, wrong: 0 }, st.quiz[x.id]);
      r.seen++; if (ok) { r.right++; r.box = Math.min(4, r.box + 1); round.right++; } else { r.wrong++; r.box = 0; round.wrong++; }
      st.quiz[x.id] = r; ctx.save();
      ctx.vibrate(ok ? 15 : [30, 40, 30]);
      view.querySelectorAll('.answer').forEach(a => {
        a.disabled = true;
        if (+a.dataset.k === 0) a.classList.add('right');
        else if (a === b) a.classList.add('wrong');
      });
      document.getElementById('feedback').innerHTML = `
        <div class="explain">
          <div class="verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Richtig' : 'Nicht ganz'}</div>
          <p>${esc(x.ex)}</p>
          <p class="source">Quelle: ${esc(x.src)}</p>
          ${x.sura ? `<a href="#sure-${x.sura}" class="source" style="display:inline-block;margin-top:2px">Sure ${x.sura} im Quran lesen →</a>` : ''}
        </div>
        <button class="btn solid block" id="next" style="margin-top:14px">${round.i + 1 < round.list.length ? 'Weiter' : 'Ergebnis'}</button>`;
      document.getElementById('next').onclick = () => { round.i++; round.answered = false; round.order = null; M.quiz(ctx); window.scrollTo(0, 0); };
      document.getElementById('next').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  function result(ctx) {
    const { view, esc } = ctx;
    const n = round.list.length, r = round.right;
    const msg = r === n ? 'Ma scha’ Allah – alles richtig.' : r >= n * 0.7 ? 'Sehr gut. Die Fehler kommen beim nächsten Mal zuerst.' : 'Weiter so – Wiederholung macht sicher.';
    view.innerHTML = `
    <div class="page" style="text-align:center;padding-top:60px">
      <div class="eyebrow" style="justify-content:center">${esc(round.title)}</div>
      <div style="font-family:var(--serif);font-size:84px;line-height:1;margin-top:20px">${r}<span style="font-size:32px;color:var(--muted)"> / ${n}</span></div>
      <p style="font-family:var(--serif);font-size:22px;margin:16px 0 28px">${msg}</p>
      <button class="btn solid block" id="again">Noch eine Runde</button>
      <a class="btn block" href="#${round.back}" style="margin-top:10px;text-decoration:none">Zurück</a>
    </div>`;
    const back = round.back, title = round.title;
    document.getElementById('again').onclick = () => {
      const cat = back.startsWith('wissen-') ? CATS.find(c => 'wissen-' + c.id === back) : null;
      const pool = cat ? ALL.filter(x => x.cat === cat) : round.suraPool || ALL;
      start(ctx, pick(ctx, pool, Math.min(10, pool.length)), title, back);
    };
  }

  /* Für den Quran-Leser: Fragen zu einer Sure */
  window.QuizApi = {
    forSura: n => ALL.filter(x => x.sura === n),
    startSura(ctx, n) {
      const pool = ALL.filter(x => x.sura === n);
      start(ctx, shuffle(pool), 'Fragen zu Sure ' + n, 'sure-' + n);
      round.suraPool = pool;
    },
    stats(ctx) { return { safe: ALL.filter(x => isSafe(ctx, x.id)).length, total: ALL.length }; }
  };
})();

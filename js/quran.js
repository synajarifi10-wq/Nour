/* Quran lesen, Erläuterungen, Fortschritt, Audio und Auswendiglernen (Hifz). */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const IDX = window.QURAN_INDEX; /* [n, ar, latin, de, M/D, verses, offset] */
  const NOTES = window.QURAN_NOTES;
  const cache = {}, transCache = {};
  const MARK = /^[ۖ-ۭؕ-ؚ۝۞۩]+$/;

  const info = n => { const s = IDX[n - 1]; return { n: s[0], ar: s[1], latin: s[2], de: s[3], place: s[4] === 'M' ? 'mekkanisch' : 'medinensisch', count: s[5], offset: s[6] }; };
  const q = ctx => { ctx.st.quran = Object.assign({ read: {}, last: null, hifz: {}, showTr: true, showDe: true }, ctx.st.quran || {}); return ctx.st.quran; };

  const cleanTr = t => (t || '').replace(/AA/g, 'ʿ').replace(/\s+/g, ' ').trim();
  let allP = null;
  async function loadSura(n) {
    if (cache[n]) return cache[n];
    if (!allP) allP = fetch('data/quran.json').then(r => { if (!r.ok) throw new Error('load'); return r.json(); }).catch(e => { allP = null; throw e; });
    const all = await allP;
    all.forEach((v, i) => { cache[i + 1] = v.map(x => [x[0], cleanTr(x[1])]); });
    return cache[n];
  }
  async function loadTrans(n) {
    if (transCache[n]) return transCache[n];
    try { const c = localStorage.getItem('nur.de.' + n); if (c) return (transCache[n] = JSON.parse(c)); } catch (e) {}
    const r = await fetch('https://api.alquran.cloud/v1/surah/' + n + '/de.bubenheim');
    const j = await r.json();
    const list = j.data.ayahs.map(a => a.text);
    transCache[n] = list;
    try { localStorage.setItem('nur.de.' + n, JSON.stringify(list)); } catch (e) {}
    return list;
  }
  const audioUrl = g => 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + g + '.mp3';

  /* ---------- Surenliste ---------- */
  M.quran = function (ctx) {
    const { view, band, esc } = ctx, Q = q(ctx);
    const readTotal = Object.keys(Q.read).reduce((a, k) => a + Q.read[k], 0);
    const last = Q.last ? info(Q.last.s) : null;
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Der edle Quran</span><span lang="ar" style="letter-spacing:0">القرآن الكريم</span></div>
      <h1 class="display">Quran</h1>
      <div class="meter" style="margin-top:18px"><div class="meter-top"><span>Gelesen</span><span>${readTotal.toLocaleString('de-DE')} von 6.236 Versen</span></div><div class="bar-light"><i style="width:${readTotal / 6236 * 100}%"></i></div></div>
      ${last ? `<a class="btn solid block" href="#sure-${last.n}" style="margin-top:16px;text-decoration:none">Weiterlesen: ${esc(last.latin)}, Vers ${Q.last.v}</a>` : `<a class="btn solid block" href="#sure-1" style="margin-top:16px;text-decoration:none">Mit Al-Fatiha beginnen</a>`}
      <a class="btn block" href="#hifz" style="margin-top:10px;text-decoration:none">Auswendig lernen</a>
      <div class="field" style="margin-top:22px"><label for="find">Sure suchen</label><input id="find" placeholder="Name oder Nummer, z. B. Kahf oder 18" autocomplete="off"></div>
      <div class="sura-list" id="slist"></div>
    </div>`;
    const list = document.getElementById('slist');
    const render = f => {
      const term = (f || '').toLowerCase().replace(/[-’']/g, '');
      list.innerHTML = IDX.filter(s => !term || String(s[0]) === term || (s[2] + ' ' + s[3]).toLowerCase().replace(/[-’']/g, '').includes(term)).map(s => {
        const done = Q.read[s[0]] || 0, pct = Math.round(done / s[5] * 100);
        return `<a href="#sure-${s[0]}" class="sura-row">
          <span class="num">${s[0]}</span>
          <span class="names"><span class="lat">${esc(s[2])}${NOTES[s[0]] ? ' <span class="dot" title="mit Erläuterung">✦</span>' : ''}</span><span class="de">${esc(s[3])} · ${s[5]} Verse${pct ? ' · ' + pct + ' %' : ''}</span></span>
          <span class="ar" lang="ar">${s[1]}</span>
        </a>`;
      }).join('') || '<p class="sub">Keine Sure gefunden.</p>';
    };
    render('');
    document.getElementById('find').addEventListener('input', e => render(e.target.value.trim()));
  };

  /* ---------- Sure lesen ---------- */
  let audio = null, playing = null, playAll = false;
  function stopAudio() { if (audio) { audio.pause(); audio = null; } playing = null; playAll = false; document.querySelectorAll('.play.on').forEach(b => b.classList.remove('on')); }

  M.sure = function (ctx, arg) {
    const { view, esc } = ctx, Q = q(ctx);
    const n = Math.min(114, Math.max(1, parseInt(arg, 10) || 1)), s = info(n), note = NOTES[n];
    const quizN = window.QuizApi ? window.QuizApi.forSura(n).length : 0;
    stopAudio();
    view.innerHTML = `
    <div class="sura-head">
      <div class="eyebrow"><a href="#quran" style="text-decoration:none">← Suren</a><span>Sure ${n} · ${s.place} · ${s.count} Verse</span></div>
      <div class="sura-ar" lang="ar">سُورَةُ ${s.ar}</div>
      <h1 class="display" style="font-size:38px;margin-top:4px">${esc(s.latin)}</h1>
      <div class="sub">${esc(s.de)}</div>
    </div>
    <div class="page" style="padding-top:8px">
      ${note ? `
      <details class="note" open><summary>Worum es geht</summary><p>${esc(note.thema)}</p></details>
      <details class="note"><summary>Zum Nachdenken</summary><p>${esc(note.gedanken)}</p></details>` : `
      <p class="source" style="margin-top:12px">Ausführliche Erklärung: <a href="https://quran.com/${n}/1/tafsirs/de-tafsir-ibn-kathir" rel="noopener">Tafsir zu dieser Sure auf quran.com</a></p>`}
      <div class="sura-tools">
        <button class="chip ${Q.showTr ? 'on' : ''}" id="t-tr">Umschrift</button>
        <button class="chip ${Q.showDe ? 'on' : ''}" id="t-de">Deutsch</button>
        <button class="chip" id="t-all">▶ Ganze Sure hören</button>
      </div>
      <div class="sura-links">
        <a href="#hifz-${n}">Auswendig lernen →</a>
        ${quizN ? `<button id="sq" class="linkbtn">Fragen zu dieser Sure (${quizN}) →</button>` : ''}
      </div>
      <div id="trans-note"></div>
      ${n !== 1 && n !== 9 ? '<div class="basmala" lang="ar">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>' : ''}
      <div id="verses" class="${Q.showTr ? '' : 'hide-tr'} ${Q.showDe ? '' : 'hide-de'}"><p class="sub">Lade Verse …</p></div>
      <div class="sura-nav">
        ${n > 1 ? `<a href="#sure-${n - 1}">← ${esc(info(n - 1).latin)}</a>` : '<span></span>'}
        ${n < 114 ? `<a href="#sure-${n + 1}">${esc(info(n + 1).latin)} →</a>` : '<span></span>'}
      </div>
    </div>`;

    const vbox = document.getElementById('verses');
    const sq = document.getElementById('sq');
    if (sq) sq.onclick = () => window.QuizApi.startSura(ctx, n);
    document.getElementById('t-tr').onclick = e => { Q.showTr = !Q.showTr; ctx.save(); e.target.classList.toggle('on', Q.showTr); vbox.classList.toggle('hide-tr', !Q.showTr); };
    document.getElementById('t-de').onclick = e => { Q.showDe = !Q.showDe; ctx.save(); e.target.classList.toggle('on', Q.showDe); vbox.classList.toggle('hide-de', !Q.showDe); };

    loadSura(n).then(vs => {
      const readUpTo = Q.read[n] || 0;
      vbox.innerHTML = vs.map((v, i) => {
        const k = i + 1, vn = note && note.verse && note.verse[k];
        return `<div class="verse-block ${k <= readUpTo ? 'read' : ''}" id="v${k}">
          <div class="v-ar" lang="ar">${v[0]} <span class="v-num">${k.toLocaleString('ar-EG')}</span></div>
          <div class="v-tr">${esc(v[1])}</div>
          <div class="v-de" data-de="${k}"></div>
          ${vn ? `<div class="v-note">✦ ${esc(vn)}</div>` : ''}
          <div class="v-actions">
            <span class="v-ref">${n}:${k}</span>
            <button class="play" data-k="${k}" aria-label="Vers ${k} anhören">▶</button>
            <button class="mark" data-k="${k}">${k <= readUpTo ? 'Gelesen ✓' : 'Bis hier gelesen'}</button>
          </div>
        </div>`;
      }).join('');
      if (Q.last && Q.last.s === n && Q.last.v > 1) {
        const el = document.getElementById('v' + Q.last.v);
        if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 50);
      }
      vbox.querySelectorAll('.mark').forEach(b => b.onclick = () => {
        const k = +b.dataset.k;
        Q.read[n] = Math.max(Q.read[n] || 0, k);
        Q.last = { s: n, v: k < s.count ? k + 1 : k };
        if (k >= s.count && n < 114) Q.last = { s: n + 1, v: 1 };
        ctx.save(); ctx.vibrate(10);
        vbox.querySelectorAll('.verse-block').forEach((el, i) => {
          const on = i + 1 <= Q.read[n];
          el.classList.toggle('read', on);
          el.querySelector('.mark').textContent = on ? 'Gelesen ✓' : 'Bis hier gelesen';
        });
      });
      const playVerse = (k, cont) => {
        stopAudio();
        const btn = vbox.querySelector(`.play[data-k="${k}"]`);
        const a = audio = new Audio(audioUrl(s.offset + k));
        playing = k; playAll = cont; btn && btn.classList.add('on');
        document.getElementById('v' + k).scrollIntoView({ behavior: 'smooth', block: 'center' });
        a.onended = () => { btn && btn.classList.remove('on'); if (audio !== a) return; playing = null; if (cont && k < s.count) playVerse(k + 1, true); };
        a.play().catch(() => { btn && btn.classList.remove('on'); playing = null; document.getElementById('trans-note').innerHTML = '<div class="notice">Audio ist hier nicht verfügbar. Auf deiner eigenen Website funktioniert es.</div>'; });
      };
      vbox.querySelectorAll('.play').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (playing === k) stopAudio(); else playVerse(k, false); });
      document.getElementById('t-all').onclick = () => { if (playing) { stopAudio(); return; } const st0 = (Q.last && Q.last.s === n) ? Q.last.v : 1; playVerse(Math.min(s.count, Math.max(1, st0)), true); };

      loadTrans(n).then(list => {
        list.forEach((t, i) => { const el = vbox.querySelector(`[data-de="${i + 1}"]`); if (el) el.textContent = t; });
        document.getElementById('trans-note').innerHTML = '<p class="source">Übersetzung: Bubenheim/Elyas</p>';
      }).catch(() => {
        document.getElementById('trans-note').innerHTML = '<div class="notice">Die deutsche Übersetzung wird online geladen und ist in dieser Vorschau nicht erreichbar. Auf deiner eigenen Website erscheint sie automatisch.</div>';
      });
    }).catch(() => { vbox.innerHTML = '<div class="notice">Die Verse konnten nicht geladen werden.</div>'; });
  };

  /* ---------- Auswendiglernen ---------- */
  let hz = null; /* aktive Lückentext-Sitzung */

  M.hifz = function (ctx, arg) {
    if (arg) return hifzSura(ctx, parseInt(arg, 10));
    const { view, band, esc } = ctx, Q = q(ctx);
    const suggested = [1, 112, 113, 114, 108, 103, 110, 109, 107, 106, 105, 97, 99, 94, 93, 67, 36, 18];
    const prog = n => { const h = Q.hifz[n] || {}; const ok = Object.values(h).filter(l => l >= 2).length; return ok; };
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#quran" style="text-decoration:none">← Quran</a><span lang="ar" style="letter-spacing:0">الحفظ</span></div>
      <h1 class="display">Auswendig</h1>
      <p class="sub" style="margin-top:10px">Hören, lesen, dann Lücken füllen. Ein Vers gilt als gelernt, wenn du ihn zweimal ohne Fehler ergänzt hast.</p>
      <div class="h2">Gut zum Anfangen</div>
      <div class="sura-list">
        ${suggested.map(n => { const s = info(n), p = prog(n); return `<a href="#hifz-${n}" class="sura-row"><span class="num">${n}</span><span class="names"><span class="lat">${esc(s.latin)}</span><span class="de">${p} von ${s.count} Versen gelernt</span></span><span class="ar" lang="ar">${s.ar}</span></a>`; }).join('')}
      </div>
      <div class="h2">Alle Suren</div>
      <div class="field" style="margin-top:0"><label for="hfind">Sure suchen</label><input id="hfind" placeholder="Name oder Nummer, z. B. Mulk oder 67" autocomplete="off"></div>
      <div class="sura-list" id="hall"></div>
    </div>`;
    const box = document.getElementById('hall');
    const render = f => {
      const term = (f || '').toLowerCase().replace(/[-’']/g, '');
      box.innerHTML = IDX.filter(x => !term || String(x[0]) === term || (x[2] + ' ' + x[3]).toLowerCase().replace(/[-’']/g, '').includes(term)).map(x => {
        const p = prog(x[0]);
        return `<a href="#hifz-${x[0]}" class="sura-row"><span class="num">${x[0]}</span><span class="names"><span class="lat">${esc(x[2])}</span><span class="de">${esc(x[3])} · ${p ? p + ' von ' : ''}${x[5]} Verse${p ? ' gelernt' : ''}</span></span><span class="ar" lang="ar">${x[1]}</span></a>`;
      }).join('') || '<p class="sub">Keine Sure gefunden.</p>';
    };
    render('');
    document.getElementById('hfind').addEventListener('input', e => render(e.target.value.trim()));
  };

  function hifzSura(ctx, n) {
    const { view, esc } = ctx, Q = q(ctx);
    n = Math.min(114, Math.max(1, n || 1));
    const s = info(n);
    Q.hifz[n] = Q.hifz[n] || {};
    const conf = Object.assign({ mode: 'luecke', script: 'ar', level: 0.5, from: 1, to: Math.min(s.count, 7) }, Q.hifzConf && Q.hifzConf[n]);
    Q.hifzConf = Q.hifzConf || {};
    stopAudio();
    view.innerHTML = `
    <div class="sura-head">
      <div class="eyebrow"><a href="#hifz" style="text-decoration:none">← Auswendig</a><span>Sure ${n} · ${s.count} Verse</span></div>
      <div class="sura-ar" lang="ar">${s.ar}</div>
      <h1 class="display" style="font-size:34px;margin-top:4px">${esc(s.latin)}</h1>
    </div>
    <div class="page" style="padding-top:8px">
      <div class="h2" style="margin-top:12px">Übung</div>
      <div class="chips" id="modes">
        <button class="chip" data-mode="lesen">Lesen und hören</button>
        <button class="chip" data-mode="luecke">Lückentext</button>
        <button class="chip" data-mode="buchstabe">Anfangsbuchstaben</button>
      </div>
      <div class="chips" id="scripts">
        <button class="chip" data-script="ar">Arabische Schrift</button>
        <button class="chip" data-script="tr">Lateinische Umschrift</button>
      </div>
      <div id="levels" class="chips"></div>
      ${s.count > 7 ? `<div class="range-row"><div class="field"><label for="hf">Von Vers</label><input id="hf" type="number" inputmode="numeric" min="1" max="${s.count}" value="${conf.from}"></div><div class="field"><label for="ht">Bis Vers</label><input id="ht" type="number" inputmode="numeric" min="1" max="${s.count}" value="${conf.to}"></div></div><div class="error" id="herr"></div>` : ''}
      <div id="hbox" style="margin-top:18px"><p class="sub">Lade …</p></div>
    </div>`;
    const saveConf = () => { Q.hifzConf[n] = conf; ctx.save(); };
    const setModes = () => {
      view.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === conf.mode));
      view.querySelectorAll('[data-script]').forEach(b => b.classList.toggle('on', b.dataset.script === conf.script));
      const lv = document.getElementById('levels');
      lv.innerHTML = conf.mode === 'luecke' ? [[0.25, 'Leicht'], [0.5, 'Mittel'], [0.75, 'Schwer'], [1, 'Alles']].map(([v, t]) => `<button class="chip ${conf.level === v ? 'on' : ''}" data-level="${v}">${t}</button>`).join('') : '';
      lv.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { conf.level = +b.dataset.level; saveConf(); setModes(); run(); });
    };
    view.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { conf.mode = b.dataset.mode; saveConf(); setModes(); run(); });
    view.querySelectorAll('[data-script]').forEach(b => b.onclick = () => { conf.script = b.dataset.script; saveConf(); setModes(); run(); });
    ['hf', 'ht'].forEach(id => { const el = document.getElementById(id); if (!el) return; el.addEventListener('change', () => {
      const f = parseInt(document.getElementById('hf').value, 10), t = parseInt(document.getElementById('ht').value, 10);
      const err = document.getElementById('herr');
      if (!f || !t || f < 1 || t > s.count || f > t) { err.textContent = `Wähle Verse zwischen 1 und ${s.count}, „von“ nicht größer als „bis“.`; return; }
      if (t - f > 19) { err.textContent = 'Höchstens 20 Verse auf einmal – kleine Portionen bleiben besser hängen.'; return; }
      err.textContent = ''; conf.from = f; conf.to = t; saveConf(); run();
    }); });
    setModes();

    let verses = null;
    const run = () => {
      if (!verses) return;
      const box = document.getElementById('hbox');
      const list = verses.slice(conf.from - 1, conf.to).map((v, i) => ({ k: conf.from + i, ar: v[0], tr: v[1] }));
      const lat = conf.script === 'tr';
      if (conf.mode === 'lesen') return lesen(ctx, box, s, list, lat);
      if (conf.mode === 'buchstabe') return buchstabe(box, list, lat);
      return luecke(ctx, box, s, list, conf.level, verses, lat);
    };
    loadSura(n).then(v => { verses = v; run(); }).catch(() => { document.getElementById('hbox').innerHTML = '<div class="notice">Die Verse konnten nicht geladen werden.</div>'; });
  }

  function lesen(ctx, box, s, list, lat) {
    box.innerHTML = `<p class="sub">Tippe ▶, um einen Vers dreimal hintereinander zu hören. Sprich leise mit.</p>` + list.map(v => lat ? `
      <div class="verse-block"><div class="v-lat"><span class="lat-num">${v.k}</span> ${ctx.esc(v.tr)}</div><div class="v-ar v-ar-small" lang="ar">${v.ar}</div>` : `
      <div class="verse-block"><div class="v-ar" lang="ar">${v.ar} <span class="v-num">${v.k.toLocaleString('ar-EG')}</span></div><div class="v-tr">${ctx.esc(v.tr)}</div>
      <div class="v-actions"><span class="v-ref">${s.n}:${v.k}</span><button class="play" data-k="${v.k}" aria-label="Vers ${v.k} dreimal hören">▶ 3×</button></div></div>`).join('');
    box.querySelectorAll('.play').forEach(b => b.onclick = () => {
      stopAudio(); let times = 0; const k = +b.dataset.k;
      const go = () => { audio = new Audio(audioUrl(s.offset + k)); b.classList.add('on'); audio.onended = () => { times++; if (times < 3 && audio) go(); else b.classList.remove('on'); };
        audio.play().catch(() => { b.classList.remove('on'); box.insertAdjacentHTML('afterbegin', '<div class="notice">Audio ist hier nicht verfügbar. Auf deiner eigenen Website funktioniert es.</div>'); }); };
      go();
    });
  }

  function buchstabe(box, list, lat) {
    const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    box.innerHTML = `<p class="sub">Nur der erste Buchstabe jedes Wortes ist zu sehen. Sag den Vers auf und tippe ihn dann an, um nachzusehen.</p>` + list.map(v => {
      if (lat) {
        const hint = v.tr.split(' ').map(w => `<span class="fl fl-lat">${esc(w.slice(0, w[0] === 'ʿ' ? 2 : 1))}</span>`).join(' ');
        return `<button class="verse-block hint-verse" data-full="${encodeURIComponent(v.tr)}"><div class="v-lat hv"><span class="lat-num">${v.k}</span> ${hint}</div><div class="v-ref" style="text-align:left">Antippen zum Aufdecken</div></button>`;
      }
      const hint = v.ar.split(' ').map(w => MARK.test(w) ? w : `<span class="fl">${firstLetter(w)}</span>`).join(' ');
      return `<button class="verse-block hint-verse" data-full="${encodeURIComponent(v.ar)}"><div class="v-ar hv" lang="ar">${hint} <span class="v-num">${v.k.toLocaleString('ar-EG')}</span></div><div class="v-ref" style="text-align:left">Antippen zum Aufdecken</div></button>`;
    }).join('');
    box.querySelectorAll('.hint-verse').forEach(b => b.onclick = () => {
      const ar = b.querySelector('.hv'); const full = decodeURIComponent(b.dataset.full);
      if (!b.dataset.open) { b.dataset.html = ar.innerHTML; ar.textContent = full; b.dataset.open = '1'; }
      else { ar.innerHTML = b.dataset.html; delete b.dataset.open; }
    });
  }
  function firstLetter(w) {
    /* erster Buchstabe inkl. folgender Vokalzeichen */
    const m = w.match(/^[^ً-ٰٟۡ-ۭ]?[ً-ٰٟۡ-ۭ]*/);
    return (m && m[0]) || w[0];
  }

  function luecke(ctx, box, s, list, level, all, lat) {
    const esc = ctx.esc;
    const tokens = []; /* {k, w, blank} */
    list.forEach(v => (lat ? v.tr : v.ar).split(' ').filter(Boolean).forEach(w => tokens.push({ k: v.k, w, mark: !lat && MARK.test(w) })));
    const words = tokens.filter(t => !t.mark);
    const nBlank = Math.max(1, Math.round(words.length * level));
    const chosen = new Set();
    if (level >= 1) words.forEach(t => chosen.add(t));
    else { const pool = words.slice(); while (chosen.size < nBlank && pool.length) chosen.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
    tokens.forEach(t => { t.blank = chosen.has(t); });
    const blanks = tokens.filter(t => t.blank);
    const vocab = Array.from(new Set(all.flatMap(v => (lat ? v[1] : v[0]).split(' ')).filter(w => w && (lat || !MARK.test(w)))));
    const errs = {}; list.forEach(v => { errs[v.k] = 0; });
    hz = { i: 0 };

    const draw = () => {
      const cur = blanks[hz.i];
      let byVerse = '';
      list.forEach(v => {
        const parts = tokens.filter(t => t.k === v.k).map(t => {
          if (!t.blank) return lat ? esc(t.w) : t.w;
          if (t.filled) return `<span class="gap filled">${lat ? esc(t.w) : t.w}</span>`;
          return `<span class="gap ${t === cur ? 'cur' : ''}">&nbsp;</span>`;
        }).join(' ');
        byVerse += lat ? `<div class="verse-block"><div class="v-lat"><span class="lat-num">${v.k}</span> ${parts}</div></div>`
          : `<div class="verse-block"><div class="v-ar" lang="ar">${parts} <span class="v-num">${v.k.toLocaleString('ar-EG')}</span></div></div>`;
      });
      let opts = '';
      if (cur) {
        const wrong = [];
        const pool = vocab.filter(w => w !== cur.w);
        while (wrong.length < 2 && pool.length) wrong.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
        const choice = [cur.w].concat(wrong).sort(() => Math.random() - 0.5);
        opts = `<div class="opt-row">${choice.map(w => lat ? `<button class="opt opt-lat" data-w="${encodeURIComponent(w)}">${esc(w)}</button>` : `<button class="opt" lang="ar" data-w="${encodeURIComponent(w)}">${w}</button>`).join('')}</div>
          <div class="sub" style="text-align:center;margin-top:8px">Lücke ${hz.i + 1} von ${blanks.length}</div>`;
      } else {
        const total = Object.values(errs).reduce((a, b) => a + b, 0);
        list.forEach(v => { const h = ctx.st.quran.hifz[s.n]; h[v.k] = errs[v.k] === 0 ? (h[v.k] || 0) + 1 : 0; });
        ctx.save();
        opts = `<div class="explain" style="text-align:center"><div class="verdict ${total ? 'bad' : 'ok'}">${total ? total + ' Fehler' : 'Fehlerfrei – Ma scha’ Allah'}</div>
          <p>${list.filter(v => ctx.st.quran.hifz[s.n][v.k] >= 2).length} von ${list.length} Versen gelten jetzt als gelernt.</p></div>
          <button class="btn solid block" id="again" style="margin-top:12px">Neue Lücken</button>`;
      }
      box.innerHTML = `<div class="hifz-text">${byVerse}</div>${opts}`;
      box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const w = decodeURIComponent(b.dataset.w);
        if (w === cur.w) { cur.filled = true; hz.i++; ctx.vibrate(8); draw(); }
        else { errs[cur.k]++; b.classList.add('no'); b.disabled = true; ctx.vibrate([30, 30, 30]); }
      });
      const again = document.getElementById('again');
      if (again) again.onclick = () => luecke(ctx, box, s, list, level, all, lat);
      const c = box.querySelector('.gap.cur'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    draw();
  }

  window.QuranApi = { info, loadSura, progress: ctx => { const Q = q(ctx); return { read: Object.keys(Q.read).reduce((a, k) => a + Q.read[k], 0), last: Q.last }; } };
})();

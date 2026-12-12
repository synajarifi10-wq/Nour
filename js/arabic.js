/* Arabisch lernen: Alphabet, Nachzeichnen, Hörquiz, Vokalzeichen, Wörter, Nachsprechen, Rezitieren. */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const A = window.ARABIC;
  const ZWJ = '‍';

  /* ---------- Sprache: Vorlesen und Spracherkennung ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const Speech = {
    say(text, rate) {
      if (!('speechSynthesis' in window)) return false;
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA'; u.rate = rate || 0.75;
        const v = speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang));
        if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    },
    hasVoice() { try { return 'speechSynthesis' in window && speechSynthesis.getVoices().some(x => /^ar/i.test(x.lang)); } catch (e) { return false; } },
    listen(onResult, onError, onEnd) {
      if (!SR) { onError('unsupported'); return null; }
      try {
        const r = new SR();
        r.lang = 'ar-SA'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
        r.onresult = e => onResult(Array.from(e.results[0]).map(a => a.transcript));
        r.onerror = e => onError(e.error || 'error');
        r.onend = () => onEnd && onEnd();
        r.start();
        return r;
      } catch (e) { onError('error'); return null; }
    }
  };
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) {} }

  const micError = code => ({
    'unsupported': 'Dein Browser unterstützt keine Spracherkennung. Am besten klappt es mit Chrome auf Android oder Safari auf dem iPhone.',
    'not-allowed': 'Das Mikrofon ist nicht freigegeben. In dieser Vorschau ist es gesperrt – auf deiner eigenen Website fragt der Browser nach der Erlaubnis.',
    'service-not-allowed': 'Das Mikrofon ist nicht freigegeben. Erlaube es in den Browser-Einstellungen.',
    'no-speech': 'Ich habe nichts gehört. Tippe erneut und sprich deutlich.',
    'network': 'Die Spracherkennung braucht eine Internetverbindung.'
  }[code] || 'Die Spracherkennung hat nicht geklappt. Versuch es noch einmal.');

  /* ---------- Vergleich gesprochen ↔ Zieltext ---------- */
  const norm = s => (s || '')
    .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^ء-ي\s]/g, '').replace(/\s+/g, ' ').trim();
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const sim = (a, b) => { const L = Math.max(a.length, b.length); return L ? 1 - lev(a, b) / L : 1; };
  /* Ergebnis je Zielwort: true/false; plus Gesamtpunktzahl 0..1 */
  function compare(target, alternatives) {
    const tw = target.split(/\s+/).filter(w => norm(w));
    let best = null;
    alternatives.forEach(alt => {
      const hw = norm(alt).split(' ').filter(Boolean);
      let j = 0; const res = [];
      tw.forEach(w => {
        const t = norm(w); let bs = 0, bi = -1;
        for (let k = j; k < Math.min(hw.length, j + 4); k++) {
          const sc = Math.max(sim(t, hw[k]), k + 1 < hw.length ? sim(t, hw[k] + hw[k + 1]) : 0);
          if (sc > bs) { bs = sc; bi = k; }
        }
        const ok = bs >= 0.6; res.push(ok); if (ok) j = bi + 1;
      });
      const score = res.filter(Boolean).length / Math.max(1, res.length);
      if (!best || score > best.score) best = { score, res, heard: alt };
    });
    return Object.assign(best || { score: 0, res: tw.map(() => false), heard: '' }, { words: tw });
  }
  function verdict(score) {
    if (score >= 0.9) return ['ok', 'Sehr gut – ma scha’ Allah'];
    if (score >= 0.6) return ['mid', 'Fast – achte auf die markierten Wörter'];
    return ['bad', 'Noch einmal – hör es dir an und versuch es erneut'];
  }

  /* Mikrofon-Knopf an ein Element binden */
  function micButton(ctx, btn, target, out, onScore) {
    let rec = null;
    btn.onclick = () => {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      out.innerHTML = '';
      btn.classList.add('listening'); btn.dataset.label = btn.textContent; btn.textContent = 'Ich höre zu …';
      rec = Speech.listen(alts => {
        const r = compare(target, alts);
        const [cls, msg] = verdict(r.score);
        out.innerHTML = `<div class="speak-result ${cls}">
          <div class="verdict ${cls === 'bad' ? 'bad' : 'ok'}">${msg}</div>
          <div class="speak-words" lang="ar">${r.words.map((w, i) => `<span class="${r.res[i] ? 'w-ok' : 'w-miss'}">${ctx.esc(w)}</span>`).join(' ')}</div>
          <div class="source">Erkannt: <span lang="ar">${ctx.esc(r.heard || '–')}</span> · ${Math.round(r.score * 100)} %</div></div>`;
        ctx.vibrate(cls === 'ok' ? 20 : [30, 40, 30]);
        onScore && onScore(r.score);
      }, code => { out.innerHTML = `<div class="notice">${micError(code)}</div>`; }, () => {
        rec = null; btn.classList.remove('listening'); btn.textContent = btn.dataset.label || 'Nachsprechen';
      });
      if (!rec) { btn.classList.remove('listening'); btn.textContent = btn.dataset.label; }
    };
  }

  const ar = ctx => { ctx.st.arabic = Object.assign({ traced: {}, heard: {}, words: {}, recite: {} }, ctx.st.arabic || {}); return ctx.st.arabic; };
  const learned = (S, i) => (S.traced[i] || 0) >= 0.65 && (S.heard[i] || 0) >= 1;
  const forms = (l, connects) => connects
    ? [['Allein', l], ['Am Ende', ZWJ + l], ['In der Mitte', ZWJ + l + ZWJ], ['Am Anfang', l + ZWJ]]
    : [['Allein', l], ['Am Ende', ZWJ + l]];

  /* ---------- Übersicht ---------- */
  M.arabisch = function (ctx) {
    const { view, band } = ctx, S = ar(ctx);
    const nl = A.letters.filter((_, i) => learned(S, i)).length;
    const nw = Object.values(S.words).filter(v => v >= 0.9).length;
    const totalW = A.words.reduce((a, g) => a + g.items.length, 0);
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#lernen" style="text-decoration:none">← Lernen</a><span lang="ar" style="letter-spacing:0">اللغة العربية</span></div>
      <h1 class="display">Arabisch</h1>
      <div class="meter" style="margin-top:18px"><div class="meter-top"><span>Buchstaben gelernt</span><span>${nl} von 28</span></div><div class="bar-light"><i style="width:${nl / 28 * 100}%"></i></div></div>
      <div class="meter" style="margin-top:12px"><div class="meter-top"><span>Wörter richtig ausgesprochen</span><span>${nw} von ${totalW}</span></div><div class="bar-light"><i style="width:${nw / totalW * 100}%"></i></div></div>
      <div class="list">
        <a href="#alphabet"><span>1 · Das Alphabet<span class="hint" style="display:block">28 Buchstaben, ihre Formen und Laute</span></span><span class="arrow">→</span></a>
        <a href="#zeichnen-1"><span>2 · Nachzeichnen<span class="hint" style="display:block">Mit dem Finger schreiben, mit Bewertung</span></span><span class="arrow">→</span></a>
        <a href="#hoeren"><span>3 · Hören und erkennen<span class="hint" style="display:block">Welchen Buchstaben hörst du?</span></span><span class="arrow">→</span></a>
        <a href="#vokale"><span>4 · Vokalzeichen<span class="hint" style="display:block">Fatha, Kasra, Damma, Sukun, Schadda</span></span><span class="arrow">→</span></a>
        <a href="#woerter"><span>5 · Wörter nachsprechen<span class="hint" style="display:block">Hören, nachsprechen, Rückmeldung</span></span><span class="arrow">→</span></a>
        <a href="#rezitieren"><span>6 · Quran rezitieren<span class="hint" style="display:block">Vers anhören, selbst rezitieren, Wort für Wort geprüft</span></span><span class="arrow">→</span></a>
      </div>
      <p class="source" style="margin-top:16px">Ein Buchstabe gilt als gelernt, wenn du ihn mindestens zu 65 % sauber nachgezeichnet und einmal beim Hören erkannt hast.</p>
    </div>`;
  };

  /* ---------- Alphabet ---------- */
  M.alphabet = function (ctx) {
    const { view, band, esc } = ctx, S = ar(ctx);
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#arabisch" style="text-decoration:none">← Arabisch</a><span>Von rechts nach links</span></div>
      <h1 class="display">Alphabet</h1>
      <p class="sub" style="margin-top:10px">Tippe einen Buchstaben an, um seine Formen zu sehen, ihn zu hören und nachzuzeichnen.</p>
      <div class="abc">
        ${A.letters.map((l, i) => `<a href="#buchstabe-${i + 1}" class="abc-tile ${learned(S, i) ? 'done' : ''}"><span class="abc-l" lang="ar">${l[0]}</span><span class="abc-n">${esc(l[1])}</span></a>`).join('')}
      </div>
    </div>`;
  };

  M.buchstabe = function (ctx, arg) {
    const { view, esc } = ctx, S = ar(ctx);
    const i = Math.min(28, Math.max(1, parseInt(arg, 10) || 1)) - 1, l = A.letters[i];
    view.innerHTML = `
    <div class="sura-head">
      <div class="eyebrow"><a href="#alphabet" style="text-decoration:none">← Alphabet</a><span>${i + 1} von 28</span></div>
      <div class="big-letter" lang="ar">${l[0]}</div>
      <h1 class="display" style="font-size:36px;margin-top:0">${esc(l[1])} <span style="color:var(--clay);font-size:28px">· ${esc(l[2])}</span></h1>
    </div>
    <div class="page" style="padding-top:12px">
      <p style="font-size:16px;line-height:1.6;margin:8px 0 0">${esc(l[3])}</p>
      <div class="h2">Formen</div>
      <div class="forms">
        ${forms(l[0], l[8]).map(f => `<div class="form"><span lang="ar">${f[1]}</span><small>${f[0]}</small></div>`).join('')}
      </div>
      ${l[8] ? '' : '<p class="source">Dieser Buchstabe verbindet sich nur nach rechts – nach ihm beginnt das Wort neu.</p>'}
      <div class="h2">Beispiel</div>
      <div class="example"><span class="ex-ar" lang="ar">${l[5]}</span><span><b>${esc(l[6])}</b><br><span class="sub">${esc(l[7])}</span></span></div>
      <div class="btn-row">
        <button class="btn solid" id="hear">▶ Anhören</button>
        <a class="btn" href="#zeichnen-${i + 1}" style="text-decoration:none">Nachzeichnen</a>
      </div>
      <button class="btn block" id="mic" style="margin-top:10px">Beispielwort nachsprechen</button>
      <div id="mic-out"></div>
      <div id="tts-note"></div>
      <p class="source" style="margin-top:14px">Nachgezeichnet: ${Math.round((S.traced[i] || 0) * 100)} % · beim Hören erkannt: ${S.heard[i] || 0}-mal</p>
      <div class="sura-nav">
        ${i > 0 ? `<a href="#buchstabe-${i}">← ${esc(A.letters[i - 1][1])}</a>` : '<span></span>'}
        ${i < 27 ? `<a href="#buchstabe-${i + 2}">${esc(A.letters[i + 1][1])} →</a>` : '<span></span>'}
      </div>
    </div>`;
    document.getElementById('hear').onclick = () => {
      const ok = Speech.say(l[4] + '، ' + l[5]);
      if (!ok || !Speech.hasVoice()) document.getElementById('tts-note').innerHTML = '<p class="source">Falls nichts zu hören ist: In den Handy-Einstellungen unter „Sprachausgabe“ eine arabische Stimme installieren.</p>';
    };
    micButton(ctx, document.getElementById('mic'), l[5], document.getElementById('mic-out'), sc => { S.words[l[5]] = Math.max(S.words[l[5]] || 0, sc); ctx.save(); });
  };

  /* ---------- Nachzeichnen ---------- */
  M.zeichnen = function (ctx, arg) {
    const { view, esc } = ctx, S = ar(ctx);
    const i = Math.min(28, Math.max(1, parseInt(arg, 10) || 1)) - 1, l = A.letters[i];
    const fs = forms(l[0], l[8]);
    let fi = 0;
    view.innerHTML = `
    <div class="page">
      <div class="eyebrow"><a href="#buchstabe-${i + 1}" style="text-decoration:none">← ${esc(l[1])}</a><span>Nachzeichnen · ${i + 1} von 28</span></div>
      <h1 class="display" style="font-size:36px">${esc(l[1])} schreiben</h1>
      <div class="chips" id="fchips">${fs.map((f, k) => `<button class="chip ${k === 0 ? 'on' : ''}" data-f="${k}">${f[0]}</button>`).join('')}</div>
      <div class="trace-wrap"><canvas id="guide"></canvas><canvas id="pad" aria-label="Zeichenfläche: fahre den Buchstaben mit dem Finger nach"></canvas></div>
      <p class="sub" style="text-align:center;margin:6px 0 0">Fahre die blasse Form mit dem Finger nach. Arabisch schreibt man von rechts nach links.</p>
      <div class="btn-row">
        <button class="btn" id="clear">Löschen</button>
        <button class="btn solid" id="check">Prüfen</button>
      </div>
      <div id="tres"></div>
      <div class="sura-nav">
        ${i > 0 ? `<a href="#zeichnen-${i}">← ${esc(A.letters[i - 1][1])}</a>` : '<span></span>'}
        ${i < 27 ? `<a href="#zeichnen-${i + 2}">${esc(A.letters[i + 1][1])} →</a>` : '<span></span>'}
      </div>
    </div>`;
    const guide = document.getElementById('guide'), pad = document.getElementById('pad');
    const wrap = guide.parentElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0, brush = 0, strokes = [];
    const font = px => `${px}px "Amiri Local", "Amiri", "Traditional Arabic", serif`;
    function layout() {
      W = Math.round(wrap.clientWidth * dpr);
      [guide, pad].forEach(c => { c.width = W; c.height = W; });
      brush = W * 0.055;
      drawGuide(); redraw();
    }
    function place(c, txt) {
      const g = c.getContext('2d');
      g.font = font(W * 0.6); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      const m = g.measureText(txt);
      const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      return { g, x: (W - w) / 2 + m.actualBoundingBoxLeft, y: (W - h) / 2 + m.actualBoundingBoxAscent };
    }
    function drawGuide() {
      const txt = fs[fi][1];
      const { g, x, y } = place(guide, txt);
      g.clearRect(0, 0, W, W);
      g.strokeStyle = '#E2D7C2'; g.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach(p => { g.beginPath(); g.moveTo(0, W * p); g.lineTo(W, W * p); g.stroke(); });
      g.fillStyle = 'rgba(27,63,160,0.16)';
      g.fillText(txt, x, y);
    }
    function redraw() {
      const g = pad.getContext('2d');
      g.clearRect(0, 0, W, W);
      g.strokeStyle = '#1B3FA0'; g.lineWidth = brush; g.lineCap = 'round'; g.lineJoin = 'round';
      strokes.forEach(s => { g.beginPath(); s.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]); g.stroke(); });
    }
    let cur = null;
    const pos = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); redraw(); });
    pad.addEventListener('pointermove', e => { if (!cur) return; e.preventDefault(); cur.push(pos(e)); redraw(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, () => { cur = null; }));
    document.getElementById('clear').onclick = () => { strokes = []; redraw(); document.getElementById('tres').innerHTML = ''; };
    view.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      fi = +b.dataset.f; view.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b));
      strokes = []; drawGuide(); redraw(); document.getElementById('tres').innerHTML = '';
    });
    document.getElementById('check').onclick = () => {
      const out = document.getElementById('tres');
      if (!strokes.length) { out.innerHTML = '<div class="error" style="text-align:center">Zeichne zuerst den Buchstaben nach.</div>'; return; }
      const txt = fs[fi][1];
      const mk = (dilate) => { const c = document.createElement('canvas'); c.width = W; c.height = W; const p = place(c, txt); p.g.fillStyle = '#000'; p.g.fillText(txt, p.x, p.y); if (dilate) { p.g.strokeStyle = '#000'; p.g.lineWidth = brush * 1.6; p.g.lineJoin = 'round'; p.g.strokeText(txt, p.x, p.y); } return p.g.getImageData(0, 0, W, W).data; };
      const L = mk(false), D = mk(true), U = pad.getContext('2d').getImageData(0, 0, W, W).data;
      let nL = 0, nLU = 0, nU = 0, nUD = 0;
      for (let k = 3; k < L.length; k += 4 * 3) {
        const l1 = L[k] > 100, u1 = U[k] > 100;
        if (l1) { nL++; if (u1) nLU++; }
        if (u1) { nU++; if (D[k] > 100) nUD++; }
      }
      const cover = nL ? nLU / nL : 0, prec = nU ? nUD / nU : 0;
      const score = cover < 0.35 ? Math.min(0.5, cover + prec * 0.2) : Math.min(1, cover / 0.65) * 0.7 + prec * 0.3;
      S.traced[i] = Math.max(S.traced[i] || 0, score); ctx.save();
      const [cls, msg] = score >= 0.85 ? ['ok', 'Sehr schön geschrieben'] : score >= 0.65 ? ['ok', 'Gut gemacht'] : ['bad', cover < 0.45 ? 'Fahre die ganze Form nach' : 'Bleib näher an der Linie'];
      ctx.vibrate(cls === 'ok' ? 20 : [30, 40, 30]);
      out.innerHTML = `<div class="explain" style="text-align:center;margin-top:14px"><div class="verdict ${cls}">${msg} · ${Math.round(score * 100)} %</div>
        <p class="source">Abgedeckt: ${Math.round(cover * 100)} % · auf der Linie: ${Math.round(prec * 100)} %</p></div>`;
    };
    const go = () => { layout(); };
    (document.fonts && document.fonts.load ? document.fonts.load(font(100), l[0]).catch(() => {}) : Promise.resolve()).then(() => setTimeout(go, 30));
  };

  /* ---------- Hören und erkennen ---------- */
  let hq = null;
  M.hoeren = function (ctx) {
    const { view, esc } = ctx, S = ar(ctx);
    if (!hq || hq.n >= 10) hq = { n: 0, right: 0 };
    const voice = Speech.hasVoice();
    const target = Math.floor(Math.random() * 28);
    const opts = [target];
    while (opts.length < 4) { const r = Math.floor(Math.random() * 28); if (!opts.includes(r)) opts.push(r); }
    opts.sort(() => Math.random() - 0.5);
    const l = A.letters[target];
    view.innerHTML = `
    <div class="page">
      <div class="eyebrow"><a href="#arabisch" style="text-decoration:none">← Arabisch</a><span>Hören · ${hq.n + 1} von 10</span></div>
      <h1 class="display" style="font-size:34px">Welchen Buchstaben hörst du?</h1>
      <button class="btn solid block" id="play" style="margin-top:18px;min-height:64px;font-size:17px">▶ Abspielen</button>
      <p class="sub" id="fallback" style="text-align:center">${voice ? '' : `Keine arabische Stimme gefunden? Dann lies den Namen: <b>${esc(l[1])}</b>`}</p>
      <div class="abc" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        ${opts.map(k => `<button class="abc-tile pick" data-k="${k}"><span class="abc-l" lang="ar">${A.letters[k][0]}</span></button>`).join('')}
      </div>
      <div id="hres"></div>
    </div>`;
    const play = () => Speech.say(l[4], 0.7);
    document.getElementById('play').onclick = play;
    setTimeout(play, 300);
    let done = false;
    view.querySelectorAll('.pick').forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const k = +b.dataset.k, ok = k === target;
      if (ok) { hq.right++; S.heard[target] = (S.heard[target] || 0) + 1; ctx.save(); }
      ctx.vibrate(ok ? 15 : [30, 40, 30]);
      view.querySelectorAll('.pick').forEach(x => { if (+x.dataset.k === target) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      hq.n++;
      document.getElementById('hres').innerHTML = `<div class="explain" style="text-align:center;margin-top:14px"><div class="verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Richtig' : 'Das war ' + esc(l[1])}</div><p>${esc(l[1])} · ${esc(l[2])} – ${esc(l[3])}</p></div>
        <button class="btn solid block" id="next" style="margin-top:12px">${hq.n < 10 ? 'Nächster Buchstabe' : 'Ergebnis: ' + hq.right + ' von 10 – neue Runde'}</button>`;
      document.getElementById('next').onclick = () => M.hoeren(ctx);
    });
  };

  /* ---------- Vokalzeichen ---------- */
  M.vokale = function (ctx) {
    const { view, band, esc } = ctx;
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#arabisch" style="text-decoration:none">← Arabisch</a><span lang="ar" style="letter-spacing:0">الحركات</span></div>
      <h1 class="display">Vokalzeichen</h1>
      <p class="sub" style="margin-top:10px">Im Arabischen werden kurze Vokale nicht als Buchstaben geschrieben, sondern als kleine Zeichen über oder unter dem Buchstaben. Im Quran stehen sie immer dabei.</p>
      <div class="vowels">
        ${A.vowels.map((v, k) => `<button class="vowel" data-k="${k}"><span class="v-big" lang="ar">${v[0]}</span><span><b>${esc(v[1])}</b> · ${esc(v[2])}<br><span class="sub">${esc(v[3])}</span></span></button>`).join('')}
      </div>
      <p class="source">Tippe ein Zeichen an, um es zu hören.</p>
      <a class="btn solid block" href="#woerter" style="margin-top:16px;text-decoration:none">Weiter: Wörter nachsprechen</a>
    </div>`;
    view.querySelectorAll('.vowel').forEach(b => b.onclick = () => Speech.say(A.vowels[+b.dataset.k][0], 0.6));
  };

  /* ---------- Wörter ---------- */
  M.woerter = function (ctx) {
    const { view, band, esc } = ctx, S = ar(ctx);
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#arabisch" style="text-decoration:none">← Arabisch</a><span>Hören und nachsprechen</span></div>
      <h1 class="display">Wörter</h1>
      <p class="sub" style="margin-top:10px">Hör dir das Wort an, tippe auf das Mikrofon und sprich es nach. Die Spracherkennung prüft, ob dein Wort verstanden wurde.</p>
      ${A.words.map((g, gi) => `
        <div class="h2">${esc(g.name)}</div>
        <div class="words">
          ${g.items.map((w, wi) => { const best = S.words[w[0]] || 0; return `
            <div class="word ${best >= 0.9 ? 'done' : ''}">
              <div class="word-top"><span class="word-ar" lang="ar">${w[0]}</span><span class="word-de"><b>${esc(w[1])}</b><br>${esc(w[2])}</span></div>
              <div class="word-act"><button class="play" data-say="${gi}-${wi}" aria-label="${esc(w[1])} anhören">▶</button><button class="mark" data-mic="${gi}-${wi}">Nachsprechen</button>${best >= 0.9 ? '<span class="v-ref" style="margin:0 0 0 auto">✓</span>' : ''}</div>
              <div class="mic-out" id="out-${gi}-${wi}"></div>
            </div>`; }).join('')}
        </div>`).join('')}
    </div>`;
    const get = id => { const [a, b] = id.split('-').map(Number); return A.words[a].items[b]; };
    view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => Speech.say(get(b.dataset.say)[0], 0.7));
    view.querySelectorAll('[data-mic]').forEach(b => {
      const w = get(b.dataset.mic);
      micButton(ctx, b, w[0], document.getElementById('out-' + b.dataset.mic), sc => { S.words[w[0]] = Math.max(S.words[w[0]] || 0, sc); ctx.save(); });
    });
  };

  /* ---------- Rezitieren ---------- */
  M.rezitieren = function (ctx, arg) {
    const { view, band, esc } = ctx, S = ar(ctx);
    const info = window.QuranApi.info;
    if (!arg) {
      view.innerHTML = `${band}
      <div class="page">
        <div class="eyebrow"><a href="#arabisch" style="text-decoration:none">← Arabisch</a><span lang="ar" style="letter-spacing:0">التلاوة</span></div>
        <h1 class="display">Rezitieren</h1>
        <p class="sub" style="margin-top:10px">Hör dir einen Vers von Scheich Mishary Alafasy an und rezitiere ihn dann selbst. Die Spracherkennung prüft Wort für Wort, ob alles da ist.</p>
        <div class="notice" style="color:var(--muted);border-color:var(--line)">Ehrlich gesagt: Die Prüfung erkennt Wörter, nicht die Feinheiten des Tajwid (Dehnungen, Aussprache aus der Kehle). Dafür ist ein Lehrer unersetzlich.</div>
        <div class="sura-list">
          ${A.recite.map(n => { const s = info(n); const done = Object.keys(S.recite).filter(k => k.startsWith(n + ':') && S.recite[k] >= 0.9).length; return `<a href="#rezitieren-${n}" class="sura-row"><span class="num">${n}</span><span class="names"><span class="lat">${esc(s.latin)}</span><span class="de">${done} von ${s.count} Versen sicher</span></span><span class="ar" lang="ar">${s.ar}</span></a>`; }).join('')}
        </div>
      </div>`;
      return;
    }
    const [ns, vs] = String(arg).split('-'); const n = parseInt(ns, 10) || 1; let v = parseInt(vs, 10) || 1;
    const s = info(n);
    window.QuranApi.loadSura(n).then(list => {
      v = Math.min(Math.max(1, v), list.length);
      const verse = list[v - 1];
      const key = n + ':' + v, best = S.recite[key] || 0;
      view.innerHTML = `
      <div class="sura-head">
        <div class="eyebrow"><a href="#rezitieren" style="text-decoration:none">← Rezitieren</a><span>${esc(s.latin)} · Vers ${v} von ${s.count}</span></div>
      </div>
      <div class="page">
        <div class="v-ar" lang="ar" style="font-size:32px;text-align:center;direction:rtl">${verse[0]}</div>
        <div class="v-tr" style="text-align:center">${esc(verse[1])}</div>
        <div class="btn-row">
          <button class="btn" id="listen">▶ Anhören</button>
          <button class="btn solid" id="mic">Jetzt rezitieren</button>
        </div>
        <div id="rout"></div>
        <p class="source" style="text-align:center;margin-top:10px">${best ? 'Bestes Ergebnis: ' + Math.round(best * 100) + ' %' : ''}</p>
        <div class="sura-nav">
          ${v > 1 ? `<a href="#rezitieren-${n}-${v - 1}">← Vers ${v - 1}</a>` : '<span></span>'}
          ${v < s.count ? `<a href="#rezitieren-${n}-${v + 1}">Vers ${v + 1} →</a>` : '<a href="#rezitieren">Fertig ✓</a>'}
        </div>
      </div>`;
      let au = null;
      document.getElementById('listen').onclick = () => {
        if (au) { au.pause(); au = null; return; }
        au = new Audio('https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + (s.offset + v) + '.mp3');
        au.onended = () => { au = null; };
        au.play().catch(() => { au = null; document.getElementById('rout').innerHTML = '<div class="notice">Audio ist in dieser Vorschau nicht verfügbar. Auf deiner eigenen Website funktioniert es.</div>'; });
      };
      micButton(ctx, document.getElementById('mic'), verse[0], document.getElementById('rout'), sc => { S.recite[key] = Math.max(S.recite[key] || 0, sc); ctx.save(); });
    }).catch(() => { view.innerHTML = '<div class="page"><div class="notice">Die Verse konnten nicht geladen werden.</div></div>'; });
  };

  window.ArabicApi = { progress: ctx => { const S = ar(ctx); return { letters: A.letters.filter((_, i) => learned(S, i)).length }; }, compare, norm };
})();

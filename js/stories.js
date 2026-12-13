/* Video-Geschichten: Liste und Player mit Vorlese-Stimme. */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const STORIES = window.STORIES, SC = window.StoryScenes;
  const S = ctx => { ctx.st.stories = Object.assign({ seen: {}, voice: true, rate: 0.95 }, ctx.st.stories || {}); return ctx.st.stories; };

  /* ---------- Vorlese-Stimme ---------- */
  const tts = 'speechSynthesis' in window;
  function deVoice() {
    if (!tts) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang));
    return vs.find(v => /google|premium|enhanced|anna|helena|katja|petra/i.test(v.name)) || vs[0] || null;
  }
  if (tts) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => {}); } catch (e) {} }
  const plain = t => t.replace(/ﷺ/g, ' – Friede sei mit ihm – ').replace(/\s+/g, ' ');

  /* Aufgenommene Erzählerstimme (ElevenLabs), falls der Ordner audio/ vorhanden ist */
  let recorded = null, au = null;
  fetch('audio/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(m => { if (m && m.files) recorded = new Set(m.files); }).catch(() => {});

  let player = null; /* { story, i, playing, timer, utter } */
  function stopAll() {
    if (au) { try { au.onended = au.onerror = null; au.pause(); } catch (e) {} au = null; }
    if (!player) return;
    clearTimeout(player.timer);
    player.playing = false;
    if (tts) { try { speechSynthesis.cancel(); } catch (e) {} }
  }

  /* ---------- Liste ---------- */
  M.geschichten = function (ctx) {
    stopAll(); player = null;
    const { view, band, esc } = ctx, st = S(ctx);
    const cats = Array.from(new Set(STORIES.map(s => s.cat)));
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#lernen" style="text-decoration:none">← Lernen</a><span lang="ar" style="letter-spacing:0">القصص</span></div>
      <h1 class="display">Geschichten</h1>
      <p class="sub" style="margin-top:10px">„Wir erzählen dir die schönste der Erzählungen.“ <span class="source">Quran 12:3</span></p>
      ${cats.map(c => `
        <div class="h2">${esc(c)}</div>
        <div class="story-grid">
          ${STORIES.filter(s => s.cat === c).map(s => `
            <a href="#geschichte-${s.id}" class="story-card">
              <div class="story-thumb">${SC.render(s.scenes[0].s)}<span class="story-len">${s.scenes.length} Szenen</span>${st.seen[s.id] ? '<span class="story-seen">✓ gesehen</span>' : ''}</div>
              <div class="story-title">${esc(s.title)}</div>
              <div class="sub" style="font-size:13px">${esc(s.sub)}</div>
            </a>`).join('')}
        </div>`).join('')}
      <p class="source" style="margin-top:18px">Propheten und Gefährten werden nicht bildlich dargestellt. Jede Szene nennt ihre Quelle aus Quran oder Hadith.</p>
    </div>`;
  };

  /* ---------- Player ---------- */
  M.geschichte = function (ctx, arg) {
    stopAll();
    const { view, esc } = ctx, st = S(ctx);
    const story = STORIES.find(s => s.id === arg) || STORIES[0];
    const idx = STORIES.indexOf(story), next = STORIES[idx + 1];
    player = { story, i: 0, playing: false, timer: null };
    view.innerHTML = `
    <div class="story-player">
      <div class="story-bars">${story.scenes.map((_, k) => `<span><i id="sb-${k}"></i></span>`).join('')}</div>
      <div class="story-top"><a href="#geschichten" aria-label="Schließen">✕</a><span>${esc(story.title)}</span><button id="voice" class="story-voice">${st.voice ? 'Stimme an' : 'Stimme aus'}</button></div>
      <div class="story-stage" id="stage"></div>
      <div class="story-cap">
        <p id="cap-t"></p>
        <div id="cap-v"></div>
        <div class="source" id="cap-s"></div>
      </div>
      <div class="story-ctrl">
        <button class="btn" id="prev" aria-label="Vorherige Szene">◀</button>
        <button class="btn solid" id="play">▶ Geschichte starten</button>
        <button class="btn" id="nextb" aria-label="Nächste Szene">▶▶</button>
      </div>
      <div id="tts-note"></div>
    </div>`;
    const stage = document.getElementById('stage'), playBtn = document.getElementById('play');
    if (tts && !deVoice()) setTimeout(() => { if (!deVoice() && st.voice) document.getElementById('tts-note').innerHTML = '<p class="source" style="text-align:center">Keine deutsche Stimme gefunden – die Geschichte läuft trotzdem mit Text weiter. Eine Stimme kannst du in den Handy-Einstellungen unter „Sprachausgabe“ installieren.</p>'; }, 1200);

    function show(k) {
      const sc = story.scenes[k];
      player.i = k;
      stage.innerHTML = SC.render(sc.s);
      document.getElementById('cap-t').textContent = sc.t;
      document.getElementById('cap-v').innerHTML = sc.ar ? `<div class="story-verse" lang="ar">${esc(sc.ar)}</div><div class="source" style="text-align:center">${esc(sc.ref)}</div>` : '';
      document.getElementById('cap-s').textContent = 'Quelle: ' + sc.src;
      story.scenes.forEach((_, j) => { const b = document.getElementById('sb-' + j); b.style.transition = 'none'; b.style.width = j < k ? '100%' : '0%'; });
    }
    function bar(k, ms) { const b = document.getElementById('sb-' + k); if (!b) return; void b.offsetWidth; b.style.transition = `width ${ms}ms linear`; b.style.width = '100%'; }
    function finish() {
      stopAll(); st.seen[story.id] = true; ctx.save();
      stage.innerHTML = SC.render('vers');
      document.getElementById('cap-t').textContent = 'Ende der Geschichte.';
      document.getElementById('cap-v').innerHTML = '';
      document.getElementById('cap-s').textContent = '';
      document.querySelector('.story-ctrl').innerHTML = `<button class="btn" id="again">↺ Nochmal</button>${next ? `<a class="btn solid" href="#geschichte-${next.id}" style="text-decoration:none">Nächste: ${esc(next.title)}</a>` : `<a class="btn solid" href="#geschichten" style="text-decoration:none">Alle Geschichten</a>`}`;
      document.getElementById('again').onclick = () => M.geschichte(ctx, story.id);
    }
    function play(k) {
      if (k >= story.scenes.length) return finish();
      show(k); player.playing = true; playBtn.textContent = '⏸ Pause';
      const sc = story.scenes[k];
      const est = Math.max(4500, sc.t.length * 62 / (st.rate || 1) + 1200);
      const goNext = () => { if (!player || player.story !== story || !player.playing || player.i !== k) return; player.timer = setTimeout(() => play(k + 1), 700); };
      const file = story.id + '-' + (k + 1) + '.mp3';
      if (st.voice && recorded && recorded.has(file)) {
        const a = au = new Audio('audio/' + file);
        let started = false;
        const fallback = () => { if (au !== a) return; au = null; if (!started) speak(); else goNext(); };
        a.onloadedmetadata = () => { if (isFinite(a.duration)) bar(k, a.duration * 1000); };
        a.onended = () => { if (au === a) { au = null; goNext(); } };
        a.onerror = fallback;
        a.play().then(() => { started = true; }).catch(fallback);
        return;
      }
      speak();
      function speak() {
      bar(k, est);
      if (st.voice && tts) {
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(plain(sc.t));
          u.lang = 'de-DE'; u.rate = st.rate || 0.95; const v = deVoice(); if (v) u.voice = v;
          let done = false;
          u.onend = () => { if (done) return; done = true; clearTimeout(player.timer); goNext(); };
          u.onerror = () => { if (done) return; done = true; player.timer = setTimeout(goNext, Math.max(0, est - 1000)); };
          speechSynthesis.speak(u);
          player.timer = setTimeout(() => { if (!done) { done = true; goNext(); } }, est + 6000);
          return;
        } catch (e) {}
      }
      player.timer = setTimeout(goNext, est);
      }
    }
    function pause() { stopAll(); playBtn.textContent = '▶ Weiter'; const b = document.getElementById('sb-' + player.i); if (b) { b.style.transition = 'none'; } }
    playBtn.onclick = () => { if (player.playing) pause(); else play(player.i); };
    document.getElementById('prev').onclick = () => { const was = player.playing; stopAll(); const k = Math.max(0, player.i - 1); if (was) play(k); else show(k); };
    document.getElementById('nextb').onclick = () => { const was = player.playing; stopAll(); const k = player.i + 1; if (k >= story.scenes.length) return finish(); if (was) play(k); else show(k); };
    stage.onclick = e => { const r = stage.getBoundingClientRect(); (e.clientX - r.left < r.width / 3 ? document.getElementById('prev') : document.getElementById('nextb')).click(); };
    document.getElementById('voice').onclick = e => { st.voice = !st.voice; ctx.save(); e.target.textContent = st.voice ? 'Stimme an' : 'Stimme aus'; if (!st.voice && tts) speechSynthesis.cancel(); if (player.playing) { stopAll(); play(player.i); } };
    show(0);
  };

  window.StoryApi = { stop: stopAll, count: STORIES.length, seen: ctx => Object.keys(S(ctx).seen).length };
})();

(function () {
  const D = window.NUR_DATA, P = window.PrayerCalc, S = window.Scenes;
  const view = document.getElementById('view');
  const KEY = 'nur.v1';

  /* ---------- Speicher ---------- */
  const defaults = {
    loc: null, method: 'MWL', asr: 1,
    dhikr: { selected: 'subhanallahi-wabihamdihi', scene: 'fels', target: 100, count: 0, custom: [] },
    stats: {}, total: 0, quiz: {}
  };
  let st;
  try { st = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { st = Object.assign({}, defaults); }
  st.dhikr = Object.assign({}, defaults.dhikr, st.dhikr || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (window.FriendsApi) window.FriendsApi.onSave(); };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayKey = () => new Date().toISOString().slice(0, 10);
  const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  /* ---------- Standort ---------- */
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const fallback = Object.assign({ source: 'fallback' }, D.cities[0]);
  const loc = () => st.loc || fallback;
  let gpsState = 'idle';

  function requestGPS(onDone) {
    if (!navigator.geolocation) { gpsState = 'unsupported'; onDone && onDone(); return; }
    gpsState = 'pending';
    navigator.geolocation.getCurrentPosition(pos => {
      const tzCity = (deviceTz || '').split('/').pop().replace(/_/g, ' ');
      st.loc = { lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4), tz: deviceTz, name: tzCity || 'Dein Standort', source: 'gps' };
      gpsState = 'ok'; save(); onDone && onDone();
    }, () => { gpsState = 'denied'; onDone && onDone(); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 3600000 });
  }

  /* ---------- Zeit-Helfer ---------- */
  const fmtTime = d => d.toLocaleTimeString('de-DE', { timeZone: loc().tz, hour: '2-digit', minute: '2-digit' });
  function hijri() {
    try { return new Intl.DateTimeFormat('de-DE-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: loc().tz }).format(new Date()).replace(/ AH$/, ''); }
    catch (e) { return ''; }
  }
  const weekday = () => new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: loc().tz });
  function times(when) { const l = loc(); return P.compute({ lat: l.lat, lng: l.lng, tz: l.tz, method: st.method, asr: st.asr, when }); }
  function nextPrayer() {
    const now = new Date(), t = times(now);
    for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) if (t[k] > now) return { key: k, at: t[k], t };
    const tm = times(new Date(now.getTime() + 864e5));
    return { key: 'fajr', at: tm.fajr, t, tomorrow: true };
  }
  function until(d) {
    const m = Math.max(0, Math.round((d - new Date()) / 60000));
    if (m < 1) return 'jetzt';
    const h = Math.floor(m / 60), r = m % 60;
    return 'in ' + (h ? h + ' Std ' : '') + (r ? r + ' Min' : '');
  }

  const band = `<svg class="border-band" aria-hidden="true"><defs><pattern id="zb" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#1B3FA0"/><path d="M23 4 L28 18 L42 23 L28 28 L23 42 L18 28 L4 23 L18 18 Z" fill="none" stroke="#C7A15A" stroke-width="1.2"/><path d="M23 12 L34 23 L23 34 L12 23 Z" fill="none" stroke="#B5552B" stroke-width="1.2"/><circle cx="23" cy="23" r="2.5" fill="#C7A15A"/></pattern></defs><rect width="100%" height="46" fill="url(#zb)"/></svg>`;

  let timers = [];
  const every = (fn, ms) => timers.push(setInterval(fn, ms));

  /* ---------- Heute ---------- */
  function heute() {
    const n = nextPrayer(), now = new Date();
    const name = D.prayers.find(p => p.key === n.key).name;
    const dayIdx = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
    const v = D.verses[dayIdx % D.verses.length];
    const l = loc();
    const rows = D.prayers.map(p => {
      const at = n.t[p.key];
      const cls = (!n.tomorrow && p.key === n.key) ? 'next' : (at < now ? 'passed' : '');
      return `<div class="row ${cls}"><span>${p.name}<span class="ar" lang="ar">${p.ar}</span></span><span>${fmtTime(at)}</span></div>`;
    }).join('');
    const todayCount = st.stats[todayKey()] || 0;
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>${esc(weekday())}</span><span>${esc(hijri())}</span></div>
      <h1 class="display">${name}</h1>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:6px;flex-wrap:wrap">
        <span class="time-big">${fmtTime(n.at)}</span><span class="sub" id="countdown">${until(n.at)}${n.tomorrow ? ' · morgen' : ''}</span>
      </div>
      <div class="times">${rows}</div>
      <div style="display:flex;justify-content:space-between;margin-top:14px" class="sub">
        <a href="#qibla" style="text-decoration:none">Qibla ${Math.round(P.qibla(l.lat, l.lng))}° →</a><a href="#mehr" style="text-decoration:none">${esc(l.name)}</a>
      </div>
      ${l.source === 'fallback' ? `<div class="notice">${gpsState === 'pending' ? 'Standort wird ermittelt …' : 'Ohne Standortfreigabe zeige ich Berlin an. Unter „Mehr“ kannst du GPS erlauben oder eine Stadt wählen.'}</div>` : ''}
      <div class="verse">
        <div class="ar" lang="ar">${v.ar}</div>
        <div class="de">„${esc(v.de)}“</div>
        <div class="ref">${esc(v.ref)}</div>
      </div>
      <div class="list">
        <a href="#dhikr"><span>Dhikr</span><span class="hint">heute ${todayCount} <span class="arrow">→</span></span></a>
        ${quranLink()}
        <a href="#wissen"><span>Wissensquiz</span><span class="hint">${window.QuizApi.stats(ctx).safe} / 200 sicher <span class="arrow">→</span></span></a>
        <a href="#geschichten"><span>Video-Geschichten</span><span class="arrow">→</span></a>
        <a href="#hifz"><span>Auswendig lernen</span><span class="arrow">→</span></a>
        <a href="#arabisch"><span>Arabisch lernen</span><span class="hint">${window.ArabicApi.progress(ctx).letters} / 28 <span class="arrow">→</span></span></a>
      </div>
      ${duaOfDay()}
    </div>`;
    every(() => {
      const el = document.getElementById('countdown');
      if (!el) return;
      if (new Date() >= n.at) return route();
      el.textContent = until(n.at) + (n.tomorrow ? ' · morgen' : '');
    }, 20000);
  }

  /* ---------- Qibla ---------- */
  let orientHandler = null, aligned = false;
  function qibla() {
    const l = loc(), q = P.qibla(l.lat, l.lng), km = Math.round(P.distanceKm(l.lat, l.lng));
    const ticks = Array.from({ length: 72 }, (_, i) => {
      const long = i % 6 === 0, a = i * 5;
      return `<line x1="150" y1="${long ? 22 : 26}" x2="150" y2="32" stroke="#1B3FA0" stroke-width="${long ? 1.6 : 0.8}" transform="rotate(${a} 150 150)"/>`;
    }).join('');
    const letters = [['N', 0], ['O', 90], ['S', 180], ['W', 270]].map(([t, a]) =>
      `<text x="150" y="52" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="20" font-weight="600" fill="${t === 'N' ? '#B5552B' : '#1B3FA0'}" transform="rotate(${a} 150 150)">${t}</text>`).join('');
    view.innerHTML = `${band}
    <div class="page" id="qpage">
      <div class="eyebrow"><span>Gebetsrichtung</span><span>${esc(l.name)}</span></div>
      <h1 class="display">Qibla</h1>
      <div class="compass-wrap">
        <svg class="compass" viewBox="0 0 300 300" role="img" aria-label="Kompass, der Pfeil zeigt zur Kaaba">
          <circle cx="150" cy="150" r="138" fill="#FBF7EF" stroke="#1B3FA0" stroke-width="1.5"/>
          <g class="dial" id="dial">
            ${ticks}${letters}
            <g transform="rotate(${q.toFixed(1)} 150 150)">
              <line x1="150" y1="150" x2="150" y2="62" stroke="#B5552B" stroke-width="3" stroke-linecap="round"/>
              <rect x="140" y="60" width="20" height="20" fill="#14181F" transform="rotate(0)"/>
              <rect x="140" y="65" width="20" height="3" fill="#C7A15A"/>
            </g>
          </g>
          <path d="M150 4 L143 18 L157 18 Z" fill="#1B3FA0"/>
          <circle cx="150" cy="150" r="5" fill="#1B3FA0"/>
        </svg>
      </div>
      <div class="qibla-deg">${Math.round(q)}°</div>
      <p class="sub" style="text-align:center;margin:6px 0 0">von Norden im Uhrzeigersinn · ${km.toLocaleString('de-DE')} km bis Mekka</p>
      <p class="sub" id="qstatus" style="text-align:center">Halte das Handy flach. Wenn der rote Zeiger nach oben zum Dreieck zeigt, schaust du Richtung Kaaba.</p>
      <button class="btn solid block" id="qstart" style="margin-top:12px">Kompass starten</button>
      <p class="source" style="margin-top:14px">Ohne Kompass (z. B. am Laptop) gilt die Gradzahl: von Norden aus im Uhrzeigersinn drehen. Ein Kompass im Handy kann durch Metall und Magneten abgelenkt werden – im Zweifel kurz eine Acht in der Luft beschreiben.</p>
    </div>`;
    document.getElementById('qstart').onclick = () => startCompass(q);
  }
  function startCompass(q) {
    const status = document.getElementById('qstatus');
    const onOrient = e => {
      let heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (e.absolute && typeof e.alpha === 'number') heading = 360 - e.alpha;
      else if (typeof e.alpha === 'number' && e.type === 'deviceorientationabsolute') heading = 360 - e.alpha;
      if (heading == null) return;
      const dial = document.getElementById('dial');
      if (!dial) return;
      dial.style.transform = `rotate(${-heading}deg)`;
      const diff = Math.abs(((q - heading + 540) % 360) - 180);
      const page = document.getElementById('qpage');
      const ok = diff < 5;
      page.classList.toggle('aligned', ok);
      if (ok && !aligned) vibrate(40);
      aligned = ok;
      status.textContent = ok ? 'Du schaust Richtung Kaaba.' : `Noch ${Math.round(diff)}° drehen.`;
    };
    stopCompass();
    orientHandler = onOrient;
    const attach = () => {
      if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onOrient);
      else window.addEventListener('deviceorientation', onOrient);
      status.textContent = 'Kompass aktiv – drehe dich langsam.';
      setTimeout(() => { if (status.textContent.startsWith('Kompass aktiv')) status.textContent = 'Dein Gerät liefert keine Kompassdaten. Nutze die Gradzahl oben.'; }, 4000);
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(r => r === 'granted' ? attach() : (status.textContent = 'Kompass wurde nicht erlaubt.')).catch(() => { status.textContent = 'Kompass ist hier nicht verfügbar.'; });
    } else attach();
  }
  function stopCompass() {
    if (!orientHandler) return;
    window.removeEventListener('deviceorientationabsolute', orientHandler);
    window.removeEventListener('deviceorientation', orientHandler);
    orientHandler = null;
  }

  /* ---------- Dhikr ---------- */
  const allDhikr = () => D.dhikr.concat(st.dhikr.custom);
  const currentDhikr = () => allDhikr().find(d => d.id === st.dhikr.selected) || D.dhikr[0];

  function dhikr() {
    const d = currentDhikr(), s = st.dhikr;
    const scene = D.scenes.find(x => x.id === s.scene) || D.scenes[0];
    const targetChips = D.targets.map(t => `<button class="chip ${s.target === t ? 'on' : ''}" data-target="${t}">${t}</button>`).join('');
    const sceneChips = D.scenes.map(x => `<button class="chip ${s.scene === x.id ? 'on' : ''}" data-scene="${x.id}">${x.name}</button>`).join('');
    const list = allDhikr().map(x => `
      <button class="item ${x.id === d.id ? 'on' : ''}" data-pick="${esc(x.id)}">
        <span><span class="t">${esc(x.tr)}</span><br><span class="s">${esc(x.de)}${x.src ? ' · ' + esc(x.src) : ' · eigener Dhikr'}</span></span>
        ${x.ar ? `<span class="ar" lang="ar">${esc(x.ar.length > 28 ? x.ar.slice(0, 26) + '…' : x.ar)}</span>` : ''}
      </button>`).join('');
    view.innerHTML = `
    <section class="dhikr-dark page" style="padding-top:26px">
      <div class="dhikr-head">
        <div class="eyebrow" style="justify-content:center"><span>Dhikr · <span id="cnt-small">${s.count}</span> von ${s.target}</span></div>
        ${d.ar ? `<div class="dhikr-ar" lang="ar">${esc(d.ar)}</div>` : ''}
        <div class="dhikr-tr">${esc(d.tr)}</div>
        <div class="dhikr-de">${esc(d.de)}</div>
      </div>
      <div id="scene-box">${S.render(scene.id)}</div>
      <div class="count"><span id="cnt">${s.count}</span><small> / ${s.target}</small></div>
      <div class="bar"><i id="bar" style="width:${Math.min(100, s.count / s.target * 100)}%"></i></div>
      <div class="celebrate" id="celebrate">${s.count >= s.target ? 'Ma sha Allah – geschafft' : ''}</div>
      <button class="btn light tap" id="tap">${s.count >= s.target ? 'Neu beginnen' : 'Tippen'}</button>
      <div class="dhikr-tools">
        <button class="btn" id="minus">− 1</button>
        <button class="btn" id="reset">Zurücksetzen</button>
      </div>
    </section>
    <div class="page">
      ${d.info ? `<p style="margin:0;font-family:var(--serif);font-size:18px;line-height:1.35">${esc(d.info)}</p><p class="source">Quelle: ${esc(d.src)}</p>` : ''}
      <div class="h2">Szene</div>
      <div class="chips">${sceneChips}</div>
      <p class="source">${esc(scene.text)}</p>
      <div class="h2">Wie oft?</div>
      <div class="chips">${targetChips}
        <input id="own-target" type="number" min="1" max="100000" inputmode="numeric" placeholder="eigene Zahl" aria-label="Eigene Anzahl" style="width:120px;min-height:40px;border:1px solid var(--line);border-radius:20px;padding:0 14px;background:#FBF7EF;color:var(--ink);font-size:14px">
      </div>
      <div class="error" id="target-err"></div>
      <div class="h2">Dhikr auswählen</div>
      <div class="dhikr-list">${list}</div>
      <div class="h2">Eigenen Dhikr erstellen</div>
      <div class="field"><label for="c-tr">Text (Lautschrift oder Deutsch)</label><input id="c-tr" placeholder="z. B. Ya Rahman"></div>
      <div class="field"><label for="c-ar">Arabisch (optional)</label><input id="c-ar" class="ar" lang="ar" placeholder="يَا رَحْمَٰنُ"></div>
      <div class="field"><label for="c-de">Bedeutung (optional)</label><input id="c-de" placeholder="O Allerbarmer"></div>
      <div class="error" id="c-err"></div>
      <button class="btn solid block" id="c-add">Dhikr speichern</button>
      <div class="h2">Dein Gedenken</div>
      <div class="list" style="margin-top:8px">
        <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)"><span>Heute</span><span id="stat-today">${st.stats[todayKey()] || 0}</span></div>
        <div style="display:flex;justify-content:space-between;padding:12px 0"><span>Insgesamt</span><span id="stat-total">${st.total}</span></div>
      </div>
    </div>`;

    const svg = view.querySelector('#scene-box svg');
    S.update(svg, scene.id, s.count, s.target, false);
    const refresh = () => {
      document.getElementById('cnt').textContent = s.count;
      document.getElementById('cnt-small').textContent = s.count;
      document.getElementById('bar').style.width = Math.min(100, s.count / s.target * 100) + '%';
      document.getElementById('stat-today').textContent = st.stats[todayKey()] || 0;
      document.getElementById('stat-total').textContent = st.total;
      const done = s.count >= s.target;
      document.getElementById('tap').textContent = done ? 'Neu beginnen' : 'Tippen';
      document.getElementById('celebrate').textContent = done ? 'Ma sha Allah – geschafft' : '';
    };
    const tap = () => {
      if (s.count >= s.target) { s.count = 0; save(); S.update(svg, scene.id, 0, s.target, false); svg.classList.remove('broken', 'done'); refresh(); return; }
      s.count++; st.total++; st.stats[todayKey()] = (st.stats[todayKey()] || 0) + 1; save();
      const done = s.count >= s.target;
      vibrate(done ? [60, 60, 120] : 12);
      S.update(svg, scene.id, s.count, s.target, true);
      refresh();
    };
    svg.addEventListener('click', tap);
    document.getElementById('tap').onclick = tap;
    document.getElementById('minus').onclick = () => { if (s.count > 0) { s.count--; save(); S.update(svg, scene.id, s.count, s.target, false); refresh(); } };
    document.getElementById('reset').onclick = () => { s.count = 0; save(); dhikr(); };
    view.querySelectorAll('[data-target]').forEach(b => b.onclick = () => { s.target = +b.dataset.target; s.count = Math.min(s.count, s.target); save(); dhikr(); });
    view.querySelectorAll('[data-scene]').forEach(b => b.onclick = () => { s.scene = b.dataset.scene; save(); dhikr(); });
    view.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
      s.selected = b.dataset.pick; s.count = 0;
      const nd = currentDhikr(); if (nd.target) s.target = nd.target;
      save(); dhikr(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    const own = document.getElementById('own-target');
    own.addEventListener('input', () => { document.getElementById('target-err').textContent = ''; });
    own.addEventListener('change', () => {
      const v = parseInt(own.value, 10);
      if (!v || v < 1 || v > 100000) { document.getElementById('target-err').textContent = 'Gib eine Zahl zwischen 1 und 100.000 ein.'; return; }
      s.target = v; s.count = Math.min(s.count, v); save(); dhikr();
    });
    ['c-tr', 'c-ar', 'c-de'].forEach(id => document.getElementById(id).addEventListener('input', () => { document.getElementById('c-err').textContent = ''; }));
    document.getElementById('c-add').onclick = () => {
      const tr = document.getElementById('c-tr').value.trim();
      const ar = document.getElementById('c-ar').value.trim();
      const de = document.getElementById('c-de').value.trim();
      if (!tr && !ar) { document.getElementById('c-err').textContent = 'Gib mindestens einen Text ein.'; return; }
      const id = 'c' + Date.now();
      st.dhikr.custom.push({ id, tr: tr || ar, ar, de: de || '', target: s.target });
      s.selected = id; s.count = 0; save(); dhikr(); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  function duaOfDay() {
    const d = window.DuaApi.ofDay();
    return `<div class="dua-day"><div class="eyebrow"><span>Dua des Tages</span><a href="#duas" style="text-decoration:none">Alle Duas →</a></div>
      <div class="h2" style="margin-top:8px;font-size:22px">${esc(d.title)}</div>
      <div class="dua-ar" lang="ar">${esc(d.ar)}</div>
      <p class="dua-de">${esc(d.de)}</p><div class="source">${esc(d.src)}</div></div>`;
  }
  /* ---------- Lernen ---------- */
  function quranLink() {
    const p = window.QuranApi.progress(ctx);
    if (p.last) { const i = window.QuranApi.info(p.last.s); return `<a href="#sure-${p.last.s}"><span>Quran weiterlesen</span><span class="hint">${esc(i.latin)} ${p.last.v} <span class="arrow">→</span></span></a>`; }
    return `<a href="#quran"><span>Quran lesen</span><span class="arrow">→</span></a>`;
  }
  function lernen() {
    const qs = window.QuizApi.stats(ctx), qp = window.QuranApi.progress(ctx);
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Lernen</span><span lang="ar" style="letter-spacing:0">طلب العلم</span></div>
      <h1 class="display">Lernen</h1>
      <p class="sub" style="margin-top:10px">„Wer einen Weg geht, um Wissen zu suchen, dem erleichtert Allah einen Weg ins Paradies.“ <span class="source">Sahih Muslim 2699</span></p>
      <div class="list">
        <a href="#geschichten"><span>Video-Geschichten<span class="hint" style="display:block">${window.StoryApi.seen(ctx)} von ${window.StoryApi.count} gesehen · Propheten, Sira, Quran</span></span><span class="arrow">→</span></a>
        <a href="#quran"><span>Quran lesen<span class="hint" style="display:block">${qp.read.toLocaleString('de-DE')} von 6.236 Versen gelesen</span></span><span class="arrow">→</span></a>
        <a href="#hifz"><span>Auswendig lernen<span class="hint" style="display:block">Lückentext, Anfangsbuchstaben, Hören</span></span><span class="arrow">→</span></a>
        <a href="#wissen"><span>Wissensquiz<span class="hint" style="display:block">${qs.safe} von ${qs.total} Fragen sicher</span></span><span class="arrow">→</span></a>
        <a href="#arabisch"><span>Arabisch lernen<span class="hint" style="display:block">${window.ArabicApi.progress(ctx).letters} von 28 Buchstaben · Schreiben, Hören, Nachsprechen</span></span><span class="arrow">→</span></a>
        <a href="#rezitieren"><span>Quran rezitieren<span class="hint" style="display:block">Vorsprechen lassen, nachrezitieren, geprüft</span></span><span class="arrow">→</span></a>
        <a href="#duas"><span>Duas<span class="hint" style="display:block">${window.DuaApi.learned(ctx)} von ${window.DuaApi.total} gelernt · mit Erklärung und Quelle</span></span><span class="arrow">→</span></a>
        <a href="#freunde"><span>Freunde<span class="hint" style="display:block">Gemeinsamer Fortschritt und Gebetszeiten weltweit</span></span><span class="arrow">→</span></a>
      </div>
    </div>`;
  }

  /* ---------- Mehr ---------- */
  function mehr() {
    const l = loc();
    const methodOpts = Object.entries(P.METHODS).map(([k, m]) => `<option value="${k}" ${st.method === k ? 'selected' : ''}>${m.name}</option>`).join('');
    const cityOpts = `<option value="">Stadt wählen …</option>` + D.cities.map((c, i) => `<option value="${i}">${c.name}</option>`).join('');
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Einstellungen</span><span>Nur</span></div>
      <h1 class="display">Mehr</h1>
      <div class="h2">Standort</div>
      <p class="sub" style="margin:0">${esc(l.name)} · ${l.lat.toFixed(2)}°, ${l.lng.toFixed(2)}° · ${l.source === 'gps' ? 'per GPS' : l.source === 'city' ? 'gewählte Stadt' : 'Standard'}</p>
      <button class="btn solid block" id="gps" style="margin-top:12px">${gpsState === 'pending' ? 'Wird ermittelt …' : 'Standort per GPS bestimmen'}</button>
      ${gpsState === 'denied' ? '<div class="notice">GPS wurde nicht erlaubt. Du kannst es in den Browser-Einstellungen freigeben oder unten eine Stadt wählen.</div>' : ''}
      <div class="field"><label for="city">Oder Stadt wählen</label><select id="city">${cityOpts}</select></div>
      <div class="h2">Berechnung</div>
      <div class="field"><label for="method">Methode</label><select id="method">${methodOpts}</select></div>
      <div class="field"><label for="asr">Asr</label><select id="asr"><option value="1" ${st.asr === 1 ? 'selected' : ''}>Standard (Schafi‘i, Maliki, Hanbali)</option><option value="2" ${st.asr === 2 ? 'selected' : ''}>Hanafi</option></select></div>
      <p class="source">Tipp: Viele türkische Moscheen in Deutschland nutzen Diyanet. Vergleiche die Zeiten einmal mit deiner Moschee und wähle die passende Methode.</p>
      <div class="h2">Über die Seite</div>
      <p class="sub" style="margin:0">Gebetszeiten und Qibla werden direkt auf deinem Gerät berechnet – ohne Server und ohne dass dein Standort gespeichert oder verschickt wird. Hadith-Nummern folgen der Zählung von sunnah.com. Deutsche Vers-Übertragungen sind sinngemäß.</p>
      <button class="btn block" id="wipe" style="margin-top:20px;border-color:var(--clay);color:var(--clay)">Alle Daten auf diesem Gerät löschen</button>
    </div>`;
    document.getElementById('gps').onclick = () => { requestGPS(() => route()); route(); };
    document.getElementById('city').onchange = e => {
      if (e.target.value === '') return;
      const c = D.cities[+e.target.value]; st.loc = Object.assign({ source: 'city' }, c); save(); route();
    };
    document.getElementById('method').onchange = e => { st.method = e.target.value; save(); };
    document.getElementById('asr').onchange = e => { st.asr = +e.target.value; save(); };
    document.getElementById('wipe').onclick = () => {
      const b = document.getElementById('wipe');
      if (b.dataset.sure) { localStorage.removeItem(KEY); location.hash = '#heute'; location.reload(); }
      else { b.dataset.sure = '1'; b.textContent = 'Wirklich löschen? Nochmal tippen'; }
    };
  }

  /* ---------- Router ---------- */
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = '#' + h; };
  const ctx = { view, st, save, esc, band, vibrate, go };
  const routes = Object.assign({ heute, qibla, dhikr, lernen, mehr }, {});
  const mods = window.NurModules || {};
  const tabOf = { quran: 'lernen', sure: 'lernen', hifz: 'lernen', wissen: 'lernen', quiz: 'lernen', arabisch: 'lernen', alphabet: 'lernen', buchstabe: 'lernen', zeichnen: 'lernen', hoeren: 'lernen', vokale: 'lernen', woerter: 'lernen', rezitieren: 'lernen', duas: 'lernen', geschichten: 'lernen', geschichte: 'lernen', freunde: 'freunde' };
  function route() {
    timers.forEach(clearInterval); timers = [];
    const raw = (location.hash || '#heute').slice(1);
    const m = raw.match(/^([a-z]+)(?:-(.+))?$/) || [];
    const name = m[1] || 'heute', arg = m[2];
    if (name !== 'qibla') stopCompass();
    if (name !== 'geschichte' && window.StoryApi) window.StoryApi.stop();
    if (routes[name]) routes[name](arg);
    else if (mods[name]) mods[name](ctx, arg);
    else heute();
    const tab = routes[name] ? name : (tabOf[name] || 'heute');
    document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

  if (window.FriendsApi) window.FriendsApi.init(ctx);
  if (!st.loc) requestGPS(() => route());
  route();

  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();

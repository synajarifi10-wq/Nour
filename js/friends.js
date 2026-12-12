/* Freunde: Anmeldung, Freundescode, Anfragen, Fortschritt und Gebetszeiten der Freunde (Supabase). */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const C = window.NUR_CONFIG || {};
  const configured = !!(C.supabaseUrl && C.supabaseAnonKey && window.supabase && window.supabase.createClient);
  let sb = null, session = null, me = null, ctxRef = null, pushTimer = null, authMode = 'login';
  if (configured) {
    try { sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } }); }
    catch (e) { sb = null; }
  }

  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const genCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  const dayKey = () => new Date().toISOString().slice(0, 10);
  const fset = ctx => { ctx.st.friends = Object.assign({ share: true }, ctx.st.friends || {}); return ctx.st.friends; };

  const errText = e => {
    const m = (e && (e.message || e.error_description || e)) + '';
    if (/Invalid login/i.test(m)) return 'E-Mail oder Passwort ist falsch.';
    if (/not confirmed/i.test(m)) return 'Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der Mail.';
    if (/already registered|already been registered/i.test(m)) return 'Diese E-Mail ist schon registriert. Melde dich an.';
    if (/Password should be/i.test(m)) return 'Das Passwort muss mindestens 6 Zeichen haben.';
    if (/valid email|invalid format/i.test(m)) return 'Bitte gib eine gültige E-Mail-Adresse ein.';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Keine Verbindung zum Server. Prüfe dein Internet.';
    if (/rate limit/i.test(m)) return 'Zu viele Versuche. Warte kurz und versuch es noch einmal.';
    return 'Das hat nicht geklappt: ' + m;
  };

  async function loadSession() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    session = data.session;
    return session;
  }

  async function ensureProfile(nameHint) {
    const { data, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    if (error) throw error;
    if (data) { me = data; return me; }
    let name = (nameHint || (session.user.user_metadata || {}).name || localStorage.getItem('nur.pendingName') || session.user.email.split('@')[0]).trim().slice(0, 30);
    if (name.length < 2) name = 'Freund';
    for (let k = 0; k < 6; k++) {
      const r = await sb.from('profiles').insert({ id: session.user.id, name, code: genCode() }).select().single();
      if (!r.error) { me = r.data; try { localStorage.removeItem('nur.pendingName'); } catch (e) {} return me; }
      if (r.error.code !== '23505') throw r.error;
    }
    throw new Error('Code konnte nicht erzeugt werden');
  }

  function payload(ctx) {
    const st = ctx.st, f = fset(ctx), l = st.loc;
    const p = {
      dhikr_today: st.stats[dayKey()] || 0, dhikr_day: dayKey(), dhikr_total: st.total || 0,
      quiz_safe: window.QuizApi ? window.QuizApi.stats(ctx).safe : 0,
      quran_read: window.QuranApi ? window.QuranApi.progress(ctx).read : 0,
      letters: window.ArabicApi ? window.ArabicApi.progress(ctx).letters : 0,
      duas: window.DuaApi ? window.DuaApi.learned(ctx) : 0,
      share_location: f.share, updated_at: new Date().toISOString()
    };
    if (f.share && l && l.source !== 'fallback') Object.assign(p, { city: l.name, lat: Math.round(l.lat * 100) / 100, lng: Math.round(l.lng * 100) / 100, tz: l.tz || Intl.DateTimeFormat().resolvedOptions().timeZone });
    else Object.assign(p, { city: null, lat: null, lng: null, tz: null });
    return p;
  }
  async function push() {
    if (!sb || !session || !me || !ctxRef) return;
    try { await sb.from('profiles').update(payload(ctxRef)).eq('id', me.id); } catch (e) {}
  }

  /* ---------- Ansichten ---------- */
  M.freunde = function (ctx) {
    ctxRef = ctx;
    const { view, band } = ctx;
    if (!configured || !sb) return setupInfo(ctx);
    view.innerHTML = `${band}<div class="page"><div class="eyebrow"><span>Freunde</span></div><h1 class="display">Freunde</h1><p class="sub" style="margin-top:14px">Lade …</p></div>`;
    loadSession().then(s => s ? ensureProfile().then(() => main(ctx)) : authForm(ctx))
      .catch(e => { view.querySelector('.page').insertAdjacentHTML('beforeend', `<div class="notice">${ctx.esc(errText(e))}</div>`); });
  };

  function setupInfo(ctx) {
    ctx.view.innerHTML = `${ctx.band}
    <div class="page">
      <div class="eyebrow"><span>Freunde</span><span>Noch nicht eingerichtet</span></div>
      <h1 class="display">Freunde</h1>
      <p style="font-size:16px;line-height:1.6;margin-top:12px">Mit Freunden seht ihr gegenseitig euren Fortschritt, die Gebetszeiten am jeweiligen Ort und wie viel Dhikr ihr gemeinsam gemacht habt.</p>
      <div class="notice">Die Freunde-Funktion braucht einen gemeinsamen Speicher. Dafür muss der Betreiber der Seite einmalig ein kostenloses Supabase-Projekt verbinden (Datei <b>js/config.js</b>).</div>
      <p class="source" style="margin-top:14px">Alle anderen Bereiche funktionieren ohne Anmeldung und speichern nur auf deinem Gerät.</p>
    </div>`;
  }

  function authForm(ctx) {
    const { view, band } = ctx, reg = authMode === 'register';
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Freunde</span><span lang="ar" style="letter-spacing:0">الأصحاب</span></div>
      <h1 class="display">Freunde</h1>
      <p style="font-size:16px;line-height:1.6;margin-top:12px">Seht gegenseitig euren Fortschritt, die Gebetszeiten bei euren Freunden weltweit und euren gemeinsamen Dhikr.</p>
      <div class="chips" style="margin-top:16px">
        <button class="chip ${reg ? '' : 'on'}" data-m="login">Anmelden</button>
        <button class="chip ${reg ? 'on' : ''}" data-m="register">Neues Konto</button>
      </div>
      <form id="auth" novalidate>
        ${reg ? '<div class="field"><label for="a-name">Dein Name (sehen deine Freunde)</label><input id="a-name" autocomplete="nickname" maxlength="30" placeholder="z. B. Yusuf"></div>' : ''}
        <div class="field"><label for="a-mail">E-Mail</label><input id="a-mail" type="email" autocomplete="email" inputmode="email" placeholder="name@beispiel.de"></div>
        <div class="field"><label for="a-pw">Passwort</label><input id="a-pw" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="mindestens 6 Zeichen"></div>
        <div class="error" id="a-err"></div>
        <button class="btn solid block" type="submit" id="a-go">${reg ? 'Konto erstellen' : 'Anmelden'}</button>
      </form>
      <p class="source" style="margin-top:14px">Gespeichert werden nur dein Name, deine Lernstände und – wenn du willst – deine ungefähre Stadt für die Gebetszeiten. Deine Daten sehen nur Menschen, die du als Freund annimmst.</p>
    </div>`;
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { authMode = b.dataset.m; authForm(ctx); });
    const err = document.getElementById('a-err');
    view.querySelectorAll('#auth input').forEach(i => i.addEventListener('input', () => { err.textContent = ''; }));
    document.getElementById('auth').addEventListener('submit', async e => {
      e.preventDefault();
      const mail = document.getElementById('a-mail').value.trim(), pw = document.getElementById('a-pw').value;
      const nameEl = document.getElementById('a-name'), name = nameEl ? nameEl.value.trim() : '';
      if (reg && name.length < 2) { err.textContent = 'Gib einen Namen mit mindestens 2 Zeichen ein.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { err.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein.'; return; }
      if (pw.length < 6) { err.textContent = 'Das Passwort muss mindestens 6 Zeichen haben.'; return; }
      const go = document.getElementById('a-go'); go.disabled = true; go.textContent = 'Einen Moment …';
      try {
        if (reg) {
          try { localStorage.setItem('nur.pendingName', name); } catch (x) {}
          const { data, error } = await sb.auth.signUp({ email: mail, password: pw, options: { data: { name } } });
          if (error) throw error;
          if (!data.session) {
            view.querySelector('.page').innerHTML = `<div class="eyebrow"><span>Freunde</span></div><h1 class="display">Fast geschafft</h1>
              <p style="font-size:16px;line-height:1.6;margin-top:12px">Wir haben dir eine E-Mail an <b>${ctx.esc(mail)}</b> geschickt. Tippe auf den Link darin und melde dich danach hier an.</p>
              <button class="btn solid block" id="to-login" style="margin-top:16px">Zur Anmeldung</button>`;
            document.getElementById('to-login').onclick = () => { authMode = 'login'; authForm(ctx); };
            return;
          }
          session = data.session; await ensureProfile(name);
        } else {
          const { data, error } = await sb.auth.signInWithPassword({ email: mail, password: pw });
          if (error) throw error;
          session = data.session; await ensureProfile();
        }
        await push(); main(ctx);
      } catch (x) { err.textContent = errText(x); go.disabled = false; go.textContent = reg ? 'Konto erstellen' : 'Anmelden'; }
    });
  }

  function friendTimes(p, ctx) {
    if (p.lat == null || p.lng == null || !p.tz) return null;
    try {
      const now = new Date();
      const t = window.PrayerCalc.compute({ lat: p.lat, lng: p.lng, tz: p.tz, method: ctx.st.method, asr: ctx.st.asr, when: now });
      let next = null;
      for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) if (t[k] > now) { next = { k, at: t[k] }; break; }
      if (!next) { const tm = window.PrayerCalc.compute({ lat: p.lat, lng: p.lng, tz: p.tz, method: ctx.st.method, asr: ctx.st.asr, when: new Date(now.getTime() + 864e5) }); next = { k: 'fajr', at: tm.fajr }; }
      const fmt = d => d.toLocaleTimeString('de-DE', { timeZone: p.tz, hour: '2-digit', minute: '2-digit' });
      return { t, next, fmt, local: fmt(now), qibla: Math.round(window.PrayerCalc.qibla(p.lat, p.lng)) };
    } catch (e) { return null; }
  }

  async function main(ctx) {
    const { view, band, esc } = ctx, f = fset(ctx);
    let rows = [], profs = [];
    try {
      const fr = await sb.from('friendships').select('*');
      if (fr.error) throw fr.error;
      rows = fr.data || [];
      const ids = Array.from(new Set(rows.map(r => r.requester === me.id ? r.addressee : r.requester)));
      if (ids.length) { const pr = await sb.from('profiles').select('*').in('id', ids); if (pr.error) throw pr.error; profs = pr.data || []; }
    } catch (e) { view.innerHTML = `${band}<div class="page"><h1 class="display">Freunde</h1><div class="notice">${esc(errText(e))}</div><button class="btn block" id="retry" style="margin-top:12px">Erneut versuchen</button></div>`; document.getElementById('retry').onclick = () => M.freunde(ctx); return; }
    const byId = Object.fromEntries(profs.map(p => [p.id, p]));
    const other = r => byId[r.requester === me.id ? r.addressee : r.requester];
    const friends = rows.filter(r => r.status === 'accepted').map(r => ({ r, p: other(r) })).filter(x => x.p);
    const incoming = rows.filter(r => r.status === 'pending' && r.addressee === me.id).map(r => ({ r, p: other(r) })).filter(x => x.p);
    const outgoing = rows.filter(r => r.status === 'pending' && r.requester === me.id).map(r => ({ r, p: other(r) })).filter(x => x.p);
    const today = dayKey();
    const myToday = ctx.st.stats[today] || 0;
    const together = myToday + friends.reduce((a, x) => a + (x.p.dhikr_day === today ? x.p.dhikr_today : 0), 0);
    const P = window.NUR_DATA.prayers;

    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><span>Freunde</span><button class="linkbtn" id="refresh" style="font-size:11px;letter-spacing:.1em">AKTUALISIEREN</button></div>
      <h1 class="display">Freunde</h1>
      <div class="together">
        <div class="eyebrow"><span>Gemeinsam heute</span><span>${friends.length + 1} Personen</span></div>
        <div class="together-n">${together.toLocaleString('de-DE')}</div>
        <div class="sub">Dhikr von dir und deinen Freunden</div>
      </div>
      <div class="mycode">
        <div><div class="sub">Dein Freundescode</div><div class="code">${esc(me.code)}</div><div class="sub">Angemeldet als ${esc(me.name)}</div></div>
        <button class="btn" id="share">Teilen</button>
      </div>
      <form id="addf" class="add-row" novalidate>
        <div class="field" style="margin:0;flex:1"><label for="fcode">Freund hinzufügen</label><input id="fcode" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="Code, z. B. K7MP2Q" style="text-transform:uppercase;letter-spacing:.15em"></div>
        <button class="btn solid" type="submit" style="align-self:flex-end">Senden</button>
      </form>
      <div class="error" id="f-err"></div>
      ${incoming.length ? `<div class="h2">Anfragen</div>${incoming.map(x => `
        <div class="req"><span><b>${esc(x.p.name)}</b> möchte dein Freund sein</span><span class="req-act"><button class="mark on" data-acc="${x.r.id}">Annehmen</button><button class="mark" data-del="${x.r.id}">Ablehnen</button></span></div>`).join('')}` : ''}
      <div class="h2">Deine Freunde</div>
      ${friends.length ? friends.map(({ r, p }) => {
        const ft = friendTimes(p, ctx);
        const dToday = p.dhikr_day === today ? p.dhikr_today : 0;
        const nextName = ft ? P.find(x => x.key === ft.next.k).name : '';
        return `<article class="friend">
          <div class="friend-top"><div class="avatar" aria-hidden="true">${esc(p.name.slice(0, 1).toUpperCase())}</div>
            <div style="flex:1;min-width:0"><div class="friend-name">${esc(p.name)}</div><div class="sub">${p.city ? esc(p.city) + (ft ? ' · dort ' + ft.local + ' Uhr' : '') : 'Standort nicht geteilt'}</div></div></div>
          ${ft ? `<div class="friend-next"><span>Nächstes Gebet dort</span><b>${nextName} ${ft.fmt(ft.next.at)}</b></div>` : ''}
          <div class="friend-stats">
            <span><b>${dToday}</b> Dhikr heute</span><span><b>${(p.dhikr_total || 0).toLocaleString('de-DE')}</b> gesamt</span>
            <span><b>${p.quiz_safe}</b>/200 Quiz</span><span><b>${(p.quran_read || 0).toLocaleString('de-DE')}</b> Verse</span>
            <span><b>${p.letters}</b>/28 Buchstaben</span><span><b>${p.duas}</b> Duas</span>
          </div>
          ${ft ? `<details class="dua-more"><summary>Alle Gebetszeiten in ${esc(p.city)} · Qibla ${ft.qibla}°</summary>
            <div class="times" style="margin-top:6px">${P.map(x => `<div class="row ${x.key === ft.next.k ? 'next' : ''}"><span>${x.name}</span><span>${ft.fmt(ft.t[x.key])}</span></div>`).join('')}</div></details>` : ''}
          <button class="linkbtn" data-del="${r.id}" data-name="${esc(p.name)}" style="font-size:13px;margin-top:6px">Freundschaft beenden</button>
        </article>`; }).join('') : '<p class="sub">Noch keine Freunde. Teile deinen Code oder gib den Code eines Freundes ein.</p>'}
      ${outgoing.length ? `<div class="h2" style="font-size:20px">Gesendete Anfragen</div>${outgoing.map(x => `<div class="req"><span>${esc(x.p.name)} · wartet</span><button class="mark" data-del="${x.r.id}">Zurückziehen</button></div>`).join('')}` : ''}
      <div class="h2">Einstellungen</div>
      <label class="toggle"><input type="checkbox" id="share-loc" ${f.share ? 'checked' : ''}><span>Meine Stadt mit Freunden teilen (für ihre Ansicht deiner Gebetszeiten, auf etwa 1 km gerundet)</span></label>
      <button class="btn block" id="logout" style="margin-top:16px">Abmelden</button>
      <button class="btn block" id="delete" style="margin-top:10px;border-color:var(--clay);color:var(--clay)">Profil und Freundschaften löschen</button>
    </div>`;

    document.getElementById('refresh').onclick = () => { push().then(() => main(ctx)); };
    document.getElementById('share').onclick = async () => {
      const text = `Werde mein Freund auf Nur – mein Code: ${me.code}\n${location.origin + location.pathname}#freunde`;
      try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { return; }
      try { await navigator.clipboard.writeText(text); document.getElementById('share').textContent = 'Kopiert ✓'; } catch (e) { document.getElementById('f-err').textContent = 'Dein Code: ' + me.code; }
    };
    const ferr = document.getElementById('f-err');
    document.getElementById('fcode').addEventListener('input', () => { ferr.textContent = ''; });
    document.getElementById('addf').addEventListener('submit', async e => {
      e.preventDefault();
      const code = document.getElementById('fcode').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(code)) { ferr.textContent = 'Ein Code hat genau 6 Zeichen.'; return; }
      if (code === me.code) { ferr.textContent = 'Das ist dein eigener Code.'; return; }
      try {
        const { data, error } = await sb.rpc('find_by_code', { c: code });
        if (error) throw error;
        if (!data || !data.length) { ferr.textContent = 'Zu diesem Code gibt es niemanden. Prüfe die Schreibweise.'; return; }
        const other = data[0];
        const existing = rows.find(r => (r.requester === other.id || r.addressee === other.id));
        if (existing) {
          if (existing.status === 'pending' && existing.addressee === me.id) { await sb.from('friendships').update({ status: 'accepted' }).eq('id', existing.id); return main(ctx); }
          ferr.textContent = existing.status === 'accepted' ? `${other.name} ist schon dein Freund.` : `Anfrage an ${other.name} wurde schon gesendet.`; return;
        }
        const ins = await sb.from('friendships').insert({ requester: me.id, addressee: other.id });
        if (ins.error) throw ins.error;
        ctx.vibrate(20); main(ctx);
      } catch (x) { ferr.textContent = errText(x); }
    });
    view.querySelectorAll('[data-acc]').forEach(b => b.onclick = async () => { await sb.from('friendships').update({ status: 'accepted' }).eq('id', b.dataset.acc); ctx.vibrate(20); main(ctx); });
    view.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (b.dataset.name && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Wirklich beenden? Nochmal tippen'; return; }
      await sb.from('friendships').delete().eq('id', b.dataset.del); main(ctx);
    });
    document.getElementById('share-loc').onchange = e => { f.share = e.target.checked; ctx.save(); push(); };
    document.getElementById('logout').onclick = async () => { await sb.auth.signOut(); session = null; me = null; authMode = 'login'; M.freunde(ctx); };
    document.getElementById('delete').onclick = async () => {
      const b = document.getElementById('delete');
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Wirklich alles löschen? Nochmal tippen'; return; }
      await sb.from('profiles').delete().eq('id', me.id);
      await sb.auth.signOut(); session = null; me = null; M.freunde(ctx);
    };
  }

  window.FriendsApi = {
    init(ctx) {
      ctxRef = ctx;
      if (!sb) return;
      loadSession().then(s => s ? ensureProfile().then(push) : null).catch(() => {});
    },
    onSave() {
      if (!sb || !session) return;
      clearTimeout(pushTimer); pushTimer = setTimeout(push, 4000);
    },
    configured
  };
})();

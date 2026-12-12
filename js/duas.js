/* Duas mit Erklärung, Quelle, Favoriten und „gelernt“ */
(function () {
  const M = window.NurModules = window.NurModules || {};
  const D = window.DUAS;
  const S = ctx => { ctx.st.duas = Object.assign({ fav: {}, learned: {}, cat: 'alle', showTr: true }, ctx.st.duas || {}); return ctx.st.duas; };

  M.duas = function (ctx, arg) {
    const { view, band, esc } = ctx, st = S(ctx);
    if (arg) st.cat = arg;
    const cats = [{ id: 'alle', name: 'Alle' }, { id: 'fav', name: '★ Favoriten' }].concat(D.cats);
    const list = D.list.filter(d => st.cat === 'alle' || (st.cat === 'fav' ? st.fav[d.id] : d.cat === st.cat));
    const nLearned = D.list.filter(d => st.learned[d.id]).length;
    view.innerHTML = `${band}
    <div class="page">
      <div class="eyebrow"><a href="#lernen" style="text-decoration:none">← Lernen</a><span lang="ar" style="letter-spacing:0">الأدعية</span></div>
      <h1 class="display">Duas</h1>
      <p class="sub" style="margin-top:10px">„Das Bittgebet ist der Gottesdienst.“ <span class="source">Sunan Abi Dawud 1479</span></p>
      <div class="meter" style="margin-top:14px"><div class="meter-top"><span>Auswendig gelernt</span><span>${nLearned} von ${D.list.length}</span></div><div class="bar-light"><i style="width:${nLearned / D.list.length * 100}%"></i></div></div>
      <div class="chips" style="margin-top:16px">${cats.map(c => `<button class="chip ${st.cat === c.id ? 'on' : ''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}</div>
      <div class="chips"><button class="chip ${st.showTr ? 'on' : ''}" id="tr">Umschrift</button></div>
      <div class="dua-list ${st.showTr ? '' : 'hide-tr'}">
        ${list.length ? list.map(d => `
          <article class="dua" id="d-${d.id}">
            <div class="dua-head"><h2>${esc(d.title)}</h2><button class="fav ${st.fav[d.id] ? 'on' : ''}" data-fav="${d.id}" aria-label="Als Favorit markieren">${st.fav[d.id] ? '★' : '☆'}</button></div>
            <div class="dua-ar" lang="ar">${esc(d.ar)}</div>
            <div class="v-tr">${esc(d.tr)}</div>
            <p class="dua-de">${esc(d.de)}</p>
            <details class="dua-more"><summary>Erklärung</summary><p>${esc(d.info)}</p></details>
            <div class="v-actions">
              <span class="v-ref">${esc(d.src)}</span>
              ${d.sura ? `<a class="mark" href="#sure-${d.sura}" style="text-decoration:none;display:inline-flex;align-items:center">Sure ${d.sura}</a>` : ''}
              <button class="mark ${st.learned[d.id] ? 'on' : ''}" data-learn="${d.id}">${st.learned[d.id] ? 'Gelernt ✓' : 'Gelernt?'}</button>
            </div>
          </article>`).join('') : '<p class="sub" style="margin-top:20px">Noch keine Favoriten. Tippe bei einer Dua auf ☆.</p>'}
      </div>
    </div>`;
    view.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; ctx.save(); M.duas(ctx); });
    document.getElementById('tr').onclick = e => { st.showTr = !st.showTr; ctx.save(); e.target.classList.toggle('on', st.showTr); view.querySelector('.dua-list').classList.toggle('hide-tr', !st.showTr); };
    view.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => { const id = b.dataset.fav; st.fav[id] = !st.fav[id]; if (!st.fav[id]) delete st.fav[id]; ctx.save(); b.classList.toggle('on', !!st.fav[id]); b.textContent = st.fav[id] ? '★' : '☆'; ctx.vibrate(10); });
    view.querySelectorAll('[data-learn]').forEach(b => b.onclick = () => { const id = b.dataset.learn; st.learned[id] = !st.learned[id]; if (!st.learned[id]) delete st.learned[id]; ctx.save(); b.classList.toggle('on', !!st.learned[id]); b.textContent = st.learned[id] ? 'Gelernt ✓' : 'Gelernt?'; ctx.vibrate(10); });
  };

  window.DuaApi = {
    ofDay() { const d = Math.floor(Date.now() / 864e5); return D.list[d % D.list.length]; },
    learned: ctx => Object.keys(S(ctx).learned).length, total: D.list.length
  };
})();

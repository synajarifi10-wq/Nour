/* Dhikr-Szenen als Linienzeichnungen. Fortschritt 0..1 steuert die Szene. */
window.Scenes = (function () {
  const C = { line: '#F3ECDF', gold: '#E2C47F', rock: '#6F7590', ground: '#14318A' };

  const ground = `
    <path d="M0 120 Q150 114 300 120 L300 150 L0 150 Z" fill="${C.ground}"/>
    <path d="M0 130 L300 130" stroke="${C.gold}" stroke-width="1.5" stroke-dasharray="10 8"/>`;

  function fels() {
    const cracks = [
      'M204 64 L208 80 L203 92', 'M226 56 L222 70 L232 78', 'M186 82 L196 92 L194 106',
      'M240 72 L236 88 L246 98', 'M212 96 L218 108 L214 120', 'M200 72 L214 84 L230 86'
    ].map((d, i) => `<path class="crack" data-i="${i}" d="${d}" stroke="${C.line}" stroke-width="1.6" fill="none"/>`).join('');
    return `
    <svg class="scene" viewBox="0 0 300 150" role="img" aria-label="Eine Figur schlägt mit einem Hammer gegen einen Felsen, dahinter wartet ein Auto">
      ${ground}
      <g class="car" aria-hidden="true">
        <path d="M14 120 L14 108 Q16 102 24 102 L48 102 L58 110 L66 110 Q70 110 70 114 L70 120 Z" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
        <path d="M27 104 L27 110 L52 110 L46 104 Z" fill="none" stroke="${C.gold}" stroke-width="1.2"/>
        <circle cx="26" cy="121" r="5" fill="#1B3FA0" stroke="${C.gold}" stroke-width="1.6"/>
        <circle cx="58" cy="121" r="5" fill="#1B3FA0" stroke="${C.gold}" stroke-width="1.6"/>
      </g>
      <g class="rock" aria-hidden="true">
        <path class="piece p1" d="M170 120 L176 80 L200 60 L208 90 L195 120 Z" fill="${C.rock}" stroke="${C.line}" stroke-width="1.4" stroke-linejoin="round"/>
        <path class="piece p2" d="M200 60 L230 52 L248 70 L222 88 L208 90 Z" fill="${C.rock}" stroke="${C.line}" stroke-width="1.4" stroke-linejoin="round"/>
        <path class="piece p3" d="M195 120 L208 90 L222 88 L230 120 Z" fill="${C.rock}" stroke="${C.line}" stroke-width="1.4" stroke-linejoin="round"/>
        <path class="piece p4" d="M222 88 L248 70 L256 98 L254 120 L230 120 Z" fill="${C.rock}" stroke="${C.line}" stroke-width="1.4" stroke-linejoin="round"/>
        <g class="piece p1">${cracks}</g>
      </g>
      <circle class="dust" cx="174" cy="92" r="9" fill="none" stroke="${C.gold}" stroke-width="1.4"/>
      <g aria-hidden="true" stroke="${C.line}" stroke-linecap="round" fill="none">
        <circle cx="146" cy="68" r="7" stroke-width="2.2"/>
        <path d="M146 75 L146 100 M146 100 L139 120 M146 100 L154 120" stroke-width="2.6"/>
        <g class="hammer">
          <path d="M146 84 L170 80" stroke-width="2.6"/>
          <path d="M168 72 L172 88" stroke="${C.gold}" stroke-width="6"/>
        </g>
      </g>
    </svg>`;
  }

  function baum() {
    const leaves = [
      [150, 62, 14], [132, 70, 12], [168, 70, 12], [120, 84, 11], [180, 84, 11], [140, 50, 11],
      [160, 50, 11], [150, 40, 10], [128, 98, 9], [172, 98, 9], [112, 70, 9], [188, 70, 9]
    ].map((l, i) => `<circle class="leaf" data-i="${i}" cx="${l[0]}" cy="${l[1]}" r="${l[2]}" fill="#2E5BC9" stroke="${C.line}" stroke-width="1.2"/>`).join('');
    const fruits = [[136, 66], [164, 60], [150, 82], [124, 88], [178, 88], [150, 48]]
      .map(f => `<circle class="fruit" cx="${f[0]}" cy="${f[1]}" r="3.5" fill="${C.gold}"/>`).join('');
    return `
    <svg class="scene" viewBox="0 0 300 150" role="img" aria-label="Ein Baum wächst aus einem Samen und trägt am Ende Früchte">
      ${ground}
      <g class="tree-g">
        <path d="M150 122 L150 90 M150 104 L130 88 M150 98 L172 84 M150 90 L140 66 M150 90 L160 62" stroke="${C.line}" stroke-width="3" stroke-linecap="round" fill="none"/>
        ${leaves}
        ${fruits}
      </g>
      <circle cx="150" cy="123" r="3" fill="${C.gold}"/>
    </svg>`;
  }

  function moschee() {
    const wins = [];
    const xs = [98, 112, 126, 140, 154, 168, 182, 196];
    xs.forEach((x, i) => wins.push(`<path class="win" data-i="${i}" d="M${x} 118 L${x} 106 Q${x + 4} 100 ${x + 8} 106 L${x + 8} 118 Z" fill="${C.gold}"/>`));
    wins.push(`<path class="win" data-i="8" d="M64 66 L64 58 Q67 54 70 58 L70 66 Z" fill="${C.gold}"/>`);
    wins.push(`<path class="win" data-i="9" d="M230 66 L230 58 Q233 54 236 58 L236 66 Z" fill="${C.gold}"/>`);
    const stars = [[30, 24], [90, 14], [210, 18], [270, 30], [250, 8], [40, 50]]
      .map(s => `<circle class="star" cx="${s[0]}" cy="${s[1]}" r="1.6" fill="${C.line}"/>`).join('');
    return `
    <svg class="scene" viewBox="0 0 300 150" role="img" aria-label="Eine Moschee, in der mit jedem Gedenken ein Fenster zu leuchten beginnt">
      ${stars}
      <g class="star"><circle cx="262" cy="34" r="12" fill="${C.gold}"/><circle cx="268" cy="30" r="11" fill="#1B3FA0"/></g>
      ${ground}
      <g stroke="${C.line}" stroke-width="1.6" fill="#1B3FA0" stroke-linejoin="round">
        <path d="M86 120 L86 96 L214 96 L214 120 Z"/>
        <path d="M110 96 Q110 58 150 50 Q190 58 190 96 Z"/>
        <path d="M150 50 L150 38"/>
        <path d="M60 120 L60 52 L67 40 L74 52 L74 120 Z"/>
        <path d="M226 120 L226 52 L233 40 L240 52 L240 120 Z"/>
      </g>
      <path d="M146 36 Q150 30 154 36 Q150 34 146 36 Z" fill="${C.gold}"/>
      ${wins.join('')}
    </svg>`;
  }

  const builders = { fels, baum, moschee };

  function render(id) { return (builders[id] || fels)(); }

  function update(svg, id, count, target, hit) {
    if (!svg) return;
    const p = Math.min(1, count / target);
    const done = count >= target;
    if (id === 'fels') {
      const cracks = svg.querySelectorAll('.crack');
      cracks.forEach((c, i) => c.classList.toggle('on', p >= (i + 1) / (cracks.length + 1)));
      svg.classList.toggle('broken', done);
      if (hit && !done) {
        restart(svg.querySelector('.hammer'), 'hit');
        restart(svg.querySelector('.rock'), 'shake');
        restart(svg.querySelector('.dust'), 'go');
      }
    } else if (id === 'baum') {
      const g = svg.querySelector('.tree-g');
      g.style.transform = `scale(${(0.15 + 0.85 * p) * 1.3})`;
      const leaves = svg.querySelectorAll('.leaf');
      leaves.forEach((l, i) => l.classList.toggle('on', p >= (i + 1) / (leaves.length + 1)));
      svg.classList.toggle('done', done);
    } else {
      const wins = svg.querySelectorAll('.win');
      wins.forEach((w, i) => w.classList.toggle('on', p >= (i + 1) / wins.length));
      svg.classList.toggle('done', done);
    }
  }

  function restart(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  return { render, update };
})();

/* Animierte Szenen für die Video-Geschichten (SVG, 400×300). Keine Darstellung von Propheten oder Gefährten. */
window.StoryScenes = (function () {
  const C = { night: '#0D1F5C', night2: '#14318A', blue: '#1B3FA0', dusk: '#2B4FB8', gold: '#E2C47F', gold2: '#C7A15A', cream: '#F3ECDF', sand: '#D9B98A', sand2: '#C49A62', sand3: '#A97C48', clay: '#B5552B', sea: '#1F4FA8', sea2: '#163C86', rock: '#5B5F78', rock2: '#454A63', green: '#4E8A62', leaf: '#6FAE7A', fire: '#E8803A', fire2: '#F2B544', dark: '#060C26' };
  let uid = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const sky = (col, h = 300) => `<rect width="400" height="${h}" fill="${col}"/>`;
  const stars = (n, maxY = 170) => Array.from({ length: n }, () => `<circle class="st-tw" style="animation-delay:${rnd(0, 3).toFixed(2)}s" cx="${rnd(5, 395).toFixed(0)}" cy="${rnd(5, maxY).toFixed(0)}" r="${rnd(0.6, 1.8).toFixed(1)}" fill="${C.cream}"/>`).join('');
  const moon = (x = 320, y = 60, bg = C.night) => `<g class="st-glow"><circle cx="${x}" cy="${y}" r="20" fill="${C.gold}"/><circle cx="${x + 8}" cy="${y - 5}" r="18" fill="${bg}"/></g>`;
  const sun = (x, y, r = 34, col = C.gold) => `<circle class="st-glow" cx="${x}" cy="${y}" r="${r + 14}" fill="${col}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
  const dunes = (a = C.sand, b = C.sand2, c = C.sand3, y = 200) => `<path d="M0 ${y} Q100 ${y - 40} 200 ${y - 5} T400 ${y - 15} V300 H0Z" fill="${a}"/><path d="M0 ${y + 40} Q120 ${y + 5} 230 ${y + 35} T400 ${y + 25} V300 H0Z" fill="${b}"/><path d="M0 ${y + 75} Q150 ${y + 55} 400 ${y + 80} V300 H0Z" fill="${c}"/>`;
  const mountains = (col = C.rock2, col2 = C.rock, y = 210) => `<path d="M0 ${y} L70 ${y - 80} L130 ${y - 30} L200 ${y - 120} L270 ${y - 40} L330 ${y - 90} L400 ${y - 20} V300 H0Z" fill="${col2}"/><path d="M0 ${y + 30} L90 ${y - 20} L170 ${y + 20} L260 ${y - 30} L400 ${y + 25} V300 H0Z" fill="${col}"/>`;
  const sea = (y = 200, a = C.sea, b = C.sea2) => `<rect y="${y}" width="400" height="${300 - y}" fill="${a}"/>
    <g class="st-wave"><path d="M-80 ${y + 18} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="${C.cream}" stroke-opacity=".35" stroke-width="2"/></g>
    <g class="st-wave slow"><path d="M-80 ${y + 50} q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="${C.cream}" stroke-opacity=".25" stroke-width="2"/></g>
    <rect y="${y + 70}" width="400" height="${300 - y - 70}" fill="${b}"/>`;
  const city = (lit, y = 230, base = C.night2) => {
    const xs = [10, 52, 88, 130, 175, 215, 258, 300, 345];
    return xs.map((x, i) => { const h = [70, 95, 60, 110, 80, 120, 75, 100, 65][i], w = [38, 32, 40, 42, 36, 40, 38, 40, 50][i];
      const wins = Array.from({ length: Math.floor(h / 26) }, (_, k) => `<rect class="${lit ? 'st-glow' : ''}" style="animation-delay:${(i * .3 + k * .5) % 3}s" x="${x + w / 2 - 4}" y="${y - h + 14 + k * 24}" width="8" height="10" rx="4" fill="${lit ? C.gold : '#2A3F7E'}"/>`).join('');
      return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${base}" stroke="${C.cream}" stroke-opacity=".25"/>${i === 5 ? `<path d="M${x} ${y - h} Q${x + w / 2} ${y - h - 34} ${x + w} ${y - h}Z" fill="${base}" stroke="${C.cream}" stroke-opacity=".25"/>` : ''}${wins}`; }).join('') + `<rect y="${y}" width="400" height="${300 - y}" fill="${C.sand3}"/>`;
  };
  const cave = (fill = C.rock, inner = C.dark) => `<path d="M40 300 L80 150 Q200 40 320 150 L360 300Z" fill="${fill}"/><path d="M150 300 Q150 190 200 180 Q250 190 250 300Z" fill="${inner}"/>`;
  const kaaba = (x = 160, y = 170, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="80" height="80" fill="#111"/><rect y="18" width="80" height="9" fill="${C.gold}"/><path d="M0 0 L12 -8 L92 -8 L80 0Z" fill="#222"/><path d="M80 0 L92 -8 L92 72 L80 80Z" fill="#1a1a1a"/></g>`;
  const flames = (cx, by, w = 160, h = 150) => Array.from({ length: 7 }, (_, i) => { const x = cx - w / 2 + i * w / 6, hh = h * (0.55 + Math.sin(i * 1.7) * 0.25 + 0.25);
    return `<path class="st-flick" style="animation-delay:${(i * .13).toFixed(2)}s" d="M${x - 22} ${by} Q${x - 18} ${by - hh * .5} ${x} ${by - hh} Q${x + 18} ${by - hh * .5} ${x + 22} ${by}Z" fill="${i % 2 ? C.fire : C.fire2}" opacity=".92"/>`; }).join('');
  const birds = n => Array.from({ length: n }, (_, i) => `<g class="st-fly" style="animation-delay:${(-i * 1.1).toFixed(1)}s;animation-duration:${(7 + (i % 3)).toFixed(0)}s"><path transform="translate(0 ${30 + (i * 23) % 110})" d="M0 0 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="${C.dark}" stroke-width="2.4" stroke-linecap="round"/></g>`).join('');
  const octa = (cx, cy, r, col) => { const p = []; for (let k = 0; k < 16; k++) { const a = Math.PI * k / 8, rr = k % 2 ? r * .62 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1)); } return `<path d="M${p.join(' L')}Z" fill="none" stroke="${col}" stroke-width="2"/>`; };
  const ship = (x, y) => `<g class="st-sway" style="transform-origin:${x + 60}px ${y + 30}px"><path d="M${x} ${y} L${x + 120} ${y} L${x + 100} ${y + 28} L${x + 18} ${y + 28}Z" fill="${C.sand3}" stroke="${C.cream}" stroke-width="1.5"/><path d="M${x + 60} ${y} V${y - 80}" stroke="${C.cream}" stroke-width="3"/><path d="M${x + 62} ${y - 76} Q${x + 110} ${y - 45} ${x + 62} ${y - 10}Z" fill="${C.cream}"/></g>`;
  const rain = () => Array.from({ length: 30 }, (_, i) => `<line class="st-drop fast" style="animation-delay:${(i * .07).toFixed(2)}s" x1="${(i * 13.7) % 400}" y1="${-20 + (i * 17) % 60}" x2="${(i * 13.7) % 400 - 6}" y2="${(i * 17) % 60}" stroke="${C.cream}" stroke-opacity=".5" stroke-width="1.5"/>`).join('');
  const whale = (x, y, s = 1) => `<g class="st-float"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q30 -10 120 5 Q170 12 190 30 L220 8 L215 45 L230 70 L190 52 Q160 85 80 80 Q10 75 0 40Z" fill="#2A3D7A" stroke="${C.cream}" stroke-opacity=".5" stroke-width="1.5"/><circle cx="40" cy="35" r="4" fill="${C.cream}"/><path d="M15 55 Q50 62 90 58" stroke="${C.cream}" stroke-opacity=".4" fill="none"/></g></g>`;
  const pillars = (broken) => [60, 130, 200, 270, 340].map((x, i) => { const big = i === 2; const h = big ? 120 : 85;
    if (broken && !big) return `<g class="st-rise"><rect x="${x - 14}" y="${225}" width="28" height="18" fill="${C.sand2}" transform="rotate(${i * 17 - 20} ${x} 235)"/><rect x="${x + 6}" y="${232}" width="18" height="12" fill="${C.sand3}" transform="rotate(${i * 31} ${x} 238)"/></g>`;
    return `<rect x="${x - 14}" y="${245 - h}" width="28" height="${h}" fill="${C.sand2}"/><rect x="${x - 18}" y="${245 - h - 8}" width="36" height="10" fill="${C.sand3}"/>`; }).join('');
  const flowers = () => Array.from({ length: 14 }, (_, i) => { const x = 20 + i * 27, y = 250 + (i % 3) * 12; return `<g class="st-grow" style="animation-delay:${(i * .12).toFixed(2)}s;transform-origin:${x}px ${y + 30}px"><path d="M${x} ${y + 30} V${y}" stroke="${C.green}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="${i % 2 ? C.gold : C.cream}"/><circle cx="${x}" cy="${y}" r="2.5" fill="${C.clay}"/></g>`; }).join('');
  const rays = (cx, cy, col = C.gold, n = 14) => `<g class="st-spin" style="transform-origin:${cx}px ${cy}px">${Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy} L${cx + 260 * Math.cos(i * 2 * Math.PI / n - .08)} ${cy + 260 * Math.sin(i * 2 * Math.PI / n - .08)} L${cx + 260 * Math.cos(i * 2 * Math.PI / n + .08)} ${cy + 260 * Math.sin(i * 2 * Math.PI / n + .08)}Z" fill="${col}" opacity=".18"/>`).join('')}</g>`;
  const house = (x, y, lit = true) => `<rect x="${x}" y="${y}" width="110" height="70" fill="${C.sand3}"/><rect x="${x - 6}" y="${y - 8}" width="122" height="10" fill="${C.sand2}"/><rect x="${x + 44}" y="${y + 28}" width="22" height="42" rx="11" fill="${C.dark}"/><rect class="${lit ? 'st-glow' : ''}" x="${x + 12}" y="${y + 18}" width="18" height="20" rx="9" fill="${lit ? C.gold : C.dark}"/><rect class="${lit ? 'st-glow' : ''}" x="${x + 80}" y="${y + 18}" width="18" height="20" rx="9" fill="${lit ? C.gold : C.dark}"/>`;
  const mosque = (x, y) => `<rect x="${x}" y="${y}" width="160" height="60" fill="${C.cream}"/><path d="M${x + 40} ${y} Q${x + 40} ${y - 55} ${x + 80} ${y - 62} Q${x + 120} ${y - 55} ${x + 120} ${y}Z" fill="${C.leaf}"/><rect x="${x - 20}" y="${y - 70}" width="14" height="130" fill="${C.cream}"/><path d="M${x - 22} ${y - 70} L${x - 13} ${y - 88} L${x - 4} ${y - 70}Z" fill="${C.leaf}"/>${[20, 60, 100, 140].map(d => `<rect x="${x + d - 6}" y="${y + 22}" width="12" height="22" rx="6" fill="${C.sand3}"/>`).join('')}`;
  const elephant = (x, y, s = 1) => `<g class="st-walk"><g transform="translate(${x} ${y}) scale(${s})"><path d="M10 60 Q0 10 60 5 Q110 0 130 30 Q150 35 150 60 Q148 95 140 120 L150 150 L138 150 L128 125 L126 150 L112 150 L110 105 L50 105 L48 150 L34 150 L32 110 L22 150 L8 150 L16 100 Q8 85 10 60Z" fill="#3B3F57"/><path d="M140 55 Q170 70 165 110 Q160 135 172 142" fill="none" stroke="#3B3F57" stroke-width="14" stroke-linecap="round"/><circle cx="128" cy="38" r="3.5" fill="${C.cream}"/><path d="M98 22 Q80 50 108 72" fill="none" stroke="#2C2F44" stroke-width="3"/></g></g>`;
  const stones = n => Array.from({ length: n }, (_, i) => `<circle class="st-drop" style="animation-delay:${(i * .23).toFixed(2)}s" cx="${40 + (i * 37) % 330}" cy="${70 + (i * 11) % 30}" r="3" fill="${C.clay}"/>`).join('');
  const stalks = () => Array.from({ length: 40 }, (_, i) => { const x = 5 + i * 10; return `<path class="st-sway slow" style="transform-origin:${x}px 300px;animation-delay:${(i * .1).toFixed(1)}s" d="M${x} 300 Q${x + 4} 250 ${x - 2} ${215 + (i * 7) % 30}" stroke="${C.sand3}" stroke-width="2" fill="none"/>`; }).join('');
  const footprints = () => Array.from({ length: 8 }, (_, i) => `<ellipse class="st-rise" style="animation-delay:${(i * .35).toFixed(2)}s" cx="${70 + i * 36}" cy="${282 - i * 10 + (i % 2) * 6}" rx="5" ry="8" fill="${C.sand3}" transform="rotate(-60 ${70 + i * 36} ${282 - i * 10})"/>`).join('');
  const dog = (x, y) => `<path d="M${x} ${y} q4 -14 18 -12 q10 -10 18 -2 l8 -6 l2 10 q6 4 2 10 h-20 q-4 6 -26 4 z" fill="#2A2F45"/>`;

  const S = {
    'stadt': () => sky(C.dusk) + sun(80, 90, 26, C.gold) + city(false, 240, C.night2),
    'stadt-nacht': () => sky(C.night) + stars(40) + moon() + city(false, 240, '#0B1A4D'),
    'stadt-licht': () => sky(C.dusk) + stars(15, 80) + sun(200, 250, 50, C.gold) + city(true, 240, C.night2),
    'sturm': () => sky('#202B52') + `<path class="st-glow" d="M260 0 L240 60 L262 60 L236 130" stroke="${C.gold}" stroke-width="3" fill="none"/>` + rain() + sea(190, '#22356E', '#182752') + ship(120, 175),
    'wal': () => sky(C.sea2) + `<g opacity=".35">${Array.from({ length: 10 }, (_, i) => `<circle class="st-float" style="animation-delay:${i * .4}s" cx="${30 + i * 37}" cy="${60 + (i * 47) % 160}" r="${2 + i % 4}" fill="none" stroke="${C.cream}"/>`).join('')}</g>` + whale(70, 110, 1.15) + `<rect y="270" width="400" height="30" fill="#0F2A63"/>`,
    'dunkel': () => sky(C.dark) + `<circle class="st-glow" cx="200" cy="150" r="70" fill="${C.gold}" opacity=".12"/><circle class="st-glow" cx="200" cy="150" r="30" fill="${C.gold}" opacity=".25"/>` + octa(200, 150, 34, C.gold) + stars(14, 290),
    'strand': () => sky('#F0D7A4') + sun(320, 80, 30, '#F5E3B5') + sea(170, '#5C86C9', '#4A72B4') + `<path d="M0 220 Q200 190 400 225 V300 H0Z" fill="${C.sand}"/>` + `<g class="st-grow" style="transform-origin:150px 250px"><path d="M150 250 Q160 200 200 190 Q240 180 250 200" stroke="${C.green}" stroke-width="4" fill="none"/><ellipse cx="190" cy="185" rx="34" ry="14" fill="${C.leaf}"/><ellipse cx="235" cy="196" rx="26" ry="11" fill="${C.green}"/><circle cx="214" cy="212" r="10" fill="${C.gold2}"/></g>`,
    'sterne': () => sky(C.night) + stars(80, 250) + moon(300, 70) + `<path d="M0 250 Q200 230 400 255 V300 H0Z" fill="#081647"/>` + `<circle class="st-glow" cx="90" cy="70" r="3.5" fill="${C.gold}"/>`,
    'tempel': () => sky(C.sand) + sun(330, 60, 22, C.cream) + `<rect y="245" width="400" height="55" fill="${C.sand3}"/>` + pillars(false),
    'tempel-bruch': () => sky(C.sand) + `<rect y="245" width="400" height="55" fill="${C.sand3}"/>` + pillars(true),
    'feuer': () => sky('#2A1408') + `<circle class="st-glow" cx="200" cy="230" r="150" fill="${C.fire}" opacity=".18"/>` + flames(200, 280, 300, 210) + `<rect y="278" width="400" height="22" fill="#3A1C0C"/>`,
    'feuer-kuehl': () => sky('#20365F') + `<circle class="st-glow" cx="200" cy="200" r="110" fill="#8FC7E8" opacity=".2"/>` + `<g opacity=".45">${flames(200, 280, 300, 160)}</g>` + `<g class="st-glow">${octa(200, 170, 50, C.cream)}</g>` + `<rect y="278" width="400" height="22" fill="#1A2C4E"/>`,
    'garten': () => sky('#CFE3D6') + sun(320, 70, 28, C.gold) + `<path d="M0 230 Q200 200 400 235 V300 H0Z" fill="${C.leaf}"/>` + flowers(),
    'wueste-nacht': () => sky(C.night) + stars(70, 200) + moon(80, 60) + dunes('#2B3F7A', '#22346A', '#1A2A58', 210),
    'heer': () => sky('#F0C98A') + sun(200, 180, 40, '#F7DFA8') + `<g class="st-walk">${Array.from({ length: 18 }, (_, i) => `<path d="M${10 + i * 22} 205 v-22 M${8 + i * 22} 186 l8 -10" stroke="#5A3A20" stroke-width="2.5"/>`).join('')}<path d="M0 200 Q200 170 400 200 V215 H0Z" fill="#B48A55" opacity=".7"/></g>` + dunes(C.sand, C.sand2, C.sand3, 215),
    'meer': () => sky('#9FB8E0') + sea(150, C.sea, C.sea2) + `<path d="M0 255 Q200 235 400 260 V300 H0Z" fill="${C.sand}"/>` + `<path d="M330 160 L340 140 L350 160" fill="none"/>`,
    'meer-teilung': () => sky('#9FB8E0') + `<rect y="150" width="400" height="150" fill="${C.sand}"/>` + `<g class="st-split-l"><path d="M-10 150 H150 Q138 220 155 300 H-10Z" fill="${C.sea}"/><path d="M148 160 Q136 230 152 300" stroke="${C.cream}" stroke-opacity=".5" stroke-width="3" fill="none"/></g><g class="st-split-r"><path d="M410 150 H250 Q262 220 245 300 H410Z" fill="${C.sea}"/><path d="M252 160 Q264 230 248 300" stroke="${C.cream}" stroke-opacity=".5" stroke-width="3" fill="none"/></g>` + `<path class="st-glow" d="M200 140 V40" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>`,
    'weg': () => sky('#B9CBEA') + `<path d="M0 150 H140 Q120 220 150 300 H0Z" fill="${C.sea}"/><path d="M400 150 H260 Q280 220 250 300 H400Z" fill="${C.sea}"/><path d="M140 150 H260 Q280 220 250 300 H150 Q120 220 140 150Z" fill="${C.sand}"/>` + footprints(),
    'sonne-meer': () => sky('#F3D29A') + sun(200, 175, 42, '#F8E6BE') + sea(190, '#3E6CB9', '#2C579E'),
    'mekka-nacht': () => sky(C.night) + stars(70, 160) + moon(320, 60) + mountains('#0A1640', '#14245C', 230) + `<circle class="st-glow" cx="200" cy="112" r="4" fill="${C.gold}"/>`,
    'hoehle': () => sky(C.night) + stars(50, 120) + cave(C.rock2, C.dark) + `<circle class="st-glow" cx="200" cy="250" r="22" fill="${C.gold}" opacity=".35"/>`,
    'licht': () => sky(C.night2) + rays(200, 150) + `<circle class="st-glow" cx="200" cy="150" r="46" fill="${C.gold}" opacity=".5"/>` + octa(200, 150, 62, C.cream),
    'heimweg': () => sky(C.night) + stars(40, 150) + mountains('#0A1640', '#14245C', 220) + `<path d="M40 300 Q160 240 230 245 T380 220" stroke="${C.sand3}" stroke-width="6" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>`,
    'haus': () => sky(C.night) + stars(40, 120) + moon(80, 60) + `<rect y="250" width="400" height="50" fill="#0B1A4D"/>` + house(145, 180, true),
    'mekka': () => sky(C.sand) + sun(330, 70, 26, C.cream) + mountains(C.sand3, C.sand2, 235) + kaaba(160, 175, 1),
    'hoehle-thawr': () => sky(C.night) + stars(60, 130) + moon(330, 50) + cave('#3A3F59', C.dark),
    'hoehle-fuesse': () => sky(C.night) + stars(30, 110) + cave('#3A3F59', C.dark) + `<g class="st-rise">${[90, 120, 290, 315].map((x, i) => `<ellipse cx="${x}" cy="${285 - (i % 2) * 8}" rx="6" ry="10" fill="${C.sand3}"/>`).join('')}</g>` + `<circle class="st-glow" cx="200" cy="260" r="18" fill="${C.gold}" opacity=".3"/>`,
    'vers-dunkel': () => sky(C.dark) + stars(60, 290) + `<g class="st-glow">${octa(200, 150, 60, C.gold)}${octa(200, 150, 36, C.gold2)}</g>`,
    'wueste': () => sky('#F3D7A0') + sun(320, 70, 30, '#FBE9C0') + dunes() + footprints(),
    'medina': () => sky('#CFE0F0') + sun(70, 70, 26, C.gold) + `<rect y="240" width="400" height="60" fill="${C.sand}"/>` + mosque(170, 180) + [40, 95, 350].map((x, i) => `<g class="st-sway slow" style="transform-origin:${x}px 245px"><path d="M${x} 245 V${185 - i % 2 * 14}" stroke="#7A5A30" stroke-width="5"/><path d="M${x} ${185 - i % 2 * 14} q-26 6 -34 22 M${x} ${185 - i % 2 * 14} q26 6 34 22 M${x} ${185 - i % 2 * 14} q-12 -18 -32 -16 M${x} ${185 - i % 2 * 14} q12 -18 32 -16" stroke="${C.green}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join(''),
    'hoehle-sonne': () => sky('#E9D7B4') + `<g class="st-arc">${sun(60, 80, 22, C.gold)}</g>` + cave(C.rock, '#1D2033') + dog(176, 292),
    'zeit': () => sky(C.night) + `<g class="st-spin" style="transform-origin:200px 150px;animation-duration:20s">${stars(90, 300)}</g>` + `<g class="st-glow">${[0, 1, 2, 3, 4].map(i => `<circle cx="${80 + i * 60}" cy="250" r="12" fill="${C.gold}"/><circle cx="${80 + i * 60 + (i - 2) * 6}" cy="250" r="12" fill="${C.night}"/>`).join('')}</g>`,
    'kaaba': () => sky(C.sand) + sun(80, 70, 24, C.cream) + mountains(C.sand3, C.sand2, 240) + kaaba(160, 180, 1),
    'kaaba-nacht': () => sky(C.night) + stars(60, 150) + moon(320, 60) + mountains('#0A1640', '#14245C', 240) + kaaba(160, 180, 1),
    'elefant': () => sky('#F0C98A') + sun(320, 80, 30, '#F7DFA8') + dunes(C.sand, C.sand2, C.sand3, 220) + elephant(110, 110, 1),
    'voegel': () => sky('#F0C98A') + birds(9) + stones(12) + dunes(C.sand, C.sand2, C.sand3, 230),
    'halme': () => sky('#E7D3A8') + sun(320, 70, 26, '#F5E6C2') + `<rect y="260" width="400" height="40" fill="${C.sand3}"/>` + stalks(),
    'vers': () => sky(C.night2) + `<g class="st-spin" style="transform-origin:200px 150px;animation-duration:90s">${octa(200, 150, 120, C.gold2)}</g>` + `<g class="st-glow">${octa(200, 150, 70, C.gold)}</g>` + stars(30, 290)
  };

  function render(key) {
    uid++;
    const body = (S[key] || S.vers)();
    return `<svg class="story-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  }
  return { render, keys: Object.keys(S) };
})();

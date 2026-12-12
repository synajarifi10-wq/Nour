/* Gebetszeiten- und Qibla-Berechnung, komplett lokal (kein Server).
   Astronomische Formeln nach PrayTimes.org (Hamid Zarrabi-Zadeh). */
window.PrayerCalc = (function () {
  const d2r = d => d * Math.PI / 180, r2d = r => r * 180 / Math.PI;
  const sin = d => Math.sin(d2r(d)), cos = d => Math.cos(d2r(d)), tan = d => Math.tan(d2r(d));
  const asin = x => r2d(Math.asin(x)), acos = x => r2d(Math.acos(x));
  const atan2 = (y, x) => r2d(Math.atan2(y, x)), acot = x => r2d(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  const METHODS = {
    MWL:    { name: 'Muslim World League', fajr: 18, isha: 17 },
    Turkey: { name: 'Diyanet (Türkei)', fajr: 18, isha: 17, offsets: { sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7 } },
    Makkah: { name: 'Umm al-Qura (Mekka)', fajr: 18.5, ishaMin: 90 },
    Egypt:  { name: 'Ägyptische Behörde', fajr: 19.5, isha: 17.5 },
    ISNA:   { name: 'ISNA (Nordamerika)', fajr: 15, isha: 15 }
  };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  /* Datum und UTC-Versatz (Stunden) eines Zeitpunkts in einer Zeitzone */
  function zoneInfo(tz, when) {
    const date = when || new Date();
    if (!tz) {
      return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), offset: -date.getTimezoneOffset() / 60 };
    }
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    const p = {}; f.formatToParts(date).forEach(x => { p[x.type] = +x.value; });
    const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const offset = Math.round((asUTC - date.getTime()) / 900000) / 4;
    return { y: p.year, m: p.month, d: p.day, offset };
  }

  function compute(opts) {
    const { lat, lng, tz, method = 'MWL', asr = 1, when } = opts;
    const M = METHODS[method] || METHODS.MWL;
    const z = zoneInfo(tz, when);
    const jDate = julian(z.y, z.m, z.d) - lng / (15 * 24);

    const midDay = t => fix(12 - sunPos(jDate + t).eqt, 24);
    const sunAngleTime = (angle, t, ccw) => {
      const decl = sunPos(jDate + t).decl;
      const x = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
      if (x > 1 || x < -1) return NaN;
      const T = acos(x) / 15;
      return midDay(t) + (ccw ? -T : T);
    };
    const asrTime = (factor, t) => {
      const decl = sunPos(jDate + t).decl;
      return sunAngleTime(-acot(factor + tan(Math.abs(lat - decl))), t);
    };

    const h = {
      fajr: sunAngleTime(M.fajr, 5 / 24, true),
      sunrise: sunAngleTime(0.833, 6 / 24, true),
      dhuhr: midDay(12 / 24),
      asr: asrTime(asr, 13 / 24),
      sunset: sunAngleTime(0.833, 18 / 24),
      isha: M.isha ? sunAngleTime(M.isha, 18 / 24) : NaN
    };
    const shift = z.offset - lng / 15;
    Object.keys(h).forEach(k => { h[k] += shift; });

    /* Hohe Breitengrade (z. B. Deutschland im Sommer): Winkel-Methode */
    const night = fix(h.sunrise - h.sunset, 24);
    const fajrPortion = M.fajr / 60 * night;
    if (isNaN(h.fajr) || fix(h.sunrise - h.fajr, 24) > fajrPortion) h.fajr = h.sunrise - fajrPortion;
    if (M.ishaMin) {
      h.isha = h.sunset + M.ishaMin / 60;
    } else {
      const ishaPortion = M.isha / 60 * night;
      if (isNaN(h.isha) || fix(h.isha - h.sunset, 24) > ishaPortion) h.isha = h.sunset + ishaPortion;
    }
    h.maghrib = h.sunset;
    const off = M.offsets || {};
    Object.keys(off).forEach(k => { if (k in h) h[k] += off[k] / 60; });

    const base = Date.UTC(z.y, z.m - 1, z.d);
    const out = {};
    ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(k => {
      out[k] = new Date(base + (h[k] - z.offset) * 3600000 + 30000); /* auf Minute runden */
    });
    return out;
  }

  const KAABA = { lat: 21.4225, lng: 39.8262 };
  function qibla(lat, lng) {
    const dLng = KAABA.lng - lng;
    return fix(atan2(sin(dLng), cos(lat) * tan(KAABA.lat) - sin(lat) * cos(dLng)), 360);
  }
  function distanceKm(lat, lng) {
    const dLat = KAABA.lat - lat, dLng = KAABA.lng - lng;
    const a = Math.pow(sin(dLat / 2), 2) + cos(lat) * cos(KAABA.lat) * Math.pow(sin(dLng / 2), 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  return { compute, qibla, distanceKm, zoneInfo, METHODS };
})();

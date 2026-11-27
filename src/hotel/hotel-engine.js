/* Index Case, Case 02: The Hotel. Dataset construction for a Legionnaires' disease case-control study.
   Adds IC.buildHotel to the shared engine (engine.js must load first). Pure functions, no DOM.
   Everything here is fictional: the hotel, the conference, the people and every count. */
(function (IC) {
  'use strict';
  const FIRST = ['Dana','Marcus','Linda','Robert','Patricia','James','Susan','Michael','Karen','David','Nancy','Richard','Carol','Thomas','Sharon','Charles','Deborah','Gary','Brenda','Steven','Pamela','Kenneth','Janet','Ronald','Cynthia','Anthony','Teresa','Kevin','Gloria','Brian','Ruth','Jeffrey','Joyce','Larry','Diane','Scott','Alice','Frank','Julie','Raymond','Heather','Gregory','Martha','Dennis','Ann','Walter','Kathryn','Peter','Christine','Harold','Theresa','Douglas','Beverly','Henry','Denise','Carl','Marilyn','Arthur','Amber','Roger','Danielle','Joe','Rose','Juan','Brittany','Jack','Diana','Albert','Natalie','Jonathan','Sophia','Justin','Alexis','Terry','Lori','Gerald','Kayla','Keith','Jane','Samuel','Olivia','Willie','Andrea','Ralph','Megan','Lawrence','Leah','Nicholas','Victoria','Roy','Joan','Benjamin','Evelyn','Bruce','Judith','Brandon','Grace','Adam','Rachel','Harry','Carolyn','Fred','Janice','Wayne','Catherine','Billy','Frances','Steve','Ann-Marie','Louis','Kim','Jeremy','Lucia','Aaron','Rosa','Randy','Mei','Howard','Priya','Eugene','Aisha','Carlos','Tamika','Russell','Ngozi','Bobby','Yuki','Victor','Ines','Martin','Fatima','Ernest','Hana','Phillip','Lena','Todd','Rita','Jesse','Maya','Craig','Elena'];
  const LAST = ['Alvarez','Brennan','Castillo','Dawson','Ellison','Fischer','Gutierrez','Holloway','Ibarra','Jensen','Kowalski','Lindqvist','Mendoza','Nakamura','Okonkwo','Pruitt','Quintero','Rasmussen','Sorensen','Tolliver','Underwood','Vasquez','Whitfield','Xu','Yamada','Zielinski','Abernathy','Bautista','Chandler','Delgado','Eastman','Fontaine','Galloway','Hutchins','Iverson','Jaramillo','Kendrick','Lockhart','Moreau','Nyberg','Oyelaran','Pacheco','Redmond','Saldana','Thibodeaux','Ueda','Valdez','Weatherby','Yoder','Zamora','Ashby','Beaumont','Carrington','Dominguez','Ferreira','Grayson','Hargrove','Kapoor','Larkin','Montague','Novak','Ostrowski','Pennington','Rinaldi','Stroud','Trujillo','Vaughn','Wexler'];

  // Calendar: day 1 = Tue Sep 1 (2026 calendar; the game never shows the year). Day 35 = Mon Oct 5.
  const MON = ['Sep', 'Oct', 'Nov'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayLabel(d, withWeekday) {
    const m = d <= 30 ? 0 : d <= 61 ? 1 : 2, dd = m === 0 ? d : m === 1 ? d - 30 : d - 61;
    const wd = WD[(d + 1) % 7]; // Sep 1 is a Tuesday
    return (withWeekday ? wd + ' ' : '') + MON[m] + ' ' + dd;
  }
  // Check-in weeks used for frequency matching at the epidemiology-major level
  function weekOf(checkin) { return checkin <= 12 ? 1 : checkin <= 19 ? 2 : 3; }

  const SYM0 = () => ({ pneumonia: 0, fever: 0, cough: 0, sob: 0, myalgia: 0, headache: 0, diarrhea: 0, confusion: 0 });
  const EXPO = ['spa', 'pool', 'fountain', 'gym', 'restaurant', 'conference'];

  function buildHotel(seedStr) {
    const seed = seedStr || 'hotel-2026';
    const rand = IC.prng(IC.hashSeed(seed));
    const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
    function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    function normal() { let u = 0, v = 0; while (u === 0) u = rand(); while (v === 0) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

    // ---- exposure cells [spa&pool, spa only, pool only, neither] ----
    // Default seed keeps the canonical numbers in the notes. Other seeds draw from bands and keep only
    // draws where the lesson holds: spa OR >= 6; pool crude OR >= 2.5 with a 95% CI above 1;
    // both pool stratum ORs in 0.4 to 1.6; pool MH OR in 0.6 to 1.2.
    let caseCells = [14, 3, 1, 6], ctlCells = [8, 2, 12, 50];
    if (seed !== 'hotel-2026') {
      for (let t = 0; t < 2000; t++) {
        const A = ri(12, 16), B = ri(2, 4), C = ri(0, 2), Dd = 24 - A - B - C;
        const E = ri(6, 10), F = ri(1, 3), G = ri(9, 14), H = 72 - E - F - G;
        if (Dd < 4) continue;
        const spa = IC.oddsRatio({ a: A + B, b: E + F, c: C + Dd, d: G + H }).or;
        const pt = { a: A + C, b: E + G, c: B + Dd, d: F + H }; const pool = IC.oddsRatio(pt);
        const s1 = { a: A, b: E, c: B, d: F }, s0 = { a: C, b: G, c: Dd, d: H };
        const o1 = IC.oddsRatio(s1).or, o0 = IC.oddsRatio(s0).or, mh = IC.mhOR([s1, s0]);
        if (spa >= 6 && pool.or >= 2.5 && pool.lo > 1 && o1 >= 0.4 && o1 <= 1.6 && o0 >= 0.4 && o0 <= 1.6 && mh >= 0.6 && mh <= 1.2) { caseCells = [A, B, C, Dd]; ctlCells = [E, F, G, H]; break; }
      }
    }
    const firsts = shuffle(FIRST.slice()), lasts = shuffle(LAST.slice());
    let nameI = 0;
    function name(p) { p.first = firsts[nameI % firsts.length]; p.last = lasts[(nameI * 7 + 3) % lasts.length]; nameI++; }

    // ---- 24 hotel-linked Legionnaires' cases ----
    // Check-in week mix: 4 in week 1, 14 in conference week, 6 in week 3. Spa users fill week 2 first.
    const cases = [];
    const cellOf = i => { let k = i; for (let c = 0; c < 4; c++) { if (k < caseCells[c]) return c; k -= caseCells[c]; } return 3; };
    for (let i = 0; i < 24; i++) { const c = cellOf(i); cases.push({ spa: c < 2 ? 1 : 0, pool: c === 0 || c === 2 ? 1 : 0 }); }
    // week assignment: spa cases 3/11/rest, non-spa the remainder, so week counts are 4/14/6
    const spaCases = cases.filter(p => p.spa), noSpa = cases.filter(p => !p.spa);
    const wkTarget = { 1: 4, 2: 14, 3: 6 }, wkSpa = { 1: Math.min(3, spaCases.length), 2: 0, 3: 0 };
    wkSpa[2] = Math.min(11, spaCases.length - wkSpa[1]); wkSpa[3] = spaCases.length - wkSpa[1] - wkSpa[2];
    let si = 0, ni = 0;
    [1, 2, 3].forEach(w => {
      for (let k = 0; k < wkSpa[w]; k++) spaCases[si++].week = w;
      for (let k = 0; k < wkTarget[w] - wkSpa[w]; k++) if (noSpa[ni]) noSpa[ni++].week = w;
    });
    cases.forEach(p => { if (!p.week) p.week = 3; });
    const conferenceNights = [14, 15, 16];
    cases.forEach(p => {
      p.kind = 'report'; p.target = 1; p.sym = SYM0();
      if (p.week === 1) { p.checkin = ri(5, 11); p.nights = ri(1, 3); }
      else if (p.week === 2) { p.checkin = ri(13, 15); p.nights = p.checkin === 13 ? 4 : ri(2, 3); }
      else { p.checkin = ri(20, 28); p.nights = ri(1, 3); }
      p.checkout = p.checkin + p.nights;
      const e = p.checkin + Math.floor(rand() * (p.nights + 1));
      let inc = Math.round(Math.exp(Math.log(6) + 0.33 * normal())); inc = Math.max(3, Math.min(11, inc));
      p.onset = Math.min(34, e + inc);
      if (p.onset - p.checkin < 2) p.onset = p.checkin + 3;
      p.conference = p.week === 2 && conferenceNights.some(n => n >= p.checkin && n < p.checkout) ? 1 : 0;
      p.age = Math.round(Math.max(34, Math.min(84, 61 + 11 * normal())));
    });
    // Teaching edge cases among the true cases
    const w1 = cases.filter(p => p.week === 1);
    if (w1[0]) { w1[0].checkin = 6; w1[0].nights = 2; w1[0].checkout = 8; w1[0].onset = 20; }   // 12 days after leaving
    if (w1[1]) { w1[1].checkin = 7; w1[1].nights = 1; w1[1].checkout = 8; w1[1].onset = 21; }   // 13 days after leaving
    const short = cases.find(p => p.week === 2 && p.spa && p.checkin === 15) || cases.find(p => p.week === 2 && p.spa);
    short.nights = 1; short.checkout = short.checkin + 1; short.onset = short.checkin + 2;     // 2 days after arriving
    // Symptoms and labs
    cases.forEach(p => {
      p.sym.pneumonia = 1;
      p.sym.fever = rand() < 0.9 ? 1 : 0; p.sym.cough = rand() < 0.8 ? 1 : 0; p.sym.sob = rand() < 0.55 ? 1 : 0;
      p.sym.myalgia = rand() < 0.45 ? 1 : 0; p.sym.headache = rand() < 0.35 ? 1 : 0; p.sym.diarrhea = rand() < 0.25 ? 1 : 0; p.sym.confusion = rand() < 0.3 ? 1 : 0;
      p.ua = 1; p.cx = null;
    });
    // Two culture-confirmed cases whose urine antigen was negative (both spa users)
    const cxOnly = cases.filter(p => p.spa && p !== short).slice(-2);
    cxOnly.forEach(p => { p.ua = 0; p.cx = 1; });
    // Sputum cultures grew Legionella for three more cases (urine antigen positive too)
    cases.filter(p => p.ua && p.spa && p.week === 2).slice(0, 3).forEach(p => { p.cx = 1; p.isolate = 1; });
    // Three out-of-state conference attendees, hospitalized at home: only in the data if the student asks
    const outstate = cases.filter(p => p.week === 2 && p.spa && p.ua && !p.isolate && p !== short).slice(0, 3);
    outstate.forEach(p => { p.outstate = 1; p.conference = 1; });
    // Null exposures, independent of illness by fixed fractions
    function frac(list, key, f) { shuffle(list.slice()).forEach((p, i, arr) => { p[key] = i < Math.round(f * arr.length) ? 1 : 0; }); }
    frac(cases, 'fountain', 9 / 24); frac(cases, 'gym', 5 / 24); frac(cases, 'restaurant', 13 / 24);
    cases.forEach(p => { p.source = p.outstate ? 'Out of state' : rand() < 0.55 ? 'County General' : 'Lakeshore Medical'; });
    cases.filter(p => p.isolate).forEach(p => { p.source = 'County General'; });

    // ---- other reports: people who were reported but are not hotel-linked Legionnaires' ----
    const others = [];
    function other(o) { const p = Object.assign({ kind: 'report', target: 0, sym: SYM0(), ua: null, cx: null, spa: 0, pool: 0, fountain: 0, gym: 0, restaurant: 0, conference: 0, source: 'County General' }, o); p.checkout = p.checkin + p.nights; others.push(p); return p; }
    // Pontiac fever: flu-like, no pneumonia, urine antigen negative, short incubation, spa users
    [[14, 3, 16], [21, 2, 22], [26, 2, 28]].forEach(([ci, n, on], i) => { const p = other({ checkin: ci, nights: n, onset: on, spa: 1, pool: i !== 1 ? 1 : 0, conference: ci === 14 ? 1 : 0, age: ri(28, 55), source: 'Urgent care', note: 'pontiac' }); Object.assign(p.sym, { fever: 1, myalgia: 1, headache: 1, cough: i === 0 ? 1 : 0 }); p.ua = 0; });
    // Other pneumonia, urine antigen negative, no culture sent
    [[9, 2, 15], [17, 3, 24], [24, 2, 31]].forEach(([ci, n, on], i) => { const p = other({ checkin: ci, nights: n, onset: on, pool: i === 1 ? 1 : 0, fountain: i === 0 ? 1 : 0, restaurant: 1, conference: ci === 17 ? 0 : 0, age: ri(55, 80), note: 'otherpna', source: i === 2 ? 'Lakeshore Medical' : 'County General' }); Object.assign(p.sym, { pneumonia: 1, fever: 1, cough: 1, sob: i !== 1 ? 1 : 0 }); p.ua = 0; });
    // Legionnaires' acquired somewhere else: onset 17 and 20 days after leaving
    [[6, 2, 25], [10, 1, 31]].forEach(([ci, n, on], i) => { const p = other({ checkin: ci, nights: n, onset: on, pool: i, fountain: 1, restaurant: i, age: ri(60, 78), note: 'late', source: 'State surveillance' }); Object.assign(p.sym, { pneumonia: 1, fever: 1, cough: 1, confusion: i }); p.ua = 1; });
    // Legionnaires' that began one day after arriving: exposed before the stay
    { const p = other({ checkin: 22, nights: 3, onset: 23, restaurant: 1, age: ri(64, 80), note: 'early', source: 'Lakeshore Medical' }); Object.assign(p.sym, { pneumonia: 1, fever: 1, cough: 1, sob: 1 }); p.ua = 1; }
    // Flu-like illness, no pneumonia, not tested
    [[15, 2, 19], [27, 1, 30]].forEach(([ci, n, on], i) => { const p = other({ checkin: ci, nights: n, onset: on, pool: 1, gym: i, conference: ci === 15 ? 1 : 0, restaurant: 1, age: ri(25, 50), note: 'flu', source: 'Urgent care' }); Object.assign(p.sym, { fever: 1, cough: 1, myalgia: 1, headache: i }); });

    const reports = shuffle(cases.concat(others));
    reports.forEach(p => { p.sex = rand() < 0.5 ? 'F' : 'M'; name(p); p.week = weekOf(p.checkin); });

    // ---- controls: 72 guests who stayed in September and did not get sick ----
    function makeControls(cells, weekPlan) {
      const out = [];
      cells.forEach((n, c) => { for (let k = 0; k < n; k++) out.push({ spa: c < 2 ? 1 : 0, pool: c === 0 || c === 2 ? 1 : 0 }); });
      shuffle(out);
      if (weekPlan) {
        // weekPlan: { 1: [n, spa], 2: [n, spa], 3: [n, spa] } fixes how many controls (and spa users) fall in each week
        const sp = out.filter(p => p.spa), ns = out.filter(p => !p.spa); let a = 0, b = 0;
        [1, 2, 3].forEach(w => { const [n, s] = weekPlan[w]; for (let k = 0; k < s; k++) if (sp[a]) sp[a++].week = w; for (let k = 0; k < n - s; k++) if (ns[b]) ns[b++].week = w; });
        out.forEach(p => { if (!p.week) p.week = 3; });
      } else { frac(out, 'conference', 21 / 72); out.forEach(p => { p.week = p.conference ? 2 : [1, 2, 3][Math.floor(rand() * 3)]; }); }
      out.forEach(p => {
        p.kind = 'control'; p.target = 0; p.sym = SYM0(); p.ua = null; p.cx = null; p.onset = null; p.source = 'Guest registry';
        if (p.week === 1) { p.checkin = ri(5, 11); p.nights = ri(1, 3); } else if (p.week === 2) { p.checkin = ri(13, 16); p.nights = ri(1, 4); } else { p.checkin = ri(20, 30); p.nights = ri(1, 3); }
        p.checkout = p.checkin + p.nights;
        if (weekPlan) p.conference = p.week === 2 && rand() < 0.7 ? 1 : 0;
        if (p.conference) { p.checkin = ri(13, 14); p.nights = 3; }
        p.age = Math.round(Math.max(22, Math.min(82, 50 + 14 * normal()))); p.sex = rand() < 0.5 ? 'F' : 'M';
      });
      frac(out, 'fountain', 25 / 72); frac(out, 'gym', 16 / 72); frac(out, 'restaurant', 38 / 72);
      out.forEach(p => name(p));
      return out;
    }
    const controls = makeControls(ctlCells, null);
    // Frequency-matched controls (epidemiology major): 12 / 42 / 18 by check-in week, spa users 1 / 20 / 1.
    const matched = makeControls([18, 4, 10, 40], { 1: [12, 1], 2: [42, 20], 3: [18, 1] });

    let id = 0;
    reports.forEach(p => { p.id = ++id; });
    controls.forEach(p => { p.id = 200 + (++id); });
    matched.forEach(p => { p.id = 300 + (++id); });
    reports.concat(controls, matched).forEach(p => { p.anySymptom = Object.values(p.sym).some(Boolean) ? 1 : 0; });
    return { reports, controls, matched, dayLabel, weekOf };
  }

  /* Hotel case definition. def = { required: [...], anyOf: [...], minAnyOf, minAfterArrive, maxAfterLeave }
     Criteria keys: the symptom keys plus 'ua' (urine antigen positive) and 'cx' (culture positive). */
  function hasCrit(p, k) { return k === 'ua' ? p.ua === 1 : k === 'cx' ? p.cx === 1 : !!p.sym[k]; }
  function isHotelCase(p, def) {
    if (p.kind !== 'report' || p.onset == null) return false;
    if (!def.maxAfterLeave) return false;
    if (p.onset - p.checkin < (def.minAfterArrive || 0)) return false;
    if (p.onset - p.checkout > def.maxAfterLeave) return false;
    for (const k of def.required) if (!hasCrit(p, k)) return false;
    if (def.anyOf.length && def.minAnyOf > 0) { const n = def.anyOf.reduce((s, k) => s + (hasCrit(p, k) ? 1 : 0), 0); if (n < def.minAnyOf) return false; }
    return true;
  }
  function applyHotelDef(reports, def) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    reports.forEach(p => { const c = isHotelCase(p, def); p.isCase = c ? 1 : 0; if (c && p.target) tp++; else if (c) fp++; else if (p.target) fn++; else tn++; });
    return { tp, fp, fn, tn, sensitivity: tp / (tp + fn), specificity: tn / (tn + fp), cases: tp + fp };
  }
  const HOTEL_DEF = { required: ['pneumonia'], anyOf: ['ua', 'cx'], minAnyOf: 1, minAfterArrive: 2, maxAfterLeave: 14 };
  // Woolf CI and the test-based CI for an odds ratio
  function orWithCI(t) { const o = IC.oddsRatio(t); const x = IC.chiSquare(t).x2; const z = Math.sqrt(x); return Object.assign(o, { tbLo: Math.pow(o.or, 1 - 1.96 / z), tbHi: Math.pow(o.or, 1 + 1.96 / z) }); }

  IC.buildHotel = buildHotel; IC.isHotelCase = isHotelCase; IC.applyHotelDef = applyHotelDef; IC.HOTEL_DEF = HOTEL_DEF; IC.orWithCI = orWithCI; IC.hotelDayLabel = dayLabel; IC.hotelExposures = EXPO;
})(typeof self !== 'undefined' ? self.IC : this.IC);

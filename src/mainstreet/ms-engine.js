/* Index Case, Case 03: Main Street. Dataset construction for a Salmonella case-control study at
   restaurant salad bars in a small town. Adds IC.buildMainStreet to the shared engine (engine.js must
   load first). Pure functions, no DOM.
   The town, restaurants, suppliers, people and every count are made up. The outbreak pattern is
   modeled on a real 1984 event; nothing here describes how contamination was done. */
(function (IC) {
  'use strict';
  const FIRST = ['Dale','Marcy','Wade','Lorna','Curtis','Bev','Glen','Tammy','Russ','Joann','Hector','Lupe','Ray','Darlene','Neil','Connie','Vern','Sheila','Arturo','Pam','Lyle','Rhonda','Elias','Trina','Merle','Gail','Boyd','Irene','Cody','Faye','Luis','Rosa','Hank','Della','Jared','Kris','Wendell','Opal','Silas','Nadine','Ezequiel','Vera','Clint','Ada','Duane','Lois','Mateo','Celia','Rex','June','Tobias','Marisol','Owen','Hazel','Abel','Pearl','Gordon','Edna','Isaiah','Ramona','Floyd','Ivy','Jesus','Noreen','Kirk','Doreen','Rafael','Bonnie','Myron','Lucille','Andres','Wilma','Grant','Nell','Emil','Paula','Delbert','Marta','Quinn','Belinda','Reuben','Alma','Seth','Coral','Ignacio','Fern','Lamar','Jolene','Nestor','Mavis','Ward','Adela','Rudy','Norma','Garrett','Lydia','Ben','Sonia','Harlan','Tess','Milo','Inez','Desmond','Carmen','Ellis','Viola','Hollis','Greta','Amos','Leticia','Royce','Mabel','Dewey','Graciela','Lionel','Bernice','Otis','Yesenia','Stuart','Fiona'];
  const LAST = ['Ackerman','Barlow','Calloway','Dreher','Eckert','Fairbanks','Gilchrist','Haugen','Ingram','Jessup','Kessler','Lundgren','McAllister','Norquist','Oberg','Prescott','Quill','Renner','Sandoval','Thorsen','Ulrich','Vandermeer','Wickham','Yearwood','Zeller','Aranda','Bergstrom','Crowder','Duarte','Engstrom','Fenwick','Gallegos','Hatfield','Iribarren','Jorgensen','Kittredge','Lacey','Medeiros','Nordstrom','Orozco','Pelletier','Rademacher','Stafford','Tafoya','Upshaw','Villalobos','Westergaard','Yazzie','Zuniga','Applegate','Bramble','Corrigan','Dittmer','Esparza','Flanagan','Grubbs','Halvorsen','Iverslie','Kincaid','Lombard','Merriweather','Nakashima','Ochoa','Pickering','Rosales','Sutter','Trowbridge','Varela','Whitaker','Ybarra'];

  // Calendar: day 1 = Tue Sep 1 (2026 calendar; the game never shows the year). Times are hours from Sep 1, 00:00.
  const MON = ['Sep', 'Oct', 'Nov'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayLabel(d, withWeekday) {
    const m = d <= 30 ? 0 : d <= 61 ? 1 : 2, dd = m === 0 ? d : m === 1 ? d - 30 : d - 61;
    return (withWeekday ? WD[(d + 1) % 7] + ' ' : '') + MON[m] + ' ' + dd;
  }
  const dayOf = T => Math.floor(T / 24) + 1;
  function timeLabel(T) { const h = Math.floor(T % 24); const hh = ((h + 11) % 12) + 1; return dayLabel(dayOf(T)) + ', ' + hh + ' ' + (h < 12 ? 'AM' : 'PM'); }

  // Ten restaurants with salad bars. Suppliers and dressing sources differ on purpose: nothing is common to all ten.
  const RESTAURANTS = [
    { id: 1, name: 'Ridgeline Grill', short: 'Ridgeline', lettuce: 'Valley Fresh Produce', dressing: 'Made in house', workers: 2, workerTiming: 'same day as the first sick customers', food: ['Blue cheese dressing', 'pos'] },
    { id: 2, name: 'Bluebird Cafe', short: 'Bluebird', lettuce: 'Cascade Foodservice', dressing: 'Bottled, brand A', workers: 1, workerTiming: 'one day after the first sick customers', food: ['Macaroni salad', 'neg'] },
    { id: 3, name: 'Copper Kettle', short: 'Copper K.', lettuce: 'Valley Fresh Produce', dressing: 'Made in house', workers: 0, workerTiming: '', food: ['Nothing left from the salad bar', 'none'] },
    { id: 4, name: 'Pine & Plate', short: 'Pine&Plate', lettuce: 'Hilltop Wholesale', dressing: 'Bottled, brand B', workers: 1, workerTiming: 'two days after the first sick customers', food: ['Lettuce mix', 'neg'] },
    { id: 5, name: 'Main Street Diner', short: 'MS Diner', lettuce: 'Cascade Foodservice', dressing: 'Made in house', workers: 3, workerTiming: 'same day as the first sick customers', food: ['Potato salad', 'pos'] },
    { id: 6, name: 'Sunrise Pancake House', short: 'Sunrise', lettuce: 'Riverbend Market (retail)', dressing: 'Bottled, brand A', workers: 0, workerTiming: '', food: ['Fruit cup', 'neg'] },
    { id: 7, name: 'Tamarack Steakhouse', short: 'Tamarack', lettuce: 'Hilltop Wholesale', dressing: 'Made in house', workers: 2, workerTiming: 'one day after the first sick customers', food: ['Nothing left from the salad bar', 'none'] },
    { id: 8, name: 'Riverside Pizza', short: 'Riverside', lettuce: 'Cascade Foodservice', dressing: 'Bottled, brand B', workers: 1, workerTiming: 'same day as the first sick customers', food: ['Cottage cheese', 'pos'] },
    { id: 9, name: 'Golden Lantern Buffet', short: 'G. Lantern', lettuce: 'Valley Fresh Produce', dressing: 'Made in house', workers: 1, workerTiming: 'one day after the first sick customers', food: ['Croutons', 'neg'] },
    { id: 10, name: 'Junction Truck Stop Cafe', short: 'Junction', lettuce: 'Riverbend Market (retail)', dressing: 'Bottled, brand A', workers: 0, workerTiming: '', food: ['Nothing left from the salad bar', 'none'] }
  ];
  const WAVE1_REST = [1, 2, 5, 8];

  const SYM0 = () => ({ diarrhea: 0, fever: 0, cramps: 0, vomiting: 0, nausea: 0, headache: 0, bloody: 0 });
  const EXPO = ['bar', 'lettuce', 'burger', 'water', 'coffee', 'dessert'];

  function buildMainStreet(seedStr) {
    const seed = seedStr || 'main-2026';
    const rand = IC.prng(IC.hashSeed(seed));
    const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
    function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    function normal() { let u = 0, v = 0; while (u === 0) u = rand(); while (v === 0) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function pickW(ws) { const t = ws.reduce((a, b) => a + b, 0); let x = rand() * t; for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x < 0) return i; } return ws.length - 1; }

    // ---- exposure cells [bar & lettuce, bar only, lettuce only, neither] ----
    // Default seed keeps the canonical numbers in the notes. Other seeds draw from bands and keep only
    // draws where the lesson holds: salad bar OR >= 8; lettuce crude OR >= 2.5 with a 95% CI above 1;
    // both lettuce stratum ORs in 0.4 to 1.7; lettuce MH OR in 0.6 to 1.2.
    let caseCells = [37, 6, 2, 3], ctlCells = [25, 4, 23, 44];
    if (seed !== 'main-2026') {
      for (let t = 0; t < 4000; t++) {
        const A = ri(34, 40), B = ri(4, 8), C = ri(1, 3), Dd = 48 - A - B - C;
        const E = ri(21, 28), F = ri(3, 6), G = ri(19, 27), H = 96 - E - F - G;
        if (Dd < 2) continue;
        const bar = IC.oddsRatio({ a: A + B, b: E + F, c: C + Dd, d: G + H }).or;
        const lt = IC.oddsRatio({ a: A + C, b: E + G, c: B + Dd, d: F + H });
        const s1 = { a: A, b: E, c: B, d: F }, s0 = { a: C, b: G, c: Dd, d: H };
        const o1 = IC.oddsRatio(s1).or, o0 = IC.oddsRatio(s0).or, mh = IC.mhOR([s1, s0]);
        if (bar >= 8 && lt.or >= 2.5 && lt.lo > 1 && o1 >= 0.4 && o1 <= 1.7 && o0 >= 0.4 && o0 <= 1.7 && mh >= 0.6 && mh <= 1.2) { caseCells = [A, B, C, Dd]; ctlCells = [E, F, G, H]; break; }
      }
    }
    const firsts = shuffle(FIRST.slice()), lasts = shuffle(LAST.slice());
    let nameI = 0;
    function name(p) { p.first = firsts[nameI % firsts.length]; p.last = lasts[(nameI * 7 + 3) % lasts.length]; nameI++; }
    function cellRows(cells) { const out = []; cells.forEach((n, c) => { for (let k = 0; k < n; k++) out.push({ bar: c < 2 ? 1 : 0, lettuce: c === 0 || c === 2 ? 1 : 0 }); }); return out; }
    function frac(list, key, f) { shuffle(list.slice()).forEach((p, i, arr) => { p[key] = i < Math.round(f * arr.length) ? 1 : 0; }); }
    // a meal in one of the two waves: wave 1 meals Sep 9 to 11 at four restaurants, wave 2 Sep 20 to 24 at all ten
    const W_REST = [9, 7, 6, 5, 6, 4, 4, 4, 2, 1];
    function meal(p, wave) {
      p.wave = wave;
      if (wave === 1) { p.rest = WAVE1_REST[pickW([3, 2, 3, 2])]; p.mealT = (ri(9, 11) - 1) * 24 + ri(11, 20); }
      else { p.rest = 1 + pickW(W_REST); p.mealT = (ri(20, 24) - 1) * 24 + ri(11, 20); }
    }

    // ---- 48 outbreak cases: one strain, salad bar diners at ten restaurants, two waves ----
    const cases = cellRows(caseCells);
    shuffle(cases);
    cases.forEach((p, i) => {
      p.kind = 'report'; p.target = 1; p.sym = SYM0();
      meal(p, i < 17 ? 1 : 2);
      let inc = Math.round(Math.exp(Math.log(28) + 0.42 * normal())); inc = Math.max(9, Math.min(68, inc));
      p.inc = inc; p.onsetT = p.mealT + inc;
      p.age = Math.round(Math.max(4, Math.min(86, 44 + 19 * normal())));
      p.sym.diarrhea = 1; p.sym.cramps = rand() < 0.8 ? 1 : 0; p.sym.fever = rand() < 0.72 ? 1 : 0;
      p.sym.nausea = rand() < 0.5 ? 1 : 0; p.sym.vomiting = rand() < 0.3 ? 1 : 0; p.sym.headache = rand() < 0.45 ? 1 : 0; p.sym.bloody = rand() < 0.15 ? 1 : 0;
      if (!p.sym.cramps && !p.sym.fever && !p.sym.vomiting && !p.sym.bloody) p.sym.cramps = 1;
      p.cx = null; p.other = null;
    });
    // Three culture-confirmed cases with diarrhea and nothing else listed: a strict clinical definition misses them
    const mild = cases.filter(p => p.bar).slice(0, 3);
    mild.forEach(p => { Object.keys(p.sym).forEach(k => { p.sym[k] = 0; }); p.sym.diarrhea = 1; p.cx = 1; });
    // Stool cultures: Salmonella Typhimurium for about 30 of the cases (the rest were never tested)
    cases.filter(p => p.cx == null && p.bar).slice(0, 25).forEach(p => { p.cx = 1; });
    cases.filter(p => p.cx == null && !p.bar).slice(0, 2).forEach(p => { p.cx = 1; });
    // Three travelers who ate at the truck stop or diner on the highway, reported by their home county: only in the data if asked
    const trav = cases.filter(p => p.bar && p.wave === 2 && p.cx === 1 && !mild.includes(p)).slice(0, 3);
    trav.forEach((p, i) => { p.traveler = 1; p.rest = i === 1 ? 5 : 10; });
    // Every one of the ten restaurants has at least one local wave-2 case (moved from the busiest restaurant)
    for (let r = 1; r <= 10; r++) {
      if (cases.some(p => !p.traveler && p.rest === r)) continue;
      const counts = {}; cases.forEach(p => { if (!p.traveler) counts[p.rest] = (counts[p.rest] || 0) + 1; });
      const big = +Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
      const mv = cases.find(p => !p.traveler && p.wave === 2 && p.rest === big) || cases.find(p => !p.traveler && p.rest === big);
      if (mv) mv.rest = r;
    }
    // ...and at least one local culture-confirmed case, so "one strain at every restaurant" is true in the lab portal
    for (let r = 1; r <= 10; r++) {
      if (cases.some(p => !p.traveler && p.rest === r && p.cx === 1)) continue;
      const q = cases.find(p => !p.traveler && p.rest === r && p.cx == null);
      if (q) q.cx = 1;
    }
    cases.forEach(p => { p.source = p.traveler ? 'Neighboring county' : rand() < 0.5 ? 'Tamarack General ER' : rand() < 0.6 ? 'Valley Clinic' : 'State lab'; });
    // Null exposures, independent of illness by fixed fractions
    frac(cases, 'burger', 20 / 48); frac(cases, 'water', 30 / 48); frac(cases, 'coffee', 18 / 48); frac(cases, 'dessert', 15 / 48);

    // ---- other reports: people who were reported but are not outbreak cases ----
    const others = [];
    function other(o, wave) { const p = Object.assign({ kind: 'report', target: 0, sym: SYM0(), cx: null, other: null, bar: 0, lettuce: 0, burger: 0, water: 0, coffee: 0, dessert: 0, source: 'Valley Clinic' }, o); meal(p, wave); p.onsetT = p.mealT + p.inc; others.push(p); return p; }
    // Norovirus: vomiting-led, no fever, a different organism in the stool
    [0, 1, 2, 3].forEach(i => { const p = other({ inc: ri(26, 40), bar: i < 2 ? 1 : 0, lettuce: i < 2 ? 1 : 0, water: 1, age: ri(8, 70), other: 'Norovirus', cx: 0, note: 'noro' }, i < 2 ? 1 : 2); Object.assign(p.sym, { diarrhea: 1, vomiting: 1, nausea: 1, cramps: i % 2 }); });
    // Campylobacter: looks like the outbreak clinically, different organism
    [0, 1, 2].forEach(i => { const p = other({ inc: ri(48, 70), bar: i === 0 ? 1 : 0, lettuce: 1, burger: 1, age: ri(20, 65), other: 'Campylobacter', cx: 0, note: 'campy', source: 'Tamarack General ER' }, 2); Object.assign(p.sym, { diarrhea: 1, fever: 1, cramps: 1, bloody: i === 2 ? 1 : 0 }); });
    // Diarrheal illness that began 8 to 10 days after the restaurant meal: caught somewhere else
    [0, 1, 2].forEach(i => { const p = other({ inc: ri(192, 240), bar: 1, lettuce: 1, coffee: 1, age: ri(30, 75), note: 'late' }, 1); Object.assign(p.sym, { diarrhea: 1, fever: 1, cramps: i }); });
    // Headache and nausea, no diarrhea
    [0, 1, 2].forEach(i => { const p = other({ inc: ri(18, 40), bar: i === 1 ? 1 : 0, lettuce: 1, burger: 1, dessert: 1, age: ri(25, 60), note: 'vague' }, 2); Object.assign(p.sym, { headache: 1, nausea: 1 }); });

    const reports = shuffle(cases.concat(others));
    reports.forEach(p => { p.sex = rand() < 0.5 ? 'F' : 'M'; name(p); });

    // ---- controls: 96 people who ate at the same ten restaurants during the same weeks and stayed well ----
    const controls = cellRows(ctlCells);
    shuffle(controls);
    controls.forEach((p, i) => {
      p.kind = 'control'; p.target = 0; p.sym = SYM0(); p.cx = null; p.other = null; p.onsetT = null; p.source = 'Receipts and reservations';
      meal(p, i < 34 ? 1 : 2);
      p.age = Math.round(Math.max(6, Math.min(84, 45 + 17 * normal()))); p.sex = rand() < 0.5 ? 'F' : 'M';
    });
    frac(controls, 'burger', 40 / 96); frac(controls, 'water', 61 / 96); frac(controls, 'coffee', 38 / 96); frac(controls, 'dessert', 31 / 96);
    controls.forEach(p => name(p));

    let id = 0;
    reports.forEach(p => { p.id = ++id; });
    controls.forEach(p => { p.id = 200 + (++id); });
    reports.concat(controls).forEach(p => { p.anySymptom = Object.values(p.sym).some(Boolean) ? 1 : 0; p.mealDay = dayOf(p.mealT); p.onsetDay = p.onsetT == null ? null : dayOf(p.onsetT); });
    return { reports, controls, restaurants: RESTAURANTS };
  }

  /* Case definition. def = { required: [...], anyOf: [...], minAnyOf, maxHours, exclOther }
     Criteria keys: the symptom keys plus 'cx' (stool culture grew Salmonella Typhimurium). */
  function hasCrit(p, k) { return k === 'cx' ? p.cx === 1 : !!p.sym[k]; }
  function isMSCase(p, def) {
    if (p.kind !== 'report' || p.onsetT == null) return false;
    if (!def.maxHours) return false;
    if (p.onsetT - p.mealT > def.maxHours || p.onsetT < p.mealT) return false;
    if (def.exclOther && p.other) return false;
    for (const k of def.required) if (!hasCrit(p, k)) return false;
    if (def.anyOf.length && def.minAnyOf > 0) { const n = def.anyOf.reduce((s, k) => s + (hasCrit(p, k) ? 1 : 0), 0); if (n < def.minAnyOf) return false; }
    return true;
  }
  function applyMSDef(reports, def) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    reports.forEach(p => { const c = isMSCase(p, def); p.isCase = c ? 1 : 0; if (c && p.target) tp++; else if (c) fp++; else if (p.target) fn++; else tn++; });
    return { tp, fp, fn, tn, sensitivity: tp / (tp + fn), specificity: tn / (tn + fp), cases: tp + fp };
  }
  const MS_DEF = { required: ['diarrhea'], anyOf: ['fever', 'cramps', 'vomiting', 'bloody', 'cx'], minAnyOf: 1, maxHours: 72, exclOther: true };

  IC.buildMainStreet = buildMainStreet; IC.isMSCase = isMSCase; IC.applyMSDef = applyMSDef; IC.MS_DEF = MS_DEF;
  IC.msDayLabel = dayLabel; IC.msTimeLabel = timeLabel; IC.msDayOf = dayOf; IC.msExposures = EXPO; IC.msRestaurants = RESTAURANTS;
  if (!IC.orWithCI) IC.orWithCI = function (t) { const o = IC.oddsRatio(t); const x = IC.chiSquare(t).x2; const z = Math.sqrt(x); return Object.assign(o, { tbLo: Math.pow(o.or, 1 - 1.96 / z), tbHi: Math.pow(o.or, 1 + 1.96 / z) }); };
})(typeof self !== 'undefined' ? self.IC : this.IC);

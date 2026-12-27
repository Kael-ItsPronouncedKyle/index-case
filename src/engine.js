/* Index Case engine: dataset construction + epidemiologic statistics.
   Pure functions, no DOM. Loaded in the browser and in Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- deterministic PRNG (mulberry32) ----------
  function prng(seed) {
    let t = seed >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // Box-Muller normal
  function normal(rand) {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function shuffle(arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- names ----------
  const FIRST = ['Avery','Jordan','Mia','Ethan','Sofia','Liam','Olivia','Noah','Emma','Mason','Ava','Lucas','Isabella','Logan','Harper','Jackson','Evelyn','Aiden','Abigail','Caleb','Ella','Owen','Chloe','Wyatt','Lily','Carter','Zoe','Luke','Nora','Levi','Riley','Henry','Grace','Eli','Hannah','Isaac','Layla','Jack','Aria','Julian','Scarlett','Gabriel','Penelope','Lincoln','Stella','Hudson','Violet','Micah','Addison','Josiah','Natalie','Grayson','Savannah','Dominic','Brooklyn','Ezra','Leah','Adrian','Audrey','Colton','Claire','Xavier','Skylar','Nathan','Bella','Tyler','Paisley','Ian','Kennedy','Brandon','Aubrey','Connor','Peyton','Jaxon','Madison','Cole','Elena','Blake','Ruby','Dylan','Sadie','Maya','Marcus','Jade','Derek','Tessa','Troy','Renee','Vince','Holly','Kurt','Gina','Pete','Dana','Rick','Lorena','Hal','Beth','Raj','Priya','Omar','Keisha','Andre','Tamara','Shawn','Monique','Terrence','Yolanda','Greg','Patrice','Doug','Carla','Wes','Felicia','Ron','Denise','Chad','Megan','Travis','Erin'];
  const LAST = ['Nguyen','Patel','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Torres','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts','Okafor','Kim','Chen','Singh','Reyes','Morales','Ortiz','Castillo','Pham','Tran'];

  // ---------- The Banquet dataset ----------
  // Fixed by construction so the canonical numbers are stable:
  //   potato salad: 60 ate (40 ill) / 60 did not (6 ill)  -> RR 6.67
  //   coleslaw confounded by potato salad: crude RR 1.67, stratum RRs ~1
  //   chicken, hot dogs, brownies, lemonade: null exposures
  //   46 case-definition cases = 45 truly infected + 1 false positive; 1 infected missed (no diarrhea)
  const MEAL_HOUR = 18; // Saturday 6:00 pm = t0
  function buildBanquet(seedStr) {
    const rand = prng(hashSeed(seedStr || 'banquet-2026'));
    // cells: [potato, slaw, n, ill]. The default seed keeps the canonical numbers used in the documentation;
    // any other seed draws ill counts from bands and keeps only draws where the lesson holds
    // (potato RR >= 4.5, coleslaw confounded: both stratum RRs in 0.6 to 1.6, crude coleslaw RR >= 1.3).
    let cells = [
      { ps: 1, cs: 1, n: 35, ill: 23 },
      { ps: 1, cs: 0, n: 25, ill: 17 },
      { ps: 0, cs: 1, n: 15, ill: 2 },
      { ps: 0, cs: 0, n: 45, ill: 4 }
    ];
    if (seedStr && seedStr !== 'banquet-2026') {
      for (let tries = 0; tries < 500; tries++) {
        const A = 20 + Math.floor(rand() * 7), B = 14 + Math.floor(rand() * 6), Cc = 1 + Math.floor(rand() * 3), D = 3 + Math.floor(rand() * 4);
        const rrPlus = (A / 35) / (B / 25), rrMinus = (Cc / 15) / (D / 45);
        const potato = ((A + B) / 60) / ((Cc + D) / 60);
        const slawCrude = ((A + Cc) / 50) / ((B + D) / 70);
        if (potato >= 4.5 && rrPlus >= 0.6 && rrPlus <= 1.6 && rrMinus >= 0.6 && rrMinus <= 1.6 && slawCrude >= 1.3) { cells = [{ ps: 1, cs: 1, n: 35, ill: A }, { ps: 1, cs: 0, n: 25, ill: B }, { ps: 0, cs: 1, n: 15, ill: Cc }, { ps: 0, cs: 0, n: 45, ill: D }]; break; }
      }
    }
    const people = [];
    let id = 0;
    cells.forEach(c => {
      for (let i = 0; i < c.n; i++) {
        people.push({ id: ++id, potato: c.ps, slaw: c.cs, infected: i < c.ill ? 1 : 0 });
      }
    });
    // Garcia family: 4 infected potato-salad eaters, missing from the first survey round
    const garciaIds = [];
    let gCount = 0;
    for (const p of people) {
      if (p.potato && p.infected && gCount < 4) { p.garcia = 1; garciaIds.push(p.id); gCount++; }
    }
    // Null exposures distributed independently of illness, by fixed fractions
    function assignFraction(key, illFrac, wellFrac) {
      const ill = people.filter(p => p.infected), well = people.filter(p => !p.infected);
      shuffle(ill, rand); shuffle(well, rand);
      ill.forEach((p, i) => p[key] = i < Math.round(illFrac * ill.length) ? 1 : 0);
      well.forEach((p, i) => p[key] = i < Math.round(wellFrac * well.length) ? 1 : 0);
    }
    assignFraction('chicken', 35 / 46, 55 / 74);
    assignFraction('hotdog', 28 / 46, 44 / 74);
    assignFraction('brownie', 30 / 46, 50 / 74);
    assignFraction('lemonade', 40 / 46, 62 / 74);

    // Demographics: players (8-13), parents (30-52), coaches/volunteers (19-64)
    const roles = [];
    for (let i = 0; i < 62; i++) roles.push('player');
    for (let i = 0; i < 48; i++) roles.push('parent');
    for (let i = 0; i < 10; i++) roles.push(i < 4 ? 'coach' : 'volunteer');
    shuffle(roles, rand);
    const firsts = shuffle(FIRST.slice(), rand);
    people.forEach((p, i) => {
      p.role = roles[i];
      p.age = p.role === 'player' ? 8 + Math.floor(rand() * 6)
            : p.role === 'parent' ? 30 + Math.floor(rand() * 23)
            : 19 + Math.floor(rand() * 46);
      p.sex = rand() < 0.5 ? 'F' : 'M';
      p.first = firsts[i % firsts.length];
      p.last = p.garcia ? 'Garcia' : LAST[(i * 7 + Math.floor(rand() * 5)) % LAST.length];
      if (!p.garcia && p.last === 'Garcia') p.last = 'Okafor';
    });
    // Symptoms + onset
    people.forEach(p => {
      p.sym = { diarrhea: 0, cramps: 0, fever: 0, nausea: 0, vomiting: 0, headache: 0, bloody: 0 };
      p.onset = null; // hours after the meal
    });
    const infected = people.filter(p => p.infected);
    infected.forEach((p, i) => {
      p.sym.diarrhea = 1;
      p.sym.cramps = rand() < 0.85 ? 1 : 0;
      p.sym.fever = rand() < 0.7 ? 1 : 0;
      p.sym.nausea = rand() < 0.5 ? 1 : 0;
      p.sym.vomiting = rand() < 0.3 ? 1 : 0;
      p.sym.headache = rand() < 0.25 ? 1 : 0;
      p.sym.bloody = rand() < 0.05 ? 1 : 0;
      if (!p.sym.cramps && !p.sym.fever && !p.sym.nausea && !p.sym.vomiting && !p.sym.headache) p.sym.cramps = 1;
      // log-normal onset, median ~22 h
      let h = Math.exp(Math.log(22) + 0.35 * normal(rand));
      h = Math.max(9, Math.min(66, h));
      p.onset = Math.round(h);
    });
    // One infected person with an atypical picture: no diarrhea (missed by the standard definition)
    const atyp = infected.find(p => p.potato && !p.garcia);
    atyp.sym = { diarrhea: 0, cramps: 1, fever: 1, nausea: 1, vomiting: 1, headache: 0, bloody: 0 };
    atyp.onset = 20;
    atyp.atypical = 1;
    // Non-infected noise
    const well = shuffle(people.filter(p => !p.infected), rand);
    // false positive: meets the definition but was not infected; same exposure cell as the atypical case so the food tables stay exact
    const fp = well.find(p => p.potato && p.slaw === atyp.slaw);
    fp.sym.diarrhea = 1; fp.sym.cramps = 1; fp.onset = 40; fp.falsePositive = 1;
    const others = well.filter(p => p !== fp);
    // 3 headache only, 2 nausea only, 1 diarrhea only at 80 h, 1 diarrhea+nausea at 96 h
    others[0].sym.headache = 1; others[0].onset = 14;
    others[1].sym.headache = 1; others[1].onset = 30;
    others[2].sym.headache = 1; others[2].onset = 50;
    others[3].sym.nausea = 1; others[3].onset = 8;
    others[4].sym.nausea = 1; others[4].onset = 26;
    others[5].sym.diarrhea = 1; others[5].onset = 80;
    others[6].sym.diarrhea = 1; others[6].sym.nausea = 1; others[6].onset = 96;
    people.forEach(p => { p.anySymptom = Object.values(p.sym).some(Boolean) ? 1 : 0; });
    // Stool samples: 8 infected cases had a specimen collected at the clinic; results arrive later in the game
    const sampled = infected.filter(p => p.sym.diarrhea && !p.garcia).slice(0, 8);
    sampled.forEach(p => p.stool = 'Salmonella Enteritidis');
    // Clinic patients: the first 9 reports (earliest onsets who sought care)
    const sorted = infected.filter(p => !p.garcia).sort((a, b) => a.onset - b.onset);
    sorted.slice(0, 9).forEach(p => p.clinic = 1);
    return { people, garciaIds, mealHour: MEAL_HOUR };
  }

  // ---------- case definition ----------
  const SYMPTOM_LABELS = { diarrhea: 'Diarrhea', cramps: 'Abdominal cramps', fever: 'Fever', nausea: 'Nausea', vomiting: 'Vomiting', headache: 'Headache', bloody: 'Bloody stool' };
  /* def = { required: ['diarrhea'], anyOf: ['cramps','fever',...], minAnyOf: 1, windowHours: 72 }
     A person is a case if: attended (always true here), every `required` symptom present,
     at least `minAnyOf` of `anyOf` present, onset within [0, windowHours]. */
  function isCase(p, def) {
    if (!p.onset && p.onset !== 0) return false;
    if (p.onset < 0) return false; // onset before the exposure cannot meet a definition anchored to it
    if (p.onset > def.windowHours) return false;
    for (const s of def.required) if (!p.sym[s]) return false;
    if (def.anyOf.length && def.minAnyOf > 0) {
      const n = def.anyOf.reduce((k, s) => k + (p.sym[s] ? 1 : 0), 0);
      if (n < def.minAnyOf) return false;
    }
    return true;
  }
  function applyDefinition(people, def) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    people.forEach(p => {
      const c = isCase(p, def);
      p.isCase = c ? 1 : 0;
      if (c && p.infected) tp++; else if (c && !p.infected) fp++; else if (!c && p.infected) fn++; else tn++;
    });
    return { tp, fp, fn, tn, sensitivity: tp / (tp + fn), specificity: tn / (tn + fp), cases: tp + fp };
  }
  const STANDARD_DEF = { required: ['diarrhea'], anyOf: ['cramps', 'fever', 'nausea', 'vomiting', 'headache', 'bloody'], minAnyOf: 1, windowHours: 72 };

  // ---------- statistics ----------
  function twoByTwo(people, key) {
    let a = 0, b = 0, c = 0, d = 0;
    people.forEach(p => {
      if (p[key]) { if (p.isCase) a++; else b++; }
      else { if (p.isCase) c++; else d++; }
    });
    return { a, b, c, d };
  }
  // Complementary error function (Numerical Recipes erfcc Chebyshev fit, fractional error < 1.2e-7)
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function chi2p1df(x) { return erfc(Math.sqrt(x / 2)); } // 1 df: P(X > x) = erfc(sqrt(x/2))

  function riskRatio(t) {
    const { a, b, c, d } = t;
    const n1 = a + b, n0 = c + d;
    const arE = a / n1, arU = c / n0;
    const rr = arU === 0 ? Infinity : arE / arU;
    // Katz log method
    const se = (a === 0 || c === 0) ? NaN : Math.sqrt(1 / a - 1 / n1 + 1 / c - 1 / n0);
    const lo = Math.exp(Math.log(rr) - 1.96 * se), hi = Math.exp(Math.log(rr) + 1.96 * se);
    return { arE, arU, rr, se, lo, hi, rd: arE - arU, afE: rr > 0 ? (rr - 1) / rr : NaN };
  }
  function oddsRatio(t) {
    const { a, b, c, d } = t;
    const or = (b * c) === 0 ? Infinity : (a * d) / (b * c);
    const se = (a && b && c && d) ? Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d) : NaN; // Woolf
    return { or, se, lo: Math.exp(Math.log(or) - 1.96 * se), hi: Math.exp(Math.log(or) + 1.96 * se) };
  }
  function chiSquare(t) { // Pearson, uncorrected, 1 df
    const { a, b, c, d } = t, N = a + b + c + d;
    const num = (a * d - b * c) ** 2 * N;
    const den = (a + b) * (c + d) * (a + c) * (b + d);
    const x2 = den === 0 ? NaN : num / den;
    return { x2, p: isNaN(x2) ? NaN : chi2p1df(x2) };
  }
  // Mantel-Haenszel adjusted RR across strata [{a,b,c,d}]
  function mhRR(strata) {
    let num = 0, den = 0;
    strata.forEach(({ a, b, c, d }) => {
      const N = a + b + c + d; if (!N) return;
      num += a * (c + d) / N;
      den += c * (a + b) / N;
    });
    return den === 0 ? NaN : num / den;
  }
  // Mantel-Haenszel adjusted OR across strata: Σ(ad/N) / Σ(bc/N)
  function mhOR(strata) {
    let num = 0, den = 0;
    strata.forEach(({ a, b, c, d }) => { const N = a + b + c + d; if (!N) return; num += a * d / N; den += b * c / N; });
    return den === 0 ? NaN : num / den;
  }
  // 95% CI for the Mantel-Haenszel RR (Greenland and Robins 1985) and OR (Robins, Breslow and Greenland 1986)
  function mhRRci(strata) {
    let R = 0, Sx = 0, V = 0;
    strata.forEach(({ a, b, c, d }) => {
      const n1 = a + b, n0 = c + d, N = n1 + n0; if (!N) return;
      R += a * n0 / N; Sx += c * n1 / N; V += ((a + c) * n1 * n0 - a * c * N) / (N * N);
    });
    const est = Sx === 0 ? NaN : R / Sx, se = Math.sqrt(V / (R * Sx));
    return { est, lo: Math.exp(Math.log(est) - 1.96 * se), hi: Math.exp(Math.log(est) + 1.96 * se) };
  }
  function mhORci(strata) {
    let R = 0, Sx = 0, PR = 0, PSQR = 0, QS = 0;
    strata.forEach(({ a, b, c, d }) => {
      const N = a + b + c + d; if (!N) return;
      const P = (a + d) / N, Q = (b + c) / N, r = a * d / N, s = b * c / N;
      R += r; Sx += s; PR += P * r; PSQR += P * s + Q * r; QS += Q * s;
    });
    const est = Sx === 0 ? NaN : R / Sx, se = Math.sqrt(PR / (2 * R * R) + PSQR / (2 * R * Sx) + QS / (2 * Sx * Sx));
    return { est, lo: Math.exp(Math.log(est) - 1.96 * se), hi: Math.exp(Math.log(est) + 1.96 * se) };
  }
  // What an adjusted ratio supports. 'notind': little left after adjusting. 'partial': an association
  // remains and its interval clears 1. 'unclear': the estimate is still raised but its interval includes 1,
  // so the data can neither show an independent risk nor rule one out.
  function confounding(ci) { return !(ci.est >= 1.25) ? 'notind' : ci.lo > 1 ? 'partial' : 'unclear'; }
  // log-factorial via lgamma-free summation (n small here)
  function logFact(n) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; }
  // Fisher's exact test, two-sided (sum of table probabilities no larger than the observed table's)
  function fisherExact(t) {
    const { a, b, c, d } = t; const r1 = a + b, r2 = c + d, c1 = a + c, N = a + b + c + d;
    if (!N) return { p: NaN };
    const logP = x => logFact(r1) + logFact(r2) + logFact(c1) + logFact(N - c1) - logFact(N) - logFact(x) - logFact(r1 - x) - logFact(c1 - x) - logFact(r2 - c1 + x);
    const lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1);
    const pObs = logP(a); let p = 0;
    for (let x = lo; x <= hi; x++) { const lp = logP(x); if (lp <= pObs + 1e-9) p += Math.exp(lp); }
    return { p: Math.min(1, p) };
  }
  function minExpected(t) { const { a, b, c, d } = t; const N = a + b + c + d; if (!N) return 0; return Math.min((a + b) * (a + c), (a + b) * (b + d), (c + d) * (a + c), (c + d) * (b + d)) / N; }
  function stratified(people, key, byKey) {
    const strata = [0, 1].map(v => twoByTwo(people.filter(p => (p[byKey] ? 1 : 0) === v), key));
    return { strata, mh: mhRR(strata), mhOr: mhOR(strata), crude: riskRatio(twoByTwo(people, key)).rr, crudeOr: oddsRatio(twoByTwo(people, key)).or };
  }
  function median(arr) {
    const s = arr.slice().sort((x, y) => x - y), n = s.length;
    if (!n) return NaN;
    return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  }
  function epiCurve(people, binHours) {
    const cases = people.filter(p => p.isCase && p.onset != null && p.onset >= 0);
    const maxH = Math.max(...cases.map(p => p.onset), 0);
    const nb = Math.ceil((maxH + 1) / binHours);
    const bins = Array.from({ length: nb }, (_, i) => ({ start: i * binHours, end: (i + 1) * binHours, n: 0 }));
    cases.forEach(p => { bins[Math.floor(p.onset / binHours)].n++; });
    const onsets = cases.map(p => p.onset);
    return { bins, onsets: onsets.slice().sort((x, y) => x - y), median: onsets.length ? median(onsets) : NaN, min: onsets.length ? Math.min(...onsets) : NaN, max: onsets.length ? Math.max(...onsets) : NaN, n: cases.length };
  }
  function attackRateBy(people, groupFn) {
    const m = new Map();
    people.forEach(p => {
      const g = groupFn(p); if (!m.has(g)) m.set(g, { n: 0, ill: 0 });
      const o = m.get(g); o.n++; if (p.isCase) o.ill++;
    });
    return [...m.entries()].map(([g, o]) => ({ group: g, n: o.n, ill: o.ill, ar: o.ill / o.n }));
  }
  // tolerance check for student-entered numbers
  function close(entered, truth, relTol, absTol) {
    if (entered === null || entered === undefined || entered === '' || isNaN(entered)) return false;
    const e = Number(entered);
    if (!isFinite(truth)) return !isFinite(e);
    return Math.abs(e - truth) <= Math.max(absTol || 0, (relTol || 0) * Math.abs(truth));
  }

  // Pathogen reference (foodsafety.gov, checked 2026-10-29)
  const PATHOGENS = [
    { id: 'staph', name: 'Staphylococcus aureus (toxin)', onset: '30 min to 8 h', lo: 0.5, hi: 8, symptoms: 'Sudden nausea, vomiting, cramps; most also have diarrhea; fever uncommon' },
    { id: 'bcereus', name: 'Bacillus cereus', onset: 'Emetic 30 min to 6 h; diarrheal 6 to 15 h', lo: 0.5, hi: 15, symptoms: 'Vomiting (emetic) or watery diarrhea and cramps (diarrheal)' },
    { id: 'perfringens', name: 'Clostridium perfringens', onset: '6 to 24 h', lo: 6, hi: 24, symptoms: 'Diarrhea and cramps, usually without fever or vomiting' },
    { id: 'salmonella', name: 'Salmonella', onset: '6 h to 6 days', lo: 6, hi: 144, symptoms: 'Diarrhea, fever, cramps, sometimes vomiting' },
    { id: 'noro', name: 'Norovirus', onset: '12 to 48 h', lo: 12, hi: 48, symptoms: 'Vomiting, watery diarrhea, nausea, stomach pain; fever is low or absent' },
    { id: 'shigella', name: 'Shigella', onset: '1 to 7 days (usually 1 to 2)', lo: 24, hi: 168, symptoms: 'Cramps, fever, diarrhea (often bloody or with mucus)' },
    { id: 'campy', name: 'Campylobacter', onset: '2 to 5 days', lo: 48, hi: 120, symptoms: 'Diarrhea (possibly bloody), cramps, fever, vomiting' },
    { id: 'ecoli', name: 'E. coli O157 (STEC)', onset: '3 to 4 days (1 to 10)', lo: 24, hi: 240, symptoms: 'Severe, often bloody diarrhea, severe cramps; little or no fever' }
  ];


  // ---------- additional measures for v2 cases ----------
  // Prevalence ratio uses the same arithmetic as the risk ratio on a cross-sectional 2x2
  const prevalenceRatio = riskRatio;
  // Poisson: P(X >= k | lambda), computed by summing the pmf from 0..k-1 in log space
  function poissonTail(k, lambda) {
    if (k <= 0) return 1;
    let logp = -lambda, cum = Math.exp(logp); // P(0)
    for (let i = 1; i < k; i++) { logp += Math.log(lambda) - Math.log(i); cum += Math.exp(logp); }
    return Math.max(0, 1 - cum);
  }
  // Standardized incidence ratio with Byar's approximation to the exact Poisson 95% CI
  function sir(obs, exp) {
    const r = obs / exp;
    if (obs === 0) return { sir: 0, lo: 0, hi: 3.689 / exp, p: 1 };
    const lo = (obs / exp) * Math.pow(1 - 1 / (9 * obs) - 1.96 / (3 * Math.sqrt(obs)), 3);
    const hi = ((obs + 1) / exp) * Math.pow(1 - 1 / (9 * (obs + 1)) + 1.96 / (3 * Math.sqrt(obs + 1)), 3);
    return { sir: r, lo, hi, p: poissonTail(obs, exp) };
  }
  // Vaccine effectiveness from a cohort: 1 - RR (AR vaccinated / AR unvaccinated)
  function vaccineEffectiveness(arV, arU) { return 1 - arV / arU; }
  // Secondary attack rate: secondary cases among contacts at risk (exclude co-primaries)
  function secondaryAttackRate(secondary, contactsAtRisk) { return secondary / contactsAtRisk; }
  // Herd immunity threshold from R0
  function herdThreshold(r0) { return 1 - 1 / r0; }
  // Chi-square test for linear trend across ordered exposure groups (Cochran-Armitage style, score test)
  // groups: [{score, n, ill}]
  function chiTrend(groups) {
    const N = groups.reduce((s, g) => s + g.n, 0), M = groups.reduce((s, g) => s + g.ill, 0);
    const pbar = M / N;
    const xbar = groups.reduce((s, g) => s + g.score * g.n, 0) / N;
    const num = groups.reduce((s, g) => s + (g.score - xbar) * (g.ill - g.n * pbar), 0);
    const den = pbar * (1 - pbar) * groups.reduce((s, g) => s + g.n * (g.score - xbar) ** 2, 0);
    const x2 = den === 0 ? NaN : (num * num) / den;
    return { x2, p: isNaN(x2) ? NaN : chi2p1df(x2) };
  }

  return { mhRRci, mhORci, confounding, mhOR, fisherExact, minExpected, prevalenceRatio, poissonTail, sir, vaccineEffectiveness, secondaryAttackRate, herdThreshold, chiTrend, prng, hashSeed, buildBanquet, isCase, applyDefinition, STANDARD_DEF, SYMPTOM_LABELS, twoByTwo, riskRatio, oddsRatio, chiSquare, mhRR, stratified, epiCurve, attackRateBy, median, close, erfc, chi2p1df, PATHOGENS };
});

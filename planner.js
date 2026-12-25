// Rotation planner and feast dates. Pure functions: no screen code, no network.
// Dates are "yyyy-mm-dd" strings; arithmetic is done in UTC so clocks never shift a day.
const Planner = (() => {
  const DAY = 86400000;
  const ms = iso => Date.parse(iso + "T00:00:00Z");
  const isoOf = t => new Date(t).toISOString().slice(0, 10);
  const addDays = (iso, n) => isoOf(ms(iso) + n * DAY);
  const dow = iso => new Date(ms(iso)).getUTCDay();          // 0 = Sunday
  const daysBetween = (a, b) => Math.round((ms(b) - ms(a)) / DAY);
  const pad = n => String(n).padStart(2, "0");

  /* ── Feasts ── */
  // Coptic Pascha (Julian reckoning, +13 days; valid 1900–2099).
  function pascha(y) {
    const d = (19 * (y % 19) + 15) % 30;
    const e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7;
    const n = d + e + 114;
    return addDays(`${y}-${pad(Math.floor(n / 31))}-${pad(n % 31 + 1)}`, 13);
  }
  function feastDates(y) {
    const p = pascha(y);
    return [
      {key:"nativity", year:y, iso:`${y}-01-07`},
      {key:"theophany", year:y, iso:`${y}-01-${y % 4 === 0 ? 20 : 19}`},   // 11 Tobi
      {key:"palmSunday", year:y, iso:addDays(p, -7)},
      {key:"resurrection", year:y, iso:p},
      {key:"pentecost", year:y, iso:addDays(p, 49)},
    ];
  }
  // The feast kept on this day, or the one whose eve this is.
  function feastOn(iso) {
    if (!iso) return null;
    const all = feastDates(+iso.slice(0, 4));
    const day = all.find(f => f.iso === iso);
    if (day) return {...day, eve:false};
    const eve = all.find(f => addDays(f.iso, -1) === iso);
    return eve ? {...eve, eve:true} : null;
  }
  const feastsBetween = (a, b) => {
    const out = [];
    for (let y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) out.push(...feastDates(y).filter(f => f.iso >= a && f.iso <= b));
    return out;
  };

  /* ── Matching names ── */
  function norm(n) {
    return String(n || "").toLowerCase().replace(/\baa\b\.?/g, "archangel").replace(/the carp\./g, "the carpenter")
      .replace(/\bsts?\b\.?/g, "").replace(/\([^)]*\)/g, "").replace(/[·•\-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function split(s, sep) { const i = String(s || "").lastIndexOf(sep); return i < 0 ? [String(s || ""), ""] : [s.slice(0, i), s.slice(i + sep.length)]; }
  function same(name, city, l) {
    const a = norm(name), b = norm(l.name), c = String(city || "").trim().toLowerCase(), d = l.city.toLowerCase();
    return !!a && c === d && (a === b || a.startsWith(b + " ") || b.startsWith(a + " "));
  }
  const matchDisp = (disp, l) => { const [n, c] = split(disp, " · "); return same(n, c, l); };
  const matchFeastLoc = (loc, l) => { const [n, c] = split(loc, ","); return same(n, c, l); };

  /* ── Last visit ──
     visits  = schedule rows as [{iso, church, sat, community}] (real visits only)
     dated   = {iso: church text} for every dated schedule row, away and sick included
     history = [{date, church, city}]
     The schedule wins: history that names another church on a scheduled date is ignored. */
  function lastVisit(l, visits, dated, history, before) {
    let best = "";
    const see = iso => { if (iso && iso < before && iso > best) best = iso; };
    for (const v of visits) {
      if (matchDisp(v.church, l)) see(v.iso);
      if (v.community && matchDisp(v.community, l)) see(v.sat || v.iso);
    }
    for (const h of history || []) {
      if (!same(h.church, h.city, l)) continue;
      const iso = String(h.date).slice(0, 10);
      if (dated[iso] !== undefined && !matchDisp(dated[iso], l)) continue;
      see(iso);
    }
    return best || null;
  }

  /* ── Midweek meetings the Sundays should sit beside ── */
  function nthWeekday(y, m, wd, n) {       // m = 1–12
    const first = `${y}-${pad(m)}-01`;
    return addDays(first, (wd - dow(first) + 7) % 7 + 7 * (n - 1));
  }
  function meetings(a, b) {
    const out = [];
    let y = +a.slice(0, 4), m = +a.slice(5, 7);
    while (`${y}-${pad(m)}-01` <= b) {
      const v = nthWeekday(y, m, 2, 1), d = nthWeekday(y, m, 3, 2);
      out.push({iso:v, label:"Vine", area:"HOU", sundays:[addDays(v, -2), addDays(v, 5)]});
      out.push({iso:d, label:"Dallas Wed", area:"DFW", sundays:[addDays(d, -3), addDays(d, 4)]});
      if (++m > 12) { m = 1; y++; }
    }
    return out;
  }

  /* ── Suggestions for a feast: never had it first, then fewest feasts, then longest wait ── */
  function feastSuggestions(key, churches, feastRecords) {
    return churches.map(l => {
      const recs = feastRecords.filter(f => matchFeastLoc(f.location, l));
      const mine = recs.filter(f => f.feast === key).map(f => +f.year);
      return {...l, never:!mine.length, lastFeast:mine.length ? Math.max(...mine) : null, count:recs.length};
    }).sort((a, b) => (b.never - a.never) || (a.never ? a.count - b.count : a.lastFeast - b.lastFeast)
      || String(a.last || "").localeCompare(String(b.last || "")) || a.disp.localeCompare(b.disp));
  }

  /* ── Build the draft ──
     o.start     first Sunday
     o.churches  [{disp, name, city, area, last}] every church to visit once
     o.taken     {iso: church text} rows already on the schedule from the start date on
     o.buffers   number of Sundays to leave free
     o.near      true: seat Houston / DFW churches beside the Vine / Dallas Wednesday
     o.away      [{iso, label}]
     o.pins      [{iso, church | area | other}]   (feast choices come in as pins too) */
  function build(o) {
    const warnings = [], slots = {};
    const wait = (a, b) => String(a.last || "").localeCompare(String(b.last || "")) || a.disp.localeCompare(b.disp);
    const taken = o.taken || {};
    let left = o.churches.filter(l => !Object.values(taken).some(t => matchDisp(t, l))).sort(wait);
    const drop = l => { left = left.filter(x => x.disp !== l.disp); };
    const visit = (l, why) => ({type:"visit", church:l.disp, area:l.area, last:l.last, why:why || ""});

    for (const a of o.away || []) {
      if (!a.iso || a.iso < o.start) continue;
      if (taken[a.iso] !== undefined) { warnings.push({iso:a.iso, text:`already has ${taken[a.iso]} on the schedule`}); continue; }
      slots[a.iso] = {type:"away", church:a.label || "Unavailable", area:a.maybe ? "TENTATIVE" : "UNAVAIL", why:""};
    }
    const pins = (o.pins || []).filter(p => p.iso && p.iso >= o.start);
    const place = (p, item) => {
      if (taken[p.iso] !== undefined) { warnings.push({iso:p.iso, text:`already has ${taken[p.iso]} on the schedule`}); return false; }
      if (slots[p.iso]) { warnings.push({iso:p.iso, text:`is already ${slots[p.iso].church || slots[p.iso].area}; ${p.church || p.other || p.area} was not used`}); return false; }
      slots[p.iso] = item; return true;
    };
    for (const p of pins.filter(p => p.church)) {
      const l = o.churches.find(x => x.disp === p.church);
      if (!l) continue;
      const again = !left.some(x => x.disp === l.disp);
      if (place(p, visit(l, p.why || "your choice"))) { if (again) warnings.push({iso:p.iso, text:`${l.disp} appears twice in this rotation`}); drop(l); }
    }
    for (const p of pins.filter(p => p.other)) place(p, {type:"visit", church:p.other, area:"OTHER", last:null, why:p.why || "your choice"});
    // A city choice only holds a seat now; its church is named below, in date order.
    const held = [], waiting = area => left.filter(x => x.area === area).length - held.filter(i => slots[i].area === area).length;
    for (const p of pins.filter(p => p.area).sort((a, b) => a.iso.localeCompare(b.iso))) {
      const any = o.churches.filter(x => x.area === p.area).sort(wait)[0];
      if (!any) { warnings.push({iso:p.iso, text:`no church found in ${p.area}`}); continue; }
      if (waiting(p.area) > 0) { if (place(p, {type:"visit", church:"", area:p.area, why:p.why || "your city choice"})) held.push(p.iso); }
      else if (place(p, visit(any, p.why || "your city choice"))) warnings.push({iso:p.iso, text:`${any.disp} appears twice in this rotation`});
    }

    // Sundays: go on until every church and buffer has a seat, and past the last fixed date.
    const need = left.length - held.length + (o.buffers || 0);
    const lastPin = Object.keys(slots).filter(i => slots[i].type === "visit").sort().pop() || "";
    const free = [];
    let s = o.start;
    for (let i = 0; i < 260 && (free.length < need || s <= lastPin); i++, s = addDays(s, 7))
      if (!slots[s] && taken[s] === undefined) free.push(s);
    const isFree = iso => free.includes(iso);
    const seat = (iso, item) => { slots[iso] = item; free.splice(free.indexOf(iso), 1); };

    if (o.near !== false && free.length) {
      const end = addDays(s, -7);
      for (const m of meetings(o.start, end)) {
        const note = `near ${m.label} ${short(m.iso)}`;
        const has = m.sundays.find(i => (slots[i] && slots[i].type === "visit" && slots[i].area === m.area));
        if (has) { if (!slots[has].why.includes("near")) slots[has].why = [slots[has].why, note].filter(Boolean).join(" · "); continue; }
        const iso = m.sundays.find(isFree);
        if (iso && waiting(m.area) > 0) { seat(iso, {type:"visit", church:"", area:m.area, why:note}); held.push(iso); }
      }
    }
    // Within each area the longest wait gets the earliest seat.
    for (const iso of held.slice().sort()) { const l = left.find(x => x.area === slots[iso].area); slots[iso] = visit(l, slots[iso].why); drop(l); }
    // Buffers: spread evenly over the rotation, on the nearest free Sunday.
    const span = free.length ? daysBetween(o.start, addDays(s, -7)) : 0;
    for (let k = 1; k <= (o.buffers || 0) && free.length; k++) {
      const target = ms(o.start) + span * DAY * k / (o.buffers + 1);
      const iso = free.slice().sort((a, b) => Math.abs(ms(a) - target) - Math.abs(ms(b) - target))[0];
      seat(iso, buffer());
    }
    for (const l of left.slice()) if (free.length) { seat(free[0], visit(l)); drop(l); }
    for (const iso of free.slice()) seat(iso, buffer());

    for (const a of o.away || []) if (a.iso >= s) { delete slots[a.iso]; warnings.push({iso:a.iso, text:"is after the rotation ends, so it was not needed"}); }
    const items = Object.keys(slots).sort().map(iso => ({iso, ...slots[iso]}));
    // A fixed date entered as a Saturday means that Saturday is already spoken for.
    for (const p of pins) if (p.satBusy) { const i = items.find(x => x.iso === p.iso); if (i) i.satBusy = true; }
    return {items, warnings, missing:left.map(l => l.disp)};
  }
  const buffer = () => ({type:"buffer", church:"Buffer", area:"OPEN", why:""});
  const short = iso => new Date(ms(iso)).toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"UTC"});

  /* ── Saturday communities ── */
  // City centres, for straight-line distance only.
  const COORD = {
    "arlington":[32.74,-97.11],"austin":[30.27,-97.74],"bedford":[32.84,-97.14],"colleyville":[32.88,-97.16],"cypress":[29.97,-95.70],
    "dallas":[32.78,-96.80],"euless":[32.84,-97.08],"fort worth":[32.76,-97.33],"houston":[29.76,-95.37],"katy":[29.79,-95.82],
    "lubbock":[33.58,-101.86],"pearland":[29.56,-95.29],"prosper":[33.24,-96.80],"san antonio":[29.42,-98.49],"amarillo":[35.19,-101.83],
    "college station":[30.63,-96.33],"corpus christi":[27.80,-97.40],"el paso":[31.76,-106.49],"midland":[32.00,-102.08],"rockwall":[32.93,-96.46],
    "tyler":[32.35,-95.30],"waco":[31.55,-97.15],"mesa":[33.42,-111.83],"phoenix":[33.45,-112.07],"peoria":[33.58,-112.24],
    "scottsdale":[33.49,-111.93],"tucson":[32.22,-110.97],"northern az":[35.20,-111.65],"tulsa":[36.15,-95.99],"lawton":[34.61,-98.39],
    "oklahoma city":[35.47,-97.52],"albuquerque":[35.08,-106.65]};
  function miles(a, b) {
    const p = COORD[String(a).toLowerCase()], q = COORD[String(b).toLowerCase()];
    if (!p || !q) return null;
    const r = Math.PI / 180, h = Math.sin((q[0] - p[0]) * r / 2) ** 2 + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin((q[1] - p[1]) * r / 2) ** 2;
    return Math.round(3959 * 2 * Math.asin(Math.sqrt(h)));
  }
  const MAX_MILES = 200;
  // The Saturdays before Palm Sunday and Resurrection belong to Holy Week services.
  function saturdayFree(iso) {
    if (dow(iso) !== 0) return false;
    const f = feastOn(iso);
    return !(f && !f.eve && (f.key === "palmSunday" || f.key === "resurrection"));
  }
  // Fewest possible Sundays first, so a community with one chance gets it. Returns those with none.
  function suggestSaturdays(items, communities) {
    items.forEach(i => { delete i.sat; });
    const options = c => items.filter(i => i.type === "visit" && !i.satBusy && saturdayFree(i.iso)).map(i => ({i, mi:miles(split(i.church, " · ")[1], c.city)})).filter(x => x.mi != null && x.mi <= MAX_MILES);
    const list = communities.map(c => ({c, n:options(c).length}))
      .sort((a, b) => a.n - b.n || String(a.c.last || "").localeCompare(String(b.c.last || "")));
    const none = [];
    for (const {c} of list) {
      const o = options(c).filter(x => !x.i.sat).sort((a, b) => a.mi - b.mi || a.i.iso.localeCompare(b.i.iso))[0];
      if (o) o.i.sat = {community:c.disp, miles:o.mi, on:false}; else none.push(c.disp);
    }
    return none;
  }

  /* ── Feast records that the schedule calls for ── */
  function autoFeasts(visits) {
    const out = {};
    for (const v of visits) {
      if (/^sick$/i.test(v.church)) continue;
      const f = feastOn(v.iso); if (!f) continue;
      const id = `auto-${f.key}-${f.year}`;
      if (out[id] && !(out[id].eve && !f.eve)) continue;       // the day itself wins over its eve
      const [n, c] = split(v.church, " · ");
      out[id] = {id, year:f.year, feast:f.key, location:c ? `${n}, ${c}` : n, eve:f.eve};
    }
    return out;
  }
  // Changes needed so the Feasts list agrees with the schedule. Records typed by hand always stand.
  function feastChanges(visits, records, today) {
    const want = autoFeasts(visits), save = [], remove = [];
    for (const w of Object.values(want)) {
      const recs = records.filter(r => +r.year === w.year && r.feast === w.feast);
      if (recs.some(r => !String(r.id).startsWith("auto-"))) { if (recs.some(r => r.id === w.id)) remove.push(w.id); continue; }
      const cur = recs.find(r => r.id === w.id);
      if (!cur || cur.location !== w.location) save.push({notes:"", isMonkPriest:false, ...(cur || {}), id:w.id, year:w.year, feast:w.feast, location:w.location});
    }
    for (const r of records) {
      if (!String(r.id).startsWith("auto-") || want[r.id]) continue;
      const f = feastDates(+r.year).find(x => x.key === r.feast);
      if (f && f.iso >= today) remove.push(r.id);              // a past record is kept as history
    }
    return {save, remove};
  }

  return {addDays, dow, daysBetween, pascha, feastDates, feastOn, feastsBetween, norm, matchDisp, matchFeastLoc, lastVisit, meetings, feastSuggestions, build, buffer, miles, saturdayFree, suggestSaturdays, autoFeasts, feastChanges, short};
})();
if (typeof module !== "undefined") module.exports = Planner;

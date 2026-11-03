/* 2026-11-04 review mockups: small shared helpers on top of console.js (shell, mockStates) and kit.js (ECO, map).
   specNotes(html)  docks the page's spec notes in the top bar, beside «Mockup ·» (review chrome, C1: never over content)
   lane(L, acts)    draws one queue lane exactly as dispatch.html does, plus the stop tag (UX2-20)
   stopTag(n)       the queue's stop tag: route glyph + count, the words for screen readers
   Strings: apps/operator lib/i18n.ts hy where a key exists (intake.stop.*, route.*, queue.stops, common.changed). */
(function () {
  window.specNotes = function (html, label) {
    const anchor = document.querySelector('.bar .live .mockst') || document.querySelector('.bar .live .mocklink')
    if (!anchor) return
    anchor.insertAdjacentHTML('afterend', `<details class="mockspec"><summary class="btn ghost s" title="Ինչպես է աշխատում"><i data-lucide="file-text"></i>${label || 'Սպեկ'}</summary><div class="spec">${html}</div></details>`)
    if (window.icons) icons()
  }

  window.stopTag = (n) => `<span class="tag stp" title="${n} կանգառ ճանապարհին"><i data-lucide="route" aria-hidden="true"></i>${n}<span class="sr">${n} կանգառ ճանապարհին</span></span>`

  /* r: { a, ph, d, age, late, sla, why, st, drv, pl, acts, claimed, sel, stops, info, sos } — the dispatch.html row model. */
  window.qrow = function (r, acts) {
    const meta = r.why ? `<span class="why trunc">${r.why}</span>${r.pre ? `<span class="tag" style="height:20px">${r.pre}</span>` : ''}`
      : r.st ? `<span class="trunc">${r.st} · ${r.drv}</span>${r.stops ? stopTag(r.stops) : ''}<span class="plate" style="height:20px">${r.pl}</span>`
      : `<span class="trunc">${r.d}</span>${r.stops ? stopTag(r.stops) : ''}${r.info ? `<span class="faint" style="white-space:nowrap">· ${r.info}</span>` : ''}`
    const right = r.acts ? (acts[r.acts] || r.acts) : r.claimed ? `<span class="claimed"><i data-lucide="user-check"></i>${r.claimed}</span>` : ''
    return `<div class="r${r.sel ? ' sel' : ''}${r.why ? ' p' : ''}${r.sos ? ' sos' : ''}" tabindex="0"><span class="a">${r.sos ? '<span class="sostag">SOS</span> ' : ''}${r.a}</span><span class="age${r.late ? ' late' : ''}">${r.age}</span>
      <span class="m"><span class="ph">${r.ph}</span>${meta}</span><span class="acts">${right}</span>${r.sla ? `<span class="sla" style="width:calc(${r.sla} * (100% - 3px))"></span>` : ''}</div>`
  }
  window.lane = function (L, acts) {
    return `<div class="l-${L.k}"><div class="lane-h"><i data-lucide="${L.ic}"></i>${L.name} <span class="c num">${L.rows.length}</span><span class="end">${L.end || ''}</span></div>${L.rows.map((r) => qrow(r, acts || {})).join('')}</div>`
  }

  /* Standard lanes for a calm 9:41 (dispatch.html's rows, three of them now carrying stops). */
  window.LANES = () => [
    { k: 'unassigned', ic: 'circle-dashed', name: 'Չնշանակված', end: 'նորմ՝ 3 ր', rows: [
      { a: 'Կոմիտաս 12', ph: '091 70-33-14', d: 'Զվարթնոց օդանավակայան', age: '02:42', sla: .9, acts: 'take', stops: 1 },
      { a: 'Մաշտոցի պող. 53, «Երևան Մոլ» մուտք 2', ph: '093 11-80-02', d: 'Դավթաշեն 3-րդ թաղ.', age: '01:06', sla: .37, acts: 'release' },
      { a: 'Աբովյան 4', ph: '077 50-12-12', d: 'Արաբկիր, Կոմիտաս 49', age: '00:42', sla: .23, claimed: 'Մարիամ Հ.' },
    ] },
    { k: 'searching', ic: 'loader', name: 'Որոնում', rows: [
      { a: 'Սայաթ-Նովա 19', ph: '094 77-31-08', d: 'Կասկադ', age: '00:23', info: 'ալիք 1 · 3 հարցված', stops: 2 },
      { a: 'Բաղրամյան 24', ph: '077 41-22-08', d: 'Զվարթնոց օդանավակայան', age: '00:51', info: 'ալիք 2 · 5 հարցված' },
    ] },
    { k: 'active', ic: 'circle-check', name: 'Ընթացիկ', rows: [
      { a: 'Թումանյան 21', ph: '098 23-55-90', st: 'Ճանապարհին', drv: 'Սուրեն Մ.', pl: '22 OU 447', age: '04 ր' },
      { a: 'Հյուսիսային պող. 1', ph: '055 20-44-19', st: 'Տեղում', drv: 'Գագիկ Ա.', pl: '34 LS 108', age: '01:12' },
      { a: 'Վազգեն Սարգսյան 10', ph: '091 08-76-30', st: 'Ուղևորի հետ', drv: 'Տիգրան Ա.', pl: '12 TT 304', age: '12:31', stops: 3 },
      { a: 'Արշակունյաց 2', ph: '096 14-02-71', st: 'Ուղևորի հետ', drv: 'Արմեն Գ.', pl: '35 OS 512', age: '08:05' },
      { a: 'Հալաբյան 41', ph: '041 33-21-90', st: 'Ճանապարհին', drv: 'Դավիթ Կ.', pl: '09 DK 118', age: '06 ր' },
    ] },
  ]
  window.ACTS = {
    take: '<button class="btn secondary xs">Վերցնել <span class="kbd">T</span></button>',
    release: '<span class="pill brand" style="height:20px">Իմը</span><button class="btn ghost xs">Վերադարձնել</button>',
  }

  /* The intake's walkthrough order with two stops. Geometry: routes.js pickupToDrop (real streets), stops at points ON it,
     so the map pins and the form's rail cannot disagree. */
  window.STOPRIDE = {
    phone: '093 15-62-40', name: 'Անի Պետրոսյան',
    a: 'Մաշտոցի պող. 37, Կենտրոն', s1: 'Սայաթ-Նովա 19, դեղատուն', s2: 'Բաղրամյան 24, «Սիթի» սուպերմարկետ', b: 'Կոմիտասի պող. 22, Արաբկիր',
    km: 5.6, min: 14, fee: 200 /* tier stop_fee, illustrative: set per tariff in the console */,
    at: (f) => { const P = ROUTES.pickupToDrop.pts; return P[Math.round(f * (P.length - 1))] },
  }

  /* Map marker HTML for a route: A, numbered stops, B. done: indices already passed. */
  window.routePins = function (map, pts, o = {}) {
    const P = ROUTES.pickupToDrop.pts
    htmlMarker(map, P[0], `<div class="mk-ab${o.doneA ? ' done' : ''}">Ա</div>`, [24, 24])
    ;(o.stops || []).forEach((s, i) => htmlMarker(map, STOPRIDE.at(s.f), `<div class="mk-n${s.done ? ' done' : ''}${s.err ? ' err' : ''}" aria-label="Կանգառ ${i + 1}">${s.done ? '✓' : i + 1}</div>`, [24, 24]))
    if (!o.noB) htmlMarker(map, P[P.length - 1], '<div class="mk-ab b">Բ</div>', [24, 24])
  }
})()

/* 2026-11-04 review mockups: the rider.js gallery (one phone per state, day and night side by side), extended with the
   driver's «Sun» theme. Load after kit.js (and driver.js for driver pages, which reads ?sun=1).
   G.page({ title, sub, themes: ['light','dark','sun'], states: [{ id, label, group, note, time, html(s), map(s) }] })
   file.html                       → the review page: a switcher and each state in every theme (iframes)
   file.html?state=id&theme=dark   → one phone, one state. */
(function () {
  const q = new URLSearchParams(location.search)
  if (q.get('sun') === '1' && window.THEME === 'light') document.documentElement.dataset.sun = '1'

  function phone(cfg, st) {
    document.title = `${cfg.title} · ${st.label}`
    const s = document.createElement('main')
    s.className = 'screen' + (cfg.web ? ' web' : '')
    s.id = 's'
    s.innerHTML = st.html(s)
    document.body.appendChild(s)
    if (!cfg.web) statusBar(s, st.time)
    if (window.icons) icons()
    if (st.map) st.map(s)
    else document.fonts.ready.then(() => setTimeout(() => { document.documentElement.dataset.mapReady = 'none' }, 300))
    if (st.after) st.after(s)
  }

  function gallery(cfg) {
    document.title = cfg.title
    const themes = cfg.themes || ['light', 'dark']
    const TL = { light: 'Day', dark: 'Night', sun: 'Sun (driver high contrast)' }
    const css = document.createElement('style')
    css.textContent = `
      html,body{background:#E9E9E6;overflow:auto;height:auto} body{color:#111113;font:400 15px/22px var(--font);padding:32px 16px 64px;font-feature-settings:'tnum' 1}
      .g-head{max-width:1300px;margin:0 auto 20px} .g-head h1{font:600 28px/36px var(--font)} .g-sub{color:#5E5E63;margin-top:4px;max-width:900px}
      .g-head a{color:#2F7D0A}
      .g-sw{max-width:1300px;margin:0 auto 28px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      .g-sw b{font:500 12px/16px var(--font);color:#6B6B70;margin:0 4px 0 10px} .g-sw b:first-child{margin-left:0}
      .g-sw button{height:32px;padding:0 12px;border-radius:999px;background:#fff;color:#111113;font:500 13px/32px var(--font);white-space:nowrap}
      .g-sw button.on{background:#111113;color:#fff}
      .g-grid{max-width:1300px;margin:0 auto;display:flex;flex-direction:column;gap:40px}
      .g-cap{margin-bottom:12px;max-width:1000px} .g-cap b{font:600 17px/24px var(--font)} .g-cap span{display:block;color:#46464B;font-size:13px;line-height:19px}
      .g-pair{display:flex;gap:24px;flex-wrap:wrap} figure{display:flex;flex-direction:column;gap:8px;align-items:center;margin:0}
      figcaption{font-size:12px;color:#46464B} .g-ph{width:406px;height:860px;padding:8px;border-radius:56px;background:#0B0B0C;box-shadow:0 1px 2px rgb(0 0 0/.1),0 24px 60px rgb(0 0 0/.18)}
      .g-ph iframe{width:390px;height:844px;border:0;border-radius:48px;display:block;background:#000}
      .g-ph.web{border-radius:20px} .g-ph.web iframe{border-radius:14px}
      .g-spec{max-width:1000px;margin:0 auto 28px;background:#fff;border-radius:12px;padding:14px 18px;box-shadow:0 1px 2px rgb(0 0 0/.06)}
      .g-spec summary{font:600 15px/22px var(--font);cursor:pointer} .g-spec li{margin:4px 0 0 18px;font-size:14px;line-height:20px} .g-spec h3{font:600 14px/20px var(--font);margin-top:12px}
      .g-spec p{font-size:14px;line-height:20px;margin-top:6px;color:#46464B}
      body > a[href*="index.html#"]{display:none!important}
      @media (max-width:460px){.g-ph{zoom:.82}}`
    document.head.appendChild(css)
    let last = null
    const sw = cfg.states.map((s) => {
      const g = s.group && s.group !== last ? `<b>${s.group}</b>` : ''
      last = s.group || last
      return `${g}<button data-s="${s.id}">${s.label}</button>`
    }).join('')
    document.body.innerHTML = `<header class="g-head"><h1>${cfg.title}</h1><p class="g-sub">${cfg.sub || ''} · ${cfg.states.length} վիճակ · ${themes.map((t) => TL[t]).join(' / ')}</p>
        <p class="g-sub"><a href="../../2026-11-04-review-mockups.html">← Բոլոր 4 նոյեմբերի մոկապները</a></p></header>
      ${cfg.spec ? `<details class="g-spec"><summary>Սպեկ · ինչպես է աշխատում</summary>${cfg.spec}</details>` : ''}
      <nav class="g-sw" aria-label="States">${sw}<b>·</b><button data-s="*">Բոլորը</button></nav><div class="g-grid" id="g"></div>`
    const file = location.pathname.split('/').pop()
    const src = (s, th) => `${file}?state=${s.id}&theme=${th === 'sun' ? 'light&sun=1' : th}`
    const sec = (s) => `<section><div class="g-cap"><b>${s.label}</b>${s.note ? `<span>${s.note}</span>` : ''}</div><div class="g-pair">${themes.map((th) =>
      `<figure><div class="g-ph${cfg.web ? ' web' : ''}"><iframe title="${s.label}, ${th}" data-src="${src(s, th)}"></iframe></div><figcaption>${TL[th]}</figcaption></figure>`).join('')}</div></section>`
    let io = null
    const show = (id) => {
      if (io) io.disconnect()
      const list = id === '*' ? cfg.states : cfg.states.filter((s) => s.id === id)
      document.getElementById('g').innerHTML = list.map(sec).join('')
      document.querySelectorAll('.g-sw button').forEach((b) => b.classList.toggle('on', b.dataset.s === id))
      io = new IntersectionObserver((es) => es.forEach((e) => {
        const f = e.target
        if (e.isIntersecting) { if (!f.src || f.src === 'about:blank') f.src = f.dataset.src } else if (f.src && f.src !== 'about:blank') f.src = 'about:blank'
      }))
      document.querySelectorAll('iframe[data-src]').forEach((f) => io.observe(f))
    }
    document.querySelector('.g-sw').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return
      history.replaceState(null, '', '#' + b.dataset.s); show(b.dataset.s)
    })
    const h = location.hash.slice(1)
    show(h && (h === '*' || cfg.states.some((s) => s.id === h)) ? h : cfg.states[0].id)
  }

  window.G = {
    page(cfg) {
      const id = q.get('state')
      const st = id && cfg.states.find((s) => s.id === id)
      if (st) phone(cfg, st)
      else gallery(cfg)
    },
    i: (n, extra) => `<i data-lucide="${n}"${extra ? ' ' + extra : ''}></i>`,
    /* Stop points ON the walkthrough route (routes.js pickupToDrop), so pins and the line cannot disagree. */
    at: (f) => { const P = ROUTES.pickupToDrop.pts; return P[Math.round(f * (P.length - 1))] },
    brg: (a, b) => Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI,
    /* The office line: the company's public number is baked into every build (FEAT-11). A rider's or driver's own number
       is NEVER shown to the other side (owner, 3 Nov): every in-ride call goes through the company PBX. */
    OFFICE: (window.ECO && ECO.DISPATCH && ECO.DISPATCH.phone) || '010 55-55-55',
  }
})()

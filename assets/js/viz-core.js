/* Shared preview engine for the two visualisers:
     visualiser.html   "See your business on our website", the simple page for prospective advertisers
     placements.html   the detailed internal placement visualiser (every placement, IDs, sizes, CSV)
   Both open the real website (index.html?viz) in an iframe, add a preview booking for one placement from the
   central configuration (assets/js/ads.js), redraw the page and highlight the placement. Nothing is saved or
   published: branding and images stay in the visitor's browser. */
window.MVT_VIZCORE = (() => {
  const DISPLAY = ['super-leaderboard', 'leaderboard', 'mrec', 'mobile-banner'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Dark or light text, whichever reads better on the colour.
  const ink = hex => { const n = parseInt(String(hex).slice(1), 16), r = n >> 16, g = n >> 8 & 255, bl = n & 255; return (r * 299 + g * 587 + bl * 114) / 1000 > 150 ? '#141827' : '#fff'; };

  /* Is the site inside the frame ready to be redrawn? */
  const ready = fr => !!(fr.contentWindow && fr.contentWindow.MVT_ADS && fr.contentWindow.MVT_RENDER);

  /* Put brand b into placement p on the page inside frame fr, redraw it and return the highlighted element (or null).
     opts.tag: the label shown on the highlight; opts.hl / opts.tagBg: highlight colours. */
  function inject(fr, p, b, opts = {}) {
    const w = fr.contentWindow, d = fr.contentDocument, AA = w.MVT_ADS, MM = w.MVT;
    const booking = { id: 'VIZ-PREVIEW', advertiser: b.name, active: true, priority: 99, start: '2000-01-01', end: '2099-12-31', sample: false, url: '#', desktopArt: null, mobileArt: null };
    // Only the preview fills this placement, and the preview business is not also shown elsewhere as a sample.
    // (Arrays are changed in place: the site keeps its own references to them.)
    const drop = (l, f) => { for (let i = l.length - 1; i >= 0; i--) if (f(l[i])) l.splice(i, 1); };
    drop(AA.bookings, x => x.advertiser === b.name);
    for (const x of AA.bookings) x.placements = x.placements.filter(i => i !== p.id);
    drop(MM.partners, x => x.name === b.name);
    if (DISPLAY.includes(p.format)) AA.bookings.unshift({ ...booking, kind: 'display', label: 'Advertisement', placements: [p.id], creative: { img: b.image || 'assets/img/photos/village.jpg', logo: b.logo || '', head: b.head, sub: b.sub, cta: b.cta, tone: 'green' } });
    else if (p.format === 'partner') AA.bookings.unshift({ ...booking, kind: 'partner', label: 'Supported by', placements: [p.id], logo: { text: b.name, sub: b.village, tone: 'green' }, desc: b.desc });
    else if (p.format === 'profile') MM.partners.unshift({ name: b.name, logo: b.logo || '', line: b.head, cat: b.cat || MM.partners[0]?.cat || '', type: b.type || MM.partners[0]?.type || '', tags: '', village: b.village, hours: 'Mon to Sat, 9am to 5pm', offer: b.sub, featured: true });
    else if (p.format === 'featured-listing') { for (const e of MM.events) delete e.featured; MM.events.unshift({ title: b.head, when: '2026-12-19', time: '10am', where: b.village, cat: 'Community', free: false, featured: b.name }); }
    else if (p.format === 'ad-feature') { const a = MM.articles.find(x => p.route === 'a-' + x.id); if (a) { a.partner = b.name; a.title = b.head; a.excerpt = b.sub; if (b.image) a.photo = b.image; } }
    try { w.MVT_RENDER(); } catch (e) { console.warn(e); }
    const hl = opts.hl || '#e8590c', tagBg = opts.tagBg || hl, tagInk = opts.tagInk || '#fff';
    const css = d.createElement('style');
    css.textContent = `.viz-hit{outline:3px solid ${hl}!important;outline-offset:5px;border-radius:6px;position:relative;scroll-margin:90px}
      .viz-tag{position:absolute;z-index:20;top:-27px;left:-3px;background:${tagBg};color:${tagInk};font:700 12px/1 'Open Sans',sans-serif;padding:6px 9px;border-radius:4px 4px 0 0;white-space:nowrap;pointer-events:none}
      .viz-logo{background:#fff!important;padding:6px!important}.viz-logo img{display:block;max-width:150px;max-height:64px;object-fit:contain}`;
    d.head.append(css);
    const el = p.format === 'profile' ? [...d.querySelectorAll('[data-placement="DL-LISTING-ENHANCED"]')].find(x => x.dataset.name === b.name)
      : d.querySelector(`[data-placement="${p.id}"]`);
    if (el) brandIt(el, b, d, opts.tag || 'Your placement');
    return el || null;
  }

  function brandIt(el, b, d, tagText) {
    el.classList.add('viz-hit');
    const cr = el.querySelector('.cr');
    if (cr) { cr.style.setProperty('--ad', b.c1); const c = cr.querySelector('.cr-cta'); if (c) { c.style.background = b.c2; c.style.color = ink(b.c2); } }
    const lg = el.querySelector('.pb-logo');
    if (lg && b.logo) { lg.classList.add('viz-logo'); lg.innerHTML = `<img src="${b.logo}" alt="${esc(b.name)} logo">`; }
    else if (lg) lg.style.background = b.c1, lg.style.color = ink(b.c1);
    if (el.matches('.partner-box')) el.style.borderLeftColor = b.c1;
    const tag = d.createElement('span'); tag.className = 'viz-tag'; tag.textContent = tagText;
    el.append(tag);
  }

  // Scroll only the preview's own page (scrollIntoView would also scroll the page around it).
  function reveal(el) {
    const w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), vh = w.innerHeight;
    const y = r.height > vh * 0.6 ? r.top + w.scrollY - 90 : r.top + w.scrollY - (vh - r.height) / 2;
    w.scrollTo(0, Math.max(0, y));
  }

  // Is the element actually visible at this width?
  function shown(el) {
    const box = el.querySelector('.slot-box') || el, r = box.getBoundingClientRect(), cs = el.ownerDocument.defaultView.getComputedStyle(el);
    return { on: r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden', w: Math.round(r.width), h: Math.round(r.height) };
  }

  // Images are scaled down in the browser and kept only for this session.
  const readImg = (file, max, type) => new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL(type, 0.85)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });

  return { DISPLAY, esc, ink, ready, inject, reveal, shown, readImg };
})();

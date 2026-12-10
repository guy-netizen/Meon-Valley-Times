/* Placement visualiser.
   Reads every placement from the central configuration (assets/js/ads.js), opens the real website pages
   side by side at desktop (1280px) and mobile (390px) width, adds a preview booking for the chosen
   placement and highlights it. Sizes and visibility are measured from the rendered pages, so the
   previews always match the current site layout. Branding stays in this browser (sessionStorage). */
(() => {
  const A = window.MVT_ADS, M = window.MVT, F = A.formats, O = A.opportunities;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const W = { desktop: 1280, mobile: 390 }, H = { desktop: 900, mobile: 844 };
  const SECTION = { home: 'Home', article: 'Articles', news: 'News', 'local-life': 'Local life', 'discover-local': 'Discover local', 'whats-on': "What's on", villages: 'Our villages', moments: 'Meon Moments', campaigns: 'Seasonal campaigns' };
  const DEVICES = { both: 'Desktop and mobile', desktop: 'Desktop only', mobile: 'Mobile only' };
  const DISPLAY = ['super-leaderboard', 'leaderboard', 'mrec', 'mobile-banner'];
  const DEF = { name: 'Your business', village: "Bishop's Waltham", head: 'Your message to the valley', sub: 'A short line about your offer for local readers.', cta: 'Find out more', desc: 'A short description of your business, up to 120 characters.', c1: '#24401b', c2: '#b0d236', logo: '', image: '' };

  const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem('mvtViz:' + k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { sessionStorage.setItem('mvtViz:' + k, JSON.stringify(v)); } catch { toast('Your browser could not keep the images for this session. They still show until you leave the page.'); } };
  const st = { opp: load('opp', 'all'), page: load('page', ''), q: '', sel: null, exp: null };
  // ?embed: just the details and the two previews, for showing inside another page (the partnership finder).
  const EMBED = /[?&]embed\b/.test(location.search);
  if (EMBED) { document.documentElement.classList.add('embed'); st.opp = 'all'; st.page = ''; }
  let brand = { ...DEF, ...load('brand', {}) };
  const B = () => Object.fromEntries(Object.entries(DEF).map(([k, v]) => [k, (brand[k] ?? '').toString().trim() || v]));

  /* ---------- Placement list ---------- */
  const byId = id => A.placements.find(p => p.id === id);
  const pageKey = p => p.section + '|' + p.page;
  const pages = [];
  for (const p of A.placements) if (!pages.some(x => x.key === pageKey(p))) pages.push({ key: pageKey(p), page: p.page, section: p.section });
  const secOrder = Object.keys(SECTION);
  $('#page').innerHTML = '<option value="">All pages</option>' + secOrder.map(s => {
    const ps = pages.filter(x => x.section === s); if (!ps.length) return '';
    return `<optgroup label="${esc(SECTION[s])}">${ps.map(x => `<option value="${esc(x.key)}">${esc(x.page)}</option>`).join('')}</optgroup>`;
  }).join('');
  $('#page').value = st.page;

  const matches = p => (st.opp === 'all' || p.opportunity === st.opp) && (!st.page || pageKey(p) === st.page)
    && (!st.q || [p.id, p.name, p.page, p.village, p.position].join(' ').toLowerCase().includes(st.q.toLowerCase()));

  function renderOpps() {
    const n = k => A.placements.filter(p => (k === 'all' || p.opportunity === k) && (!st.page || pageKey(p) === st.page)).length;
    $('#opps').innerHTML = [['all', 'All placements'], ...Object.entries(O).map(([k, o]) => [k, o.name])]
      .map(([k, name]) => `<button type="button" role="tab" class="vz-opp opp-${k}" data-opp="${k}" aria-selected="${st.opp === k}">${esc(name)} <small>${n(k)}</small></button>`).join('');
  }
  function renderList() {
    const l = A.placements.filter(matches);
    $('#count').textContent = `${l.length} of ${A.placements.length} placements`;
    $('#list').innerHTML = l.map(p => `<li><button type="button" class="vz-item opp-${p.opportunity}" data-id="${p.id}" aria-current="${p.id === st.sel}">
      <span class="vz-i-name">${esc(p.name)}</span><span class="vz-i-meta"><code>${p.id}</code> · ${esc(F[p.format].name)}</span></button></li>`).join('') || '<li class="vz-empty">No placements match. Try another page or type.</li>';
    $('#list [aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Details ---------- */
  const sizeTxt = (f, d) => F[f][d] ? `${F[f][d][0]} × ${F[f][d][1]} px` : (F[f].desktop || F[f].mobile) ? 'Not shown' : 'Flexible: fits the column';
  function renderInfo(p) {
    const o = O[p.opportunity];
    $('#info').innerHTML = `<div class="vz-i-top">
        <div><p class="vz-kind opp-${p.opportunity}">${esc(o.name)}</p><h1>${esc(p.name)}</h1><p class="vz-ref">Placement ID <code>${p.id}</code></p></div>
        <div class="vz-avail"><b>${esc(DEVICES[p.devices])}</b>${p.conditions.length ? p.conditions.map(c => `<span>${esc(c)}</span>`).join('') : '<span>Always shown on this page</span>'}</div></div>
      <dl class="vz-dl">
        <div><dt>Page or section</dt><dd>${esc(p.page)} <span class="muted">(${esc(SECTION[p.section] || p.section)})</span><br><span class="muted">${esc(p.position)}</span></dd></div>
        <div><dt>Placement type</dt><dd>${esc(F[p.format].name)}<br><span class="muted">${p.type === 'exclusive' ? 'Exclusive: one business at a time' : 'Rotating: shared with other advertisers'}</span></dd></div>
        <div><dt>Desktop dimensions</dt><dd>${sizeTxt(p.format, 'desktop')}<br><span class="muted" id="dm-desktop"></span></dd></div>
        <div><dt>Mobile dimensions</dt><dd>${sizeTxt(p.format, 'mobile')}<br><span class="muted" id="dm-mobile"></span></dd></div>
        <div class="vz-wide"><dt>Creative requirements</dt><dd>${esc(F[p.format].creative)}</dd></div>
      </dl>`;
  }

  /* ---------- Previews ---------- */
  const frames = { desktop: $('#fr-desktop'), mobile: $('#fr-mobile') };
  let gen = 0;
  function loadFrames() {
    const p = byId(st.sel); if (!p) return;
    const g = ++gen;
    for (const dev of ['desktop', 'mobile']) {
      const fr = frames[dev];
      $('#meas-' + dev).textContent = ''; $('#flag-' + dev).textContent = 'Loading'; $('#flag-' + dev).className = 'vz-flag';
      $('#miss-' + dev).hidden = true;
      $('#open-' + dev).href = `index.html#${p.route}`;
      fr.onload = () => { if (g === gen) prepare(dev, p, g); };
      fr.src = `index.html?viz&n=${g}#${p.route}`;
    }
  }

  function prepare(dev, p, g) {
    const fr = frames[dev], w = fr.contentWindow, d = fr.contentDocument;
    if (!w || !w.MVT_ADS || !w.MVT_RENDER) { if (g === gen) setTimeout(() => prepare(dev, p, g), 120); return; }
    const b = B(), AA = w.MVT_ADS, MM = w.MVT;
    const booking = { id: 'VIZ-PREVIEW', advertiser: b.name, active: true, priority: 99, start: '2000-01-01', end: '2099-12-31', sample: false, url: '#', desktopArt: null, mobileArt: null };
    for (const x of AA.bookings) x.placements = x.placements.filter(i => i !== p.id); // only the preview fills this placement
    if (DISPLAY.includes(p.format)) AA.bookings.unshift({ ...booking, kind: 'display', label: 'Advertisement', placements: [p.id], creative: { img: b.image || 'assets/img/photos/village.jpg', head: b.head, sub: b.sub, cta: b.cta, tone: 'green' } });
    else if (p.format === 'partner') AA.bookings.unshift({ ...booking, kind: 'partner', label: 'Supported by', placements: [p.id], logo: { text: b.name, sub: b.village, tone: 'green' }, desc: b.desc });
    else if (p.format === 'profile') MM.partners.unshift({ name: b.name, line: b.head, cat: MM.partners[0]?.cat || '', type: MM.partners[0]?.type || '', tags: '', village: b.village, hours: 'Mon to Sat, 9am to 5pm', offer: b.sub, featured: true });
    else if (p.format === 'featured-listing') { for (const e of MM.events) delete e.featured; MM.events.unshift({ title: b.head, when: '2026-12-19', time: '10am', where: b.village, cat: 'Community', free: false, featured: b.name }); }
    else if (p.format === 'ad-feature') { const a = MM.articles.find(x => p.route === 'a-' + x.id); if (a) { a.partner = b.name; a.title = b.head; a.excerpt = b.sub; if (b.image) a.photo = b.image; } }
    try { w.MVT_RENDER(); } catch (e) { console.warn(e); }
    const css = d.createElement('style');
    css.textContent = `.viz-hit{outline:3px solid #e8590c!important;outline-offset:5px;border-radius:6px;position:relative;scroll-margin:90px}
      .viz-tag{position:absolute;z-index:20;top:-27px;left:-3px;background:#e8590c;color:#fff;font:700 12px/1 'Open Sans',sans-serif;padding:6px 9px;border-radius:4px 4px 0 0;white-space:nowrap;pointer-events:none}
      .viz-logo{background:#fff!important;padding:6px!important}.viz-logo img{display:block;max-width:150px;max-height:64px;object-fit:contain}`;
    d.head.append(css);
    const el = p.format === 'profile' ? [...d.querySelectorAll('[data-placement="DL-LISTING-ENHANCED"]')].find(x => x.dataset.name === b.name)
      : d.querySelector(`[data-placement="${p.id}"]`);
    if (el) brandIt(el, b, d);
    finish(dev, p, g, el);
    // Photos and fonts load after the first paint; re-centre once the layout settles.
    setTimeout(() => { if (g === gen && el) { reveal(el); measure(dev, el); } }, 700);
  }

  // Scroll only the preview's own page (scrollIntoView would also scroll this page).
  function reveal(el) {
    const w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), vh = w.innerHeight;
    const y = r.height > vh * 0.6 ? r.top + w.scrollY - 90 : r.top + w.scrollY - (vh - r.height) / 2;
    w.scrollTo(0, Math.max(0, y));
  }
  function brandIt(el, b, d) {
    el.classList.add('viz-hit');
    const cr = el.querySelector('.cr');
    if (cr) { cr.style.setProperty('--ad', b.c1); const c = cr.querySelector('.cr-cta'); if (c) { c.style.background = b.c2; c.style.color = ink(b.c2); } }
    const lg = el.querySelector('.pb-logo');
    if (lg && b.logo) { lg.classList.add('viz-logo'); lg.innerHTML = `<img src="${b.logo}" alt="${esc(b.name)} logo">`; }
    else if (lg) lg.style.background = b.c1, lg.style.color = ink(b.c1);
    if (el.matches('.partner-box')) el.style.borderLeftColor = b.c1;
    const tag = d.createElement('span'); tag.className = 'viz-tag'; tag.textContent = 'Your placement';
    el.append(tag);
  }
  // Dark or light text, whichever reads better on the colour.
  const ink = hex => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, bl = n & 255; return (r * 299 + g * 587 + bl * 114) / 1000 > 150 ? '#141827' : '#fff'; };

  function measure(dev, el) {
    const box = el.querySelector('.slot-box') || el, r = box.getBoundingClientRect(), cs = getComputedStyle(el, null);
    const shown = r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
    const txt = shown ? `As shown: ${Math.round(r.width)} × ${Math.round(r.height)} px` : 'Hidden at this width';
    $('#meas-' + dev).textContent = txt;
    const dm = $('#dm-' + dev); if (dm) dm.textContent = txt;
    return shown;
  }
  function finish(dev, p, g, el) {
    const flag = $('#flag-' + dev), miss = $('#miss-' + dev);
    const listed = p.devices === 'both' || p.devices === dev;
    if (!el) {
      flag.textContent = listed ? 'Not on this page yet' : `Not available on ${dev}`; flag.className = 'vz-flag off';
      miss.hidden = false;
      miss.innerHTML = listed ? `<b>Not on this page at the moment</b><span>${esc(p.conditions.join('. ') || 'This position is not drawn on the current version of the page.')}.</span>` : `<b>${esc(DEVICES[p.devices])}</b><span>This placement is not shown on ${dev}.</span>`;
      const dm = $('#dm-' + dev); if (dm) dm.textContent = 'Not on this page at the moment';
      return;
    }
    reveal(el);
    const shown = measure(dev, el);
    flag.textContent = shown ? (p.devices === 'both' ? 'Shown' : `${DEVICES[p.devices]}`) : `Not shown on ${dev}`;
    flag.className = 'vz-flag ' + (shown ? 'on' : 'off');
    if (!shown) { miss.hidden = false; miss.innerHTML = `<b>Not shown on ${dev}</b><span>The page hides this position at ${W[dev]} pixels wide.</span>`; }
  }

  /* Fit each preview to its pane, keeping real proportions: the page is laid out at its true width and scaled. */
  function fit() {
    for (const dev of ['desktop', 'mobile']) {
      const box = $('#box-' + dev), wrap = box.querySelector('.vz-fwrap'), fr = frames[dev];
      if (!box.offsetParent) continue;
      const bw = wrap.clientWidth, bh = wrap.clientHeight;
      const s = dev === 'desktop' ? bw / W.desktop : Math.min(bw / W.mobile, 1);
      fr.style.width = W[dev] + 'px';
      fr.style.height = Math.max(bh / s, dev === 'mobile' ? H.mobile * 0.5 : 300) + 'px';
      fr.style.transform = `scale(${s})`;
      box.style.setProperty('--s', s);
    }
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#stage')); else addEventListener('resize', fit);

  /* ---------- Selection ---------- */
  function select(id, push = true) {
    const p = byId(id) || A.placements.find(matches) || A.placements[0];
    st.sel = p.id;
    if (push) history.replaceState(null, '', location.search + '#' + p.id);
    renderInfo(p); renderList(); loadFrames();
  }
  function refilter() {
    save('opp', st.opp); save('page', st.page);
    renderOpps(); renderList();
    const cur = byId(st.sel);
    if (!cur || !matches(cur)) { const first = A.placements.find(matches); if (first) select(first.id); }
  }
  $('#opps').addEventListener('click', e => { const b = e.target.closest('[data-opp]'); if (!b) return; st.opp = b.dataset.opp; refilter(); });
  $('#page').addEventListener('change', e => { st.page = e.target.value; refilter(); });
  $('#q').addEventListener('input', e => { st.q = e.target.value; renderList(); });
  $('#list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); });
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId(id) && id !== st.sel) select(id, false); });

  /* Expand either preview to fill the preview area; Escape or the button returns to side by side. */
  function expand(dev) {
    st.exp = st.exp === dev ? null : dev;
    $('#stage').dataset.exp = st.exp || '';
    document.querySelectorAll('.vz-exp').forEach(b => { const on = b.dataset.exp === st.exp; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Side by side' : 'Expand'; });
    requestAnimationFrame(() => { fit(); for (const d of ['desktop', 'mobile']) { const el = frames[d].contentDocument?.querySelector('.viz-hit'); if (el) reveal(el); } });
  }
  document.querySelectorAll('.vz-exp').forEach(b => b.addEventListener('click', () => expand(b.dataset.exp)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && st.exp) expand(st.exp); });

  /* ---------- Branding ---------- */
  const fields = ['name', 'village', 'head', 'sub', 'cta', 'desc', 'c1', 'c2'];
  $('#b-village').innerHTML = M.villages.map(v => `<option>${esc(v)}</option>`).join('');
  const fillForm = () => { for (const k of fields) $('#b-' + k).value = brand[k] && brand[k] !== DEF[k] ? brand[k] : (k === 'c1' || k === 'c2' || k === 'village' ? DEF[k] : ''); };
  fillForm();
  // Open the "Try it with your business" panel straight away on larger screens, or once branding has been added.
  if (Object.keys(load('brand', {})).length || matchMedia('(min-width: 1200px) and (min-height: 860px)').matches) $('#brandBox').open = true;
  let t;
  const changed = () => { save('brand', brand); clearTimeout(t); t = setTimeout(loadFrames, 450); };
  for (const k of fields) $('#b-' + k).addEventListener('input', e => { brand[k] = e.target.value; changed(); });
  // Images are scaled down in the browser and kept only for this session.
  const readImg = (file, max, type) => new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL(type, 0.85)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
  $('#b-logo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { brand.logo = await readImg(f, 500, 'image/png'); changed(); } catch { toast('That file could not be read as an image.'); } });
  $('#b-image').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { brand.image = await readImg(f, 1400, 'image/jpeg'); changed(); } catch { toast('That file could not be read as an image.'); } });
  $('#b-reset').addEventListener('click', () => { brand = { ...DEF }; try { sessionStorage.removeItem('mvtViz:brand'); } catch {} fillForm(); $('#b-logo').value = ''; $('#b-image').value = ''; loadFrames(); });

  function toast(msg) { let el = $('#vzToast'); if (!el) { el = document.createElement('p'); el.id = 'vzToast'; el.className = 'vz-toast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = msg; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 4000); }

  /* ---------- Downloadable inventory, built from the same configuration ---------- */
  $('#dlCsv').addEventListener('click', e => {
    const base = location.href.replace(/visualiser\.html.*$/, '');
    e.currentTarget.href = URL.createObjectURL(new Blob([window.MVT_INVENTORY.csv(base)], { type: 'text/csv' }));
  });

  renderOpps();
  select(location.hash.slice(1), false);
  fit();
  // Another page on this site can pass branding in: MVT_VIZ.setBrand({ name, logo, image, c1, c2, head, sub, cta, desc, village }).
  window.MVT_VIZ = { select, state: st, frames, setBrand(o) { brand = { ...DEF, ...o }; save('brand', brand); fillForm(); clearTimeout(t); t = setTimeout(loadFrames, 250); } };
})();

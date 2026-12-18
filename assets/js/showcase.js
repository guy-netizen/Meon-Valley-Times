/* "See your business on our website": the simple, customer-facing visualiser.
   A few understandable opportunities (MVT_ADS.showcase in assets/js/ads.js), each pointing at real placements
   in the central configuration. Choosing one shows a ready-made example on the real website pages, on a
   computer and on a phone. "Try it with your business" swaps in the visitor's own name, logo, photo, message
   and colour; all of that stays in this browser (sessionStorage) and is never uploaded or published.
   The detailed internal view, with every placement, IDs, sizes and the CSV, is placements.html. */
(() => {
  const A = window.MVT_ADS, M = window.MVT, C = window.MVT_VIZCORE, esc = C.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const W = { desktop: 1280, mobile: 390 };
  const OPPS = A.showcase;
  const byId = id => A.placements.find(p => p.id === id);

  /* The ready-made example: a fictional business already used in the prototype's sample adverts. */
  const EXAMPLE = { name: 'The Corner Bakehouse', type: 'Bakery', cat: 'Food & drink', village: 'Swanmore', head: 'Sourdough since 1976', sub: 'Fresh every morning, Tuesday to Saturday, Swanmore.', cta: 'See this week\u2019s bakes', desc: 'A family bakery in Swanmore, baking for the village for fifty years.', c1: '#5a4a14', c2: '#b0d236', logo: '', image: 'assets/img/ads/bakery.jpg' };
  /* What fills any gaps once a visitor starts using their own details. */
  const BLANK = { name: 'Your business', village: "Bishop's Waltham", head: 'Your message to local readers', sub: 'A short line about your business or offer.', cta: 'Find out more', desc: 'A short description of your business.', c1: '#35401a', c2: '#b0d236', logo: '', image: 'assets/img/photos/village.jpg' };
  const FIELDS = ['name', 'head', 'c1', 'sub', 'cta', 'c2', 'village', 'desc'];

  const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem('mvtViz:' + k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { sessionStorage.setItem('mvtViz:' + k, JSON.stringify(v)); } catch { toast('Your browser could not keep your images for this visit. They still show until you leave the page.'); } };
  let mine = load('mine', {}); // only what the visitor has entered themselves
  const own = () => Object.values(mine).some(v => v && String(v).trim());
  const brand = () => { const base = own() ? BLANK : EXAMPLE; return { ...(own() ? {} : { type: EXAMPLE.type, cat: EXAMPLE.cat }), ...Object.fromEntries(Object.keys(BLANK).map(k => [k, (mine[k] ?? '').toString().trim() || base[k]])) }; };

  /* ---------- State: opportunity, its second choice (village, section, guide or campaign) and example ---------- */
  const st = { opp: OPPS[0].id, pick: {}, ex: 0, dev: 'desktop' };
  const opp = () => OPPS.find(o => o.id === st.opp) || OPPS[0];
  const pickKey = o => o.pick ? (st.pick[o.id] || o.pick.def) : '';
  const examples = () => { const o = opp(); return o.examplesFor(pickKey(o)); };
  const placement = () => { const l = examples(); return byId((l[st.ex] || l[0])[0]); };
  // Address: visualiser.html#village/WICKHAM/1 (opportunity / choice / example number), so a view can be shared.
  function readHash() {
    const [o, k, e] = decodeURIComponent(location.hash.slice(1)).split('/');
    const f = OPPS.find(x => x.id === o); if (!f) return false;
    st.opp = f.id; if (f.pick && f.pick.options.some(x => x[0] === k)) st.pick[f.id] = k;
    st.ex = Math.max(0, Math.min(Number(e) - 1 || 0, f.examplesFor(pickKey(f)).length - 1)); return true;
  }
  const writeHash = () => { const o = opp(); history.replaceState(null, '', '#' + [o.id, o.pick ? pickKey(o) : '', st.ex ? st.ex + 1 : ''].join('/').replace(/\/+$/, '')); };

  /* ---------- Opportunity cards ---------- */
  $('#cards').innerHTML = OPPS.map(o => `<li><button type="button" class="sv-card" data-opp="${o.id}" aria-pressed="false">
      <img src="${o.img}" alt="" loading="lazy"><span class="sv-card-txt"><b>${esc(o.name)}</b><span>${o.short}</span></span></button></li>`).join('');
  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('[data-opp]'); if (!b) return;
    st.opp = b.dataset.opp; st.ex = 0; show();
    if (matchMedia('(max-width: 900px)').matches) $('#detail').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- Details, second choice and example positions ---------- */
  const optgroups = opts => {
    const groups = [...new Set(opts.map(x => x[2] || ''))];
    const o = l => l.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
    return groups.length > 1 ? groups.map(g => `<optgroup label="${esc(g)}">${o(opts.filter(x => (x[2] || '') === g))}</optgroup>`).join('') : o(opts);
  };
  function facts(p) {
    const l = [];
    l.push(p.format === 'partner' ? 'Recognised as &ldquo;Supported by&rdquo; your business' : p.format === 'profile' ? 'Marked &ldquo;Enhanced profile&rdquo; in the directory' : 'Clearly labelled &ldquo;Advertisement&rdquo;');
    l.push(p.format === 'profile' ? 'Listed alongside other local businesses' : p.type === 'exclusive' ? 'One business at a time' : 'Shared in turn with other local advertisers');
    l.push({ both: 'Shown on computers and phones', desktop: 'Shown on computers', mobile: 'Shown on phones' }[p.devices]);
    for (const c of p.conditions) if (/^(Only|Never|No display)/.test(c)) l.push(esc(c));
    if (p.campaign && !M.campaigns.find(c => c.id === p.campaign)?.launched) l.push('An upcoming campaign');
    if (p.theme && (t => t && t.status !== 'live')(M.themes.find(t => t.id === p.theme))) l.push('An upcoming initiative');
    return l.map(x => `<li>${x}</li>`).join('');
  }
  function show() {
    const o = opp(), l = examples(); if (st.ex >= l.length) st.ex = 0;
    const p = placement();
    document.querySelectorAll('.sv-card').forEach(b => b.setAttribute('aria-pressed', b.dataset.opp === o.id));
    $('#oppName').textContent = o.name;
    $('#oppDesc').innerHTML = o.desc;
    $('#facts').innerHTML = facts(p);
    $('#pickBox').innerHTML = o.pick ? `<label class="sv-lbl" for="pick">${esc(o.pick.label)}</label><select id="pick">${optgroups(o.pick.options)}</select>` : '';
    if (o.pick) $('#pick').value = pickKey(o);
    $('#exBox').hidden = l.length < 2;
    $('#exList').innerHTML = l.map(([, name], i) => `<label class="sv-chip"><input type="radio" name="ex" value="${i}"${i === st.ex ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('');
    enquiryLinks(); hints();
    writeHash();
    stale.desktop = stale.mobile = true;
    loadVisible();
  }
  $('#pickBox').addEventListener('change', e => { if (e.target.id !== 'pick') return; st.pick[st.opp] = e.target.value; st.ex = Math.min(st.ex, examples().length - 1); show(); });
  $('#exList').addEventListener('change', e => { st.ex = Number(e.target.value); show(); });
  addEventListener('hashchange', () => { if (readHash()) show(); });

  /* ---------- Calls to action ---------- */
  // The enquiry form on the website is pre-filled with what the visitor was looking at.
  function interest() {
    const o = opp(), choice = o.pick ? o.pick.options.find(x => x[0] === pickKey(o))?.[1] : '', ex = examples()[st.ex]?.[1];
    return `${o.name}${choice ? ` (${choice})` : ''}${ex && examples().length > 1 ? `: ${ex}` : ''}`;
  }
  function enquiryLinks() {
    const q = new URLSearchParams({ interest: interest(), source: 'visualiser' });
    if (own() && mine.name) q.set('business', mine.name.trim());
    for (const id of ['enqBtn', 'enqBtn2']) $('#' + id).href = `index.html?${q}#enquire`;
  }
  $('#anotherBtn').addEventListener('click', () => { $('#opps').scrollIntoView({ behavior: 'smooth' }); $(`.sv-card[data-opp="${st.opp}"]`)?.focus({ preventScroll: true }); });

  /* ---------- Previews ---------- */
  const frames = { desktop: $('#fr-desktop'), mobile: $('#fr-mobile') };
  const stale = { desktop: true, mobile: true };
  const gen = { desktop: 0, mobile: 0 };
  const visible = dev => !!$('#pv-' + dev).offsetParent;
  function loadVisible() { for (const dev of ['desktop', 'mobile']) if (stale[dev] && visible(dev)) loadFrame(dev); }
  function loadFrame(dev) {
    const p = placement(), g = ++gen[dev], fr = frames[dev];
    stale[dev] = false;
    $('#miss-' + dev).hidden = true;
    fr.parentNode.classList.add('loading');
    fr.onload = () => { if (g === gen[dev]) prepare(dev, p, g); };
    fr.src = `index.html?viz&n=${g}#${p.route}`;
  }
  function prepare(dev, p, g) {
    const fr = frames[dev];
    if (!C.ready(fr)) { if (g === gen[dev]) setTimeout(() => prepare(dev, p, g), 120); return; }
    const el = C.inject(fr, p, brand(), { tag: own() ? 'Your business here' : 'Example: your business here', hl: '#b0d235', tagBg: '#35401a' });
    const miss = $('#miss-' + dev);
    const place = () => {
      if (g !== gen[dev]) return;
      fr.parentNode.classList.remove('loading');
      if (!el) { miss.hidden = false; miss.textContent = 'This position appears on the live page when it is running. Choose another example to see more.'; return; }
      const s = C.shown(el);
      if (!s.on) { miss.hidden = false; miss.textContent = dev === 'mobile' ? 'This position is shown on computers. On phones, choose another example.' : 'This position is shown on phones.'; return; }
      C.reveal(el);
    };
    place();
    // Photos and fonts load after the first paint; re-centre once the layout settles.
    setTimeout(place, 700);
  }

  /* Each page is laid out at its true width (1280 or 390 pixels) and scaled to fit its frame. */
  function fit() {
    for (const dev of ['desktop', 'mobile']) {
      const fr = frames[dev], wrap = fr.parentNode;
      if (!visible(dev)) continue;
      const s = wrap.clientWidth / W[dev];
      fr.style.width = W[dev] + 'px';
      fr.style.height = wrap.clientHeight / s + 'px';
      fr.style.transform = `scale(${s})`;
    }
    loadVisible();
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#stage')); else addEventListener('resize', fit);

  /* Desktop or mobile, on screens too narrow to show both side by side. */
  function setDev(dev) {
    st.dev = dev; $('#stage').dataset.dev = dev;
    document.querySelectorAll('#devs [data-dev]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dev === dev));
    requestAnimationFrame(fit);
  }
  $('#devs').addEventListener('click', e => { const b = e.target.closest('[data-dev]'); if (b) setDev(b.dataset.dev); });

  /* ---------- Try it with your business ---------- */
  $('#b-village').innerHTML = M.villages.map(v => `<option>${esc(v)}</option>`).join('');
  function fillForm() {
    for (const k of FIELDS) { const el = $('#b-' + k); el.value = mine[k] || (el.type === 'color' ? BLANK[k] : k === 'village' ? BLANK.village : ''); }
    $('#b-name').placeholder = 'Your business name'; $('#b-head').placeholder = 'For example, Fresh bread every morning';
    $('#b-sub').placeholder = BLANK.sub; $('#b-cta').placeholder = BLANK.cta; $('#b-desc').placeholder = 'Up to 120 characters';
  }
  /* Where the logo and photograph appear in the chosen position, so an upload never seems to do nothing. */
  const WHERE = {
    logo: { display: 'Shown beside your headline in this advert.', partner: 'Shown in the supporter box.', profile: 'Shown on your directory listing.' },
    image: { display: 'Used as the background of this advert.', partner: 'Supporter recognition shows your logo, name and description, not a photograph.', profile: 'Directory listings show your logo, not a photograph.' },
  };
  function hints() {
    const f = placement().format, kind = C.DISPLAY.includes(f) ? 'display' : f;
    for (const k of ['logo', 'image']) {
      $(`#${k}Hint`).textContent = WHERE[k][kind] || (k === 'logo' ? 'This position does not show a logo.' : 'This position does not show a photograph.');
      $(`#${k}State`).hidden = !mine[k];
    }
  }
  document.addEventListener('click', e => { const k = e.target.closest('[data-clear]')?.dataset.clear; if (!k) return; delete mine[k]; $('#b-' + k).value = ''; changed(); });
  function status() {
    hints();
    $('#showing').innerHTML = own() ? 'Showing your business. Only you can see this preview: nothing has been uploaded or published.'
      : `Showing an example business, ${esc(EXAMPLE.name)}. <button type="button" class="sv-link" data-try>Try it with your business</button>`;
  }
  function openBrand(on) {
    $('#brand').hidden = !on; $('#stage').classList.toggle('branding', on);
    $('#tryBtn').setAttribute('aria-expanded', on); $('#tryBtn').textContent = on ? 'Hide my business details' : 'Try it with your business';
    if (on) { $('#brand').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); setTimeout(() => $('#b-name').focus({ preventScroll: true }), 300); }
    requestAnimationFrame(fit);
  }
  $('#tryBtn').addEventListener('click', () => openBrand($('#brand').hidden));
  $('#brandClose').addEventListener('click', () => { openBrand(false); $('#tryBtn').focus(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-try]')) openBrand(true); });
  let t;
  const changed = () => { save('mine', mine); status(); enquiryLinks(); clearTimeout(t); t = setTimeout(() => { stale.desktop = stale.mobile = true; loadVisible(); }, 450); };
  for (const k of FIELDS) $('#b-' + k).addEventListener('input', e => { mine[k] = e.target.value; changed(); });
  $('#b-logo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { mine.logo = await C.readImg(f, 500, 'image/png'); changed(); } catch { toast('That file could not be read as an image.'); } });
  $('#b-image').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { mine.image = await C.readImg(f, 1400, 'image/jpeg'); changed(); } catch { toast('That file could not be read as an image.'); } });
  $('#b-reset').addEventListener('click', () => { mine = {}; try { sessionStorage.removeItem('mvtViz:mine'); } catch {} fillForm(); $('#b-logo').value = ''; $('#b-image').value = ''; changed(); });

  function toast(msg) { let el = $('#svToast'); if (!el) { el = document.createElement('p'); el.id = 'svToast'; el.className = 'sv-toast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = msg; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 4000); }

  /* ---------- Start: a ready-made example, no details needed ---------- */
  fillForm(); status();
  readHash();
  setDev(matchMedia('(max-width: 640px)').matches ? 'mobile' : 'desktop');
  show();
  fit();
})();

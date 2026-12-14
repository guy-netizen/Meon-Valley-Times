/* The placement inventory as a table: one row per placement, built from the central configuration
   (assets/js/data.js and assets/js/ads.js). Used by the downloadable CSV (tools/export-placements.js)
   and by the placement visualiser's download button, so both always list the same columns. */
window.MVT_INVENTORY = (() => {
  const M = window.MVT, A = window.MVT_ADS, { formats, opportunities, placements, bookings, house } = A;
  const TODAY = '2026-12-09'; // the prototype's "today"
  const SECTION = { home: 'Home', article: 'Articles', news: 'News', 'local-life': 'Local life', 'discover-local': 'Discover local', 'whats-on': "What's on", villages: 'Our villages', moments: 'Meon Moments', campaigns: 'Seasonal campaigns' };
  const sub = p => p.category ? M.sections.find(s => s.id === p.category)?.name : p.theme ? M.themes.find(t => t.id === p.theme)?.name : p.guide ? M.guides.find(g => g.id === p.guide)?.name : p.campaign ? M.campaigns.find(c => c.id === p.campaign)?.name : '';
  const pageType = p => p.section === 'home' ? 'Homepage' : p.id === 'ART-AD-FEATURE' ? 'Article page (paid content)' : p.section === 'article' ? 'Article page'
    : p.category ? 'News section page' : p.theme ? 'Thematic page' : p.guide ? 'Directory guide page' : p.village ? 'Village page' : p.id === 'VIF-PARTNER' ? 'Initiative (Village in focus)'
    : p.section === 'moments' ? 'Community feature page (Meon Moments)' : p.campaign ? 'Seasonal campaign page' : 'Section hub page';
  const size = (f, d) => formats[f][d] ? formats[f][d].join('x') : formats[f].desktop || formats[f].mobile ? 'Not shown' : 'Flexible (' + formats[f].note.replace(/\. No fixed pixel size\.$/, '').replace(/\.$/, '') + ')';
  const devices = { both: 'Desktop and mobile', desktop: 'Desktop only', mobile: 'Mobile only' };
  const live = b => b.active && b.start <= TODAY && TODAY <= b.end;
  const guideCats = g => M.guides.find(x => x.id === g)?.cats || [];
  function status(p) {
    if (p.conditions.some(c => c.startsWith('Section in development'))) return 'Inactive (theme in development, preview only)';
    if (p.guide && !M.partners.some(x => guideCats(p.guide).includes(x.cat))) return 'Inactive (guide has no listings yet, preview only)';
    if (p.campaign && !M.campaigns.find(c => c.id === p.campaign)?.launched) return 'Inactive (campaign not launched, preview only)';
    if (p.conditions.some(c => c.startsWith('Appears once'))) return 'Inactive (category has no stories yet, preview only)';
    if (p.id === 'DL-LISTING-ENHANCED') return 'Active (illustrative sample profiles shown; no confirmed business)';
    if (p.id === 'WO-FEATURED-EVENT') return 'Active (illustrative sample listing shown; no confirmed advertiser)';
    if (p.id === 'ART-AD-FEATURE') return 'Active (illustrative sample feature shown; no confirmed advertiser)';
    return bookings.some(b => live(b) && b.placements.includes(p.id)) ? 'Active (illustrative sample booking shown; no confirmed advertiser)' : 'Active (unsold)';
  }
  const sensitive = p => p.id === 'MOMENTS-PARTNER' ? 'No display advertising on Meon Moments; supporter recognition only'
    : p.section === 'article' && p.id !== 'ART-AD-FEATURE' ? 'Switched off on articles marked sensitive and on paid partner content'
    : p.id === 'ART-AD-FEATURE' ? 'Not offered on sensitive subjects' : 'None at page level (the sensitive rule applies to article pages)';
  const cols = BASE => [
    ['Unique placement reference', p => p.id],
    ['Placement name', p => p.name],
    ['Opportunity type', p => opportunities[p.opportunity].name],
    ['Website section', p => SECTION[p.section] || p.section],
    ['Subsection or theme', sub],
    ['Village', p => p.village || ''],
    ['Page type', pageType],
    ['Advertising or partnership type', p => p.format === 'partner' ? 'Partnership (Supported by recognition)' : p.format === 'profile' ? 'Enhanced business profile' : p.format === 'featured-listing' ? 'Featured listing (Advertisement)' : p.format === 'ad-feature' ? 'Advertisement feature (Paid for by)' : 'Display advertising'],
    ['Format', p => formats[p.format].name],
    ['Desktop dimensions', p => size(p.format, 'desktop')],
    ['Mobile dimensions', p => size(p.format, 'mobile')],
    ['Availability', p => devices[p.devices]],
    ['When it appears', p => p.conditions.join('; ') || 'Always'],
    ['Exclusive or rotating', p => p.type === 'exclusive' ? 'Exclusive' : 'Rotating'],
    ['Current status', status],
    ['Sensitive-content exclusions', sensitive],
    ['House promotion fallback', p => p.house ? `${p.house}: ${house[p.house].head}` : p.format === 'partner' || p.format === 'mrec' || /LB/.test(p.id) ? 'None (collapses when unsold)' : 'Not applicable'],
    ['Position on page', p => p.position],
    ['Creative requirements', p => formats[p.format].creative],
    ['Preview page URL', p => `${BASE}?preview=ads#${p.route}`],
    ['Visualiser URL', p => `${BASE}visualiser.html#${p.id}`],
  ];
  const q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const csv = base => '\ufeff' + [cols(base).map(c => q(c[0])).join(','), ...placements.map(p => cols(base).map(c => q(c[1](p) ?? '')).join(','))].join('\r\n') + '\r\n';
  const rows = base => placements.map(p => Object.fromEntries(cols(base).map(([k, f]) => [k, f(p) ?? ''])));
  return { csv, rows, columns: base => cols(base).map(c => c[0]) };
})();

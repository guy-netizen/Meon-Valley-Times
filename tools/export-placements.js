// Writes the placement inventory from the central configuration (assets/js/ads.js):
//   assets/data/placements.json  for the partnership visualiser and any other tool
//   assets/data/placements.csv   the downloadable inventory (opens in Excel or Google Sheets)
// Run after editing assets/js/ads.js or adding pages:  node tools/export-placements.js [site address]
// Both visualisers (visualiser.html and the internal placements.html) read ads.js directly, so it never needs this step.
const path = require('path'), fs = require('fs');
global.window = {};
require(path.join(__dirname, '../assets/js/data.js'));
require(path.join(__dirname, '../assets/js/ads.js'));
const M = window.MVT, A = window.MVT_ADS;
const { formats, opportunities, placements, bookings, house, reporting } = A;
const BASE = (process.argv[2] || 'https://meon-valley-times-prototype.netlify.app/').replace(/\/?$/, '/');
const DATA = path.join(__dirname, '../assets/data');

const out = { generated: new Date().toISOString().slice(0, 10), note: 'Prototype inventory. All bookings are fictional samples.', formats, opportunities, placements, bookings: bookings.map(({ creative, ...b }) => b), reporting };
fs.writeFileSync(path.join(DATA, 'placements.json'), JSON.stringify(out, null, 2) + '\n');

require(path.join(__dirname, '../assets/js/inventory.js'));
fs.writeFileSync(path.join(DATA, 'placements.csv'), window.MVT_INVENTORY.csv(BASE));
console.log(placements.length, 'placements,', bookings.length, 'bookings ->', 'assets/data/placements.json, assets/data/placements.csv');

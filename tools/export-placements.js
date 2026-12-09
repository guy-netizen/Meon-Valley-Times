// Writes assets/data/placements.json from the central configuration, for the partnership visualiser.
// Run after editing assets/js/ads.js:  node tools/export-placements.js
const path = require('path'), fs = require('fs');
global.window = {};
require(path.join(__dirname, '../assets/js/data.js'));
require(path.join(__dirname, '../assets/js/ads.js'));
const { formats, placements, bookings, reporting } = window.MVT_ADS;
const out = { generated: new Date().toISOString().slice(0, 10), note: 'Prototype inventory. All bookings are fictional samples.', formats, placements, bookings: bookings.map(({ creative, ...b }) => b), reporting };
fs.writeFileSync(path.join(__dirname, '../assets/data/placements.json'), JSON.stringify(out, null, 2) + '\n');
console.log(placements.length, 'placements,', bookings.length, 'bookings');

import { list, table, bars, cols, code } from './cards.js';
import { AUCTIONS } from './capacity.js';

// Consultant track. PJM: 2029/30 Base Residual Auction report and ELCC class ratings. MISO: 2026/27 Planning Resource Auction results (April 2026). ISO-NE: FERC approval of the prompt auction, March 2026.
// NYISO: CME's guide to the ICAP market. California: CPUC slice-of-day fact sheet. SPP: planning reserve margin release. ERCOT offer caps: Yes Energy. Winter Storm Elliott: PJM Inside Lines, December 2023. Links are in the README.
// The peaker is illustrative. Every total is computed here.
const PK = { mw: 100, cost: 60, px: 110, hours: 400, fixed: 4e6 };
const EARN = (PK.px - PK.cost) * PK.mw * PK.hours, GAP = PK.fixed - EARN, KWYR = GAP / (PK.mw * 1000), MWDAY = (KWYR * 1000) / 365;
const PJM = AUCTIONS[AUCTIONS.length - 1][1], HIST = [['24/25', 28.92], ['25/26', 269.92], ...AUCTIONS.map(([y, v]) => [y.slice(2), v])];
const SHORT = 16313, UNCAP = 594;
const ELCC = [['Nuclear', 96], ['Gas, combined cycle', 75], ['4-hour battery', 57], ['Onshore wind', 37], ['Tracking solar', 7]];   // % of installed MW, 2029/30
const pay = (pct) => (100 * pct / 100) * PJM * 365, M = (v) => (v / 1e6).toFixed(2);
const SEASONS = [['Summer', 424.3, 92], ['Fall', 33.92, 91], ['Winter', 35.97, 90], ['Spring', 7.61, 92]];                              // $/MW-day and days, most MISO zones
const YEAR = SEASONS.reduce((a, [, p, d]) => a + p * d, 0), AVG = YEAR / 365, SUMSHARE = (SEASONS[0][1] * SEASONS[0][2]) / YEAR;
const n = (x) => Math.round(x).toLocaleString('en-US'), two = (x) => x.toFixed(2);
const PADS = [['caiso', 1.0, 8.0, 'yellow', 'California'], ['spp', 3.4, 6.0, 'yellow', 'SPP'], ['ercot', 6.6, 7.6, 'flame', 'Texas'], ['miso', 3.2, 2.8, 'blue', 'MISO'], ['pjm', 6.2, 4.2, 'blue', 'PJM'], ['ny', 6.2, 1.4, 'blue', 'New York'], ['ne', 8.3, 1.0, 'blue', 'New England']];

export default {
  id: 'capmarkets', group: 'consultant', track: 'consultant', title: 'Capacity by Region', icon: 'layers', time: 15, level: 'Advanced',
  tagline: 'Why plants are paid to be ready, how seven US regions handle it, and what 100 MW of each technology would earn.',
  stats: [
    { id: 'gap', label: 'Missing money', icon: 'chart' }, { id: 'pjm', label: 'PJM 2029/30', icon: 'gauge' },
    { id: 'batt', label: '100 MW battery', icon: 'battery' }, { id: 'miso', label: 'MISO summer', icon: 'sun' },
  ],
  legend: [['#7db4e0', 'auction'], ['#f1c96f', 'rule, no auction'], ['#e8834d', 'energy only']],
  learn: [
    { t: 'What missing money means', at: 0 }, { t: 'Which regions run a capacity auction', at: 1 },
    { t: 'What PJM’s latest auction showed', at: 2 }, { t: 'How accreditation turns MW into revenue', at: 3 },
    { t: 'Why MISO has four prices a year', at: 4 }, { t: 'How New York and New England differ', at: 5 },
    { t: 'What happens where there is no auction', at: 6 }, { t: 'What a failed plant can owe', at: 7 },
  ],
  build(s) {
    s.floor(10, 10, 'grass');
    // Step 1: fixed costs as one column, split into what energy sales cover and what they do not.
    s.box('plant', 1.2, 4.6, 0, 1.8, 1.5, 1.1, 'steel', { until: 0, label: { t: `${PK.mw} MW peaker`, icon: 'flame' } });
    s.cyl('plant', 1.6, 5.0, 1.1, 0.22, 1.1, 'concrete', { until: 0, k: 9.4, shadow: false });
    s.box('earn', 5.4, 5.4, 0, 1.6, 1.6, 1.3 * (EARN / GAP), 'green', { until: 0 });
    s.box('gap', 5.4, 5.4, 1.3 * (EARN / GAP), 1.6, 1.6, 1.3, 'red', { until: 0, k: 14.1, shadow: false, label: { t: 'missing money', icon: 'chart' } });
    s.label('earn:l', 6.2, 6.2, 0.3, { t: 'from energy' }, { until: 0, dy: 6 });
    // One pad per region, west on the left and east on the right. The colour shows the design.
    PADS.forEach(([id, x, y, c, t]) => [[1, 2], [4, 7]].forEach(([from, until]) => s.box(id, x, y, 0, 1.5, 1.5, 0.35, c, { from, until, label: { t }, ...(id === 'miso' && from ? { lopt: { dy: from > 1 ? 34 : -22 } } : {}) })));
    s.box('pjm', 6.5, 4.5, 0.35, 0.9, 0.9, PJM / 130, 'navy', { from: 2, until: 2, k: 14.2, shadow: false, label: { t: `$${PJM}` } });
    SEASONS.forEach(([t, p], i) => s.box('miso', 3.3 + (i % 2) * 0.7, 2.9 + (i > 1 ? 0.7 : 0), 0.35, 0.55, 0.55, Math.max(0.1, p / 150), ['orange', 'dirt', 'white', 'green'][i], { from: 4, until: 4, k: 9.1 + (i % 2) * 0.3 + (i > 1 ? 0.3 : 0), shadow: false }));
    s.label('sum:l', 3.6, 3.2, 0.35 + SEASONS[0][1] / 150, { t: `summer $${SEASONS[0][1].toFixed(2)}`, icon: 'sun' }, { from: 4, until: 4, dy: -14, dx: -30 });
    // Step 4: built MW in white, credited MW in green.
    [['Nuclear', 'nuke', 0.8, 7.0], ['4-hour battery', 'bat', 4.0, 5.2], ['Tracking solar', 'sol', 7.2, 3.4]].forEach(([name, id, x, y]) => {
      const f = ELCC.find(([t]) => t === name)[1] / 100;
      s.box(id, x, y, 0, 1.4, 1.4, 2 * f, 'green', { from: 3, until: 3 });
      s.box(id, x, y, 2 * f, 1.4, 1.4, 2 * (1 - f), 'white', { from: 3, until: 3, k: x + y + 2.9, shadow: false, label: { t: `${name.toLowerCase()} ${n(f * 100)} MW` } });
    });
    s.box('fail', 6.5, 4.5, 0.35, 0.9, 0.9, 0.6, 'red', { from: 7, until: 7, k: 14.2, shadow: false, label: { t: 'plants that failed', icon: 'flame' } });
    s.flow('f-gap', [[3.0, 5.6, 0.05], [5.4, 6.2, 0.05]], 'cash', { until: 0, cls: 'slow' });
    s.flow('f-fine', [[6.4, 5.7, 0.4], [5.0, 8.0, 0.05], [3.4, 9.2, 0.05]], 'cash', { from: 7, until: 7 });
    s.card('why', 'ONE YEAR FOR A PEAKER', code([`earns  ($${PK.px} − $${PK.cost}) × ${PK.mw} MW × ${PK.hours} h`, `       = $${n(EARN)}`, `needs  $${n(PK.fixed)} of fixed cost`, `short  $${n(GAP)}`, '', `       $${two(KWYR)} per kW-year`, `       $${two(MWDAY)} per MW-day`], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 138, until: 0 });
    s.card('map', 'WHO BUYS CAPACITY, AND WHEN', table(['Region', 'How', 'When'], [['PJM', 'auction', 'up to 3 years ahead'], ['MISO', 'auction', 'each spring, 4 seasons'], ['New York', 'auctions', '6 months, then monthly'], ['New England', 'auction', '3 years, soon 1 month'], ['California', 'contracts', 'checked by the state'], ['SPP', 'contracts', 'summer and winter test'], ['Texas', 'none', 'energy and reserves only']], { cols: [12, 88, 152], rowH: 18, W: 288 }), { w: 300, h: 176, from: 1, until: 1 });
    s.card('pjm', 'PJM AUCTION PRICES, $/MW-DAY', cols(HIST.map(([label, value], i) => ({ label, value, color: i === HIST.length - 1 ? '#9fcdf0' : '#dfe0da' })), { fmt: (v) => v.toFixed(0), y0: 48, h: 92 }), { w: 300, h: 164, from: 2, until: 2 });
    s.card('elcc', 'MW CREDITED FOR EACH 100 MW BUILT', bars(ELCC.map(([label, value]) => ({ label, value, color: '#a6d38b' })), { w: 300, labelW: 128, max: 100, fmt: (v) => `${v}`, y0: 38, h: 15, gap: 9, note: 'PJM class ratings for 2029/30' }), { w: 300, h: 174, from: 3, until: 3 });
    s.card('miso', 'MISO 2026/27, $/MW-DAY', bars(SEASONS.map(([label, value], i) => ({ label, value, color: ['#f0c08f', '#d9c4a0', '#dfe0da', '#a6d38b'][i] })), { w: 300, labelW: 62, fmt: (v) => `$${two(v)}`, y0: 38, h: 18, gap: 11, note: `most zones; the year averages $${two(AVG)} by days` }), { w: 300, h: 168, from: 4, until: 4 });
    s.card('ne', 'NEW YORK, THEN NEW ENGLAND', list([['Six-month strip', 'New York, twice a year'], ['Monthly auctions', 'New York, to adjust the position'], ['Spot auction', 'New York, mandatory, just before the month'], ['One month ahead', 'New England, first in 2028']], { gap: 33 }), { w: 300, h: 170, from: 5, until: 5 });
    s.card('no', 'NO CENTRAL AUCTION', table(['Region', 'The test', 'If short'], [['California', 'every hour of the day', 'state penalty'], ['SPP', 'margin, 16% and 36%', 'a payment'], ['Texas', 'none', 'no penalty']], { cols: [12, 78, 206], rowH: 26, W: 288 }), { w: 300, h: 134, from: 6, until: 6 });
    s.card('ell', 'WINTER STORM ELLIOTT IN PJM', bars([{ label: 'First bills', value: 1.8, color: '#f1b3a3' }, { label: 'After settlement', value: 1.25, color: '#f6d77e' }], { w: 300, labelW: 108, fmt: (v) => `$${v}B`, y0: 42, h: 20, gap: 14, note: 'penalties for December 23 and 24, 2022' }), { w: 300, h: 140, from: 7 });
  },
  steps: [
    {
      short: 'Why', tag: 'NUMBERS', title: 'Energy sales may not cover a plant',
      body: [`A ${PK.mw} MW gas peaker makes power for $${PK.cost}. It runs ${PK.hours} hours a year, when prices average $${PK.px}, so it earns $${PK.px - PK.cost} × ${PK.mw} × ${PK.hours} = $${(EARN / 1e6).toFixed(1)} million. Its fixed costs are $${(PK.fixed / 1e6).toFixed(1)} million.`,
        `Price caps and spare supply hold energy prices down, so the gap stays open. This is called missing money. A capacity payment of $${two(MWDAY)} per MW-day would close it for this plant.`],
      callout: { k: 'key', t: 'Energy pays a plant for what it produces. Capacity pays it to be there at the peak.' },
      focus: ['plant', 'earn', 'gap'], flows: ['f-gap'], stats: { gap: `$${two(MWDAY)}/MW-day` },
    },
    {
      short: 'Seven regions', tag: 'CONCEPT', title: 'Seven regions, three answers',
      body: ['PJM, MISO, New York and New England run capacity auctions. California and the Southwest Power Pool make each supplier prove that it has enough, with no central auction. Texas pays for energy and reserves only.',
        'The same plant can earn capacity money in one region and none in the next. When a client asks what a project is worth, first ask which rules it sits under.'],
      callout: { k: 'know', t: 'The floor runs roughly west to east, from left to right. It is not a map to scale.' },
      focus: PADS.map(([id]) => id), flows: [],
    },
    {
      short: 'PJM', tag: 'NUMBERS', title: 'The largest auction hit its cap',
      body: [`The auction for 2029/30, posted December 22, 2026, cleared at the cap of $${PJM} per MW-day. That is $${two(PJM * 365 / 1000)} per kW-year, the unit most project models use. Without the cap it would have cleared near $${UNCAP}.`,
        `Even so, PJM bought ${n(SHORT)} MW less than it wanted. The reserve margin came out at 7.1% against a target of 20.4%.`],
      callout: { k: 'warn', t: 'Under current rules this was the last auction with that cap. Check what replaces it before you forecast later years.' },
      focus: ['pjm'], flows: [], stats: { pjm: `$${PJM}` },
    },
    {
      short: 'Credited MW', tag: 'NUMBERS', title: 'One MW built is not one MW sold',
      body: ['PJM rates each type of plant by how much it helps when supply is tight. The rating is called ELCC. For 2029/30 it is 57% for a 4-hour battery and 7% for tracking solar.',
        `Revenue follows the credited MW. A 100 MW battery earns 57 × $${PJM} × 365 = $${M(pay(57))} million a year. Tracking solar of the same size earns $${M(pay(7))} million, and a combined-cycle gas plant $${M(pay(75))} million.`],
      callout: { k: 'warn', t: 'Ratings change every year as the mix of plants changes. A 15-year forecast with a flat rating is a red flag.' },
      focus: ['nuke', 'bat', 'sol'], flows: [], stats: { batt: `$${M(pay(57))}M a year` },
    },
    {
      short: 'MISO', tag: 'NUMBERS', title: 'Four seasons, four prices',
      body: [`MISO holds one auction each spring for the four seasons that start on June 1. For 2026/27 most zones cleared at $${two(SEASONS[0][1])} for summer and $${two(SEASONS[3][1])} for the next spring. By days, the year averages $${two(AVG)}.`,
        `Summer is ${n(SUMSHARE * 100)}% of the year’s money. A year earlier it cleared at $666.50. A sloped demand curve, used since 2025, keeps a small surplus from sending the price to zero.`],
      callout: { k: 'key', t: 'A plant under repair in summer loses most of its yearly capacity income here.' },
      focus: ['miso', 'sum'], flows: [], stats: { miso: `$${two(SEASONS[0][1])}` },
    },
    {
      short: 'Northeast', tag: 'CONCEPT', title: 'Buying close to the month',
      body: ['New York sells capacity in a six-month strip, then in monthly auctions, and last in a spot auction just before each month. The spot auction is mandatory and uses a sloped demand curve.',
        'New England has bought three years ahead. It is moving to an auction held about one month before delivery, with the first one planned for 2028.'],
      callout: { k: 'know', t: 'Buying early gives a developer a price to borrow against. Buying late rests on a better forecast of demand.' },
      focus: ['ny', 'ne'], flows: [],
    },
    {
      short: 'No auction', tag: 'CONCEPT', title: 'No auction: a rule or a price',
      body: ['Since 2025 California has made suppliers show contracts for every hour of the day. SPP sets a reserve margin of 16% for summer and 36% for winter, and charges those who miss it.',
        'ERCOT in Texas has no capacity payment. High energy and reserve prices in a few tight hours must cover a plant’s fixed costs. Offers are capped at $5,000 per MWh day-ahead and $2,000 in real time, and income swings from year to year.'],
      callout: { k: 'key', t: 'With no auction there is no public price. Capacity is sold in private contracts, so ask brokers for recent deals.' },
      focus: ['caiso', 'spp', 'ercot'], flows: [],
    },
    {
      short: 'Penalties', tag: 'PROBLEM', title: 'Paid all year, tested in a few hours',
      body: ['A plant that sells capacity must offer its power, and must run when it is called. During Winter Storm Elliott, on December 23 and 24, 2022, many PJM plants did not.',
        'PJM billed about $1.8 billion in penalties. A settlement that FERC approved in December 2023 cut the total by nearly a third, to about $1.25 billion.'],
      callout: { k: 'warn', t: 'A forecast that counts capacity income should also count the chance of a penalty, above all for a plant with no firm fuel supply.' },
      focus: ['pjm', 'fail'], flows: ['f-fine'],
    },
  ],
};

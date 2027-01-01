import { house, pylon } from './common.js';
import { list, table, bars, code, row } from './cards.js';

// Trader track. General ISO practice. PJM regulation: insidelines.pjm.com "Regulation Redesign Enters Final Phase" (one signal from Oct 1, 2025; up and down bought separately from Dec 1, 2026).
// ERCOT co-optimisation: ercot.com news release, Dec 5, 2025. Reactive power: FERC Order No. 904 (Oct 17, 2024). ERCOT battery revenue: Modo Energy, August 2025. Plant sizes and prices are illustrative and computed here.
const BIG = 1200, HELD = [['Hydro', 300, '#9fcdf0'], ['Batteries', 200, '#a6d38b'], ['Gas plants', BIG - 500, '#f6d77e']];   // MW held back to cover the biggest plant
const LMP = 50, CHEAP = 30, DEAR = 48, SHORT = 850;
const REG = 800, UNIT = 100, FILL = REG / UNIT;
const n = (x) => x.toLocaleString('en-US');

export default {
  id: 'ancillary', group: 'trader', track: 'trader', title: 'Ancillary Services', icon: 'gauge', time: 13, level: 'Advanced',
  tagline: 'The services sold beside energy: regulation, reserves, voltage and black start, and how each one gets its price.',
  stats: [
    { id: 'reg', label: 'Regulation signal', icon: 'gauge' }, { id: 'res', label: 'Reserve held', icon: 'shield' },
    { id: 'opp', label: 'Reserve must pay', icon: 'chart' }, { id: 'sat', label: 'Batteries to fill it', icon: 'battery' },
  ],
  legend: [['#e8a33a', 'power'], ['#d9b400', 'operator signal']],
  learn: [
    { t: 'Which services are sold beside energy', at: 0 }, { t: 'What regulation pays for', at: 1 },
    { t: 'How reserves are sized and sorted', at: 2 }, { t: 'Why a reserve price follows the energy price', at: 3 },
    { t: 'What happens to prices when reserves run short', at: 4 }, { t: 'Why voltage and black start stay local', at: 5 },
    { t: 'How quickly a small market fills up', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'grass');
    s.box('iso', 1.0, 4.4, 0, 1.6, 1.6, 1.2, 'navy', { label: { t: 'grid operator', icon: 'gauge' } });
    s.cyl('big', 2.0, 1.7, 0, 0.95, 1.7, 'concrete', { label: { t: 'big plant', icon: 'atom' }, until: 1 });
    s.cyl('big', 2.0, 1.7, 0, 0.95, 1.7, 'red', { label: { t: 'tripped', icon: 'atom' }, from: 2, until: 2 });
    s.cyl('big', 2.0, 1.7, 0, 0.95, 1.7, 'concrete', { from: 3, label: { t: 'big plant', icon: 'atom' } });
    s.box('gas', 4.4, 4.0, 0, 1.6, 1.4, 1.0, 'steel', { label: { t: 'gas plant', icon: 'flame' } });
    s.cyl('gas', 4.8, 4.35, 1.0, 0.2, 1.1, 'concrete', { k: 11, shadow: false });
    s.box('bat', 3.4, 7.4, 0, 1.6, 1.1, 0.75, 'green', { label: { t: 'battery', icon: 'battery' } });
    for (let i = 0; i < 3; i++) s.box('bats', 5.3 + i * 1.15, 8.2, 0, 0.9, 0.9, 0.65, 'green', { from: 6, ...(i === 1 ? { label: { t: 'more batteries', icon: 'battery' } } : {}) });
    s.raw('wire', pylon(6.6, 2.4, 2.2) + pylon(6.6, 6.2, 2.2), { k: 11 });
    house(s, 'town', 8.0, 5.4, { label: { t: 'town', icon: 'house' } }); house(s, 'town', 8.0, 3.4);
    s.flow('f-big', [[2.9, 1.9, 0.05], [6.6, 2.4, 0.05], [6.6, 2.4, 2.1], [6.6, 6.2, 2.1]], 'hv', { until: 1 });
    s.flow('f-big', [[2.9, 1.9, 0.05], [6.6, 2.4, 0.05], [6.6, 2.4, 2.1], [6.6, 6.2, 2.1]], 'hv', { from: 3 });
    s.flow('f-town', [[6.6, 6.2, 2.1], [6.6, 6.2, 0.05], [8.0, 6.0, 0.05]], 'electric', {});
    s.flow('f-gas', [[6.0, 4.8, 0.05], [6.6, 6.2, 0.05]], 'electric', {});
    s.flow('f-bat', [[5.0, 7.7, 0.05], [6.6, 6.2, 0.05]], 'electric', { cls: 'fast' });
    s.flow('f-sg', [[2.6, 5.0, 0.05], [4.4, 4.7, 0.05]], 'light', { cls: 'slow' });
    s.flow('f-sb', [[1.9, 6.0, 0.05], [2.2, 7.9, 0.05], [3.4, 7.9, 0.05]], 'light', { cls: 'slow' });
    s.card('fam', 'WHAT IS SOLD BESIDE ENERGY', table(['Service', 'Works in', 'Bought'], [['Regulation', 'seconds', 'hourly market'], ['Fast reserve', '10 minutes', 'hourly market'], ['Slow reserve', '30 minutes', 'hourly market'], ['Voltage', 'instantly', 'tariff, local'], ['Black start', 'after blackout', 'contract']], { cols: [12, 104, 200], rowH: 21, W: 288 }), { w: 300, h: 152, until: 0 });
    s.card('reg', 'REGULATION IN PJM', list([['Until September 2025', 'two signals, one slow and one fast'], ['From October 1, 2025', 'one signal for every resource'], ['From December 1, 2026', 'up and down bought separately']], { gap: 36 }), { w: 300, h: 150, from: 1, until: 1 });
    s.card('res', `WHO COVERS ${n(BIG)} MW, IN MW`, bars(HELD.map(([label, value, color]) => ({ label, value, color })), { w: 300, labelW: 96, y0: 40, h: 20, gap: 14, fmt: (v) => n(v), note: `held back in advance; adds up to ${n(HELD.reduce((a, h) => a + h[1], 0))} MW` }), { w: 300, h: 160, from: 2, until: 2 });
    s.card('opp', `ONE MW, POWER PRICE $${LMP}`, table(['Plant', 'Energy earns', 'So reserve must pay'], [[`$${CHEAP} plant`, `$${LMP} − $${CHEAP}`, `$${LMP - CHEAP}`], [`$${DEAR} plant`, `$${LMP} − $${DEAR}`, `$${LMP - DEAR}`]], { cols: [12, 96, 186], rowH: 26, W: 288, hl: 1 }), { w: 300, h: 108, from: 3, until: 3 });
    s.card('short', 'ONE HOUR, RESERVES RUNNING SHORT', code([row('last MW of energy costs', `$${LMP}`), row('it is taken from reserve worth', `$${SHORT}`), '', row(`energy price   ${LMP} + ${SHORT}`, `$${LMP + SHORT}`), row('reserve price', `$${SHORT}`)], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 112, from: 4, until: 4 });
    s.card('loc', 'TWO LOCAL SERVICES', list([['Reactive power', 'holds voltage; fades over a short distance'], ['Inside the normal range', 'no separate pay since FERC Order 904'], ['Black start', 'starts alone, then wakes other plants']], { gap: 36 }), { w: 300, h: 150, from: 5, until: 5 });
    s.card('sat', `MARKET NEEDS ${REG} MW. MW ON OFFER:`, bars([4, 8, 12].map((k, i) => ({ label: `${k} batteries`, value: k * UNIT, color: ['#a6d38b', '#f6d77e', '#f1b3a3'][i] })), { w: 300, labelW: 92, y0: 40, h: 20, gap: 14, fmt: n, note: `${UNIT} MW each; only ${REG} MW can be sold` }), { w: 300, h: 160, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'The family', tag: 'CONCEPT', title: 'Paid to be ready',
      body: ['Energy is what customers use. Ancillary services are what the operator buys to keep the grid steady while they use it. Most of them pay a plant or a battery to keep some output free and wait for an instruction.',
        'The bid is in dollars per MW for each hour of being ready. Any energy the plant is then asked to deliver is paid on top, at the energy price.'],
      callout: { k: 'key', t: 'Energy pays for MWh delivered. Regulation and reserves pay for MW kept available.' },
      focus: ['iso', 'gas', 'bat', 'big'], flows: ['f-sg', 'f-sb', 'f-town'],
    },
    {
      short: 'Regulation', tag: 'CONCEPT', title: 'Following a signal every few seconds',
      body: ['Demand and supply drift apart all the time. The operator sends a signal every few seconds, and the resources selling regulation move up or down to follow it. They are paid for the range they offer and for how closely they follow.',
        'PJM rebuilt this market. Since October 1, 2025 there is one signal in place of two. Since December 1, 2026 regulation up and regulation down are bought separately.'],
      callout: { k: 'warn', t: 'Many study guides still teach PJM’s two old signals, Reg A and Reg D. Both are gone.' },
      focus: ['iso', 'bat', 'gas'], flows: ['f-sg', 'f-sb', 'f-bat'], stats: { reg: 'seconds' },
    },
    {
      short: 'Reserves', tag: 'NUMBERS', title: 'Ready for the biggest plant to trip',
      body: [`The operator asks what the largest single loss could be. Here it is a ${n(BIG)} MW plant, so at least ${n(BIG)} MW must be held back elsewhere, ready to deliver within 10 minutes.`,
        'Spinning reserve comes from units already running. Non-spinning reserve comes from units that can start in time. A slower 30-minute reserve then takes over, so the fast one is free for the next problem.'],
      callout: { k: 'know', t: 'Names and sizes differ by ISO, and PJM proposed a new set of reserves in 2026. Check the current manual first.' },
      focus: ['big', 'iso', 'gas', 'bat'], flows: ['f-gas', 'f-bat', 'f-town'], stats: { res: `${n(BIG)} MW` },
    },
    {
      short: 'The price', tag: 'NUMBERS', title: 'Reserve pays for the sale you gave up',
      body: [`Power is $${LMP} and a plant makes it for $${CHEAP}. Each MW it holds back gives up $${LMP - CHEAP}, so it will not offer reserve for less than that. A plant with a cost of $${DEAR} gives up only $${LMP - DEAR}.`,
        `The ISO solves energy and reserves together. It lets the $${CHEAP} plant make power and asks the $${DEAR} plant to wait. This is called co-optimisation.`],
      callout: { k: 'key', t: 'Reserve prices rise with energy prices, because every MW held back is a MW that could have been sold.' },
      focus: ['gas', 'iso'], flows: ['f-sg', 'f-gas'], stats: { opp: `$${LMP - CHEAP}` },
    },
    {
      short: 'Shortage', tag: 'NUMBERS', title: 'When there are not enough reserves',
      body: [`If reserves run low, the market puts a high value on the last MW of them. Suppose that value is $${SHORT}. Making one more MW of energy uses up a MW of reserve, so energy costs $${LMP} + $${SHORT} = $${LMP + SHORT}.`,
        'This is scarcity pricing. It explains many price spikes when no plant has bid that high. In ERCOT the real-time market has solved energy and reserves together since December 5, 2025.'],
      callout: { k: 'know', t: 'Watch reserves as well as the load forecast. Thin reserves move prices long before the lights are at risk.' },
      focus: ['iso', 'gas', 'bat', 'town'], flows: ['f-gas', 'f-bat', 'f-town'],
    },
    {
      short: 'Local', tag: 'CONCEPT', title: 'Voltage and black start',
      body: ['Reactive power holds voltage up. It does not travel far, so it must come from equipment nearby. A lack of it helped cause the August 2003 blackout. FERC Order 904 ended separate pay for plants inside the normal operating range.',
        'A black start plant can start with no help from the grid. After a blackout it wakes the next plant, and so on. It is paid under a contract or a tariff rate.'],
      callout: { k: 'warn', t: 'Check older project budgets for reactive power income. FERC’s order took effect in January 2025.' },
      focus: ['gas', 'wire', 'town'], flows: ['f-town'],
    },
    {
      short: 'It fills up', tag: 'TRADE-OFF', title: 'Small markets fill up fast',
      body: [`Say a region needs ${REG} MW of regulation. ${['', '', '', '', '', '', '', '', 'Eight'][FILL]} batteries of ${UNIT} MW can supply all of it. The next one either pushes the price down or goes unused.`,
        'Texas has lived through this. Ancillary services were once the main income for its batteries. By August 2025 the research firm Modo Energy put real-time energy trading at more than 70% of their revenue.'],
      callout: { k: 'key', t: 'Before you value a project on ancillary income, compare the size of the market with the MW waiting to join it.' },
      focus: ['bat', 'bats', 'iso'], flows: ['f-sb', 'f-bat'], stats: { sat: `${FILL}` },
    },
  ],
};

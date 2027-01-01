import { house } from './common.js';
import { list, table, bars, code } from './cards.js';

// Consultant track. Standard US cost-of-service ratemaking. The utility is illustrative and every result is computed here. Average allowed ROE: S&P Global, December 2026 (base rate cases, first nine months of 2026).
// Vogtle: Georgia PSC decision of December 19, 2023 and GPB reporting. Links are in the README.
const BASE = 1000, OM = 60, DEP = 40, TAX = 15, GWH = 2000;                             // $ millions, and GWh sold in a year
const EQ = 0.5, ROE = 0.097, DEBT = 0.053, WACC = EQ * ROE + (1 - EQ) * DEBT;
const RET = BASE * WACC, RR = RET + OM + DEP + TAX, RATE = (RR / GWH) * 100, DROP = 0.1, RATE2 = (RR / (GWH * (1 - DROP))) * 100;  // cents per kWh
const NEW = 100, GAIN = NEW * EQ * ROE;
const ENERGY = 80, PEAK = RR - ENERGY;                                                  // how the study splits the total
const CLS = [['Homes', 0.4, 0.5], ['Business', 0.35, 0.35], ['Industry', 0.25, 0.15]].map(([t, e, p]) => ({ t, e, p, pay: e * ENERGY + p * PEAK }));
const PARTS = [['Return', RET, 'blue'], ['Running costs', OM, 'grey'], ['Depreciation', DEP, 'yellow'], ['Taxes', TAX, 'violet']];
const r1 = (x) => (Math.round(x * 10) / 10).toString(), pc = (x) => `${r1(x * 100)}%`;

export default {
  id: 'ratemaking', group: 'consultant', track: 'consultant', title: 'Setting Utility Rates', icon: 'house', time: 14, level: 'Intermediate',
  tagline: 'How a regulated utility’s costs become the rate on a bill, who argues about it, and why utilities like to build.',
  stats: [
    { id: 'rr', label: 'Revenue needed', icon: 'layers' }, { id: 'rate', label: 'Average rate', icon: 'zap' },
    { id: 'wacc', label: 'Blended return', icon: 'chart' }, { id: 'inc', label: `Owners gain on $${NEW}M`, icon: 'factory' },
  ],
  legend: [['#7db4e0', 'return'], ['#a9adb4', 'running costs'], ['#f1c96f', 'depreciation'], ['#cfc0e8', 'taxes']],
  learn: [
    { t: 'Who owns a utility and who sets its rates', at: 0 }, { t: 'How to add up a revenue requirement', at: 1 },
    { t: 'How the total becomes a rate per kWh', at: 2 }, { t: 'How the allowed return is built', at: 3 },
    { t: 'Why utilities earn more by building', at: 4 }, { t: 'How costs are split between customers', at: 5 },
    { t: 'What happens in a rate case', at: 6 }, { t: 'What happens when a project overruns', at: 7 },
  ],
  build(s) {
    s.floor(10, 10, 'grass');
    s.box('util', 0.8, 4.4, 0, 1.8, 1.6, 1.1, 'steel', { label: { t: 'utility', icon: 'factory' } });
    s.box('com', 0.4, 1.4, 0, 2.0, 1.6, 1.0, 'white', { label: { t: 'state commission', icon: 'shield' } });
    s.box('com', 0.2, 1.2, 1.0, 2.4, 2.0, 0.18, 'cream', { k: 5.6, shadow: false });
    house(s, 'homes', 8.0, 2.0, { label: { t: 'homes', icon: 'house' } });
    s.box('biz', 8.0, 4.4, 0, 1.4, 1.3, 1.0, 'cream', { label: { t: 'business', icon: 'layers' } });
    s.box('ind', 7.6, 7.2, 0, 1.8, 1.5, 0.9, 'dirt', { label: { t: 'industry', icon: 'factory' } });
    // The revenue requirement as one stacked column, to scale.
    let z = 0;
    PARTS.forEach(([t, v, c], i) => { const h = v / 75; s.box('stack', 4.4, 4.4, z, 1.6, 1.6, h, c, { from: 1, until: 6, k: 12 + i * 0.1, shadow: !i }); z += h; });
    s.label('stack:l', 5.2, 5.2, z, { t: `$${r1(RR)} million`, icon: 'layers' }, { from: 1, until: 6 });
    s.box('new', 1.0, 7.4, 0, 1.6, 1.4, 1.0, 'orange', { from: 4, until: 4, label: { t: `new $${NEW}M plant`, icon: 'factory' } });
    s.box('nuke', 3.6, 6.6, 0, 1.4, 1.4, 0.7, 'grey', { from: 7, shadow: true }); s.dome('nuke', 6.0, 6.0, 0, 0.75, 1.0, 0.5, 'concrete', { from: 7, label: { t: 'new reactors', icon: 'atom' } });
    s.flow('f-bill', [[8.0, 3.4, 0.05], [6.2, 4.0, 0.05], [2.6, 4.9, 0.05]], 'cash', { cls: 'slow' });
    s.flow('f-bill2', [[7.6, 7.8, 0.05], [5.0, 7.0, 0.05], [2.6, 5.6, 0.05]], 'cash', { cls: 'slow' });
    s.flow('f-file', [[1.5, 4.4, 0.05], [1.5, 2.8, 0.05]], 'light', { cls: 'slow' });
    s.card('kind', 'WHO SETS THE RATES', table(['Utility', 'Owned by', 'Rates set by'], [['Investor-owned', 'shareholders', 'state commission'], ['Cooperative', 'its members', 'mostly its board'], ['City-owned', 'the city', 'the city'], ['Federal', 'the public', 'the agency']], { cols: [12, 108, 190], rowH: 26, W: 288 }), { w: 300, h: 160, until: 0 });
    s.card('rr', 'WHAT THE UTILITY MAY COLLECT, $M', bars(PARTS.map(([label, value], i) => ({ label, value: +r1(value), color: ['#9fcdf0', '#c9ccd1', '#f6d77e', '#cfc0e8'][i] })), { w: 300, labelW: 92, y0: 38, h: 18, gap: 11, fmt: (v) => `$${v}M`, note: `adds up to $${r1(RR)} million a year` }), { w: 300, h: 168, from: 1, until: 1 });
    s.card('rate', 'FROM DOLLARS TO CENTS', code([`$${r1(RR)} million ÷ ${GWH.toLocaleString('en-US')} GWh   = ${r1(RATE)}¢ per kWh`, '', `sales fall by ${DROP * 100}%`, `$${r1(RR)} million ÷ ${(GWH * (1 - DROP)).toLocaleString('en-US')} GWh   = ${r1(RATE2)}¢ per kWh`], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 98, from: 2, until: 2 });
    s.card('wacc', 'THE BLENDED RETURN', table(['Money from', 'Share', 'Return', 'Adds'], [['Shareholders', pc(EQ), pc(ROE), `${(EQ * ROE * 100).toFixed(2)}%`], ['Lenders', pc(1 - EQ), pc(DEBT), `${((1 - EQ) * DEBT * 100).toFixed(2)}%`], ['Together', '100%', '', pc(WACC)]], { cols: [12, 110, 168, 230], rowH: 26, W: 288, hl: 2 }), { w: 300, h: 134, from: 3, until: 3 });
    s.card('inc', `WHAT OWNERS EARN ON $${NEW} MILLION A YEAR`, bars([{ label: 'Spent on a plant', value: +GAIN.toFixed(2), color: '#9fcdf0' }, { label: 'Spent on a contract', value: 0, color: '#c9ccd1' }], { w: 300, labelW: 126, max: 5, y0: 42, h: 20, gap: 14, fmt: (v) => (v ? `$${v}M` : '$0'), note: `${NEW} × ${pc(EQ)} equity × ${pc(ROE)}` }), { w: 300, h: 140, from: 4, until: 4 });
    s.card('cls', `SPLITTING $${r1(RR)} MILLION`, table(['Class', 'Energy', 'Peak', 'Pays'], CLS.map((c) => [c.t, pc(c.e), pc(c.p), `$${r1(c.pay)}M`]), { cols: [12, 100, 160, 224], rowH: 26, W: 288 }), { w: 300, h: 134, from: 5, until: 5 });
    s.card('case', 'A RATE CASE', list([['The utility files', 'costs, sales forecast and proposed rates'], ['Questions and testimony', 'staff, consumer advocates, large users'], ['Hearing', 'experts are cross-examined'], ['The order', 'the commission sets the new rates']], { gap: 33 }), { w: 300, h: 170, from: 6, until: 6 });
    s.card('vog', 'PLANT VOGTLE, UNITS 3 AND 4, $ BILLION', bars([{ label: 'Planned', value: 14, color: '#a6d38b' }, { label: 'Final, about', value: 35, color: '#f1b3a3' }], { w: 300, labelW: 92, y0: 42, h: 20, gap: 14, fmt: (v) => `$${v}B`, note: 'whole project, all owners' }), { w: 300, h: 140, from: 7 });
  },
  steps: [
    {
      short: 'Owners', tag: 'CONCEPT', title: 'First, who owns the utility?',
      body: ['Investor-owned utilities belong to shareholders, and a state commission sets their rates. Cooperatives belong to members, city utilities to the city, and most set their own. Federal agencies like the Tennessee Valley Authority sell power too.',
        'In some states a town can buy power for its residents while the utility still runs the wires. This is community choice.'],
      callout: { k: 'know', t: 'The rest of this lesson is about investor-owned utilities, where most rate-case consulting happens.' },
      focus: ['util', 'com', 'homes', 'biz', 'ind'], flows: ['f-bill', 'f-file'],
    },
    {
      short: 'The total', tag: 'NUMBERS', title: 'Costs, plus a return on what was built',
      body: ['The commission decides how much the utility may collect in a year. This is the revenue requirement. It covers running costs, depreciation, taxes and a return on the rate base, which is the value of the plants and wires still in service.',
        `With a rate base of $${BASE.toLocaleString('en-US')} million and a ${pc(WACC)} return, the return is $${r1(RET)} million. Add $${OM} million to run the system, $${DEP} million of depreciation and $${TAX} million of taxes. The total is $${r1(RR)} million.`],
      callout: { k: 'key', t: 'Revenue requirement = rate base × return + running costs + depreciation + taxes.' },
      focus: ['stack', 'util'], flows: ['f-bill', 'f-bill2'], stats: { rr: `$${r1(RR)}M` },
    },
    {
      short: 'The rate', tag: 'NUMBERS', title: 'Divide by the kilowatt-hours',
      body: [`The utility expects to sell ${GWH.toLocaleString('en-US')} GWh, so its average rate is $${r1(RR)} million ÷ ${GWH.toLocaleString('en-US')} GWh = ${r1(RATE)}¢ per kWh.`,
        `Most of these costs do not change with sales. If sales fall by ${DROP * 100}%, the rate has to rise to ${r1(RATE2)}¢ to collect the same total. It works the other way too: a large new customer can lower everyone’s rate, as long as it pays for what it causes to be built.`],
      callout: { k: 'warn', t: 'A load forecast is part of the rate. If it is too high, the utility collects too little. If it is too low, customers pay too much.' },
      focus: ['stack', 'homes', 'biz', 'ind'], flows: ['f-bill', 'f-bill2'], stats: { rate: `${r1(RATE)}¢/kWh` },
    },
    {
      short: 'The return', tag: 'NUMBERS', title: `Where the ${pc(WACC)} comes from`,
      body: [`Half of this utility’s money comes from shareholders, who are allowed ${pc(ROE)}. The other half comes from lenders at ${pc(DEBT)}. The blend is ${pc(WACC)}.`,
        `The ${pc(ROE)} is the return on equity, or ROE. US electric utilities averaged 9.7% in base rate cases decided in the first nine months of 2026. One point of ROE here is worth $${r1(BASE * EQ * 0.01)} million a year, so both sides hire experts to argue about it.`],
      callout: { k: 'know', t: 'The allowed return is a target. If costs run above the forecast, the utility earns less than it was allowed.' },
      focus: ['stack', 'com', 'util'], flows: ['f-file'], stats: { wacc: pc(WACC) },
    },
    {
      short: 'Incentive', tag: 'TRADE-OFF', title: 'Why utilities like to build',
      body: [`Owners earn a return on what the utility builds and nothing extra on what it spends to run the system. Another $${NEW} million of plant earns them ${NEW} × ${pc(EQ)} × ${pc(ROE)} = $${GAIN.toFixed(2)} million a year.`,
        'A contract to buy power from someone else may cost customers less, yet it earns the owners nothing. Commissions therefore ask a utility to compare a big project with the other options before they approve it.'],
      callout: { k: 'key', t: 'When a utility proposes a project, ask what it would earn on the cheaper option.' },
      focus: ['new', 'util', 'com'], flows: ['f-file'], stats: { inc: `$${GAIN.toFixed(2)}M a year` },
    },
    {
      short: 'Who pays', tag: 'NUMBERS', title: 'Splitting the bill between groups',
      body: [`Say $${ENERGY} million of the total follows energy use and $${r1(PEAK)} million follows the peak. Homes use ${pc(CLS[0].e)} of the energy but cause ${pc(CLS[0].p)} of the peak, so they pay $${r1(CLS[0].e * ENERGY)} million + $${r1(CLS[0].p * PEAK)} million = $${r1(CLS[0].pay)} million.`,
        `Industry uses ${pc(CLS[2].e)} of the energy and only ${pc(CLS[2].p)} of the peak, so it pays $${r1(CLS[2].pay)} million. A different split of the same total moves millions from one group to another.`],
      callout: { k: 'know', t: 'This is called a cost-of-service study, and it is common work for a consultant.' },
      focus: ['stack', 'homes', 'biz', 'ind'], flows: ['f-bill', 'f-bill2'],
    },
    {
      short: 'The case', tag: 'METHOD', title: 'How the argument is settled',
      body: ['The utility files its costs and the rates it wants. Commission staff, consumer advocates and large customers file testimony and question each other’s experts. Then the commission decides, often after eight to twelve months or more.',
        'Consultants work on every side. They forecast load, study costs, test the ROE, and defend the work in writing and on the stand.'],
      callout: { k: 'key', t: 'Everything filed in a rate case is public. Read a recent one for the utility before you meet it as a client.' },
      focus: ['com', 'util', 'stack'], flows: ['f-file'],
    },
    {
      short: 'Overruns', tag: 'PROBLEM', title: 'When a project costs too much',
      body: ['The two new Vogtle reactors in Georgia were planned at about $14 billion. They came in near $35 billion and seven years late. Georgia Power owns a little under half of them.',
        'In December 2023 the state commission let $7.56 billion of the company’s construction cost into customer rates and left about $2.6 billion with shareholders. The test is prudence: was each decision reasonable, given what was known at the time?'],
      callout: { k: 'warn', t: 'Regulators can refuse to put a cost into rates years after the money is spent. Lenders and owners price that risk.' },
      focus: ['nuke', 'com', 'homes', 'util'], flows: ['f-bill', 'f-file'],
    },
  ],
};

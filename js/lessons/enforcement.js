import { house } from './common.js';
import { list, table, bars, code, row } from './cards.js';

// Trader track. Public cases. Penalty cap: 18 CFR 385.1602 (January 2025 level). Constellation: 138 FERC ¶ 61,168 (2012). J.P. Morgan: FERC settlement of July 30, 2013.
// GreenHat: FERC orders of May and November 2021. American Efficient: FERC docket IN24-2, April 2026, with 2026 press reports on the court case and the bankruptcy. Enron: the December 2000 trading memos.
// Amounts are in $ millions: [name, civil penalties, profit returned]. Totals are computed here.
const CASES = [['Constellation', 135, 110], ['J.P. Morgan', 285, 125], ['GreenHat', 179.6 + 25 + 25, 13.1], ['American Efficient', 722, 409.8]];
const sum = ([, a, b]) => a + b, [CEG, JPM, GH, AE] = CASES.map(sum);
const CAP = 1584648, ACTS = 2, DAYS = 30, COLL = 559447, LOSS = 179;
const n = (x) => Math.round(x).toLocaleString('en-US'), H = (m) => (m / AE) * 1.9;          // stack height on the floor, to scale between the four cases

export default {
  id: 'enforcement', group: 'trader', track: 'trader', title: 'Rules and Penalties', icon: 'shield', time: 13, level: 'Intermediate',
  tagline: 'Five real cases, what each trade was meant to do, what it cost, and the questions that would have stopped it.',
  stats: [
    { id: 'cap', label: 'Most FERC can charge', icon: 'shield' }, { id: 'ceg', label: 'Constellation', icon: 'chart' },
    { id: 'jpm', label: 'J.P. Morgan', icon: 'chart' }, { id: 'ae', label: 'American Efficient', icon: 'chart' },
  ],
  legend: [['#6f9a3c', 'money'], ['#e8a33a', 'power on paper']],
  learn: [
    { t: 'How large a FERC penalty can get', at: 0 }, { t: 'How Enron’s schemes worked', at: 1 },
    { t: 'Why losing on purpose is a warning sign', at: 2 }, { t: 'How make-whole payments were abused', at: 3 },
    { t: 'What thin collateral can cost everyone', at: 4 }, { t: 'Why a sale must match something real', at: 5 },
    { t: 'What to ask before a trade', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('ferc', 0.8, 0.8, 0, 2.2, 1.8, 1.3, 'white', { label: { t: 'FERC', icon: 'shield' }, lz: 1.5 });
    s.box('ferc', 0.6, 0.6, 1.3, 2.6, 2.2, 0.2, 'steel', { k: 5.6, shadow: false });
    s.box('iso', 4.0, 3.8, 0, 1.6, 1.6, 1.0, 'steel', { label: { t: 'ISO market', icon: 'layers' } });
    s.box('desk', 6.8, 7.2, 0, 1.8, 1.5, 0.9, 'navy', { label: { t: 'trading desk', icon: 'chart' } });
    // What each case turned on.
    s.box('cal', 1.0, 6.2, 0, 1.8, 1.6, 0.6, 'yellow', { from: 1, until: 1, label: { t: 'California', icon: 'house' } });
    s.box('out', 7.4, 1.2, 0, 1.6, 1.4, 0.6, 'dirt', { from: 1, until: 1, label: { t: 'next state', icon: 'mountain' } });
    s.box('lose', 1.2, 6.0, 0, 1.0, 1.0, 0.5, 'red', { from: 2, until: 2, label: { t: 'virtual trades lose', icon: 'layers' } });
    s.box('win', 4.2, 8.0, 0, 1.4, 1.4, 1.6, 'green', { from: 2, until: 2, label: { t: 'swaps gain', icon: 'chart' } });
    s.box('unit', 1.0, 6.2, 0, 1.7, 1.5, 1.0, 'grey', { from: 3, until: 3, label: { t: 'plant not needed', icon: 'factory' } });
    s.cyl('unit', 1.4, 6.6, 1.0, 0.22, 1.0, 'concrete', { from: 3, until: 3, k: 10.6, shadow: false });
    s.cyl('coll', 1.4, 4.8, 0, 0.35, 0.12, 'yellow', { from: 4, until: 4, label: { t: `$${n(COLL)} posted`, icon: 'lock' } });
    s.cyl('loss', 3.6, 8.2, 0, 0.9, 1.9, 'red', { from: 4, until: 4, label: { t: `$${LOSS} million lost`, icon: 'flame' } });
    house(s, 'homes', 1.0, 5.6, { from: 5, until: 5, label: { t: 'savings already made', icon: 'bulb' } }); house(s, 'homes', 1.0, 7.4, { from: 5, until: 5 });
    // Penalty and returned profit for each case, drawn to one scale beside FERC.
    const stack = (from, m, t) => s.cyl('paid', 4.4, 1.5, 0, 0.75, H(m), 'yellow', { from, until: from, label: { t } });
    stack(2, CEG, `$${CEG} million`); stack(3, JPM, `$${JPM} million`); stack(4, GH, `$${n(GH)} million`); stack(5, AE, '$1.1 billion');
    CASES.forEach((c, i) => s.cyl('paid', 0.9 + i * 1.6, 8.9, 0, 0.6, H(sum(c)), ['blue', 'orange', 'green', 'yellow'][i], { from: 6, ...(i === 3 ? { label: { t: 'latest case' } } : {}) }));
    s.flow('f-trade', [[6.8, 7.6, 0.05], [5.4, 5.4, 0.05]], 'cash', { cls: 'slow' });
    s.flow('f-loop', [[2.8, 6.8, 0.05], [6.6, 6.4, 0.05], [8.2, 2.6, 0.05]], 'electric', { from: 1, until: 1 });
    s.flow('f-back', [[7.4, 1.8, 0.05], [3.4, 3.2, 0.05], [1.9, 6.2, 0.05]], 'electric', { from: 1, until: 1 });
    s.flow('f-push', [[2.2, 6.8, 0.05], [4.2, 8.4, 0.05]], 'cash', { from: 2, until: 2 });
    s.flow('f-whole', [[4.0, 5.0, 0.05], [2.7, 6.6, 0.05]], 'cash', { from: 3, until: 3, cls: 'fast' });
    s.flow('f-claim', [[2.5, 6.6, 0.05], [4.4, 5.4, 0.05]], 'cash', { from: 5, until: 5 });
    s.flow('f-fine', [[4.8, 3.8, 0.05], [4.4, 2.4, 0.05]], 'cash', { from: 2, until: 5, cls: 'slow' });
    s.card('cap', 'HOW THE MAXIMUM ADDS UP', code([row('per violation, per day', `$${n(CAP)}`), row('violations', `× ${ACTS}`), row('days', `× ${DAYS}`), '', row('most FERC could charge', `$${n(CAP * ACTS * DAYS)}`), '', 'plus any profit handed back'], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 138, until: 0 });
    s.card('enron', 'TWO SCHEMES FROM 2000 AND 2001', table(['Name', 'What was sent', 'What it earned'], [['Death Star', 'power in a loop', 'congestion money'], ['Ricochet', 'out and back in', 'an uncapped price']], { cols: [12, 86, 186], rowH: 26, W: 288 }), { w: 300, h: 108, from: 1, until: 1 });
    s.card('ceg', 'ONE FIRM, TWO POSITIONS', list([['Virtual trades and schedules', 'lost money, and moved day-ahead prices'], ['Swaps tied to those prices', 'much larger, and gained'], ['Settled in 2012', `$${CASES[0][1]}M penalty, $${CASES[0][2]}M returned`]], { gap: 36 }), { w: 300, h: 150, from: 2, until: 2 });
    s.card('jpm', 'PAID TO RUN WITHOUT BEING NEEDED', list([['Bid low day-ahead', 'so the ISO switches the plant on'], ['Lose on the energy', 'the market price does not cover the cost'], ['Collect the top-up', 'a make-whole payment above the market']], { gap: 36 }), { w: 300, h: 150, from: 3, until: 3 });
    s.card('gh', 'GREENHAT IN NUMBERS', table(['Item', 'Amount'], [['FTR position', '890 million MWh'], ['Collateral posted', `$${n(COLL)}`], ['Loss to PJM members', `about $${LOSS} million`], ['Penalties and returns', `$${GH.toFixed(1)} million`]], { cols: [12, 156], rowH: 26, W: 288, hl: 1 }), { w: 300, h: 160, from: 4, until: 4 });
    s.card('ae', 'WHAT FERC SAID WAS SOLD', list([['Capacity from efficiency', 'offered into the PJM and MISO auctions'], ['The savings behind it', 'made by shoppers, not by the seller'], ['Ordered in April 2026', `$${AE - CASES[3][2]}M penalty, about $${n(CASES[3][2])}M returned`]], { gap: 36 }), { w: 300, h: 150, from: 5, until: 5 });
    s.card('all', 'PENALTY PLUS MONEY RETURNED', bars(CASES.map((c, i) => ({ label: c[0], value: sum(c), color: ['#9fcdf0', '#f0c08c', '#a6d38b', '#f6d77e'][i] })), { w: 300, labelW: 122, y0: 38, h: 18, gap: 11, fmt: (v) => `$${n(v)}M`, note: '2012, 2013, 2021 and 2026; the last is still contested' }), { w: 300, h: 168, from: 6 });
  },
  steps: [
    {
      short: 'The rule', tag: 'CONCEPT', title: 'What FERC can charge',
      body: ['Federal rules ban fraud and manipulation in power and gas markets. After Enron, Congress raised the top penalty in 2005 from about $11,000 to $1 million, and it rises with inflation.',
        `The limit is now $${n(CAP)} for each violation, for each day. ${['', '', 'Two'][ACTS]} violations that each last ${DAYS} days could cost up to $${(CAP * ACTS * DAYS / 1e6).toFixed(1)} million. FERC can also take back the profit.`],
      callout: { k: 'know', t: 'FERC looks at purpose. A trade can follow every written market rule and still be manipulation if it was meant to deceive.' },
      focus: ['ferc', 'iso', 'desk'], flows: ['f-trade'], stats: { cap: '$1.58M a day' },
    },
    {
      short: 'Enron', tag: 'PROBLEM', title: 'Power that went in circles',
      body: ['In California in 2000 and 2001, Enron’s traders gave their schemes names. Death Star scheduled power against the congestion to collect relief money, and sent the same power back on lines outside the ISO. On balance nothing moved.',
        'Ricochet bought power in California, sent it out of state on paper and sold it back as an import, which the price caps did not cover. Enron traders later pleaded guilty to federal crimes.'],
      callout: { k: 'key', t: 'Both schemes told the market something false about where power was going.' },
      focus: ['cal', 'out', 'iso', 'desk'], flows: ['f-loop', 'f-back'],
    },
    {
      short: 'Constellation', tag: 'PROBLEM', title: 'Losing here to win there',
      body: ['In 2007 and 2008 Constellation’s traders placed virtual trades and physical schedules that lost money. FERC said the aim was to move day-ahead prices, because larger swap positions settled on them.',
        `In 2012 the company paid $${CEG} million: a $${CASES[0][1]} million penalty and $${CASES[0][2]} million of profit returned. It admitted no wrongdoing.`],
      callout: { k: 'warn', t: 'Losing money on one trade is normal. Losing on it again and again, while a linked position gains, is what investigators look for.' },
      focus: ['lose', 'win', 'iso', 'paid', 'ferc'], flows: ['f-push', 'f-fine'], stats: { ceg: `$${CEG}M` },
    },
    {
      short: 'J.P. Morgan', tag: 'PROBLEM', title: 'Bids built to collect the top-up',
      body: ['When the ISO orders a plant to run and the market price does not cover its cost, it adds a make-whole payment. J.P. Morgan’s power traders designed bids in California and the Midwest so that their plants were switched on and the top-up paid them well above the market.',
        `In 2013 the firm paid $${JPM} million: a $${CASES[1][1]} million penalty and $${CASES[1][2]} million returned.`],
      callout: { k: 'key', t: 'Make-whole money exists to protect a plant from a loss. A bid designed to live off it is the warning sign.' },
      focus: ['unit', 'iso', 'desk', 'paid', 'ferc'], flows: ['f-whole', 'f-fine'], stats: { jpm: `$${JPM}M` },
    },
    {
      short: 'GreenHat', tag: 'PROBLEM', title: 'A huge bet on very little collateral',
      body: [`GreenHat Energy built up 890 million MWh of FTRs in PJM with $${n(COLL)} of collateral. It defaulted in June 2018, and the other PJM members covered losses of about $${LOSS} million.`,
        'In 2021 FERC fined the company $179.6 million and two of its owners $25 million each, and ordered about $13 million returned. The company had no money left to pay.'],
      callout: { k: 'warn', t: 'When a member defaults, the rest of the market pays. That is why ISOs now ask for more collateral on FTRs.' },
      focus: ['coll', 'loss', 'iso', 'paid'], flows: ['f-fine'],
    },
    {
      short: 'Efficiency', tag: 'PROBLEM', title: 'Selling other people’s savings',
      body: ['American Efficient sold energy efficiency as capacity in PJM and MISO, based on sales data it bought for efficient products. FERC said shoppers would have bought them anyway, and that the company neither owned nor caused the savings.',
        `In April 2026 FERC ordered a $${CASES[3][1]} million penalty and about $${n(CASES[3][2])} million returned. The company is fighting FERC in court, and it filed for bankruptcy in July 2026.`],
      callout: { k: 'know', t: 'The case is still open, so describe it as FERC’s finding. Ask what physically changes when you sell a capacity product.' },
      focus: ['homes', 'iso', 'paid', 'ferc'], flows: ['f-claim', 'f-fine'], stats: { ae: '$1.1 billion' },
    },
    {
      short: 'Your test', tag: 'METHOD', title: 'What to ask before a trade',
      body: ['The cases look different, but the same questions catch most of them. Would this trade make sense if you held nothing else? Is everything you told the market true? Could you pay if it went wrong?',
        'If any answer is no, talk to compliance before the trade goes in. Write down your reason on the day. An investigator may ask years later and compare it with your recorded calls.'],
      callout: { k: 'key', t: 'A trade that you could explain on a recorded line, with your other positions on the table, is usually fine.' },
      focus: ['desk', 'iso', 'ferc', 'paid'], flows: ['f-trade'],
    },
  ],
};

import { house } from './common.js';
import { list, table, bars } from './cards.js';

// Trader track. Written from the FERC Energy Primer (Dec 2023), chapter 2: RTO/ISO markets, settlements, uplift,
// virtual transactions, offer caps, mitigation and shortage pricing. Money figures are illustrative and computed here.
const DA = { mw: 100, px: 40 }, RT = { mw: 110, px: 65 };            // one hour: day-ahead schedule vs. metered real-time load
const DA_COST = DA.mw * DA.px, DEV = RT.mw - DA.mw, RT_COST = DEV * RT.px, TOTAL = DA_COST + RT_COST;
const VIRT = 10, VIRT_PNL = VIRT * (DA.px - RT.px);                  // a 10 MW virtual sale: sell at day-ahead, buy back in real time
const ISO_BILL = 4720, GAP = ISO_BILL - TOTAL;                        // shadow settlement: the ISO's number vs. our rebuild
const fmt = (n) => n.toLocaleString('en-US');

export default {
  id: 'settlements', group: 'trader', track: 'trader', title: 'Settlements & Market Data', icon: 'layers', time: 12, level: 'Intermediate',
  tagline: 'How the ISO turns schedules, meters and prices into an invoice, and how a market operations analyst checks it.',
  stats: [
    { id: 'da', label: 'Day-ahead', icon: 'clock' }, { id: 'rt', label: 'Real-time gap', icon: 'zap' },
    { id: 'tot', label: 'Hour total', icon: 'chart' }, { id: 'gap', label: 'Unexplained', icon: 'gauge' },
  ],
  legend: [['#e8a33a', 'power and meter data'], ['#6f9a3c', 'money']],
  learn: [
    { t: 'How the two settlements add up for one hour', at: 0 }, { t: 'What sits on an ISO invoice', at: 1 },
    { t: 'What uplift is and why it appears', at: 2 }, { t: 'What virtual bids do to prices', at: 3 },
    { t: 'The limits on generator offers', at: 4 }, { t: 'How a shadow settlement catches errors', at: 5 },
    { t: 'Where market data comes from and how it breaks', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('gen', 0.6, 1.0, 0, 1.8, 1.6, 1.2, 'steel', { label: { t: 'generator', icon: 'factory' } });
    s.box('iso', 4.0, 0.4, 0, 1.6, 1.3, 1.0, 'white', { label: { t: 'ISO settlement', icon: 'gauge' } });
    s.box('desk', 4.2, 5.2, 0, 1.8, 1.4, 1.0, 'green', { label: { t: 'market ops desk', icon: 'chart' } });
    house(s, 'load', 7.6, 2.6, { label: { t: 'metered load', icon: 'house' } });
    s.flow('f-pow', [[2.4, 1.8, 0.05], [7.6, 3.2, 0.05]], 'electric', {});
    s.flow('f-meter', [[8.2, 3.9, 0.05], [8.2, 1.2, 0.05], [5.6, 1.0, 0.05]], 'ac', { cls: 'slow' });
    s.flow('f-bill', [[4.8, 1.7, 0.05], [4.8, 5.2, 0.05]], 'cash', { cls: 'slow' });
    s.card('two', 'ONE HOUR, TWO SETTLEMENTS', table(['', 'MW', '$/MWh', 'Amount'], [['Day-ahead', `${DA.mw}`, `${DA.px}`, `$${fmt(DA_COST)}`], ['Real-time gap', `+${DEV}`, `${RT.px}`, `$${fmt(RT_COST)}`], ['Total', `${RT.mw}`, '', `$${fmt(TOTAL)}`]], { cols: [12, 110, 160, 220], rowH: 24, hl: 2 }), { w: 300, h: 134, from: 0, until: 0 });
    s.card('inv', 'LINES ON AN ISO INVOICE', list([['Energy, congestion, losses', 'day-ahead and real-time'], ['Ancillary services', 'regulation and reserves'], ['Capacity and FTR credits', 'charges and credits'], ['Uplift and ISO fees', 'weekly or monthly bill']], { gap: 33 }), { w: 300, h: 170, from: 1, until: 1 });
    s.card('up', 'WHY UPLIFT APPEARS', list([['A unit runs for reliability', 'but the price does not cover it'], ['Outages change the plan', 'actual ≠ the market model'], ['Spread over participants', 'as a separate charge']], { gap: 36 }), { w: 300, h: 150, from: 2, until: 2 });
    s.card('virt', 'A VIRTUAL SALE, 10 MW', bars([{ label: 'Sold day-ahead', value: DA.px, color: '#cfe3b2' }, { label: 'Bought back RT', value: RT.px, color: '#f1b3a3' }], { w: 300, labelW: 112, max: 70, fmt: (v) => `$${v}`, y0: 42, h: 20, gap: 14, note: `result ${VIRT} × ($${DA.px} − $${RT.px}) = −$${fmt(-VIRT_PNL)}` }), { w: 300, h: 140, from: 3, until: 3 });
    s.card('rules', 'LIMITS ON OFFERS', list([['Offer cap $1,000/MWh', 'up to $2,000 with verified costs'], ['Market monitor', 'conduct and impact tests'], ['Shortage pricing', 'a reserve demand curve lifts price']], { gap: 36 }), { w: 300, h: 150, from: 4, until: 4 });
    s.card('shadow', 'SHADOW SETTLEMENT, ONE HOUR', bars([{ label: 'ISO invoice', value: ISO_BILL, color: '#f1b3a3' }, { label: 'Our rebuild', value: TOTAL, color: '#cfe3b2' }], { w: 300, labelW: 92, max: 5000, fmt: (v) => `$${fmt(v)}`, y0: 42, h: 20, gap: 14, note: `$${GAP} to explain: meter, interval, node or price` }), { w: 300, h: 140, from: 5, until: 5 });
    s.card('data', 'WHERE THE DATA LIVES', list([['ISO portals', 'prices, load, schedules, invoices'], ['OASIS and eTags', 'transmission and interchange'], ['FERC EQR', 'sellers’ quarterly transaction data'], ['Index publishers, ICE', 'bilateral price indexes']], { gap: 33 }), { w: 300, h: 170, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'Two settlements', tag: 'NUMBERS', title: 'Day-ahead volume, then the real-time gap',
      body: [`The day-ahead market gives a financially binding schedule. Here ${DA.mw} MW is bought at $${DA.px}, so $${fmt(DA_COST)}. The meter then reads ${RT.mw} MW, and only the ${DEV} MW gap settles at the real-time price of $${RT.px}: $${fmt(RT_COST)}.`,
        `The hour costs $${fmt(TOTAL)}. Real-time prices swing more, so a poor day-ahead schedule shows up in this second line.`],
      callout: { k: 'key', t: 'Day-ahead MW × day-ahead price, plus (metered − day-ahead MW) × real-time price.' },
      focus: ['iso', 'load', 'gen'], flows: ['f-pow', 'f-meter'], stats: { da: `$${fmt(DA_COST)}`, rt: `$${fmt(RT_COST)}`, tot: `$${fmt(TOTAL)}` },
    },
    {
      short: 'Invoice', tag: 'CONCEPT', title: 'What the ISO bills',
      body: ['Settlement uses day-ahead schedules, real-time meter data, interchange and internal schedules, ancillary service obligations, transmission reservations, prices, FTR positions and capacity positions.',
        'Invoices come weekly or monthly. Weekly ones are paid within days, monthly ones within one or two weeks, all electronically.'],
      callout: { k: 'know', t: 'Each invoice line traces to one input. Know which system holds each, and the bill can be checked.' },
      focus: ['iso', 'desk'], flows: ['f-bill'],
    },
    {
      short: 'Uplift', tag: 'CONCEPT', title: 'Costs the price did not cover',
      body: ['Sometimes a unit is run for reliability, or outages make real operations differ from the market model, and the market price does not cover a unit’s costs. The ISO makes it whole and spreads that cost as uplift.',
        'ISOs are non-profit, so any shortfall or surplus goes back to participants. Uplift is a cost no forward curve shows.'],
      callout: { k: 'warn', t: 'Track uplift as its own line. A rising trend points to a system problem, not a pricing error.' },
      focus: ['iso', 'gen', 'desk'], flows: ['f-bill'],
    },
    {
      short: 'Virtuals', tag: 'CONCEPT', title: 'Financial bids that move real prices',
      body: [`A virtual bid buys or sells day-ahead and reverses the same MW in real time, with no delivery. A virtual sale is called an INC and a virtual purchase a DEC. This INC sells ${VIRT} MW at $${DA.px}, buys back at $${RT.px} and loses $${fmt(-VIRT_PNL)}.`,
        'Virtuals still set day-ahead prices and change which plants are committed. Competition among them tends to pull the two prices together, which is why they are also called convergence bids.'],
      callout: { k: 'know', t: 'The day-ahead to real-time spread, by node and hour, is a standard metric to monitor. The Virtual Trading lesson works through both sides.' },
      focus: ['iso', 'desk'], flows: ['f-bill'],
    },
    {
      short: 'Offer rules', tag: 'CONCEPT', title: 'Limits on what generators can offer',
      body: ['Each ISO caps supply offers at $1,000/MWh. A unit with higher verified costs may offer more, and offers up to $2,000 can set the price.',
        'An independent market monitor tests whether a unit could exercise market power and whether its offer moved the price. When reserves run short, a reserve demand curve raises prices to call in supply.'],
      callout: { k: 'key', t: 'A price spike can come from shortage pricing working as designed. Check reserves before calling it a data error.' },
      focus: ['gen', 'iso'], flows: ['f-pow'],
    },
    {
      short: 'Shadow settle', tag: 'METHOD', title: 'Rebuild the bill, then compare',
      body: [`A shadow settlement recalculates the ISO charges from your own meters, schedules and the published prices. Here the ISO bills $${fmt(ISO_BILL)} for the hour and the rebuild gives $${fmt(TOTAL)}, leaving $${GAP} to explain.`,
        'Usual causes are a revised meter read, the wrong interval, the wrong price node or a later price correction. Explain it, or dispute it before the ISO’s deadline.'],
      callout: { k: 'warn', t: 'Disputes have deadlines. A gap that is found late is often a gap that cannot be recovered.' },
      focus: ['iso', 'desk', 'load'], flows: ['f-meter', 'f-bill'], stats: { tot: `$${fmt(TOTAL)}`, gap: `$${GAP}` },
    },
    {
      short: 'Data', tag: 'METHOD', title: 'Sources, and how they break',
      body: ['ISO portals publish prices, load and your own schedules and invoices. Transmission is reserved on OASIS, and moves between balancing areas need an eTag. FERC’s Electric Quarterly Reports list sellers’ transactions, and index publishers survey bilateral trades.',
        'Store the node ID, the time zone and whether the interval is labelled by its start or its end with every row. Daylight-saving days have 23 or 25 hours.'],
      callout: { k: 'know', t: 'Most settlement breaks are joins: right number, wrong node, hour or unit.' },
      focus: ['desk', 'iso'], flows: ['f-meter'],
    },
  ],
};

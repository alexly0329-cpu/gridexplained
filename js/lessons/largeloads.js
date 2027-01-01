import { house, pylon } from './common.js';
import { list, table, bars } from './cards.js';

// Consultant track. PJM 2027/28 auction report and the market monitor’s estimate (Utility Dive). AEP Ohio figures: the company’s letter to the Ohio commission of February 12, 2026, as reported by New Project Media. Co-location: FERC docket EL25-49, orders of December 18, 2025, June 18, 2026 and December 17, 2026.
// Federal law: Bipartisan American Affordability and Jobs Act, Pub. L. 119-155, section 2107. Links are in the README. The line and the flexible site are illustrative and computed here.
const GROW = 5250, DC = 5100, BILL = 16.4, DCBILL = 6.5;
const LINE = 300, ASKED = 500, CAME = 200;                                   // $ millions, MW, MW
const FUNNEL = [['Asked to connect', 30000], ['Paid for a study', 13023], ['Signed a contract', 5642]];
const SITE = 300, CUT = 100, HRS = 50, GIVEN = CUT * HRS, YEARLY = SITE * 8760;
const n = (x) => Math.round(x).toLocaleString('en-US'), r1 = (x) => (Math.round(x * 10) / 10).toString();

export default {
  id: 'largeloads', group: 'consultant', track: 'consultant', title: 'Large Loads', icon: 'factory', time: 13, level: 'Advanced',
  tagline: 'Data centres are the fastest growing customers on the grid. Who pays for the lines and plants they need, and what if they never arrive?',
  stats: [
    { id: 'share', label: 'Share of PJM bill', icon: 'chart' }, { id: 'strand', label: 'Line cost per MW', icon: 'tower' },
    { id: 'real', label: 'Requests that signed', icon: 'check' }, { id: 'flex', label: 'Energy given up', icon: 'gauge' },
  ],
  legend: [['#e8a33a', 'power'], ['#6f9a3c', 'money']],
  learn: [
    { t: 'How much data centres add to demand and cost', at: 0 }, { t: 'What a stranded cost is', at: 1 },
    { t: 'How a tariff can filter out weak requests', at: 2 }, { t: 'What co-location with a plant means', at: 3 },
    { t: 'Why a little flexibility is worth a lot', at: 4 }, { t: 'What the new federal law says', at: 5 },
    { t: 'What to ask about a large load forecast', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'grass');
    s.raw('line', pylon(2.0, 2.4, 2.4) + pylon(4.2, 3.4, 2.4), { k: 9 });
    s.box('sub', 5.2, 3.4, 0, 1.1, 1.1, 0.6, 'steel', { label: { t: 'substation', icon: 'tower' } });
    s.box('dc', 6.4, 5.6, 0, 2.6, 1.3, 0.9, 'dark', { label: { t: 'data centre', icon: 'layers' } });
    s.box('dc', 6.4, 7.4, 0, 2.6, 1.3, 0.9, 'dark', { until: 0 }); s.box('dc', 6.4, 7.4, 0, 2.6, 1.3, 0.9, 'dark', { from: 2, until: 5 });
    s.box('ghost', 6.4, 7.4, 0, 2.6, 1.3, 0.12, 'dirt', { from: 1, until: 1, label: { t: 'never built' } });
    s.box('ghost', 6.4, 7.4, 0, 2.6, 1.3, 0.12, 'dirt', { from: 6, label: { t: 'built or not?' } });
    house(s, 'town', 1.2, 5.6, { label: { t: 'other customers', icon: 'house' } }); house(s, 'town', 1.4, 7.4);
    s.box('gen', 3.6, 7.0, 0, 1.7, 1.5, 1.1, 'grey', { from: 3, until: 4, label: { t: 'plant next door', icon: 'flame' } });
    s.cyl('gen', 4.0, 7.4, 1.1, 0.22, 0.9, 'concrete', { from: 3, until: 4, k: 14, shadow: false });
    s.flow('f-line', [[2.0, 2.4, 2.3], [4.2, 3.4, 2.3], [5.6, 3.9, 0.65]], 'hv', {});
    s.flow('f-dc', [[6.0, 4.5, 0.05], [7.4, 5.6, 0.05]], 'electric', { cls: 'fast' });
    s.flow('f-town', [[5.2, 4.2, 0.05], [2.7, 6.0, 0.05]], 'electric', { cls: 'slow' });
    s.flow('f-gen', [[5.3, 7.6, 0.05], [6.4, 6.6, 0.05]], 'electric', { from: 3, until: 4 });
    s.flow('f-bill', [[2.4, 5.6, 0.05], [3.4, 3.8, 0.05]], 'cash', { from: 1 });
    s.flow('f-pay', [[8.6, 5.6, 0.05], [7.6, 3.2, 0.05], [5.8, 3.4, 0.05]], 'cash', { from: 2 });
    s.card('grow', 'COST OF PJM’S 2027/28 AUCTION, $ BILLION', bars([{ label: 'Whole auction', value: BILL, color: '#c9ccd1' }, { label: 'Data centre share', value: DCBILL, color: '#f1b3a3' }], { w: 300, labelW: 116, y0: 42, h: 20, gap: 14, fmt: (v) => `$${v}B`, note: 'estimate by PJM’s market monitor' }), { w: 300, h: 140, until: 0 });
    s.card('strand', `A $${LINE} MILLION LINE, COST PER MW`, bars([{ label: `${ASKED} MW arrives`, value: LINE / ASKED, color: '#a6d38b' }, { label: `${CAME} MW arrives`, value: LINE / CAME, color: '#f1b3a3' }], { w: 300, labelW: 100, y0: 42, h: 20, gap: 14, fmt: (v) => `$${r1(v)}M`, note: 'same line, fewer MW to share it' }), { w: 300, h: 140, from: 1, until: 1 });
    s.card('fun', 'AEP OHIO DATA CENTRE REQUESTS, MW', bars(FUNNEL.map(([label, value], i) => ({ label, value, color: ['#c9ccd1', '#f6d77e', '#a6d38b'][i] })), { w: 300, labelW: 118, y0: 40, h: 20, gap: 14, fmt: n, note: 'contracts as of February 12, 2026' }), { w: 300, h: 160, from: 2, until: 2 });
    s.card('colo', 'THREE KINDS OF SERVICE IN PJM', list([['Network service', 'full use; can start non-firm during upgrades'], ['Firm contract demand', 'pay for a set number of MW'], ['Non-firm contract demand', 'can be cut off when the grid is tight']], { gap: 36 }), { w: 300, h: 150, from: 3, until: 3 });
    s.card('flex', `A ${SITE} MW SITE THAT CAN STEP BACK`, table(['', 'MWh in a year'], [['Uses at full power', n(YEARLY)], [`Drops ${CUT} MW for ${HRS} h`, n(GIVEN)], ['Share given up', `${((GIVEN / YEARLY) * 100).toFixed(1)}%`]], { cols: [12, 184], rowH: 26, W: 288, hl: 2 }), { w: 300, h: 134, from: 4, until: 4 });
    s.card('law', 'THE NEW FEDERAL LAW, SECTION 2107', list([['December 3, 2026', 'signed into law'], ['March 3, 2027', 'FERC’s proposed rule is due'], ['Within a year after', 'the final rule'], ['Non-firm service', 'can cost less']], { gap: 33 }), { w: 300, h: 170, from: 5, until: 5 });
    s.card('ask', 'QUESTIONS FOR ANY FORECAST', list([['How much is firm?', 'and how much can be cut?'], ['How fast does it grow?', 'years from first MW to full size'], ['What has been paid?', 'deposits, studies, collateral'], ['Is it counted twice?', 'same project, several utilities']], { gap: 33 }), { w: 300, h: 170, from: 6 });
  },
  steps: [
    {
      short: 'Growth', tag: 'NUMBERS', title: 'Most growth is data centres',
      body: [`PJM raised its peak forecast for 2027/28 by about ${n(GROW)} MW. Data centres were nearly ${n(DC)} MW of that.`,
        `Demand like this raises the price for everyone. PJM’s market monitor estimated that data centres accounted for $${DCBILL} billion, or ${n((DCBILL / BILL) * 100)}%, of the $${BILL} billion that the capacity auction for that year cost.`],
      callout: { k: 'know', t: 'In June 2026 FERC suggested a definition: a site with a peak of at least 50 MW that connects at 69 kilovolts or more.' },
      focus: ['dc', 'sub', 'line', 'town'], flows: ['f-line', 'f-dc', 'f-town'], stats: { share: `${n((DCBILL / BILL) * 100)}%` },
    },
    {
      short: 'If they leave', tag: 'PROBLEM', title: 'The line is built, the load is not',
      body: [`A utility builds a $${LINE} million line for customers that asked for ${ASKED} MW. That is $${r1(LINE / ASKED)} million per MW. Only ${CAME} MW arrives, and now it is $${r1(LINE / CAME)} million per MW.`,
        'Someone has to pay the difference. Without special terms, it falls on the utility’s other customers. This is a stranded cost, and the same thing can happen with a power plant or a substation.'],
      callout: { k: 'key', t: 'The question behind most large load disputes is who carries the risk that the load does not show up.' },
      focus: ['line', 'sub', 'dc', 'ghost', 'town'], flows: ['f-line', 'f-bill'], stats: { strand: `$${r1(LINE / CAME)}M` },
    },
    {
      short: 'Tariffs', tag: 'NUMBERS', title: 'Asking for money up front',
      body: [`AEP Ohio had requests for about ${n(FUNNEL[0][1])} MW. Under a tariff approved in July 2025, a new data centre over 25 MW must pay for at least 85% of the power it signs up for, even if it uses less, for up to 12 years.`,
        `Requests for ${n(FUNNEL[1][1])} MW went on to pay for a study. By February 2026, ${n(FUNNEL[2][1])} MW had signed under the new terms, ${n((FUNNEL[2][1] / FUNNEL[0][1]) * 100)}% of the first number.`],
      callout: { k: 'warn', t: 'A list of requests is not a forecast. Look for the part that has paid a deposit or signed a contract.' },
      focus: ['dc', 'sub', 'town'], flows: ['f-dc', 'f-pay'], stats: { real: `${n((FUNNEL[2][1] / FUNNEL[0][1]) * 100)}%` },
    },
    {
      short: 'Co-location', tag: 'CONCEPT', title: 'Moving in next to a power plant',
      body: ['A data centre can connect beside a power plant and use its output directly. It still leans on the grid for backup and steady frequency, so the argument is about what it should pay for that.',
        'In December 2025 FERC told PJM to offer three kinds of service for these sites. It set their rates and terms in June 2026 and largely kept them in December 2026.'],
      callout: { k: 'know', t: 'If an existing plant sells to a neighbour, the grid loses that supply. Ask what replaces it and who pays.' },
      focus: ['gen', 'dc', 'sub'], flows: ['f-gen', 'f-dc', 'f-pay'],
    },
    {
      short: 'Flexibility', tag: 'NUMBERS', title: 'Stepping back for a few hours',
      body: [`Lines and plants are sized for the peak, which lasts a few hours a year. A ${SITE} MW site that drops ${CUT} MW in the ${HRS} tightest hours gives up ${n(GIVEN)} MWh out of ${n(YEARLY)}, or ${((GIVEN / YEARLY) * 100).toFixed(1)}%.`,
        'In return it may connect sooner or need fewer upgrades. It can step back by moving computing work elsewhere, using batteries, or running its own generators if its air permit allows.'],
      callout: { k: 'key', t: 'Ask a data centre client how many MW it can drop, for how long, and with how much warning. That can change the price and the start date.' },
      focus: ['dc', 'gen', 'sub'], flows: ['f-dc', 'f-gen'], stats: { flex: `${((GIVEN / YEARLY) * 100).toFixed(1)}%` },
    },
    {
      short: 'The law', tag: 'CONCEPT', title: 'Congress says who pays',
      body: ['A law signed on December 3, 2026 covers large computing loads. They must pay their share of the existing transmission system and the full cost of anything built for them, whether or not they end up using it.',
        'FERC has to write the rules. Its proposal is due by March 3, 2027, with a final rule within a year. A load that accepts non-firm service can be charged less.'],
      callout: { k: 'know', t: 'The law is the Bipartisan American Affordability and Jobs Act, section 2107. Old tariffs apply until the final rule.' },
      focus: ['dc', 'line', 'sub'], flows: ['f-pay', 'f-dc'],
    },
    {
      short: 'What to ask', tag: 'METHOD', title: 'Testing a large load forecast',
      body: ['Developers often file the same project with several utilities and build only one. So start with how much of the forecast has money behind it.',
        'Then ask how much of the load is firm, how long it takes to reach full size, and who pays if it stops halfway. Show the client a range of outcomes, with the reason for each.'],
      callout: { k: 'key', t: 'Two honest forecasts of the same region can differ by thousands of MW. Your notes on what you counted, and why, are part of the work.' },
      focus: ['dc', 'ghost', 'sub', 'line', 'town'], flows: ['f-line', 'f-dc', 'f-town'],
    },
  ],
};

import { house, pylon } from './common.js';
import { table, bars, code, list } from './cards.js';

// Trader track. A textbook three-bus network solved by hand; losses are ignored and every number is computed here.
// The three lines are equal, so 2/3 of each MW made at A and 1/3 of each MW made at B reach C over line A–C. Those shares are the shift factors, with C as the reference point.
const LOAD = 600, LIMIT = 300, CA = 25, CB = 45, SA = 2 / 3, SB = 1 / 3;
const tidy = (x) => Math.round(x * 1e6) / 1e6;
const solve = (load, limit) => { const a = tidy(Math.min(load, (limit - SB * load) / (SA - SB))), b = tidy(load - a); return { a, b, cost: tidy(a * CA + b * CB) }; };
const FLOW = tidy(SA * LOAD), FREE = LOAD * CA;                       // no limit: A serves everything
const S = solve(LOAD, LIMIT), WIDER = solve(LOAD, LIMIT + 1);
const PC = tidy(solve(LOAD + 1, LIMIT).cost - S.cost);                // price at C: the cost of one more MW there
const MU = tidy(S.cost - WIDER.cost);                                 // shadow price: what one more MW of line would save
const PA = tidy(PC - MU * SA), PB = tidy(PC - MU * SB);
const PAID = LOAD * PC, EARNED = S.a * PA + S.b * PB, RENT = PAID - EARNED;
const n = (x) => x.toLocaleString('en-US');
export const BUS = { LOAD, LIMIT, PA, PB, PC, MU, RENT, solve };       // reused by the FTR and virtuals lessons

export default {
  id: 'lmpmath', group: 'trader', track: 'trader', title: 'LMP Worked by Hand', icon: 'gauge', time: 13, level: 'Advanced',
  tagline: 'Three places, two plants and one full line: solve the prices yourself and see where congestion money comes from.',
  stats: [
    { id: 'line', label: 'Line A to C', icon: 'tower' }, { id: 'cost', label: 'Hour cost', icon: 'chart' },
    { id: 'price', label: 'Price at C', icon: 'zap' }, { id: 'rent', label: 'Rent', icon: 'layers' },
  ],
  legend: [['#e8a33a', 'power flow'], ['#d0683a', 'full line']],
  learn: [
    { t: 'Why one price covers the whole grid when no line is full', at: 0 }, { t: 'How power splits across paths, and what a shift factor is', at: 1 },
    { t: 'How a line limit forces a dearer dispatch', at: 2 }, { t: 'Why a load price can sit above every offer', at: 3 },
    { t: 'What a shadow price means', at: 4 }, { t: 'Where congestion rent comes from', at: 5 },
    { t: 'How to explain a price move with three numbers', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('gA', 0.8, 1.0, 0, 1.7, 1.5, 1.2, 'steel', { label: { t: `plant A, $${CA}`, icon: 'factory' } });
    s.box('gB', 0.8, 7.0, 0, 1.5, 1.3, 1.0, 'flame', { label: { t: `plant B, $${CB}`, icon: 'flame' } });
    house(s, 'city', 7.4, 4.0, { label: { t: 'city at C', icon: 'house' } }); house(s, 'city', 8.0, 5.6);
    s.raw('lac', pylon(3.7, 2.6, 2.4) + pylon(5.7, 3.6, 2.4), { k: 9 });
    s.raw('lab', pylon(1.6, 3.9, 2.4) + pylon(1.6, 5.7, 2.4), { k: 8 });
    s.raw('lbc', pylon(3.8, 7.2, 2.4) + pylon(5.8, 6.4, 2.4), { k: 14 });
    const ac = [[2.5, 1.9, 0.05], [3.4, 2.4, 0.05], [3.7, 2.6, 2.3], [5.7, 3.6, 2.3], [6.2, 3.9, 0.05], [7.4, 4.5, 0.05]];
    s.flow('f-ac', ac, 'hv', { until: 1 });
    s.flow('f-full', ac, 'heat', { from: 2, cls: 'slow' });
    s.flow('f-ab', [[1.6, 2.5, 0.05], [1.6, 3.6, 0.05], [1.6, 3.9, 2.3], [1.6, 5.7, 2.3], [1.6, 6.1, 0.05], [1.6, 7.0, 0.05]], 'hv', {});
    s.flow('f-bc', [[2.3, 7.7, 0.05], [3.5, 7.3, 0.05], [3.8, 7.2, 2.3], [5.8, 6.4, 2.3], [6.2, 6.2, 0.05], [7.4, 5.3, 0.05]], 'hv', {});
    s.label('nac:l', 4.7, 3.1, 2.3, { t: `${FLOW} MW` }, { from: 1, until: 1, dy: -10 });
    s.label('nac:l', 4.7, 3.1, 2.3, { t: `${LIMIT} MW, full` }, { from: 2, dy: 2 });
    s.label('nbc:l', 4.8, 6.8, 2.3, { t: `${tidy(SB * LOAD)} MW` }, { from: 1, until: 1, dy: -10 });
    for (const [id, x, y, z, free, full] of [['pA', 1.65, 1.75, 1.2, CA, PA], ['pB', 1.55, 7.65, 1.0, CA, PB], ['pC', 8.1, 4.6, 1.5, CA, PC]]) {
      s.label(`${id}:l`, x, y, z, { t: `price $${free}` }, { until: 0, dy: 8 });
      s.label(`${id}:l`, x, y, z, { t: `price $${full}` }, { from: 3, dy: 8 });
    }
    s.card('set', 'THE SET-UP', table(['Place', 'What', 'Offer', 'MW'], [['A', 'plant', `$${CA}`, 'up to 1,000'], ['B', 'plant', `$${CB}`, 'up to 1,000'], ['C', 'city', '', `uses ${LOAD}`]], { cols: [12, 70, 134, 196], rowH: 26 }), { w: 300, h: 134, until: 0 });
    s.card('share', 'WHERE EACH MW TRAVELS', table(['Made at', 'A to C', 'A to B', 'B to C'], [['A', '2/3', '1/3', '1/3'], ['B', '1/3', '1/3 back', '2/3']], { cols: [12, 90, 156, 226], rowH: 26 }), { w: 300, h: 108, from: 1, until: 1 });
    s.card('move', 'SHIFT OUTPUT UNTIL THE LINE FITS', table(['', 'A makes', 'B makes', 'A to C', 'Cost'], [['No limit', `${LOAD}`, '0', `${FLOW}`, `$${n(FREE)}`], [`${LIMIT} MW`, `${S.a}`, `${S.b}`, `${LIMIT}`, `$${n(S.cost)}`]], { cols: [12, 82, 136, 190, 238], rowH: 26, hl: 1, W: 288 }), { w: 300, h: 108, from: 2, until: 2 });
    s.card('one', 'ONE MORE MW AT C', code([`B makes 2 more     2 × $${CB} =  $${2 * CB}`, `A makes 1 less    −1 × $${CA} = −$${CA}`, '', 'line A to C:  2 × 1/3 − 1 × 2/3 = 0', '', `price at C  = $${2 * CB} − $${CA} = $${PC}`], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 124, from: 3, until: 3 });
    s.card('shadow', 'FROM SHADOW PRICE TO THREE PRICES', code([`limit ${LIMIT} MW costs $${n(S.cost)}`, `limit ${LIMIT + 1} MW costs $${n(WIDER.cost)}`, `shadow price = $${MU}`, '', `C:  ${PC} − ${MU} × 0    = $${PC}`, `B:  ${PC} − ${MU} × 1/3  = $${PB}`, `A:  ${PC} − ${MU} × 2/3  = $${PA}`], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 138, from: 4, until: 4 });
    s.card('rent', 'ONE HOUR OF MONEY', bars([{ label: 'City pays', value: PAID, color: '#f1b3a3' }, { label: 'Plants get', value: EARNED, color: '#cfe3b2' }, { label: 'Left over', value: RENT, color: '#f6d77e' }], { w: 300, labelW: 84, fmt: (v) => `$${n(v)}`, y0: 40, h: 20, gap: 14, note: `left over = ${LIMIT} MW × $${MU}` }), { w: 300, h: 160, from: 5, until: 5 });
    s.card('desk', 'THREE NUMBERS TO LOOK UP', list([['Binding constraint', 'which line is full this hour'], ['Shadow price', 'dollars saved by 1 MW more of line'], ['Shift factor', 'share of your node’s MW on that line']], { gap: 36 }), { w: 300, h: 150, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'No limits', tag: 'NUMBERS', title: 'With room on every line, one price',
      body: [`Plant A sells at $${CA} per MWh, plant B at $${CB}, and the city at C uses ${LOAD} MW. Three equal lines join them.`,
        `If the lines had no limits, A would serve the whole city for ${LOAD} × $${CA} = $${n(FREE)} an hour. One more MW at any of the three places would also come from A, so all three have the same price, $${CA}.`],
      callout: { k: 'key', t: 'A locational price answers one question: what does one more MWh cost at this place?' },
      focus: ['gA', 'gB', 'city', 'lac', 'lab', 'lbc', 'pA', 'pB', 'pC'], flows: ['f-ac', 'f-ab', 'f-bc'], stats: { cost: `$${n(FREE)}`, price: `$${CA}` },
    },
    {
      short: 'Two paths', tag: 'CONCEPT', title: 'Power uses every path at once',
      body: ['Power leaving A splits between the direct line to C and the longer way through B. The direct path is one line and the other is two, so two-thirds goes direct and one-third goes round.',
        'Output from B sends one-third back through A and onto the same line. These shares are called shift factors. They come from the physics of the wires, so prices and contracts never change them, while a line outage does.'],
      callout: { k: 'know', t: `If A makes all ${LOAD} MW, the line from A to C must carry 2/3 × ${LOAD} = ${FLOW} MW.` },
      focus: ['gA', 'city', 'lac', 'lab', 'lbc', 'nac', 'nbc'], flows: ['f-ac', 'f-ab', 'f-bc'], stats: { line: `${FLOW} MW` },
    },
    {
      short: 'The limit', tag: 'PROBLEM', title: `The line can only take ${LIMIT} MW`,
      body: [`The line from A to C is rated at ${LIMIT} MW, so ${FLOW} MW will not fit. The operator turns A down and B up. Each MW moved from A to B takes one-third of a MW off the line, so removing ${FLOW - LIMIT} MW means moving ${tidy((FLOW - LIMIT) / (SA - SB))} MW.`,
        `Both plants end at ${S.a} MW and the line is exactly full. The hour now costs $${n(S.cost)}, which is $${n(S.cost - FREE)} more than before.`],
      callout: { k: 'warn', t: 'Moving 1 MW of output rarely frees 1 MW of line. The difference between two shift factors tells you how much it frees.' },
      focus: ['gA', 'gB', 'city', 'lac', 'lbc', 'nac'], flows: ['f-full', 'f-bc'], stats: { line: `${LIMIT} MW, full`, cost: `$${n(S.cost)}` },
    },
    {
      short: 'Price at C', tag: 'NUMBERS', title: 'A price above every offer',
      body: ['Add one more MW of load at C. A cannot send it alone because the line is full. The cheapest fix is 2 MW more from B and 1 MW less from A. The two extra add 2/3 to the line and the lost one removes 2/3, so it stays at its limit.',
        `The cost is 2 × $${CB} − $${CA} = $${PC}. That is the price at C, although no plant offered more than $${CB}.`],
      callout: { k: 'key', t: 'A price above every offer is normal when a line is full. Look for the constraint before you suspect bad data.' },
      focus: ['gA', 'gB', 'city', 'lac', 'lbc', 'pA', 'pB', 'pC'], flows: ['f-full', 'f-bc'], stats: { price: `$${PC}` },
    },
    {
      short: 'Shadow price', tag: 'NUMBERS', title: 'What one more MW of line is worth',
      body: [`Raise the limit to ${LIMIT + 1} MW. A can then make ${WIDER.a} MW and B ${WIDER.b} MW, and the hour costs $${n(WIDER.cost)}. The extra MW of line saved $${MU}, and that saving is the shadow price of the constraint.`,
        `It links all three prices. Start from the price at C, then subtract the shadow price times each place’s shift factor. That gives $${PB} at B and $${PA} at A, the same as the two offers.`],
      callout: { k: 'know', t: 'The part you subtract is the congestion part of the price. Losses are left out here. California adds a greenhouse-gas part as well.' },
      focus: ['gA', 'gB', 'city', 'lac', 'nac', 'pA', 'pB', 'pC'], flows: ['f-full', 'f-bc'],
    },
    {
      short: 'The rent', tag: 'NUMBERS', title: 'Where the extra money goes',
      body: [`The city pays ${LOAD} × $${PC} = $${n(PAID)}. A receives ${S.a} × $${PA} and B receives ${S.b} × $${PB}, which comes to $${n(EARNED)}. The operator is left holding $${n(RENT)}.`,
        `That is congestion rent. It equals the ${LIMIT} MW on the full line times its $${MU} shadow price. The money goes to holders of financial transmission rights, which the FTR lesson covers.`],
      callout: { k: 'key', t: 'Congestion rent = MW on the full line × its shadow price.' },
      focus: ['gA', 'gB', 'city', 'lac', 'nac', 'pA', 'pB', 'pC'], flows: ['f-full', 'f-bc'], stats: { rent: `$${n(RENT)}` },
    },
    {
      short: 'On the desk', tag: 'METHOD', title: 'Explain a price with three numbers',
      body: ['When a node’s price jumps, find the binding constraint, its shadow price, and the node’s shift factor on it. ISOs publish the first two. Traders estimate the third from a network model or past prices. Multiply the last two to get the congestion part.',
        'If several lines are full, do this for each and add the results. The same sum works at every node.'],
      callout: { k: 'warn', t: 'A line outage changes the shift factors. A pattern that held for months can fail on the day maintenance starts.' },
      focus: ['lac', 'nac', 'pA', 'pB', 'pC', 'city'], flows: ['f-full'],
    },
  ],
};

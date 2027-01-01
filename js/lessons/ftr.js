import { house, pylon } from './common.js';
import { list, table, bars } from './cards.js';
import { bucketHours } from './buckets.js';
import { BUS } from './lmpmath.js';

// Trader track. Prices and flows come from the three-bus case in lmpmath.js; the auction trade is illustrative. PJM practice for auctions, ARRs and the feasibility test.
const GAPA = BUS.PC - BUS.PA, GAPB = BUS.PC - BUS.PB, SIZE = 50;
const RIGHTS = BUS.LIMIT, PAY_A = RIGHTS * GAPA, PAY_B = RIGHTS * GAPB, CLAIM = PAY_A + PAY_B;     // 300 MW from A and 300 MW from B, the real flows
const HOURS = bucketHours(2027, 7, [5]).onPeak;                        // July 2027 on-peak; Independence Day is observed on Monday the 5th
const COST = 12, GOOD = 15, POOR = 4, BUYS = SIZE * HOURS * COST, value = (gap) => SIZE * HOURS * gap;
const CUT = 250, derated = BUS.solve(BUS.LOAD, CUT);
const RENT2 = BUS.LOAD * BUS.PC - derated.a * BUS.PA - derated.b * BUS.PB, SHARE = RENT2 / CLAIM;   // A and B still set the prices, so the three LMPs do not move
const n = (x) => Math.round(x).toLocaleString('en-US');

export default {
  id: 'ftr', group: 'trader', track: 'trader', title: 'FTR Trading', icon: 'tower', time: 13, level: 'Advanced',
  tagline: 'What a financial transmission right pays, where the money comes from, and the ways a position in one can go wrong.',
  stats: [
    { id: 'hour', label: 'Pays per hour', icon: 'clock' }, { id: 'fund', label: 'Rent in the fund', icon: 'layers' },
    { id: 'pnl', label: 'If congestion is $15', icon: 'chart' }, { id: 'paid', label: 'Paid out', icon: 'gauge' },
  ],
  legend: [['#d0683a', 'full line'], ['#6f9a3c', 'money']],
  learn: [
    { t: 'What an FTR pays each hour', at: 0 }, { t: 'Why congestion rent can fund it', at: 1 },
    { t: 'How to price a bid and find the break-even', at: 2 }, { t: 'The difference between an obligation and an option', at: 3 },
    { t: 'How load gets rights, and where traders buy them', at: 4 }, { t: 'Why a right may not pay in full', at: 5 },
    { t: 'What to check before bidding', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('src', 0.8, 0.8, 0, 1.7, 1.5, 1.2, 'steel', { label: { t: 'source A', icon: 'factory' } });
    house(s, 'snk', 7.6, 2.8, { label: { t: 'sink C', icon: 'house' } }); house(s, 'snk', 8.2, 4.4);
    s.raw('wire', pylon(3.9, 2.0, 2.4) + pylon(5.9, 2.6, 2.4), { k: 9 });
    s.cyl('fund', 5.6, 7.0, 0, 0.95, 1.0, 'green', { label: { t: 'congestion fund', icon: 'layers' } });
    s.box('you', 1.0, 6.6, 0, 1.7, 1.5, 1.0, 'navy', { label: { t: 'FTR holder', icon: 'chart' } });
    s.box('auction', 0.8, 3.8, 0, 1.5, 1.2, 0.9, 'white', { from: 2, label: { t: 'ISO auction', icon: 'gauge' } });
    s.flow('f-line', [[2.5, 1.6, 0.05], [3.6, 1.9, 0.05], [3.9, 2.0, 2.3], [5.9, 2.6, 2.3], [6.3, 2.8, 0.05], [7.6, 3.3, 0.05]], 'heat', { cls: 'slow' });
    s.flow('f-rent', [[8.0, 5.8, 0.05], [7.6, 6.6, 0.05], [6.7, 6.9, 0.05]], 'cash', {});
    s.flow('f-pay', [[4.5, 7.2, 0.05], [2.7, 7.3, 0.05]], 'cash', {});
    s.flow('f-owe', [[2.7, 7.3, 0.05], [4.5, 7.2, 0.05]], 'heat', { from: 3, until: 3, cls: 'slow' });
    s.flow('f-bid', [[1.6, 6.6, 0.05], [1.5, 5.0, 0.05]], 'cash', { from: 2, cls: 'slow' });
    s.label('pa:l', 1.65, 1.55, 1.2, { t: `$${BUS.PA}` }, { dy: 8 }); s.label('pc:l', 8.3, 3.4, 1.5, { t: `$${BUS.PC}` }, { dy: 8 });
    s.label('cut:l', 4.9, 2.3, 2.3, { t: `line cut to ${CUT} MW` }, { from: 5, until: 5, dy: 10 });
    s.card('pay', `ONE HOUR, ${SIZE} MW FROM A TO C`, bars([{ label: 'Price at A', value: BUS.PA, color: '#a6d38b' }, { label: 'Price at C', value: BUS.PC, color: '#f1b3a3' }], { w: 300, labelW: 92, max: 80, fmt: (v) => `$${v}`, y0: 42, h: 20, gap: 14, note: `${SIZE} MW × ($${BUS.PC} − $${BUS.PA}) = $${n(SIZE * GAPA)}` }), { w: 300, h: 140, until: 0 });
    s.card('fundc', 'RIGHTS THAT MATCH THE REAL FLOWS', table(['Right', 'MW', 'Gap', 'Pays'], [['A to C', `${RIGHTS}`, `$${GAPA}`, `$${n(PAY_A)}`], ['B to C', `${RIGHTS}`, `$${GAPB}`, `$${n(PAY_B)}`], ['Together', '', '', `$${n(CLAIM)}`]], { cols: [12, 104, 160, 214], rowH: 26, hl: 2 }), { w: 300, h: 134, from: 1, until: 1 });
    s.card('trade', `${SIZE} MW, ${HOURS} ON-PEAK HOURS`, bars([{ label: 'You pay', value: BUYS, color: '#c9ccd1' }, { label: `Pays at $${GOOD}`, value: value(GOOD), color: '#a6d38b' }, { label: `Pays at $${POOR}`, value: value(POOR), color: '#f1b3a3' }], { w: 294, labelW: 84, fmt: (v) => `$${n(v)}`, y0: 40, h: 20, gap: 14, note: `break-even: congestion averages $${COST}` }), { w: 300, h: 160, from: 2, until: 2 });
    s.card('opt', 'PAYOFF PER MWh', table(['Price gap', 'Obligation', 'Option'], [['+$15', '+$15', '+$15'], ['$0', '$0', '$0'], ['−$10', '−$10', '$0']], { cols: [12, 104, 204], rowH: 26, hl: 2 }), { w: 300, h: 134, from: 3, until: 3 });
    s.card('who', 'WHERE RIGHTS COME FROM (PJM)', list([['Auction revenue rights', 'given to load each year'], ['Long-term auction', 'the next three planning years'], ['Annual auction', 'the whole coming year'], ['Monthly auctions', 'what is left, plus resale']], { gap: 33 }), { w: 300, h: 170, from: 4, until: 4 });
    s.card('short', 'ONE HOUR WITH THE LINE CUT', bars([{ label: 'Rights claim', value: CLAIM, color: '#f1b3a3' }, { label: 'Rent collected', value: RENT2, color: '#cfe3b2' }], { w: 300, labelW: 102, fmt: (v) => `$${n(v)}`, y0: 42, h: 20, gap: 14, note: `$${n(RENT2)} ÷ $${n(CLAIM)} = ${(SHARE * 100).toFixed(0)}% paid` }), { w: 300, h: 140, from: 5, until: 5 });
    s.card('check', 'BEFORE YOU BID', list([['Why does it congest?', 'a limit, a trapped plant, a season'], ['What could end it?', 'a new line, a closure, gas prices'], ['Which outages are planned?', 'they change limits and payouts'], ['How would you get out?', 'the next auction, if anyone bids']], { gap: 33 }), { w: 300, h: 170, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'The payoff', tag: 'NUMBERS', title: 'An FTR pays a price gap',
      body: ['A financial transmission right, or FTR, names a source, a sink and a size in MW. Each hour it pays the day-ahead congestion price at the sink minus the one at the source, times the MW.',
        `Use the prices from the lesson “LMP Worked by Hand”: $${BUS.PA} at A and $${BUS.PC} at C, with no losses. A ${SIZE} MW right from A to C pays ${SIZE} × $${GAPA} = $${n(SIZE * GAPA)} for that hour. The holder does not have to move any power.`],
      callout: { k: 'key', t: 'An FTR covers the congestion part of the day-ahead price. Losses and real-time prices are outside it.' },
      focus: ['src', 'snk', 'wire', 'you', 'pa', 'pc'], flows: ['f-line', 'f-pay'], stats: { hour: `$${n(SIZE * GAPA)}` },
    },
    {
      short: 'The fund', tag: 'NUMBERS', title: 'Congestion rent pays for it',
      body: [`In that hour the city pays $${n(BUS.RENT)} more than the plants receive. The ISO puts this congestion rent into a fund and pays FTR holders from it.`,
        `Suppose the ISO sold ${RIGHTS} MW from A to C and ${RIGHTS} MW from B to C, the same as the real flows. Those rights collect ${RIGHTS} × $${GAPA} = $${n(PAY_A)} and ${RIGHTS} × $${GAPB} = $${n(PAY_B)}. Together that is the whole $${n(CLAIM)}.`],
      callout: { k: 'know', t: 'When the rights sold match what the grid can carry, the rent covers them in full.' },
      focus: ['snk', 'fund', 'you'], flows: ['f-line', 'f-rent', 'f-pay'], stats: { fund: `$${n(BUS.RENT)}` },
    },
    {
      short: 'Buying one', tag: 'NUMBERS', title: 'A bet on the average gap',
      body: [`You buy ${SIZE} MW from A to C for the on-peak hours of July 2027, which is ${HOURS} hours. At $${COST} per MWh the right costs ${SIZE} × ${HOURS} × $${COST} = $${n(BUYS)}.`,
        `If congestion averages $${GOOD}, it pays $${n(value(GOOD))} and you make $${n(value(GOOD) - BUYS)}. If it averages $${POOR}, it pays $${n(value(POOR))} and you lose $${n(BUYS - value(POOR))}.`],
      callout: { k: 'warn', t: `PJM quotes FTR prices per MW for the whole period. Here $${COST} per MWh is $${n(COST * HOURS)} per MW, so check the unit before you compare two bids.` },
      focus: ['you', 'auction', 'src', 'snk'], flows: ['f-bid', 'f-pay'], stats: { pnl: `+$${n(value(GOOD) - BUYS)}` },
    },
    {
      short: 'Obligation', tag: 'TRADE-OFF', title: 'Most FTRs can also send you a bill',
      body: ['Most FTRs are obligations. If congestion reverses and the source becomes the dearer end, the holder owes the gap. An FTR option never goes below zero, so it costs more and is sold on fewer paths.',
        'A supplier that buys at the source and sells at the sink can live with an obligation. When the FTR charges it, its own power is that much cheaper to deliver. A speculator has nothing on the other side.'],
      callout: { k: 'key', t: 'For a supplier an FTR cancels a cost it already has. For a speculator it is an open bet on congestion.' },
      focus: ['you', 'fund', 'src', 'snk'], flows: ['f-owe'],
    },
    {
      short: 'Who gets them', tag: 'CONCEPT', title: 'Who gets the rights',
      body: ['Customers pay for the transmission system, so each year PJM gives the companies that serve them auction revenue rights, or ARRs. The holder can take the auction money or turn an ARR into an FTR on the same path.',
        'Anyone with approved credit can bid in the auctions. The names change by region: congestion revenue rights in California and Texas, transmission congestion contracts in New York, and transmission congestion rights in SPP.'],
      callout: { k: 'know', t: 'PJM’s planning year runs from June 1 to May 31, so most annual FTR work happens in spring.' },
      focus: ['auction', 'you', 'snk'], flows: ['f-bid'],
    },
    {
      short: 'Shortfall', tag: 'PROBLEM', title: 'When the fund runs short',
      body: [`Before it sells rights, the ISO tests that all of them could flow at once on its model of the grid. Outages can break that match. Say repairs cut the line from A to C from ${BUS.LIMIT} MW to ${CUT} MW.`,
        `The rent falls to $${n(RENT2)} while the rights still claim $${n(CLAIM)}. Holders get ${(SHARE * 100).toFixed(0)} cents on the dollar for that hour unless a surplus from other hours fills the gap.`],
      callout: { k: 'warn', t: 'Follow the transmission outage schedule. Outages move the congestion you are betting on and the share of it you are paid.' },
      focus: ['wire', 'fund', 'you', 'snk', 'cut'], flows: ['f-line', 'f-rent', 'f-pay'], stats: { paid: `${(SHARE * 100).toFixed(0)}%` },
    },
    {
      short: 'Before you bid', tag: 'METHOD', title: 'Know why the path congests',
      body: ['Start with the cause: a line limit, a cheap plant stuck behind it, or a seasonal load. Then list what could end it. A new line, a plant closure or a change in gas prices can remove the value for years.',
        'FTR positions can run for years, so credit rules matter. In 2018 GreenHat Energy defaulted on a huge PJM position and other members paid the loss. Rules and Penalties has the numbers.'],
      callout: { k: 'key', t: 'Many paths have few buyers. Getting out of a bad position can mean waiting for the next auction.' },
      focus: ['src', 'wire', 'snk', 'you', 'auction'], flows: ['f-line', 'f-bid'],
    },
  ],
};

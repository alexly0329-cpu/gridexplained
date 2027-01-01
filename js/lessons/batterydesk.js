import { pylon } from './common.js';
import { list, table, bars, cols } from './cards.js';

// Trader track. General market practice. Prices, wear, spreads and the toll are illustrative; every result is computed here. CAISO's storage default energy bid: FERC docket ER21-2779.
const MW = 100, HRS = 4, E = MW * HRS, RTE = 0.85, BUY = 20, SELL = 80, WEAR = 15;
const IN = E / RTE, COST = IN * BUY, REV = E * SELL, GROSS = REV - COST, NET = GROSS - E * WEAR, BE = BUY / RTE, BEW = BE + WEAR;
const PX = [80, 85, 90, 150, 160, 155, 110, 60], FIRST = PX.slice(0, HRS).reduce((a, b) => a + b, 0) * MW;          // eight evening hours
const TOP = [...PX].sort((a, b) => b - a).slice(0, HRS), BEST = TOP.reduce((a, b) => a + b, 0) * MW, CUT = Math.min(...TOP);
const RES = 40, SOLD = MW - RES, LATE = 150;
const BUY2 = 25, SELL2 = 60, NET2 = E * SELL2 - IN * BUY2 - E * WEAR;
const TOLL = 4, FEE = TOLL * MW * 1000, PERDAY = (FEE * 12) / 365;                                                   // $ per kW-month, $ per month, $ per day
const n = (x) => Math.round(x).toLocaleString('en-US'), usd = (x) => `$${n(x)}`;

export default {
  id: 'batterydesk', group: 'trader', track: 'trader', title: 'Battery Trading Desk', icon: 'battery', time: 14, level: 'Advanced',
  tagline: `Running a ${MW} MW battery as a trader: what one cycle earns, when to wait, and what a full market does to the spread.`,
  stats: [
    { id: 'net', label: 'One cycle', icon: 'chart' }, { id: 'be', label: 'Break-even price', icon: 'gauge' },
    { id: 'wait', label: 'Worth of waiting', icon: 'clock' }, { id: 'later', label: 'Narrower spread', icon: 'layers' },
  ],
  legend: [['#a6d38b', 'charge in the battery'], ['#cfc0e8', 'kept for reserve']],
  learn: [
    { t: 'What a battery trader watches', at: 0 }, { t: 'How to work out one cycle', at: 1 },
    { t: 'How losses and wear set a break-even price', at: 2 }, { t: 'Why selling early can cost money', at: 3 },
    { t: 'How to sell more than one service', at: 4 }, { t: 'Why cost-based bid rules fit batteries badly', at: 5 },
    { t: 'What more batteries do to the spread', at: 6 }, { t: 'How a toll moves the price risk', at: 7 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    for (let i = 0; i < 3; i++) s.box('bat', 1.0 + i * 1.5, 1.2, 0, 1.1, 2.2, 0.8, 'white', { ...(i === 1 ? { label: { t: `${MW} MW / ${E} MWh`, icon: 'battery' } } : {}) });
    // The tank shows the state of charge: green is stored energy, violet is energy held for reserve.
    const tank = (from, until, frac, t, held = 0) => {
      const H = 2.2, a = H * (frac - held), b = H * held;
      if (a) s.cyl('soc', 3.0, 6.4, 0, 0.85, a, 'green', { from, until });
      if (b) s.cyl('soc', 3.0, 6.4, a, 0.85, b, 'violet', { from, until, k: 20.6, shadow: false });
      if (frac < 1) s.cyl('soc', 3.0, 6.4, a + b, 0.85, H * (1 - frac), 'white', { from, until, k: 20.7, shadow: !frac });
      s.label('soc:l', 3.0, 6.4, H, { t, icon: 'gauge' }, { from, until, dy: -18 });
    };
    tank(0, 0, 0.5, '50% charged'); tank(1, 1, 1, `full: ${E} MWh`); tank(2, 2, 0, 'empty'); tank(3, 3, 1, 'full: sell now?');
    tank(4, 4, 0.7, `${RES} MWh kept`, RES / E); tank(5, 5, 1, 'full, forced to sell'); tank(6, 7, 0.5, '50% charged');
    s.box('desk', 6.6, 7.4, 0, 1.8, 1.5, 0.9, 'navy', { label: { t: 'your desk', icon: 'chart' } });
    s.box('own', 0.8, 7.6, 0, 1.6, 1.4, 1.1, 'orange', { from: 7, label: { t: 'owner', icon: 'house' } });
    s.raw('wire', pylon(6.9, 2.2, 2.4) + pylon(6.9, 5.2, 2.4), { k: 12 });
    s.box('more', 8.2, 2.6, 0, 0.9, 0.9, 0.6, 'green', { from: 6, until: 6, label: { t: 'new batteries', icon: 'battery' } });
    s.box('more', 8.2, 4.0, 0, 0.9, 0.9, 0.6, 'green', { from: 6, until: 6 }); s.box('more', 8.2, 5.4, 0, 0.9, 0.9, 0.6, 'green', { from: 6, until: 6 });
    s.flow('f-in', [[6.9, 2.2, 0.05], [5.2, 2.4, 0.05]], 'electric', { until: 1 });
    s.flow('f-out', [[5.2, 3.0, 0.05], [6.9, 5.2, 0.05], [6.9, 5.2, 2.3], [6.9, 2.2, 2.3]], 'hv', {});
    s.flow('f-tank', [[2.8, 3.4, 0.05], [2.9, 5.5, 0.05]], 'electric', {});
    s.flow('f-sig', [[6.6, 8.0, 0.05], [4.4, 7.4, 0.05], [3.9, 6.8, 0.05]], 'light', { cls: 'slow' });
    s.flow('f-toll', [[6.6, 8.5, 0.05], [2.4, 8.5, 0.05]], 'cash', { from: 7 });
    s.card('watch', 'ON THE TRADER’S SCREEN', list([['State of charge', 'how much is in the battery right now'], ['Power limit', `${MW} MW in or out at any moment`], ['Hours left', `${E} MWh lasts ${HRS} hours at full power`], ['Cycles used', 'warranties often limit how many']], { gap: 33 }), { w: 300, h: 170, until: 0 });
    s.card('cyc', 'ONE FULL CYCLE', table(['', 'MWh', 'Price', 'Total'], [['Charge', n(IN), usd(BUY), `−${usd(COST)}`], ['Discharge', n(E), usd(SELL), `+${usd(REV)}`], ['Margin', '', '', usd(GROSS)]], { cols: [12, 94, 156, 214], rowH: 26, hl: 2, W: 288 }), { w: 300, h: 134, from: 1, until: 1 });
    s.card('be', 'PRICE YOU MUST SELL ABOVE, $/MWh', bars([{ label: 'Paid to charge', value: BUY, color: '#9fcdf0' }, { label: 'After losses', value: BE, color: '#f6d77e' }, { label: 'After losses and wear', value: BEW, color: '#f1b3a3' }], { w: 300, labelW: 138, fmt: (v) => `$${v.toFixed(2)}`, y0: 40, h: 20, gap: 14, note: `${RTE * 100}% round trip; wear at $${WEAR} per MWh sold` }), { w: 300, h: 160, from: 2, until: 2 });
    s.card('opp', 'EIGHT EVENING HOURS, $/MWh', cols(PX.map((v, i) => ({ label: `${i + 4} pm`, value: v, color: v >= CUT ? '#a6d38b' : '#dfe0da' })), { fmt: (v) => v, y0: 48, h: 84 }), { w: 300, h: 158, from: 3, until: 3 });
    s.card('stack', `SPLITTING ${MW} MW FOR ONE HOUR`, table(['Use', 'MW', 'Energy set aside'], [['Sold as energy', SOLD, `${SOLD} MWh delivered`], ['Sold as reserve', RES, `${RES} MWh kept`], ['Total', MW, `${MW} MWh needed`]], { cols: [12, 116, 166], rowH: 26, hl: 2, W: 288 }), { w: 300, h: 134, from: 4, until: 4 });
    s.card('mit', 'WHAT DOES IT COST TO SELL NOW?', bars([{ label: 'Rule based on cost', value: BE, color: '#f1b3a3' }, { label: 'Value if you wait', value: LATE, color: '#a6d38b' }], { w: 300, labelW: 124, fmt: (v) => `$${v.toFixed(v % 1 ? 2 : 0)}`, y0: 42, h: 20, gap: 14, note: '$ per MWh, for the same stored energy' }), { w: 300, h: 140, from: 5, until: 5 });
    s.card('sat', 'MARGIN FROM ONE CYCLE, AFTER WEAR', bars([{ label: `$${BUY} to $${SELL}`, value: NET, color: '#a6d38b' }, { label: `$${BUY2} to $${SELL2}`, value: NET2, color: '#f1b3a3' }], { w: 300, labelW: 92, fmt: usd, y0: 42, h: 20, gap: 14, note: 'price when charging to price when selling' }), { w: 300, h: 140, from: 6, until: 6 });
    s.card('toll', `TOLL AT $${TOLL} PER kW-MONTH`, table(['', 'Owner', 'Trader'], [['Gets', `${usd(FEE)} a month`, 'every sale'], ['Pays', 'upkeep', 'the fee'], ['Risk', 'battery breaks', 'prices']], { cols: [12, 64, 190], rowH: 26, W: 288 }), { w: 300, h: 134, from: 7 });
  },
  steps: [
    {
      short: 'The screen', tag: 'CONCEPT', title: 'Two limits and a tank',
      body: [`The desk runs a ${MW} MW battery that holds ${E} MWh. It can move ${MW} MW at any moment, and a full battery lasts ${HRS} hours at that rate. A gas plant can keep running as long as it has fuel. A battery cannot.`,
        'So the number to watch is the state of charge, the share of the tank that is full. Every sale now uses up energy that cannot be sold later.'],
      callout: { k: 'know', t: 'The storage lesson covers what batteries do for the grid. This one is about running one for profit.' },
      focus: ['bat', 'soc', 'desk'], flows: ['f-tank', 'f-sig'],
    },
    {
      short: 'One cycle', tag: 'NUMBERS', title: 'Buy low, lose some, sell high',
      body: [`The battery returns ${RTE * 100}% of the energy it takes in. To deliver ${E} MWh it must buy ${E} ÷ ${RTE} = ${n(IN)} MWh. At $${BUY} that costs ${usd(COST)}.`,
        `It sells ${E} MWh at $${SELL} for ${usd(REV)}. The margin on the day is ${usd(GROSS)}, before wear.`],
      callout: { k: 'key', t: 'Losses are paid on the buying side. The bigger the losses, the more MWh you buy for the same sale.' },
      focus: ['bat', 'soc', 'wire'], flows: ['f-in', 'f-tank', 'f-out'], stats: { net: usd(GROSS) },
    },
    {
      short: 'Break-even', tag: 'NUMBERS', title: 'The lowest price worth selling at',
      body: [`Power bought at $${BUY} costs $${BUY} ÷ ${RTE} = $${BE.toFixed(2)} for each MWh that comes back out. Each cycle also wears the cells. If wear is worth $${WEAR} per MWh, the break-even price is $${BEW.toFixed(2)}.`,
        `Wear on ${E} MWh is ${usd(E * WEAR)}, so the cycle really earns ${usd(NET)}. On a day when the evening price stays under $${Math.ceil(BEW)}, the right trade is to stay idle.`],
      callout: { k: 'warn', t: 'Leaving out wear makes thin days look profitable. Warranties often cap the cycles allowed each year too.' },
      focus: ['bat', 'soc', 'desk'], flows: ['f-sig'], stats: { be: `$${BEW.toFixed(2)}` },
    },
    {
      short: 'Waiting', tag: 'NUMBERS', title: 'Selling now has a cost',
      body: [`Eight evening hours are priced as shown. A battery that sells in the first four earns ${usd(FIRST)}. One that waits for the best four earns ${usd(BEST)}.`,
        `Selling early cost ${usd(BEST - FIRST)}. The lowest price among the best four hours is $${CUT}, so the desk should offer near $${CUT} from the start and let cheaper hours pass.`],
      callout: { k: 'key', t: 'A battery’s real cost of selling is the best price it could still get later. Traders call it the opportunity cost.' },
      focus: ['soc', 'desk', 'wire'], flows: ['f-out', 'f-sig'], stats: { wait: usd(BEST - FIRST) },
    },
    {
      short: 'Stacking', tag: 'METHOD', title: 'Two services from one battery',
      body: [`A battery can earn from energy, regulation, reserves and capacity, but one MW cannot be sold twice in the same hour. If the desk sells ${RES} MW of reserve, ${SOLD} MW is left for energy.`,
        `Reserve also needs energy behind it. If the rules ask for one hour of delivery, ${RES} MWh must stay in the tank. That energy cannot be sold until the reserve commitment ends.`],
      callout: { k: 'warn', t: 'Some revenue forecasts add up every service at its full price. Check that the MW and the MWh add up in each hour.' },
      focus: ['bat', 'soc', 'desk'], flows: ['f-out', 'f-sig'],
    },
    {
      short: 'Bid rules', tag: 'PROBLEM', title: 'Forced to sell too early',
      body: ['If a plant could push up the price behind a full line, the ISO can replace its offer with an estimate of its cost. For a gas plant that means fuel. For a battery, the money paid to charge is only part of the cost.',
        `Suppose the battery is waiting for a $${LATE} hour. A rule that sees only charging cost would set its offer near $${n(BE)}, sell it at once, and leave it empty for the peak.`],
      callout: { k: 'know', t: 'California’s ISO adds an opportunity cost when it estimates a battery’s offer. Check how each market does it.' },
      focus: ['soc', 'wire', 'desk'], flows: ['f-out'],
    },
    {
      short: 'Crowding', tag: 'TRADE-OFF', title: 'Each new battery narrows the spread',
      body: ['Batteries all want to buy in the same cheap hours and sell in the same dear ones. As more arrive, they lift the low prices and lower the high ones.',
        `If the low price goes from $${BUY} to $${BUY2} and the high price from $${SELL} to $${SELL2}, the margin after wear falls from ${usd(NET)} to ${usd(NET2)}. The spread narrowed by ${n((1 - (SELL2 - BUY2) / (SELL - BUY)) * 100)}% and the profit fell by ${n((1 - NET2 / NET) * 100)}%.`],
      callout: { k: 'key', t: 'Losses and wear do not shrink with the spread, so profit falls faster than the spread does.' },
      focus: ['more', 'bat', 'wire'], flows: ['f-out'], stats: { later: usd(NET2) },
    },
    {
      short: 'Tolls', tag: 'CONCEPT', title: 'Renting the battery to a trader',
      body: [`Lenders like steady income, so many owners sign a toll. The trader pays a fixed fee and decides when to charge and sell. At $${TOLL} per kW-month, a ${MW} MW battery brings its owner ${usd(FEE)} a month.`,
        `The trader needs about ${usd(PERDAY)} a day to cover the fee. The example cycle earned ${usd(NET)}, so it pays. The narrower spread earned ${usd(NET2)}, so it does not.`],
      callout: { k: 'know', t: 'A battery with no toll or hedge is called merchant. Its income follows the market every day.' },
      focus: ['own', 'bat', 'desk'], flows: ['f-toll', 'f-sig'],
    },
  ],
};

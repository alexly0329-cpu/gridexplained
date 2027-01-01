import { pylon } from './common.js';
import { list, table, bars, code } from './cards.js';
import { BUS } from './lmpmath.js';

// Trader track. General ISO practice; UTC uplift date from FERC's 2020 order on PJM (ER20-2775). Prices, spreads and fees are illustrative and every result is computed here.
const MW = 10, DA = 40, RT = 65, SPIKE = 1000;
const inc = (rt, da = DA) => MW * (da - rt), dec = (rt, da = DA) => MW * (rt - da);
const DART = [3, 2, 4, -1, 5, 2, -60, 3], TOTAL = DART.reduce((a, b) => a + b, 0) * MW, WINS = DART.filter((d) => d > 0).length;   // day-ahead minus real time, eight sample hours
const GAPDA = BUS.PC - BUS.PA, RTB = 80, GAPRT = RTB - BUS.PA, UTC = MW * (GAPRT - GAPDA), LOWGAP = 30;
const EDGE = 1.2, FEES = 0.9, DAYMWH = MW * 24;
const n = (x) => Math.round(Math.abs(x)).toLocaleString('en-US'), signed = (x) => `${x < 0 ? '−' : '+'}$${n(x)}`;
const upDown = (v, y0 = 56, k = 1.1, w = 300) => {                     // bars above and below a zero line
  const step = (w - 28) / v.length, bw = step * 0.62;
  return `<path class="ax" d="M12,${y0}H${w - 12}"/>` + v.map((d, i) => {
    const x = 14 + i * step + (step - bw) / 2, h = Math.max(1.5, Math.abs(d) * k), up = d > 0;
    return `<rect x="${x.toFixed(1)}" y="${(up ? y0 - h : y0).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${up ? '#a6d38b' : '#f1b3a3'}" stroke="var(--obj-edge)" stroke-width="1.4"/><text x="${(x + bw / 2).toFixed(1)}" y="${(up ? y0 - h - 4 : y0 + h + 10).toFixed(1)}" text-anchor="middle" style="font-size:9px;font-weight:700;fill:var(--ink)">${up ? '+' : '−'}${Math.abs(d)}</text>`;
  }).join('');
};

export default {
  id: 'virtuals', group: 'trader', track: 'trader', title: 'Virtual Trading', icon: 'layers', time: 13, level: 'Advanced',
  tagline: 'INCs, DECs and up-to-congestion bids: how each one settles, what can go wrong, and what the ISO charges for them.',
  stats: [
    { id: 'inc', label: `INC, ${MW} MW`, icon: 'chart' }, { id: 'dec', label: `DEC, ${MW} MW`, icon: 'chart' },
    { id: 'tail', label: 'INC in a spike', icon: 'zap' }, { id: 'utc', label: `UTC, ${MW} MW`, icon: 'tower' },
  ],
  legend: [['#6f9a3c', 'money in'], ['#d0683a', 'money out']],
  learn: [
    { t: 'What an INC and a DEC are', at: 0 }, { t: 'How to settle each one by hand', at: 1 },
    { t: 'How to judge a day-ahead to real-time spread', at: 2 }, { t: 'Why an INC has the larger worst case', at: 3 },
    { t: 'How an up-to-congestion bid pays', at: 4 }, { t: 'What uplift does to a small edge', at: 5 },
    { t: 'Which rules apply to virtual trades', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('da', 1.0, 3.4, 0, 1.5, 1.5, DA / 25, 'blue', { label: { t: `day-ahead $${DA}`, icon: 'clock' } });
    s.box('rt', 4.4, 4.2, 0, 1.5, 1.5, RT / 25, 'orange', { until: 2, label: { t: `real time $${RT}`, icon: 'zap' } });
    s.box('rt', 4.4, 4.2, 0, 1.5, 1.5, 4, 'red', { from: 3, until: 3, label: { t: `real time $${n(SPIKE)}`, icon: 'zap' } });
    s.box('rt', 4.4, 4.2, 0, 1.5, 1.5, RT / 25, 'orange', { from: 4, label: { t: 'real time', icon: 'zap' } });
    s.box('desk', 7.0, 7.0, 0, 1.7, 1.5, 0.9, 'navy', { label: { t: 'your desk', icon: 'chart' } });
    s.box('ends', 5.6, 0.6, 0, 0.9, 0.9, 0.7, 'steel', { from: 4, until: 4, label: { t: 'A' } });
    s.box('ends', 8.8, 3.6, 0, 0.9, 0.9, 0.7, 'cream', { from: 4, until: 4, label: { t: 'B' } });
    s.raw('path', pylon(7.6, 2.2, 2.0), { k: 11, from: 4, until: 4 });
    s.flow('f-path', [[6.5, 1.2, 0.05], [7.4, 2.0, 0.05], [7.6, 2.2, 1.9], [7.8, 2.5, 0.05], [8.8, 3.8, 0.05]], 'hv', { from: 4, until: 4 });
    s.flow('f-sell', [[2.5, 4.6, 0.05], [3.4, 7.4, 0.05], [7.0, 7.8, 0.05]], 'cash', {});
    s.flow('f-back', [[7.4, 7.0, 0.05], [5.9, 5.4, 0.05]], 'heat', {});
    s.card('two', 'TWO VIRTUAL BIDS', table(['', 'Day-ahead', 'Real time', 'Wins if'], [['INC', 'sells', 'buys back', 'price falls'], ['DEC', 'buys', 'sells back', 'price rises']], { cols: [12, 56, 132, 208], rowH: 26, W: 288 }), { w: 300, h: 108, until: 0 });
    s.card('one', `ONE HOUR, ${MW} MW`, code([`INC   sold $${DA}, bought back $${RT}`, `      ${MW} × ($${DA} − $${RT}) = ${signed(inc(RT))}`, '', `DEC   bought $${DA}, sold back $${RT}`, `      ${MW} × ($${RT} − $${DA}) = ${signed(dec(RT))}`], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 112, from: 1, until: 1 });
    s.card('dart', 'DAY-AHEAD MINUS REAL TIME, $/MWh', upDown(DART), { w: 300, h: 144, from: 2, until: 2 });
    s.card('tail', 'WORST CASE, ONE HOUR', bars([{ label: `INC, real time $${n(SPIKE)}`, value: inc(SPIKE), color: '#e5534b' }, { label: 'DEC, real time $0', value: dec(0), color: '#f1b3a3' }], { w: 300, labelW: 138, fmt: signed, y0: 42, h: 20, gap: 14, note: `both ${MW} MW, both cleared day-ahead at $${DA}` }), { w: 300, h: 140, from: 3, until: 3 });
    s.card('utc', `UP-TO-CONGESTION, ${MW} MW FROM A TO B`, table(['', 'A', 'B', 'Gap'], [['Day-ahead', `$${BUS.PA}`, `$${BUS.PC}`, `$${GAPDA}`], ['Real time', `$${BUS.PA}`, `$${RTB}`, `$${GAPRT}`], ['You earn', '', `${MW} × $${GAPRT - GAPDA}`, `$${UTC}`]], { cols: [12, 104, 166, 238], rowH: 26, hl: 2 }), { w: 300, h: 134, from: 4, until: 4 });
    s.card('fees', `ONE DAY AT $${EDGE.toFixed(2)} PER MWh`, bars([{ label: 'Spread earned', value: DAYMWH * EDGE, color: '#a6d38b' }, { label: 'Uplift and fees', value: DAYMWH * FEES, color: '#f1b3a3' }, { label: 'What is left', value: DAYMWH * (EDGE - FEES), color: '#f6d77e' }], { w: 300, labelW: 104, fmt: (v) => `$${n(v)}`, y0: 40, h: 20, gap: 14, note: `${DAYMWH} MWh; uplift and fees at $${FEES.toFixed(2)}` }), { w: 300, h: 160, from: 5, until: 5 });
    s.card('rules', 'BEFORE THE BID GOES IN', list([['Credit', 'the ISO checks it before it accepts'], ['A reason of its own', 'what you expect it to earn, in writing'], ['Other positions', 'does it move an FTR you hold?']], { gap: 36 }), { w: 300, h: 150, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'INC and DEC', tag: 'CONCEPT', title: 'Two bids with no power behind them',
      body: ['An increment offer, or INC, sells energy at a node in the day-ahead market. A decrement bid, or DEC, buys it. Neither needs a power plant or a customer. The ISO reverses the position at the real-time price.',
        'An INC makes money when the day-ahead price ends up above the real-time price. A DEC makes money when real time ends up higher.'],
      callout: { k: 'key', t: 'INC: sell first, buy back later. DEC: buy first, sell back later.' },
      focus: ['da', 'rt', 'desk'], flows: ['f-sell', 'f-back'],
    },
    {
      short: 'Settle one', tag: 'NUMBERS', title: 'Same hour, opposite results',
      body: [`Take ${MW} MW at one node for one hour. Day-ahead clears at $${DA} and real time comes in at $${RT}. The INC sold at $${DA} and buys back at $${RT}, so it loses ${MW} × $${RT - DA} = $${n(inc(RT))}.`,
        `The DEC bought at $${DA} and sells back at $${RT}, so it gains $${n(dec(RT))}. The settlements lesson shows the same sale on an ISO invoice.`],
      callout: { k: 'know', t: `Each bid carries a price. An INC offered at $45 would not have cleared at $${DA}, so it would have lost nothing.` },
      focus: ['da', 'rt', 'desk'], flows: ['f-sell', 'f-back'], stats: { inc: signed(inc(RT)), dec: signed(dec(RT)) },
    },
    {
      short: 'The spread', tag: 'METHOD', title: 'Count the dollars as well as the wins',
      body: [`Traders call day-ahead minus real time the DART spread. Study it by node, by hour of the day and by season. In the ${DART.length} sample hours here the day-ahead price was higher ${WINS} times.`,
        `An INC of ${MW} MW in every hour wins ${WINS} of them and still loses $${n(TOTAL)}, because one bad hour outweighs the rest. Judge a strategy on its total and its worst hour.`],
      callout: { k: 'warn', t: 'Ask what caused the past spreads. It could be a load forecast that ran high, an outage, or a line that has since been upgraded.' },
      focus: ['da', 'rt', 'desk'], flows: ['f-back'],
    },
    {
      short: 'Worst case', tag: 'TRADE-OFF', title: 'The INC can lose far more',
      body: [`An INC has sold power that it must buy back, and real-time prices can spike. If real time hits $${n(SPIKE)}, the ${MW} MW sold at $${DA} loses $${n(inc(SPIKE))} in one hour.`,
        `A DEC has already paid for its power. If real time falls to $0, it loses $${n(dec(0))}. Prices can go below zero, so it can lose somewhat more than that, but nothing like the INC.`],
      callout: { k: 'key', t: 'Size an INC on the spike you can survive. Average hours tell you little about it.' },
      focus: ['da', 'rt', 'desk'], flows: ['f-back'], stats: { tail: signed(inc(SPIKE)) },
    },
    {
      short: 'UTC', tag: 'NUMBERS', title: 'Trading the gap between two places',
      body: ['PJM also takes up-to-congestion bids, or UTCs. You name two points and the most you will pay for the price gap between them. If the bid clears, you pay the day-ahead gap and receive the real-time gap.',
        `Say the day-ahead gap from A to B is $${GAPDA} and the real-time gap is $${GAPRT}. Then ${MW} MW earns ${MW} × $${GAPRT - GAPDA} = $${UTC}. ERCOT’s point-to-point obligation works the same way.`],
      callout: { k: 'warn', t: `A UTC can lose money. With a real-time gap of $${LOWGAP}, this one would have lost $${MW * (GAPDA - LOWGAP)}.` },
      focus: ['ends', 'path', 'desk'], flows: ['f-path'], stats: { utc: signed(UTC) },
    },
    {
      short: 'Uplift', tag: 'NUMBERS', title: 'A thin edge after charges',
      body: [`Virtual trades pay a share of uplift plus market fees, and the uplift rate is only known afterwards. Say a strategy earns $${EDGE.toFixed(2)} per MWh on ${MW} MW around the clock. That is ${DAYMWH} MWh and $${n(DAYMWH * EDGE)} a day.`,
        `If uplift and fees come to $${FEES.toFixed(2)} per MWh, they take $${n(DAYMWH * FEES)} and leave $${n(DAYMWH * (EDGE - FEES))}. On a day with heavy uplift the charge can be larger than the edge.`],
      callout: { k: 'know', t: 'In PJM, UTCs have paid uplift since November 1, 2020, charged as if each one were a DEC at its sink.' },
      focus: ['desk', 'da', 'rt'], flows: ['f-sell', 'f-back'],
    },
    {
      short: 'The rules', tag: 'CONCEPT', title: 'Each trade needs its own reason',
      body: ['Virtual bids move the day-ahead price. That pulls the two markets together, and it is why they are watched. If yours raise the value of an FTR you hold, PJM can take back the FTR profit.',
        'The ISO checks your credit before it accepts a bid, so open positions use up your limit. Keep a note of why you placed each trade and what you expected it to earn.'],
      callout: { k: 'warn', t: 'A virtual trade that loses money while it helps another position looks like manipulation. Rules and Penalties has a $245 million example.' },
      focus: ['desk', 'da'], flows: ['f-sell'],
    },
  ],
};

import { house } from './common.js';
import { list, table, bars, code, row } from './cards.js';

// Trader track. PJM's clock is from PJM Manual 11 (revision 136, October 2025); the rest is general ISO practice.
// The prices, the plant and its costs are illustrative, and every total is computed here.
const PRICES = [22, 21, 20, 20, 22, 26, 31, 33, 32, 31, 30, 30, 30, 31, 33, 35, 40, 50, 55, 34, 32, 30, 27, 24];   // $/MWh by hour ending 1 to 24
const RUN = [16, 17, 18, 19], DAY1 = RUN.map((h) => PRICES[h - 1]), DAY2 = [35, 40, 60, 65];
const PLANT = { mw: 100, start: 5000, noload: 500, fuel: 30 };
const runCost = (h) => PLANT.start + h * (PLANT.noload + PLANT.mw * PLANT.fuel);
const COST = runCost(RUN.length), MWH = RUN.length * PLANT.mw, earn = (p) => p.reduce((a, b) => a + b, 0) * PLANT.mw;
const E1 = earn(DAY1), E2 = earn(DAY2), GAP = Math.max(0, COST - E1);
const SOLD = { mw: 100, px: 50 }, MADE = 90, SHORT = SOLD.mw - MADE, HI = 80, LO = 20;
const FIRST = SOLD.mw * SOLD.px, after = (px) => FIRST - SHORT * px;
const n = (x) => x.toLocaleString('en-US');

export default {
  id: 'marketday', group: 'trader', track: 'trader', title: 'Market Day by Hour', icon: 'clock', time: 13, level: 'Intermediate',
  tagline: 'The daily clock of an ISO market: when bids close, how plants are picked, and what happens when the plan and the day disagree.',
  stats: [
    { id: 'cost', label: 'Run cost', icon: 'factory' }, { id: 'earn', label: 'Market pays', icon: 'chart' },
    { id: 'whole', label: 'Make-whole', icon: 'shield' }, { id: 'back', label: 'After buy-back', icon: 'zap' },
  ],
  legend: [['#7c63d0', 'offers'], ['#e8a33a', 'power'], ['#6f9a3c', 'money']],
  learn: [
    { t: 'The order of a day-ahead market day', at: 0 }, { t: 'What hour ending means', at: 1 },
    { t: 'The three parts of a generator offer', at: 2 }, { t: 'When a plant gets a make-whole payment', at: 3 },
    { t: 'What self-scheduling gives up', at: 4 }, { t: 'How a day-ahead sale is bought back', at: 5 },
    { t: 'Why the operator commits more plants later', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('plant', 0.8, 0.8, 0, 1.8, 1.6, 1.2, 'steel', { label: { t: 'gas plant', icon: 'factory' } });
    s.box('iso', 4.4, 0.6, 0, 1.6, 1.3, 1.0, 'white', { label: { t: 'ISO', icon: 'gauge' } });
    s.box('late', 0.8, 3.6, 0, 1.4, 1.2, 0.9, 'flame', { from: 6, label: { t: 'late unit', icon: 'flame' } });
    house(s, 'city', 7.8, 2.6, { label: { t: 'load', icon: 'house' } });
    s.flow('f-offer', [[2.6, 1.2, 0.05], [4.4, 1.0, 0.05]], 'ac', { cls: 'slow' });
    s.flow('f-pay', [[4.4, 1.6, 0.05], [2.6, 2.0, 0.05]], 'cash', { cls: 'slow' });
    s.flow('f-pow', [[2.6, 2.4, 0.05], [5.2, 3.4, 0.05], [7.8, 3.3, 0.05]], 'electric', {});
    s.flow('f-late', [[2.2, 4.2, 0.05], [5.2, 4.2, 0.05], [7.8, 3.7, 0.05]], 'electric', { from: 6, cls: 'slow' });
    PRICES.forEach((p, i) => {                                         // one block per hour, height = price
      const he = i + 1, id = RUN.includes(he) ? 'run' : he >= 8 && he <= 23 ? 'on' : 'off';
      s.box(id, 0.2 + i * 0.4, 7.4, 0, 0.36, 1.1, p / 30, { run: 'green', on: 'yellow', off: 'grey' }[id], { shadow: false });
    });
    s.label('off:l', 0.6, 7.4, 0.8, { t: 'HE 1' }, { dy: -14 }); s.label('on:l', 4.6, 7.4, 1.1, { t: 'on-peak, HE 8 to 23' }, { dy: -20 });
    s.label('run:l', 7.0, 7.4, 1.9, { t: 'runs HE 16 to 19' }, { dy: -8 }); s.label('off2:l', 9.6, 7.4, 0.9, { t: 'HE 24' }, { dy: -14 });
    s.card('clock', 'PJM DAY-AHEAD CLOCK (EASTERN)', table(['Time', 'What happens'], [['11:00', 'bids and offers close'], ['13:30', 'results are out by now'], ['14:15', 'last change for unpicked plants'], ['18:30', 'hourly offer updates open']], { cols: [12, 70], rowH: 26 }), { w: 300, h: 160, until: 0 });
    s.card('he', 'READING AN HOUR', table(['Label', 'Clock time'], [['HE 1', 'midnight to 1 a.m.'], ['HE 8', '7 to 8 a.m., on-peak starts'], ['HE 17', '4 to 5 p.m.'], ['HE 23', '10 to 11 p.m., on-peak ends']], { cols: [12, 70], rowH: 26 }), { w: 300, h: 160, from: 1, until: 1 });
    s.card('offer', `A ${RUN.length}-HOUR RUN`, code([row('start-up', `$${n(PLANT.start)}`), row(`no-load    ${RUN.length} h × $${PLANT.noload}`, `$${n(RUN.length * PLANT.noload)}`), row(`energy     ${MWH} MWh × $${PLANT.fuel}`, `$${n(MWH * PLANT.fuel)}`), row('total', `$${n(COST)}`), '', row(`per MWh    $${n(COST)} ÷ ${MWH}`, `$${(COST / MWH).toFixed(2)}`)], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 124, from: 2, until: 2 });
    s.card('whole', 'COST AGAINST TWO DAYS OF PRICES', bars([{ label: 'Run cost', value: COST, color: '#c9ccd1' }, { label: 'Day one pays', value: E1, color: '#f1b3a3' }, { label: 'Day two pays', value: E2, color: '#a6d38b' }], { w: 300, labelW: 92, fmt: (v) => `$${n(v)}`, y0: 40, h: 20, gap: 14, note: `day one is $${n(GAP)} short, so the ISO adds $${n(GAP)}` }), { w: 300, h: 160, from: 3, until: 3 });
    s.card('self', 'OFFERED IN, OR SELF-SCHEDULED', table(['', 'Offered in', 'Self-scheduled'], [['Runs when', 'the ISO picks it', 'the owner says so'], ['Price', 'can set it', 'takes any price'], ['Make-whole', 'yes', 'no']], { cols: [12, 86, 184], rowH: 26, W: 288 }), { w: 300, h: 134, from: 4, until: 4 });
    s.card('back', `SOLD ${SOLD.mw} MW, MADE ${MADE} MW`, code([row(`day-ahead      ${SOLD.mw} MW × $${SOLD.px}`, `$${n(FIRST)}`), '', row(`real time      ${SHORT} MW × $${HI}`, `−$${n(SHORT * HI)}`), row('you keep', `$${n(after(HI))}`), row(`or real time   ${SHORT} MW × $${LO}`, `−$${n(SHORT * LO)}`), row('you keep', `$${n(after(LO))}`)], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 124, from: 5, until: 5 });
    s.card('ruc', 'THE RELIABILITY RUN', list([['Uses the ISO’s own forecast', 'in place of the load that was bid'], ['Leaves virtual trades out', 'they deliver no power'], ['Adds plants if short', 'day-ahead prices stay as they were']], { gap: 36 }), { w: 300, h: 150, from: 6, until: 6 });
  },
  steps: [
    {
      short: 'The clock', tag: 'CONCEPT', title: 'Tomorrow is traded this morning',
      body: ['In PJM, bids and offers for tomorrow close at 11:00 a.m. Eastern. Results are out by 1:30 p.m. Plants not picked can change their offers until 2:15 p.m. The operator then checks that enough plants will be on.',
        'From 6:30 p.m. an owner can update an offer hour by hour, up to 65 minutes before that hour begins. Other ISOs follow the same order on their own clocks.'],
      callout: { k: 'warn', t: 'These times come from PJM Manual 11 and can change. Check the current manual before you rely on them.' },
      focus: ['iso', 'plant', 'city'], flows: ['f-offer'],
    },
    {
      short: 'Hour ending', tag: 'METHOD', title: 'Hour ending 17 starts at 4 p.m.',
      body: ['Schedules name an hour by the time it ends. HE 1 runs from midnight to 1 a.m., HE 17 runs from 4 to 5 p.m., and HE 24 ends at midnight. PJM’s on-peak block is HE 8 to HE 23 on working days.',
        'Some data feeds label the start of the interval. If you join the two kinds without fixing that, every price sits one hour off and the chart still looks normal.'],
      callout: { k: 'key', t: 'Write HE (hour ending) or HB (hour beginning) next to every hour you send to someone.' },
      focus: ['off', 'on', 'run', 'off2'], flows: [],
    },
    {
      short: 'Three parts', tag: 'NUMBERS', title: 'What a generator puts in its offer',
      body: [`An offer has a start-up cost, a no-load cost for every hour the plant is on, and a price per MWh. Take a ${PLANT.mw} MW gas plant at $${n(PLANT.start)} to start, $${PLANT.noload} an hour no-load and $${PLANT.fuel} per MWh.`,
        `A ${RUN.length}-hour run at full output costs $${n(COST)}, or $${(COST / MWH).toFixed(2)} per MWh. That is well above the $${PLANT.fuel} energy price, so the operator compares the cost of whole runs when it picks plants.`],
      callout: { k: 'know', t: `Spread the same start over 16 hours and the average falls to $${(runCost(16) / (16 * PLANT.mw)).toFixed(2)} per MWh.` },
      focus: ['plant', 'iso', 'run'], flows: ['f-offer', 'f-pow'], stats: { cost: `$${n(COST)}` },
    },
    {
      short: 'Make-whole', tag: 'NUMBERS', title: 'When prices do not cover the run',
      body: [`The operator runs the plant for HE 16 to HE 19, when prices are $${DAY1.join(', $')}. It earns $${n(E1)}, which is $${n(GAP)} short of its cost. The operator adds a $${n(GAP)} make-whole payment.`,
        `On a second day the prices are $${DAY2.join(', $')}. The plant earns $${n(E2)}, covers its cost and gets nothing extra. The money for these payments is charged to the market as uplift.`],
      callout: { k: 'key', t: 'The test looks at the whole run, so a loss in one hour is set against gains in the others.' },
      focus: ['plant', 'iso', 'run'], flows: ['f-pay', 'f-pow'], stats: { earn: `$${n(E1)}`, whole: `$${n(GAP)}` },
    },
    {
      short: 'Self-schedule', tag: 'TRADE-OFF', title: 'Running at whatever price clears',
      body: ['An owner can tell the operator that the plant will run and accept any price. Nuclear plants do this, and so do units with long start times or a fuel or steam contract to honour.',
        `A self-scheduled plant gets no make-whole payment, so on day one above the $${n(GAP)} loss would stay with the owner. Its output also pushes prices down for everyone else.`],
      callout: { k: 'warn', t: 'Compare each self-scheduled day with what the plant cost to run. A habit of running can hide months of small losses.' },
      focus: ['plant', 'city', 'run'], flows: ['f-pow'],
    },
    {
      short: 'Buy-back', tag: 'NUMBERS', title: 'Deliver it or buy it back',
      body: [`Sell ${SOLD.mw} MW day-ahead at $${SOLD.px} and the hour pays $${n(FIRST)}. If the plant then makes only ${MADE} MW, you buy the missing ${SHORT} MW at the real-time price. At $${HI} that costs $${n(SHORT * HI)} and leaves $${n(after(HI))}.`,
        `At a real-time price of $${LO} the buy-back costs $${n(SHORT * LO)} and leaves $${n(after(LO))}. For a plant that spends $${PLANT.fuel} per MWh, that is cheaper than making the power.`],
      callout: { k: 'key', t: 'Pay = day-ahead MW × day-ahead price + (MW made − MW sold) × real-time price.' },
      focus: ['plant', 'iso', 'city'], flows: ['f-pay', 'f-pow'], stats: { back: `$${n(after(HI))}` },
    },
    {
      short: 'Second look', tag: 'CONCEPT', title: 'The operator checks the plan again',
      body: ['Some day-ahead bids are virtual. So the operator compares its own load forecast with the plants that will really be on. If it is short, it commits more.',
        'The extra plants do not change day-ahead prices. They add supply in real time, which can pull that price down, and they often need make-whole payments. PJM calls this step RAC. ERCOT and California call it RUC.'],
      callout: { k: 'know', t: 'Many late commitments in one day often mean low real-time prices and more uplift.' },
      focus: ['iso', 'plant', 'late', 'city'], flows: ['f-pow', 'f-late'],
    },
  ],
};

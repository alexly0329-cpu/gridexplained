import { house } from './common.js';
import { list, table, bars, code, row } from './cards.js';
import { bucketHours } from './buckets.js';

// Trader track. General market practice. Strikes, premiums and prices are illustrative; hours come from buckets.js and every result is computed here.
const MW = 10, HOURS = bucketHours(2027, 7, [5]).onPeak, VOL = MW * HOURS;                 // July 2027 on-peak; Independence Day is observed on Monday the 5th
const FIX = 55, HIGH = 95, LOW = 30, MID = 45;
const CALL = { k: 60, prem: 5 }, PUT = { k: 45, prem: 4 }, COLLAR = { cap: 70, floor: 45 };
const withCall = (p) => Math.min(p, CALL.k) + CALL.prem, withPut = (p) => Math.max(p, PUT.k) - PUT.prem, withCollar = (p) => Math.min(COLLAR.cap, Math.max(COLLAR.floor, p));
const HUB = 68, ZONE = 73, BASIS = ZONE - HUB, REAL = ZONE - (HUB - FIX);
const HR = 7, GAS = 4, OTHER = 3, MAKE = HR * GAS + OTHER;
const n = (x) => x.toLocaleString('en-US'), Z = (p) => p / 25;         // column height for a price

// Market price along the bottom, price really paid up the side.
const LO = 20, HI = 100, X = (v) => 40 + ((v - LO) / (HI - LO)) * 168, Y = (v) => 142 - ((v - LO) / (HI - LO)) * 104;
const curve = (f, color, dash = '') => { const p = []; for (let v = LO; v <= HI; v += 1) p.push(`${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`); return `<path d="M${p.join('L')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`; };
const tag = (y, t, color) => `<rect x="214" y="${y - 5}" width="8" height="3" fill="${color}"/><text x="226" y="${y}" style="font-size:9px;font-weight:700;fill:var(--ink)">${t}</text>`;
const PAYOFF = `<path class="ax" d="M40,34V142H212"/>${curve((p) => p, '#8a9289', '4 4')}${curve(() => FIX, '#2f86ce')}${curve(withCall, '#d0463a')}${curve(withCollar, '#b88d1e')}`
  + tag(Y(100) + 3, 'no hedge', '#8a9289') + tag(Y(COLLAR.cap) - 1, 'collar', '#b88d1e') + tag(Y(CALL.k + CALL.prem) + 6, 'call', '#d0463a') + tag(Y(FIX) + 7, 'swap', '#2f86ce')
  + [LO, 60, HI].map((v) => `<text x="${X(v).toFixed(1)}" y="154" text-anchor="middle" style="font-size:8.5px">$${v}</text><text x="34" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" style="font-size:8.5px">$${v}</text>`).join('')
  + '<text x="126" y="166" text-anchor="middle" style="font-size:8.5px">market price</text>';

export default {
  id: 'options', group: 'trader', track: 'trader', title: 'Options and Collars', icon: 'shield', time: 14, level: 'Advanced',
  tagline: 'Calls, puts and collars on power, worked through one July contract, then basis and why a gas plant is an option itself.',
  stats: [
    { id: 'swap', label: 'Swap', icon: 'lock' }, { id: 'call', label: `Call, at $${HIGH}`, icon: 'shield' },
    { id: 'collar', label: 'Collar', icon: 'layers' }, { id: 'basis', label: 'Swap plus basis', icon: 'gauge' },
  ],
  legend: [['#e0a870', 'price you pay'], ['#e5534b', 'paid by the option']],
  learn: [
    { t: 'What a swap fixes and what it gives up', at: 0 }, { t: 'How a call caps a buyer’s price', at: 1 },
    { t: 'How a put protects a generator', at: 2 }, { t: 'What a zero-cost collar costs', at: 3 },
    { t: 'How to compare hedges on one chart', at: 4 }, { t: 'Why a hub hedge leaves basis open', at: 5 },
    { t: 'Why a power plant behaves like an option', at: 6 }, { t: 'What drives a premium', at: 7 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('sup', 0.8, 6.8, 0, 1.7, 1.5, 1.0, 'green', { label: { t: 'supplier', icon: 'factory' } });
    s.box('bank', 7.4, 5.2, 0, 1.6, 1.5, 1.3, 'navy', { until: 5, label: { t: 'counterparty', icon: 'chart' } });
    s.box('gen', 0.8, 1.4, 0, 1.7, 1.5, 1.0, 'steel', { from: 2, until: 6, label: { t: 'generator', icon: 'factory' } });
    s.cyl('gen', 1.2, 1.7, 1.0, 0.22, 1.1, 'concrete', { from: 2, until: 6, k: 9, shadow: false });
    s.box('ven', 7.0, 5.0, 0, 1.8, 1.6, 1.1, 'white', { from: 7, label: { t: 'exchange', icon: 'layers' } });
    // The price tower: orange is what you pay, red is what the option pays. Thin slabs mark the ceiling and the floor.
    const tower = (from, until, parts) => parts.forEach(([color, z0, z1, id = 'px'], i) => s.box(id, 3.7 - (id === 'px' ? 0 : 0.35), 4.0 - (id === 'px' ? 0 : 0.35), Z(z0), id === 'px' ? 1.4 : 2.1, id === 'px' ? 1.4 : 2.1, Z(z1) - Z(z0), color, { from, until, k: 12 + i * 0.1, shadow: z0 === 0 }));
    const SLAB = 1.6;
    tower(0, 0, [['orange', 0, FIX], ['navy', FIX, FIX + SLAB, 'cap'], ['red', FIX + SLAB, HUB]]);
    tower(1, 1, [['orange', 0, CALL.k], ['navy', CALL.k, CALL.k + SLAB, 'cap'], ['red', CALL.k + SLAB, HIGH]]);
    tower(2, 2, [['orange', 0, LOW], ['red', LOW, PUT.k], ['teal', PUT.k, PUT.k + SLAB, 'flr']]);
    tower(3, 4, [['orange', 0, COLLAR.floor], ['teal', COLLAR.floor, COLLAR.floor + SLAB, 'flr'], ['orange', COLLAR.floor + SLAB, COLLAR.cap], ['navy', COLLAR.cap, COLLAR.cap + SLAB, 'cap'], ['red', COLLAR.cap + SLAB, HIGH]]);
    tower(5, 5, [['orange', 0, HUB]]);
    s.box('zone', 5.4, 6.4, 0, 1.4, 1.4, Z(ZONE), 'yellow', { from: 5, until: 5, k: 14, label: { t: `zone $${ZONE}`, icon: 'house' } });
    tower(6, 6, [['orange', 0, MAKE], ['teal', MAKE, MAKE + SLAB, 'flr'], ['green', MAKE + SLAB, 50]]);
    tower(7, 7, [['orange', 0, FIX]]);
    const top = (from, until, p, t, id = 'px') => s.label(`${id}:l`, 4.4, 4.7, Z(p), { t }, { from, until, dy: -14 });
    const side = (id, from, until, p, t) => s.label(`${id}:l`, 4.4, 4.7, Z(p), { t }, { from, until, dy: 0, dx: 108 });
    top(0, 0, HUB, `market $${HUB}`); side('cap', 0, 0, FIX, `fixed $${FIX}`);
    top(1, 1, HIGH, `market $${HIGH}`); side('cap', 1, 1, CALL.k, `ceiling $${CALL.k}`);
    top(2, 2, PUT.k, `market $${LOW}`); side('flr', 2, 2, PUT.k, `floor $${PUT.k}`);
    top(3, 4, HIGH, `market $${HIGH}`); side('cap', 3, 4, COLLAR.cap, `ceiling $${COLLAR.cap}`); side('flr', 3, 4, COLLAR.floor, `floor $${COLLAR.floor}`);
    top(5, 5, HUB, `hub $${HUB}`);
    top(6, 6, 50, 'power $50'); side('flr', 6, 6, MAKE, `cost $${MAKE}`);
    s.flow('f-prem', [[2.5, 7.8, 0.05], [5.0, 8.4, 0.05], [7.9, 6.7, 0.05]], 'cash', { until: 5, cls: 'slow' });
    s.flow('f-pays', [[7.4, 5.8, 0.05], [4.4, 7.2, 0.05], [2.5, 7.4, 0.05]], 'heat', { until: 5 });
    s.flow('f-gen', [[2.5, 2.2, 0.05], [4.2, 2.8, 0.05], [4.3, 4.0, 0.05]], 'electric', { from: 2, until: 6, cls: 'slow' });
    s.card('swap', `SWAP AT $${FIX}, ${n(VOL)} MWh`, table(['July settles', 'Swap', 'You pay in all'], [[`$${HUB}`, `+$${n((HUB - FIX) * VOL)}`, `$${FIX}`], ['$40', `−$${n((FIX - 40) * VOL)}`, `$${FIX}`]], { cols: [12, 104, 190], rowH: 26 }), { w: 300, h: 108, until: 0 });
    s.card('call', `$${CALL.k} CALL, $${CALL.prem} PREMIUM`, table(['July settles', 'Call pays', 'You pay in all'], [[`$${HIGH}`, `$${HIGH - CALL.k}`, `$${withCall(HIGH)}`], [`$${CALL.k}`, '$0', `$${withCall(CALL.k)}`], [`$${MID}`, '$0', `$${withCall(MID)}`]], { cols: [12, 104, 190], rowH: 26, hl: 0 }), { w: 300, h: 134, from: 1, until: 1 });
    s.card('put', `$${PUT.k} PUT, $${PUT.prem} PREMIUM`, table(['July settles', 'Put pays', 'You keep in all'], [[`$${LOW}`, `$${PUT.k - LOW}`, `$${withPut(LOW)}`], [`$${PUT.k}`, '$0', `$${withPut(PUT.k)}`], ['$80', '$0', `$${withPut(80)}`]], { cols: [12, 104, 190], rowH: 26, hl: 0 }), { w: 300, h: 134, from: 2, until: 2 });
    s.card('collar', `BUY $${COLLAR.cap} CALL, SELL $${COLLAR.floor} PUT`, bars([HIGH, FIX, LOW].map((p, i) => ({ label: `Market at $${p}`, value: withCollar(p), color: ['#f1b3a3', '#f6d77e', '#a6d38b'][i] })), { w: 300, labelW: 104, max: 80, fmt: (v) => `$${v}`, y0: 40, h: 20, gap: 14, note: 'price paid per MWh with the collar' }), { w: 300, h: 160, from: 3, until: 3 });
    s.card('pay', 'WHAT YOU REALLY PAY, $/MWh', PAYOFF, { w: 300, h: 176, from: 4, until: 4 });
    s.card('basis', 'HUB HEDGE, ZONE LOAD', code([row('buy power in the zone', `$${ZONE}`), row(`swap pays you  ${HUB} − ${FIX}`, `−$${HUB - FIX}`), row('real cost', `$${REAL}`), '', row(`basis  ${ZONE} − ${HUB}`, `$${BASIS}`)], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 112, from: 5, until: 5 });
    s.card('plant', 'A PLANT DECIDES EACH HOUR', table(['Power', 'Plant does', 'Margin'], [['$50', 'runs', `$${50 - MAKE}`], [`$${MAKE}`, 'breaks even', '$0'], ['$20', 'stays off', '$0']], { cols: [12, 104, 214], rowH: 26, hl: 0 }), { w: 300, h: 134, from: 6, until: 6 });
    s.card('prem', 'WHAT MOVES A PREMIUM', list([['Strike against forward', 'closer to the market costs more'], ['Time left', 'longer costs more'], ['Volatility', 'bigger price swings cost more'], ['Interest rates', 'a small effect']], { gap: 33 }), { w: 300, h: 170, from: 7, until: 7 });
  },
  steps: [
    {
      short: 'Swap first', tag: 'NUMBERS', title: 'A swap fixes the price both ways',
      body: [`A supplier needs ${MW} MW in the on-peak hours of July 2027. That is ${HOURS} hours and ${n(VOL)} MWh. It buys a swap at $${FIX}, so it pays $${FIX} and receives the hub price, and it still buys its power at market.`,
        `If July settles at $${HUB}, the swap pays it $${HUB - FIX} × ${n(VOL)} = $${n((HUB - FIX) * VOL)}. If July settles at $40, it pays out $${n((FIX - 40) * VOL)}. In both cases the power costs $${FIX} per MWh.`],
      callout: { k: 'key', t: 'A swap removes the bad outcome and the good one. An option lets you keep one of them, for a fee.' },
      focus: ['sup', 'bank', 'px', 'cap'], flows: ['f-pays'], stats: { swap: `$${FIX}` },
    },
    {
      short: 'Call', tag: 'NUMBERS', title: 'A call is a ceiling you pay for',
      body: [`A call option is the right to buy at a set price, called the strike. The supplier buys a $${CALL.k} call for a premium of $${CALL.prem} per MWh, or $${n(CALL.prem * VOL)}.`,
        `If July settles at $${HIGH}, the call pays $${HIGH - CALL.k} per MWh and the power costs $${withCall(HIGH)} all in. That is $${n((HIGH - withCall(HIGH)) * VOL)} better than no hedge. If July settles at $${MID}, the call expires and the cost is $${MID} + $${CALL.prem} = $${withCall(MID)}.`],
      callout: { k: 'know', t: 'The most an option buyer can lose is the premium. The seller has no such limit.' },
      focus: ['sup', 'bank', 'px', 'cap'], flows: ['f-prem', 'f-pays'], stats: { call: `$${withCall(HIGH)} all in` },
    },
    {
      short: 'Put', tag: 'NUMBERS', title: 'A put is a floor for a seller',
      body: [`A generator worries about low prices. It buys a $${PUT.k} put, the right to sell at $${PUT.k}, for $${PUT.prem} per MWh.`,
        `If the market settles at $${LOW}, the put pays $${PUT.k - LOW} and the generator keeps $${LOW} + $${PUT.k - LOW} − $${PUT.prem} = $${withPut(LOW)}. If it settles at $80, the put expires and the generator keeps $${withPut(80)}.`],
      callout: { k: 'key', t: 'Firms that must buy power look at calls. Firms that must sell it look at puts.' },
      focus: ['gen', 'px', 'flr'], flows: ['f-gen'],
    },
    {
      short: 'Collar', tag: 'TRADE-OFF', title: 'Selling a floor to pay for a ceiling',
      body: [`Premiums add up, so many firms sell one option to pay for another. The supplier buys a $${COLLAR.cap} call and sells a $${COLLAR.floor} put. If the two premiums match, the collar costs nothing on the day.`,
        `Its price now stays between $${COLLAR.floor} and $${COLLAR.cap}. At $${HIGH} it pays $${withCollar(HIGH)}. At $${FIX} it pays $${withCollar(FIX)}. At $${LOW} it still pays $${withCollar(LOW)}, because whoever holds the put makes it buy at that price.`],
      callout: { k: 'warn', t: `“Zero cost” describes the premium only. When the market is below $${COLLAR.floor} the collar costs money, and the counterparty may ask for collateral.` },
      focus: ['sup', 'bank', 'px', 'cap', 'flr'], flows: ['f-pays'], stats: { collar: `$${COLLAR.floor} to $${COLLAR.cap}` },
    },
    {
      short: 'Compare', tag: 'METHOD', title: 'Put every choice on one chart',
      body: ['The market price runs along the bottom and the price you pay runs up the side. No hedge is a diagonal and the swap is flat. The call sits a premium above the market up to its ceiling. The collar moves between two limits.',
        'Ask which price would hurt the business. A fixed budget points to the swap. Room for some movement points to the collar or the call.'],
      callout: { k: 'know', t: 'Draw this chart for any structured product you are offered. It shows what you gave away.' },
      focus: ['sup', 'px', 'cap', 'flr'], flows: [],
    },
    {
      short: 'Basis', tag: 'NUMBERS', title: 'The hub hedge leaves a gap',
      body: [`The swap settles at the hub, while the supplier’s customers are in a zone. July settles at $${HUB} at the hub and $${ZONE} in the zone. The supplier buys at $${ZONE} and the swap pays it $${HUB - FIX}.`,
        `Its real cost is $${ZONE} − $${HUB - FIX} = $${REAL}, which is $${BASIS} above the $${FIX} it thought it had fixed. That $${BASIS} is the basis. It needs its own hedge, such as a basis swap or an FTR.`],
      callout: { k: 'warn', t: 'Basis tends to widen when lines are full, and that is often when the hub price is high too.' },
      focus: ['sup', 'px', 'zone', 'bank'], flows: ['f-pays'], stats: { basis: `$${REAL}` },
    },
    {
      short: 'Plant', tag: 'CONCEPT', title: 'A gas plant is a stack of options',
      body: [`A gas plant burns ${HR} MMBtu per MWh. With gas at $${GAS} and $${OTHER} of other costs, its power costs $${MAKE} to make. At a power price of $50 it runs and earns $${50 - MAKE}. At $20 it stays off.`,
        `So it behaves like a call option on power, with a $${MAKE} strike that moves with the gas price. It keeps some value even if the average price sits below its cost. Traders buy and sell heat-rate call options that copy it.`],
      callout: { k: 'key', t: 'Options are worth more when prices swing more. The same goes for a flexible gas plant and for a battery.' },
      focus: ['gen', 'px', 'flr'], flows: ['f-gen'],
    },
    {
      short: 'Premiums', tag: 'CONCEPT', title: 'What sets the premium',
      body: ['Power is hard to store, so its price swings widely and option premiums are high. A call with a strike just above the forward price costs more than one far above it. A longer option costs more than a short one.',
        'Power options trade on ICE, Nodal Exchange and CME, or directly between firms. A monthly option is decided once for the month. A daily one is decided every day and costs more.'],
      callout: { k: 'warn', t: 'Selling options earns small premiums and can lose a great deal in one cold week. Know who on your desk may do it.' },
      focus: ['sup', 'ven', 'px'], flows: [],
    },
  ],
};

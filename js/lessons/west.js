import { pylon } from './common.js';
import { list, table, bars, code, row } from './cards.js';

// Consultant track. Balancing authorities: WECC State of the Interconnection 2026. WEIM and EDAM: California ISO CEO report, December 2026, and its May 1, 2026 release. SPP in the West: T&D World, April 2026. Markets+: spp.org and the BPA letter of March 16, 2026.
// Laws: Colorado SB21-072, Nevada’s 2021 clean energy law, California AB 825. Links are in the README. Prices, fees and losses are illustrative and computed here.
const BUY = 40, LOSS = 0.03, W1 = 6, W2 = 5, SELL = 55, W3 = 4;
const DEL = BUY / (1 - LOSS) + W1 + W2, KEEP = SELL - DEL;
const LOWP = 42, HIGHP = 50, SEAM = 9;
const two = (x) => x.toFixed(2);

export default {
  id: 'west', group: 'consultant', track: 'consultant', title: 'Western Markets', icon: 'mountain', time: 13, level: 'Advanced',
  tagline: 'Most of the West still trades power by contract. Two new day-ahead markets are changing that, and every utility has to choose.',
  stats: [
    { id: 'ba', label: 'Separate balancers', icon: 'gauge' }, { id: 'wheel', label: 'Delivered cost', icon: 'tower' },
    { id: 'weim', label: 'WEIM savings', icon: 'chart' }, { id: 'ties', label: 'SPP ties, east to west', icon: 'zap' },
  ],
  legend: [['#7db4e0', 'EDAM'], ['#cfc0e8', 'Markets+'], ['#6cc4b8', 'SPP full market']],
  learn: [
    { t: 'How power is traded without a central market', at: 0 }, { t: 'What it costs to cross several systems', at: 1 },
    { t: 'What the real-time market already does', at: 2 }, { t: 'Who has joined California’s day-ahead market', at: 3 },
    { t: 'What SPP offers in the West', at: 4 }, { t: 'Why a seam between markets costs money', at: 5 },
    { t: 'Which laws are pushing utilities to join', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'dirt');
    // West is left, north is up. Colour shows the market once it exists.
    const pad = (id, x, y, t, colors, icon) => colors.forEach(([from, until, c]) => s.box(id, x, y, 0, 1.5, 1.5, 0.45, c, { from, until, label: { t, icon } }));
    pad('ca', 1.0, 7.2, 'California ISO', [[0, 1, 'yellow'], [2, 99, 'blue']], 'sun');
    pad('nw', 1.2, 3.4, 'Northwest hydro', [[0, 3, 'grey'], [4, 99, 'violet']], 'droplet');
    pad('pac', 3.8, 4.8, 'PacifiCorp', [[0, 1, 'grey'], [2, 99, 'blue']], 'factory');
    pad('az', 6.0, 7.2, 'Arizona', [[0, 3, 'grey'], [4, 99, 'violet']], 'sun');
    pad('co', 7.4, 3.6, 'Colorado', [[0, 3, 'grey'], [4, 99, 'teal']], 'mountain');
    s.box('hub', 1.6, 1.6, 0, 0.9, 0.9, 1.0, 'navy', { until: 1, label: { t: 'Mid-C hub', icon: 'chart' } });
    s.box('hub2', 8.3, 7.9, 0, 0.9, 0.9, 1.0, 'navy', { until: 1, label: { t: 'Palo Verde', icon: 'chart' } });
    s.box('spp', 8.6, 0.9, 0, 0.9, 0.9, 1.1, 'teal', { from: 4, until: 4, label: { t: 'SPP', icon: 'layers' } });
    s.raw('wire', pylon(3.2, 6.6, 2.0) + pylon(5.8, 6.6, 2.0), { k: 13 });
    s.flow('f-trade', [[2.5, 2.1, 0.05], [4.4, 3.4, 0.05], [4.6, 4.8, 0.05]], 'cash', { until: 1, cls: 'slow' });
    s.flow('f-wheel', [[2.7, 4.2, 0.05], [3.8, 5.4, 0.05]], 'electric', {});
    s.flow('f-wheel2', [[5.3, 5.8, 0.05], [6.6, 7.2, 0.05]], 'electric', {});
    s.flow('f-ca', [[2.5, 7.6, 0.05], [3.6, 6.8, 0.05], [4.4, 6.3, 0.05]], 'electric', {});
    s.flow('f-tie', [[8.9, 1.8, 0.05], [8.3, 3.6, 0.05]], 'hv', { from: 4, until: 4 });
    s.card('bi', 'TRADING WITHOUT A CENTRAL MARKET', list([['Agree with one other firm', 'by phone, chat or broker'], ['Name a hub', 'Mid-C in Washington, Palo Verde in Arizona'], ['Reserve the path', 'transmission from each owner'], ['Balance your own area', 'every hour, with your own plants']], { gap: 33 }), { w: 300, h: 170, until: 0 });
    s.card('wheel', 'CROSSING TWO SYSTEMS, $/MWh', code([row('buy at the hub', `$${two(BUY)}`), row(`after ${LOSS * 100}% losses  ${BUY} ÷ ${1 - LOSS}`, `$${two(BUY / (1 - LOSS))}`), row('first system’s fee', `+ $${two(W1)}`), row('second system’s fee', `+ $${two(W2)}`), row('delivered', `$${two(DEL)}`), row(`sell at $${SELL}, keep`, `$${two(KEEP)}`)], { pre: true, y0: 40, gap: 14 }), { w: 300, h: 126, from: 1, until: 1 });
    s.card('weim', 'THE REAL-TIME MARKET (WEIM)', list([['Since 2014', 'run by the California ISO'], ['Every 5 and 15 minutes', 'cheapest plant across all members'], ['$9.6 billion saved', 'members’ total to September 2026']], { gap: 36 }), { w: 300, h: 150, from: 2, until: 2 });
    s.card('edam', 'WHO JOINS EDAM, AND WHEN', table(['Utility', 'Start'], [['PacifiCorp', 'May 1, 2026'], ['Portland General', 'October 1, 2026'], ['NV Energy', 'planned for 2028'], ['BHE Montana', 'planned for 2028']], { cols: [12, 150], rowH: 26, W: 288 }), { w: 300, h: 160, from: 3, until: 3 });
    s.card('spp', 'WHAT SPP OFFERS IN THE WEST', table(['Product', 'Start', 'Who'], [['Full market', 'April 2026', 'Colorado and nearby'], ['Markets+', 'October 2027', 'Arizona, Powerex, Xcel'], ['Markets+', 'October 2028', 'Northwest utilities']], { cols: [12, 88, 166], rowH: 26, W: 288 }), { w: 300, h: 134, from: 4, until: 4 });
    s.card('seam', 'POWER ON TWO SIDES OF A SEAM, $/MWh', bars([{ label: 'Cheap side', value: LOWP, color: '#a6d38b' }, { label: 'With fees to cross', value: LOWP + SEAM, color: '#f6d77e' }, { label: 'Dear side', value: HIGHP, color: '#f1b3a3' }], { w: 300, labelW: 122, max: 60, y0: 40, h: 20, gap: 14, fmt: (v) => `$${v}`, note: `crossing costs $${SEAM}, the gap is $${HIGHP - LOWP}` }), { w: 300, h: 160, from: 5, until: 5 });
    s.card('law', 'LAWS BEHIND THE CHANGE', table(['State', 'What it says'], [['Colorado', 'join a market by 2030, with waivers'], ['Nevada', 'join a market by 2030, with waivers'], ['California', 'an independent body may oversee EDAM']], { cols: [12, 80], rowH: 26, W: 288 }), { w: 300, h: 134, from: 6 });
  },
  steps: [
    {
      short: 'Patchwork', tag: 'CONCEPT', title: '37 grids that balance themselves',
      body: ['Outside California, most of the West has had no central market. WECC, the regional reliability body, counts 37 balancing authorities. Each one keeps its own area in balance with its own plants and contracts.',
        'Utilities buy the rest from each other, with prices quoted at two main hubs. Mid-Columbia, or Mid-C, follows Northwest hydropower. Palo Verde in Arizona follows gas and solar.'],
      callout: { k: 'know', t: 'Mountain snow sets summer hydropower. Western traders watch it the way others watch gas storage.' },
      focus: ['ca', 'nw', 'pac', 'az', 'co', 'hub', 'hub2'], flows: ['f-trade'], stats: { ba: '37' },
    },
    {
      short: 'Wheeling', tag: 'NUMBERS', title: 'Paying at every border',
      body: [`You buy power at $${BUY} and send it across two systems. You lose ${LOSS * 100}% on the way and pay $${W1} and $${W2} to use the lines. Delivered, it costs $${BUY} ÷ ${1 - LOSS} + $${W1} + $${W2} = $${two(DEL)}.`,
        `At a sale price of $${SELL} you keep $${two(KEEP)} per MWh. If the path crossed a third system that charged $${W3}, you would lose $${two(W3 - KEEP)}. Fees that pile up like this are called pancaked rates.`],
      callout: { k: 'key', t: 'In a central market, one operator finds the path and the buyer pays one price. That is most of the case for joining one.' },
      focus: ['nw', 'pac', 'az', 'wire', 'hub', 'hub2'], flows: ['f-wheel', 'f-wheel2'], stats: { wheel: `$${two(DEL)}` },
    },
    {
      short: 'WEIM', tag: 'CONCEPT', title: 'Sharing in real time',
      body: ['Since 2014 the California ISO has run a real-time market that utilities in other states can join, the Western Energy Imbalance Market. Every few minutes it finds the cheapest plant among all members and moves its power over spare lines.',
        'Members had saved $9.6 billion in total by the end of September 2026, by the ISO’s count. It works only in real time, so each utility still plans the next day alone.'],
      callout: { k: 'know', t: 'It also gives California’s spare midday solar somewhere to go, so less of it is switched off.' },
      focus: ['ca', 'pac', 'wire'], flows: ['f-ca', 'f-wheel'], stats: { weim: '$9.6B' },
    },
    {
      short: 'EDAM', tag: 'CONCEPT', title: 'Sharing a day ahead',
      body: ['Most plants are scheduled the day before, so that is where most of the money is. California’s Extended Day-Ahead Market, or EDAM, opened on May 1, 2026 with PacifiCorp. Portland General Electric joined on October 1.',
        'NV Energy and BHE Montana have committed for 2028. Each member first has to show that it can cover its own customers. Then the market shares what is left.'],
      callout: { k: 'key', t: 'A utility in EDAM keeps its own wires, its own plants and its duty to serve. What it hands over is the scheduling.' },
      focus: ['ca', 'pac', 'wire'], flows: ['f-ca'],
    },
    {
      short: 'SPP', tag: 'CONCEPT', title: 'A second offer from the east',
      body: ['The Southwest Power Pool, or SPP, runs the grid in the middle of the country. On April 1, 2026 it brought a group of western utilities into its full market, over three links that carry 510 MW.',
        'Its day-ahead product for everyone else is Markets+. It is due to start on October 1, 2027 with utilities in Arizona, Xcel in Colorado and Powerex of Canada. A group in the Northwest plans to follow a year later.'],
      callout: { k: 'warn', t: 'Start dates have moved before. Check each utility’s latest filing before you put a date in a model.' },
      focus: ['spp', 'co', 'az', 'nw'], flows: ['f-tie'], stats: { ties: '510 MW' },
    },
    {
      short: 'Seams', tag: 'NUMBERS', title: 'When neighbours choose differently',
      body: [`Two neighbours join different markets. Power is $${LOWP} on one side and $${HIGHP} on the other. Moving it across costs $${SEAM} in fees and losses, so it would arrive at $${LOWP + SEAM} and nobody sends it.`,
        `The $${LOWP} plant sits idle while a dearer one runs next door. This border is called a seam. The eastern markets have worked on theirs for more than twenty years.`],
      callout: { k: 'know', t: 'A seam is a cost for customers and an opening for traders. When fees or rules change at the border, the spread moves.' },
      focus: ['pac', 'az', 'wire'], flows: ['f-wheel2'],
    },
    {
      short: 'The laws', tag: 'CONCEPT', title: 'Why utilities have to choose',
      body: ['Colorado and Nevada passed laws in 2021 that tell transmission owners to join a regional market by 2030, unless regulators grant a waiver. Other states wanted a say in any market run from California.',
        'California answered with AB 825, signed on September 19, 2025. It lets an independent regional body oversee the shared market, in place of a board picked by the governor.'],
      callout: { k: 'key', t: 'For any western client, find out which market it joins, from what date, and which neighbours chose the other one.' },
      focus: ['co', 'ca', 'pac', 'nw', 'az'], flows: ['f-ca'],
    },
  ],
};

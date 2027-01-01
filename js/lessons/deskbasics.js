import { list, table, code } from './cards.js';
import { bucketHours } from './buckets.js';

// Personal study notes on power supply: positions and hedging, markets and pricing, daily data checks.
// Worked numbers are illustrative and computed here. Market and auction facts were checked in December 2026: re-check them before use.
const fmt = (n) => Math.round(n).toLocaleString('en-US');

const DEAL_USD = 2e6, DEAL_PX = 50, DEAL_MWH = DEAL_USD / DEAL_PX;
const JUL = bucketHours(2027, 7, [5]);                         // July 4, 2027 is a Sunday, so the holiday is Monday the 5th
const LOAD = 100, HEDGE = 90, SHORT_MWH = (LOAD - HEDGE) * JUL.onPeak, UP = 20;
const PLC = 0.9, CAP = 325, MWH = 8760 * 0.65, CAP_COST = PLC * CAP * 365, CAP_MWH = CAP_COST / MWH;
const PWR = 48, GAS = 3.2, HR = 7;
const ERR_MWH = 10000, RIGHT = 45, WRONG = 4.5;

// One step per topic, with a card beside it.
function notes({ id, title, icon, time, tagline, boxes, steps }) {
  const ids = boxes.map((b) => b[0]);
  return {
    id, group: 'trader', track: 'trader', title, icon, time, level: 'Intermediate', tagline, stats: [], legend: [['#e8a33a', 'flow']],
    learn: steps.map((s, i) => ({ t: s.short, at: i })),
    build(sc) {
      sc.floor(10, 10, 'cream');
      boxes.forEach(([bid, label, color, ic], i) => sc.box(bid, ...[[0.8, 1.0], [1.4, 5.8], [5.6, 6.4]][i], 0, 1.8, 1.4, 1.0, color, { label: { t: label, icon: ic } }));
      sc.flow('f', [[1.8, 2.5, 0.05], [2.2, 5.8, 0.05], [5.6, 7.1, 0.05]], 'electric', { cls: 'slow' });
      steps.forEach((s, i) => sc.card(`c${i}`, s.card[0], s.card[1], { w: 300, h: s.card[2] ?? 170, from: i, until: i }));
    },
    steps: steps.map((s) => ({ short: s.short, tag: s.tag, title: s.head, body: s.body, callout: { k: s.k ?? 'key', t: s.note }, focus: ids, flows: ['f'] })),
  };
}
const rows = (r) => list(r, { gap: r.length > 4 ? 28 : 33 });

export const techbook = notes({
  id: 'techbook', title: 'Positions & Hedging Basics', icon: 'shield', time: 12,
  tagline: 'My notes on positions, hedging and the risks a supply desk carries.',
  boxes: [['sale', 'sales', 'green', 'house'], ['desk', 'supply desk', 'white', 'gauge'], ['mkt', 'market', 'blue', 'chart']],
  steps: [
    { short: 'Long/short', tag: 'CONCEPT', head: 'Long, short and flat',
      body: ['Long means more power has been bought than customers are expected to use. Short means less. A new sale makes a supplier shorter, so it buys to get back to flat.',
        'A short is hurt when prices rise. A long is hurt when they fall.'],
      note: 'Position is always measured against expected use, for a set period.',
      card: ['POSITION', rows([['Short', 'sold > bought: hurt if prices rise'], ['Long', 'bought > sold: hurt if prices fall'], ['Flat', 'bought what we expect to serve']])] },
    { short: 'Work it', tag: 'NUMBERS', head: 'Putting a number on a short',
      body: [`With ${LOAD} MW of load and ${HEDGE} MW hedged, the supplier is short ${LOAD - HEDGE} MW. Over July 2027 on-peak, ${JUL.onDays} days × 16 = ${JUL.onPeak} hours, that is ${fmt(SHORT_MWH)} MWh.`,
        `If the price rises $${UP} before it is covered, the cost is ${fmt(SHORT_MWH)} × $${UP} = $${fmt(SHORT_MWH * UP)}.`],
      note: 'MW is a rate, MWh is a volume. MWh = MW × hours.',
      card: ['SHORT 10 MW, JULY ON-PEAK', code([`MWh  = 10 MW x ${JUL.onPeak} h = ${fmt(SHORT_MWH)}`, `cost = ${fmt(SHORT_MWH)} x $${UP} = $${fmt(SHORT_MWH * UP)}`, '', '5x16  weekdays, 16 h (on-peak)', '2x16  weekends + holidays', '7x8   every night']), 120] },
    { short: 'Risks', tag: 'CONCEPT', head: 'What can go wrong with a hedged book',
      body: ['Market: price moves before the hedge is on. Volume: load differs from forecast. Basis: power is bought at a hub but served in a zone. Shape: a round-the-clock block does not match hourly use.',
        'Customers can also leave. If prices fall they may switch, leaving a hedge that was bought higher. Counterparty credit and collateral add another layer.'],
      note: 'Hedging price does not remove volume, basis or shape risk.',
      card: ['FIVE RISKS', rows([['Market price', 'before the hedge is on'], ['Volume / weather', 'load differs from forecast'], ['Basis', 'zone minus hub'], ['Shape', 'flat block, peaky load'], ['Attrition + credit', 'customer or supplier walks']])] },
    { short: 'Back to back', tag: 'METHOD', head: 'Hedging a new sale',
      body: ['Hedging back to back means buying as close to the time of sale as possible, so the price sold is the price locked. First check volume by month and block, location, term, and that the quote is still valid.',
        'Then get prices, execute within limits, book the trade and confirm the position moved as expected.'],
      note: 'It protects against price moving. It is not a bet.',
      card: ['SALE TO HEDGE', rows([['Check the deal', 'volume, zone, months, blocks'], ['Check the market', 'curve and live quotes'], ['Execute', 'within limit, escalate above'], ['Book and verify', 'position moves as expected']])] },
    { short: 'Penny math', tag: 'NUMBERS', head: 'What a small price move is worth',
      body: [`Take a $${fmt(DEAL_USD)} deal at $${DEAL_PX} per MWh: $${fmt(DEAL_USD)} ÷ $${DEAL_PX} = ${fmt(DEAL_MWH)} MWh.`,
        `One cent per MWh is $${fmt(DEAL_MWH * 0.01)}. Ten cents is $${fmt(DEAL_MWH * 0.1)}. One dollar is $${fmt(DEAL_MWH)}.`],
      k: 'know', note: 'Check units first: a cent per MWh and a cent per kWh differ by 1,000 times.',
      card: ['SENSITIVITY', table(['Price move', 'Dollars'], [['$0.01 /MWh', `$${fmt(DEAL_MWH * 0.01)}`], ['$0.10 /MWh', `$${fmt(DEAL_MWH * 0.1)}`], ['$1.00 /MWh', `$${fmt(DEAL_MWH)}`], ['$0.01 /kWh', `$${fmt(DEAL_MWH * 10)}`]], { cols: [12, 160], rowH: 24 }), 156] },
    { short: 'Tools', tag: 'CONCEPT', head: 'Hedging tools, and why not 100%',
      body: ['Forwards or swaps are bilateral, futures trade on an exchange with daily margin, options charge a premium for a cap, and physical blocks deliver power. Load-following supply moves with usage but costs more.',
        'Desks rarely hedge exactly 100% because load is a forecast: over-hedging hurts if usage and price fall together. Hedges are built in layers.'],
      note: 'Hedge targets differ from one desk to another.',
      card: ['TOOLS', table(['Tool', 'Cost of using it'], [['Forward / swap', 'counterparty credit'], ['Future', 'margin calls'], ['Option', 'premium'], ['Load-following', 'higher price']], { cols: [12, 132], rowH: 24 }), 156] },
    { short: 'MtM', tag: 'CONCEPT', head: 'Mark-to-market',
      body: ['Mark-to-market revalues open positions and hedges at today’s curve. A short loses when the curve rises: open MWh × price change.',
        'This is why the morning curve matters: a wrong curve gives a wrong profit and loss, wrong quotes and wrong decisions.'],
      note: 'Value at risk is different: a loss not expected to be exceeded on most days.',
      card: ['MARK TO MARKET', code(['MtM change = open MWh x curve move', '', `short ${fmt(SHORT_MWH)} MWh, curve +$${UP}`, `  = -$${fmt(SHORT_MWH * UP)}`, '', `short ${fmt(SHORT_MWH)} MWh, curve -$${UP}`, `  = +$${fmt(SHORT_MWH * UP)}`]), 130] },
  ],
});

export const techmarket = notes({
  id: 'techmarket', title: 'Market & Pricing Basics', icon: 'chart', time: 13,
  tagline: 'My notes on retail price build-up, PJM, Ohio default service, capacity and gas.',
  boxes: [['iso', 'PJM', 'white', 'chart'], ['sup', 'supplier', 'green', 'factory'], ['cust', 'customer', 'cream', 'house']],
  steps: [
    { short: 'Price stack', tag: 'CONCEPT', head: 'What goes into a retail price',
      body: ['Energy, shape and volume risk, capacity, transmission, ancillary services and ISO fees, line losses, renewable credits, then margin.',
        'Energy is the volatile part. Capacity and transmission depend on the customer’s peak share, not only their MWh.'],
      note: 'More in How a Retail Supplier Earns.',
      card: ['THE STACK', rows([['Energy', 'curve + shape'], ['Capacity + transmission', 'peak share'], ['ISO fees, losses, credits', 'forecast them'], ['Risk premium + margin', 'what the supplier is paid for']])] },
    { short: 'LMP', tag: 'CONCEPT', head: 'LMP, day-ahead and real-time',
      body: ['A locational marginal price is the cost of one more MWh at a place. It has three parts: energy, congestion and losses.',
        'The day-ahead market clears hourly the day before. The real-time market settles the differences every five minutes. Load not hedged or scheduled ahead is exposed to it.'],
      note: 'Node is one point, zone is a load area, hub is a traded average. Basis = zone price − hub price.',
      card: ['LMP', code(['LMP = energy + congestion + losses', 'basis = zone LMP - hub LMP', '', 'hubs:  PJM Western, AEP-Dayton', 'zones: AEP, DAY, DEOK, ATSI']), 100] },
    { short: 'Ohio SSO', tag: 'CONCEPT', head: 'Retail choice in Ohio',
      body: ['Customers pick a competitive supplier (CRES) or stay on the utility’s default, the standard service offer, priced through auctions that PUCO approves. The utility delivers either way. Towns can also aggregate residents.',
        'AEP Ohio’s residential price to compare is 10.19¢ per kWh for Oct 1 to Dec 31, 2026. It is the bar a supplier offer is measured against.'],
      note: 'The figure changes over time. Check energychoice.ohio.gov for the current one.',
      card: ['OHIO', rows([['SSO', 'utility default, auction priced'], ['CRES', 'competitive suppliers'], ['Aggregation', 'town buys, residents opt out'], ['Price to compare', '10.19¢ AEP, Q4 2026']])] },
    { short: 'Capacity', tag: 'NUMBERS', head: 'From a capacity price to $/MWh',
      body: [`Cost = peak load contribution × $/MW-day × 365. A ${PLC} MW share at $${CAP} is $${fmt(CAP_COST)} a year. A 1 MW customer at 65% load factor uses ${fmt(MWH)} MWh, so capacity adds $${CAP_MWH.toFixed(2)} per MWh.`,
        'A higher load factor or peak shaving lowers it.'],
      note: 'Simplified: PJM zonal and reserve scaling factors are left out.',
      card: ['CAPACITY MATH', code([`${PLC} x $${CAP} x 365 = $${fmt(CAP_COST)}`, `8,760 x 65% = ${fmt(MWH)} MWh`, `$/MWh = $${CAP_MWH.toFixed(2)}`, `c/kWh = ${(CAP_MWH / 10).toFixed(2)}`]), 92] },
    { short: 'Auctions', tag: 'NUMBERS', head: 'Recent PJM capacity auctions',
      body: ['The last four auctions cleared at the cap: $329.17 (2026/27), $333.44 (2027/28), $325 (2028/29, about 6.8 GW short of the reliability requirement) and $337.83 (2029/30). Data-centre load growth against tight supply is a main driver.',
        'PJM posted the 2029/30 result on December 22, 2026. It fell about 16 GW short of the requirement.'],
      k: 'warn', note: 'A price at the cap shows the limit, not what the market would have paid. Check pjm.com for the next auction.',
      card: ['BASE RESIDUAL AUCTION', table(['Delivery year', '$/MW-day'], [['2026/27', '329.17'], ['2027/28', '333.44'], ['2028/29', '325.00'], ['2029/30', '337.83']], { cols: [12, 160], rowH: 24 }), 156] },
    { short: 'Gas', tag: 'NUMBERS', head: 'How gas and power are linked',
      body: [`Gas units often set the price. Implied heat rate = power ÷ gas: $${PWR} ÷ $${GAS.toFixed(2)} = ${(PWR / GAS).toFixed(0)}. Spark spread for a ${HR}.0 heat-rate plant: $${PWR} − ${HR} × $${GAS.toFixed(2)} = $${(PWR - HR * GAS).toFixed(2)} per MWh.`,
        'In winter, regional gas hubs can run far above Henry Hub, so PJM power can spike when Henry Hub looks calm.'],
      note: 'These inputs are made up for illustration, not today’s market.',
      card: ['HEAT RATE', code(['implied HR  = power / gas', `            = ${PWR} / ${GAS.toFixed(2)} = ${(PWR / GAS).toFixed(1)}`, 'spark spread = power - HR x gas', `            = ${PWR} - ${HR} x ${GAS.toFixed(2)} = ${(PWR - HR * GAS).toFixed(2)}`]), 92] },
    { short: 'Renewables', tag: 'CONCEPT', head: 'Renewable energy credits',
      body: ['A renewable energy credit represents one MWh of renewable generation. Suppliers buy them for state requirements and for green products.',
        'Ohio’s requirement was cut by HB 6 to 8.5% in 2026 and, as the law was written, ends after 2026. Voluntary green products remain a separate market.'],
      k: 'warn', note: 'Check Ohio Revised Code 4928.64 before relying on the end date.',
      card: ['RECs', rows([['1 REC = 1 MWh', 'renewable attribute'], ['Compliance', 'state requirement'], ['Voluntary', 'green retail products'], ['Ohio', '8.5% in 2026, then ends']])] },
    { short: 'Market view', tag: 'METHOD', head: 'Reading the market each morning',
      body: ['Four things to follow: gas (storage and forecast), weather (degree days), supply and demand (retirements, data centres), then what it means for the position.',
        'Useful daily checks are Henry Hub, the PJM Western Hub forward, the weather outlook and one headline.'],
      note: 'Note where each number came from and when.',
      card: ['A FOUR-LINE NOTE', rows([['Gas', 'prompt month and storage'], ['Weather', '6 to 14 day outlook'], ['Power', 'West Hub forward'], ['So what', 'effect on the position']])] },
  ],
});

export const techdesk = notes({
  id: 'techdesk', title: 'Daily Curve & Data Checks', icon: 'layers', time: 10,
  tagline: 'My notes on curve validation, spreadsheet formulas, SQL and tracing position changes.',
  boxes: [['data', 'curve + deals', 'blue', 'layers'], ['xl', 'Excel', 'green', 'chart'], ['rep', 'report', 'white', 'clock']],
  steps: [
    { short: 'Price check', tag: 'METHOD', head: 'Validating the curve each morning',
      body: ['Cheapest checks first: every month present, units, compare with yesterday, inside broker bid and offer, on-peak above off-peak, seasonal shape, basis sign.',
        'A flagged move needs a reason before publishing. If it cannot be explained, hold it and raise it.'],
      note: 'The threshold for a flag is a desk choice.',
      card: ['BEFORE PUBLISHING', rows([['Complete + units', 'no gaps, $/MWh'], ['Day on day', 'flag big moves'], ['Market', 'inside broker quotes'], ['Shape + basis', 'season, peak, zone'], ['Explain or hold', 'then escalate']])] },
    { short: 'Bad price', tag: 'PROBLEM', head: 'When a wrong price goes out',
      body: [`Size it first: $${RIGHT} entered as $${WRONG.toFixed(2)} on ${fmt(ERR_MWH)} MWh underprices a sale by $${fmt((RIGHT - WRONG) * ERR_MWH)}.`,
        'Then tell the lead and sales at once, stop further quotes, fix and re-upload, find what was quoted or signed, and add a check so it cannot recur.'],
      note: 'Raise it before fixing it quietly.',
      card: ['RECOVERY', rows([['Flag', 'lead and sales, now'], ['Contain', 'stop quotes on that curve'], ['Correct', 're-upload, second check'], ['Size', 'what was signed on it'], ['Prevent', 'add a validation rule']])] },
    { short: 'Lookups', tag: 'METHOD', head: 'Formulas worth knowing',
      body: ['XLOOKUP or INDEX-MATCH pulls a curve price onto each deal. SUMIFS totals by zone and month. SUMPRODUCT gives a volume-weighted price.',
        'Pivot tables summarise, and conditional formatting flags large moves.'],
      note: 'More practice in Excel Drills.',
      card: ['FORMULAS', code(['=XLOOKUP(A2,curve[month],curve[price])', '=INDEX(price,MATCH(A2,month,0))', '=SUMIFS(mwh,zone,"AEP",month,"Jul")', '=SUMPRODUCT(mwh,price)/SUM(mwh)', '=ABS(today/yday-1)>0.1', '=IFERROR(x,"MISSING")']), 112] },
    { short: 'SQL', tag: 'METHOD', head: 'Totalling hedged volume in SQL',
      body: ['Filter with WHERE, group with GROUP BY, filter groups with HAVING. After joining deals to the curve on month and zone, check the row count: a bad join duplicates volume.',
        'Power Query cleans and combines data repeatably. Power BI builds the report on top.'],
      note: 'LEFT JOIN keeps deals with no curve price so they stay visible.',
      card: ['QUERY', code(['SELECT zone, month, SUM(mwh) AS mwh', 'FROM deals', "WHERE side = 'buy'", 'GROUP BY zone, month', 'HAVING SUM(mwh) > 0', 'ORDER BY zone, month;']), 112] },
    { short: 'Break', tag: 'PROBLEM', head: 'A short that was not there yesterday',
      body: ['Compare yesterday’s and today’s deal lists. Look for new sales, edited dates or zones, a dropped or duplicated hedge, a load forecast change, or a MW and MWh mix-up.',
        'Work through four parts: what happened, what it does to the position, what to check, and what to do.'],
      note: 'The same frame fits many desk problems. More in Practice Cases.',
      card: ['FOUR PARTS', rows([['What happened', 'one sentence'], ['Position effect', 'long/short, MWh, when'], ['Checks', 'data first, market second'], ['Action', 'next step and who']])] },
  ],
});

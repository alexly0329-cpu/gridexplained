import { list, table, code } from './cards.js';
import { bucketHours } from './buckets.js';

// Interview practice for power supply and trading roles. Answers are drafts to say in your own words.
// Worked numbers are illustrative and computed here. Market and auction facts were checked in December 2026: re-check them before use.
const fmt = (n) => Math.round(n).toLocaleString('en-US');

const DEAL_USD = 2e6, DEAL_PX = 50, DEAL_MWH = DEAL_USD / DEAL_PX;
const JUL = bucketHours(2027, 7, [5]);                         // July 4, 2027 is a Sunday, so the holiday is Monday the 5th
const LOAD = 100, HEDGE = 90, SHORT_MWH = (LOAD - HEDGE) * JUL.onPeak, UP = 20;
const PLC = 0.9, CAP = 325, MWH = 8760 * 0.65, CAP_COST = PLC * CAP * 365, CAP_MWH = CAP_COST / MWH;
const PWR = 48, GAS = 3.2, HR = 7;
const ERR_MWH = 10000, RIGHT = 45, WRONG = 4.5;

// A question-and-answer lesson: one step per likely question, with a card beside it.
function qa({ id, title, icon, time, tagline, boxes, steps }) {
  const ids = boxes.map((b) => b[0]);
  return {
    id, group: 'trader', track: 'trader', title, icon, time, level: 'Interview', tagline, stats: [], legend: [['#e8a33a', 'flow']],
    learn: steps.map((s, i) => ({ t: s.short, at: i })),
    build(sc) {
      sc.floor(10, 10, 'cream');
      boxes.forEach(([bid, label, color, ic], i) => sc.box(bid, ...[[0.8, 1.0], [1.4, 5.8], [5.6, 6.4]][i], 0, 1.8, 1.4, 1.0, color, { label: { t: label, icon: ic } }));
      sc.flow('f', [[1.8, 2.5, 0.05], [2.2, 5.8, 0.05], [5.6, 7.1, 0.05]], 'electric', { cls: 'slow' });
      steps.forEach((s, i) => sc.card(`c${i}`, s.card[0], s.card[1], { w: 300, h: s.card[2] ?? 170, from: i, until: i }));
    },
    steps: steps.map((s) => ({ short: s.short, tag: s.tag, title: s.q, body: s.say, callout: { k: s.k ?? 'key', t: s.note }, focus: ids, flows: ['f'] })),
  };
}
const rows = (r) => list(r, { gap: r.length > 4 ? 28 : 33 });

export const gameplan = qa({
  id: 'gameplan', title: 'Panel Game Plan', icon: 'clock', time: 6,
  tagline: 'How to read a panel, what a power supply role involves, and what to ask.',
  boxes: [['you', 'you', 'green', 'check'], ['tech', 'B. + J.', 'blue', 'chart'], ['fitp', 'L. + Z.', 'cream', 'house']],
  steps: [
    { short: 'Panel', tag: 'CONCEPT', q: 'Who you meet, and what each wants',
      say: ['B. (L) and J. (D) focus on technical and professional experience.',
        'L. (A) and Z. (A) are more conversational: collaboration and problem-solving.'],
      note: 'Match the depth of your answer to who asked.',
      card: ['THE PANEL', table(['Who', 'Role', 'Focus'], [['B.', 'L', 'technical'], ['J.', 'D', 'technical'], ['L.', 'A', 'teamwork'], ['Z.', 'A', 'teamwork']], { cols: [12, 100, 196], rowH: 24 }), 156] },
    { short: 'The job', tag: 'CONCEPT', q: 'What a power supply desk does',
      say: ['A retail supplier sells fixed-price power. Supply sets the price sales sells against, then hedges each sale.',
        'Mornings are price uploads, curve validation and position reports. The rest of the day is hedging, ad hoc reports and sales questions. Mostly Excel, with some SQL, Power Query and Power BI.'],
      note: 'Say which parts of this you have done, and which you would learn.',
      card: ['A DAY', rows([['Price upload', 'curve validation'], ['Position report', 'long or short, by month'], ['Market opens up', 'hedge overnight and new sales'], ['Ad hoc', 'reports, sales questions']])] },
    { short: 'Success', tag: 'METHOD', q: '“What would your first year look like?”',
      say: ['By three months: run the morning processes on my own. By six: more market background and my own ad hoc analysis. Six to twelve: start talking to suppliers and making purchases.',
        'What I will bring: consistency, curiosity, and answering questions before they are asked.'],
      note: 'Adjust the timeline to what the team tells you.',
      card: ['3 / 6 / 12 MONTHS', rows([['3: own the morning run', 'no help unless something odd'], ['6: ad hoc analysis', 'deeper energy background'], ['6 to 12: in the market', 'suppliers and purchases']])] },
    { short: 'Ask them', tag: 'METHOD', q: 'Questions to ask the panel',
      say: ['J. (D): “How is the capacity cap and data-centre load changing how you price and hedge multi-year deals?” B. (L): “What does a good morning curve check catch most often?”',
        'L. (A): “What took you longest to learn?” Z. (A): “When a sale lands and the market is moving, how does the team split the work?”'],
      note: 'Do not repeat a question you already asked in an earlier round.',
      card: ['ONE EACH', rows([['J. (D)', 'capacity and load growth'], ['B. (L)', 'what curve checks catch'], ['L. (A)', 'hardest thing to learn'], ['Z. (A)', 'handling a live sale']])] },
    { short: 'Logistics', tag: 'METHOD', q: 'Before you join',
      say: ['Test camera and audio 30 minutes early. Keep water, your resume and one page of numbers beside you.',
        'If you shared work samples, be ready to be asked about them.'],
      k: 'warn', note: 'Confirm the time zone of the invite against your own clock.',
      card: ['CHECKLIST', rows([['Video test', '30 minutes early'], ['Resume open', 'notes closed'], ['Work sample loads', 'have one demo path'], ['Thank-you notes', 'one each, same day']])] },
  ],
});

export const techbook = qa({
  id: 'techbook', title: 'Tech Q: Position & Hedging', icon: 'shield', time: 12,
  tagline: 'Core position and hedging questions, with the likely follow-ups.',
  boxes: [['sale', 'sales', 'green', 'house'], ['desk', 'supply desk', 'white', 'gauge'], ['mkt', 'market', 'blue', 'chart']],
  steps: [
    { short: 'Long/short', tag: 'CONCEPT', q: '“What does long or short mean for us?”',
      say: ['Lead with the definition: “Long means we have bought more than our customers are expected to use. Short means we have bought less. A new sale makes us shorter, so we buy to get flat.”',
        'Then the risk: short is hurt when prices rise, long is hurt when they fall.'],
      note: 'Start with the definition, not with how you would clean the data.',
      card: ['POSITION', rows([['Short', 'sold > bought: hurt if prices rise'], ['Long', 'bought > sold: hurt if prices fall'], ['Flat', 'bought what we expect to serve']])] },
    { short: 'Work it', tag: 'NUMBERS', q: '“Load is 100 MW, you hedged 90. Quantify it.”',
      say: [`Short ${LOAD - HEDGE} MW in each of those hours. Over July 2027 on-peak, ${JUL.onDays} days × 16 = ${JUL.onPeak} hours, that is ${fmt(SHORT_MWH)} MWh.`,
        `If the price rises $${UP} before you cover, it costs ${fmt(SHORT_MWH)} × $${UP} = $${fmt(SHORT_MWH * UP)}.`],
      note: 'MW is a rate, MWh is a volume. MWh = MW × hours. Say the units out loud.',
      card: ['SHORT 10 MW, JULY ON-PEAK', code([`MWh  = 10 MW x ${JUL.onPeak} h = ${fmt(SHORT_MWH)}`, `cost = ${fmt(SHORT_MWH)} x $${UP} = $${fmt(SHORT_MWH * UP)}`, '', '5x16  weekdays, 16 h (on-peak)', '2x16  weekends + holidays', '7x8   every night']), 120] },
    { short: 'Risks', tag: 'CONCEPT', q: '“What risks does the group face when hedging?”',
      say: ['Market: price moves before we hedge. Volume or forecast: load differs from plan. Basis: we buy at a hub but serve a zone. Shape: a round-the-clock block does not match hourly use.',
        'Add attrition: customers leaving. If prices fall they may switch, and we hold a hedge bought higher. Also counterparty credit and collateral.'],
      note: 'Attrition is the risk candidates most often miss.',
      card: ['FIVE RISKS', rows([['Market price', 'before the hedge is on'], ['Volume / weather', 'load differs from forecast'], ['Basis', 'zone minus hub'], ['Shape', 'flat block, peaky load'], ['Attrition + credit', 'customer or supplier walks']])] },
    { short: 'Back to back', tag: 'METHOD', q: '“A big sale just signed. What do you do?”',
      say: ['“Hedge back to back: buy as close to the time of sale as I can, so the price we sold at is the price we locked. First check volume by month and block, location, term, and that the quote is still valid.”',
        'Then get prices from suppliers, execute within my limit, book it, and confirm the position report moved as expected.'],
      note: 'Back to back is a hedge against price moving, not a bet.',
      card: ['SALE TO HEDGE', rows([['Check the deal', 'volume, zone, months, blocks'], ['Check the market', 'curve and live quotes'], ['Execute', 'within limit, escalate above'], ['Book and verify', 'position moves as expected']])] },
    { short: 'Penny math', tag: 'NUMBERS', q: '“What is a penny worth on a $2M deal at $50?”',
      say: [`$${fmt(DEAL_USD)} ÷ $${DEAL_PX} = ${fmt(DEAL_MWH)} MWh. One cent per MWh is $${fmt(DEAL_MWH * 0.01)}. Ten cents is $${fmt(DEAL_MWH * 0.1)}. One dollar is $${fmt(DEAL_MWH)}.`,
        'Have the method ready: volume first, then price move times volume.'],
      k: 'know', note: 'Confirm units first: a cent per MWh and a cent per kWh differ by 1,000 times.',
      card: ['SENSITIVITY', table(['Price move', 'Dollars'], [['$0.01 /MWh', `$${fmt(DEAL_MWH * 0.01)}`], ['$0.10 /MWh', `$${fmt(DEAL_MWH * 0.1)}`], ['$1.00 /MWh', `$${fmt(DEAL_MWH)}`], ['$0.01 /kWh', `$${fmt(DEAL_MWH * 10)}`]], { cols: [12, 160], rowH: 24 }), 156] },
    { short: 'Tools', tag: 'CONCEPT', q: '“How can we hedge, and why not 100%?”',
      say: ['Forwards or swaps (bilateral), futures (exchange, daily margin), options (premium for a cap), physical blocks. Load-following supply moves with usage but costs more.',
        'We rarely hedge exactly 100% because load is a forecast: over-hedging hurts if usage and price fall together. Hedge in layers toward the desk’s target.'],
      note: 'Do not invent a hedge target. Ask what the desk uses.',
      card: ['TOOLS', table(['Tool', 'Cost of using it'], [['Forward / swap', 'counterparty credit'], ['Future', 'margin calls'], ['Option', 'premium'], ['Load-following', 'higher price']], { cols: [12, 132], rowH: 24 }), 156] },
    { short: 'MtM', tag: 'CONCEPT', q: '“What is mark-to-market?”',
      say: ['Revaluing open positions and hedges at today’s curve. A short loses when the curve rises: open MWh × price change.',
        'It is why the morning curve matters: a wrong curve gives a wrong P&L, wrong quotes and wrong decisions.'],
      note: 'Value at risk is a different thing: a loss not expected to be exceeded on most days.',
      card: ['MARK TO MARKET', code(['MtM change = open MWh x curve move', '', `short ${fmt(SHORT_MWH)} MWh, curve +$${UP}`, `  = -$${fmt(SHORT_MWH * UP)}`, '', `short ${fmt(SHORT_MWH)} MWh, curve -$${UP}`, `  = +$${fmt(SHORT_MWH * UP)}`]), 130] },
  ],
});

export const techmarket = qa({
  id: 'techmarket', title: 'Tech Q: Markets & Pricing', icon: 'chart', time: 13,
  tagline: 'Price build-up, PJM basics, Ohio default service, capacity, gas and what is happening now.',
  boxes: [['iso', 'PJM', 'white', 'chart'], ['sup', 'supplier', 'green', 'factory'], ['cust', 'customer', 'cream', 'house']],
  steps: [
    { short: 'Price stack', tag: 'CONCEPT', q: '“What goes into a retail price?”',
      say: ['Energy, shape and volume risk, capacity, transmission, ancillary services and ISO fees, line losses, renewable credits, then margin.',
        'Energy is the volatile part. Capacity and transmission depend on the customer’s peak share, not only their MWh.'],
      note: 'Deeper practice: How a Retail Supplier Earns.',
      card: ['THE STACK', rows([['Energy', 'curve + shape'], ['Capacity + transmission', 'peak share'], ['ISO fees, losses, credits', 'forecast them'], ['Risk premium + margin', 'what we are paid for']])] },
    { short: 'LMP', tag: 'CONCEPT', q: '“What is an LMP? Day-ahead vs real-time?”',
      say: ['Locational marginal price: the cost of one more MWh at a place. It has three parts: energy, congestion and losses.',
        'Day-ahead clears hourly the day before and locks schedules. Real-time settles the differences every five minutes. Load we did not hedge or schedule ahead is exposed to it.'],
      note: 'Node is one point, zone is a load area, hub is a traded average. Basis = zone price − hub price.',
      card: ['LMP', code(['LMP = energy + congestion + losses', 'basis = zone LMP - hub LMP', '', 'hubs:  PJM Western, AEP-Dayton', 'zones: AEP, DAY, DEOK, ATSI']), 100] },
    { short: 'Ohio SSO', tag: 'CONCEPT', q: '“How does Ohio retail choice work?”',
      say: ['Customers pick a competitive supplier (CRES) or stay on the utility’s default, the standard service offer, priced through auctions that PUCO approves. The utility delivers either way. Towns can also aggregate residents.',
        'AEP Ohio’s residential price to compare is 10.19¢ per kWh for Oct 1 to Dec 31, 2026. It is the bar a supplier offer is measured against.'],
      note: 'It changes January 1, 2027. Check energychoice.ohio.gov for the current figure.',
      card: ['OHIO', rows([['SSO', 'utility default, auction priced'], ['CRES', 'competitive suppliers'], ['Aggregation', 'town buys, residents opt out'], ['Price to compare', '10.19¢ AEP, Q4 2026']])] },
    { short: 'Capacity', tag: 'NUMBERS', q: '“Turn a capacity price into $/MWh.”',
      say: [`Cost = peak load contribution × $/MW-day × 365. A ${PLC} MW share at $${CAP} is $${fmt(CAP_COST)} a year. A 1 MW customer at 65% load factor uses ${fmt(MWH)} MWh, so it adds $${CAP_MWH.toFixed(2)} per MWh.`,
        'Higher load factor or peak shaving lowers it.'],
      note: 'Simplified: PJM zonal and reserve scaling factors are left out. Say so.',
      card: ['CAPACITY MATH', code([`${PLC} x $${CAP} x 365 = $${fmt(CAP_COST)}`, `8,760 x 65% = ${fmt(MWH)} MWh`, `$/MWh = $${CAP_MWH.toFixed(2)}`, `c/kWh = ${(CAP_MWH / 10).toFixed(2)}`]), 92] },
    { short: 'Auctions', tag: 'NUMBERS', q: '“What is happening in PJM capacity?”',
      say: ['The last three auctions cleared at the cap: $329.17 (2026/27), $333.44 (2027/28) and $325 (2028/29, released July 2026, about 6.8 GW short of the reliability requirement). Data-centre load growth against tight supply is a main driver.',
        'A third-party calendar has the 2029/30 auction opening December 9, 2026, with results later that month.'],
      k: 'warn', note: 'The December dates are not confirmed on pjm.com, and a postponement had been requested. Say “I understand it is scheduled for this month”.',
      card: ['BASE RESIDUAL AUCTION', table(['Delivery year', '$/MW-day'], [['2026/27', '329.17'], ['2027/28', '333.44'], ['2028/29', '325.00'], ['2029/30', 'pending']], { cols: [12, 160], rowH: 24 }), 156] },
    { short: 'Gas', tag: 'NUMBERS', q: '“How are gas and power linked?”',
      say: [`Gas units often set the price. Implied heat rate = power ÷ gas: $${PWR} ÷ $${GAS.toFixed(2)} = ${(PWR / GAS).toFixed(0)}. Spark spread for a ${HR}.0 heat-rate plant: $${PWR} − ${HR} × $${GAS.toFixed(2)} = $${(PWR - HR * GAS).toFixed(2)} per MWh.`,
        'In winter, regional gas hubs can run far above Henry Hub, so PJM power can spike when Henry Hub looks calm.'],
      note: 'These inputs are made up for practice, not today’s market.',
      card: ['HEAT RATE', code(['implied HR  = power / gas', `            = ${PWR} / ${GAS.toFixed(2)} = ${(PWR / GAS).toFixed(1)}`, 'spark spread = power - HR x gas', `            = ${PWR} - ${HR} x ${GAS.toFixed(2)} = ${(PWR - HR * GAS).toFixed(2)}`]), 92] },
    { short: 'Renewables', tag: 'CONCEPT', q: '“What do you know about RECs?”',
      say: ['A renewable energy credit represents one MWh of renewable generation. Suppliers buy them for state requirements and for green products.',
        'Ohio’s requirement was cut by HB 6 to 8.5% in 2026 and, as the law was written, ends after 2026. Voluntary green products remain a separate market.'],
      k: 'warn', note: 'Check Ohio Revised Code 4928.64 before stating the sunset.',
      card: ['RECs', rows([['1 REC = 1 MWh', 'renewable attribute'], ['Compliance', 'state requirement'], ['Voluntary', 'green retail products'], ['Ohio', '8.5% in 2026, then ends']])] },
    { short: 'Market view', tag: 'METHOD', q: '“What are you watching in the market?”',
      say: ['Give four lines: gas (storage and forecast), weather (degree days), supply and demand (retirements, data centres), then what it means for our book.',
        'Look up that morning: Henry Hub, PJM Western Hub forward, the weather outlook and one headline. One secondary source put EIA’s November winter Henry Hub forecast at $2.87.'],
      k: 'warn', note: 'Quote only numbers you looked up yourself that morning. Say where each came from.',
      card: ['YOUR NOTE (FILL IN)', rows([['Gas:', 'prompt month ______'], ['Weather:', '6 to 14 day ______'], ['Power:', 'West Hub Cal-27 ______'], ['So what:', 'our short or long ______']])] },
  ],
});

export const techdesk = qa({
  id: 'techdesk', title: 'Tech Q: Morning Run & Excel', icon: 'layers', time: 11,
  tagline: 'Price uploads, curve checks, deal errors, Excel formulas, SQL and Power Query.',
  boxes: [['data', 'curve + deals', 'blue', 'layers'], ['xl', 'Excel', 'green', 'chart'], ['rep', 'report', 'white', 'clock']],
  steps: [
    { short: 'Price check', tag: 'METHOD', q: '“How would you validate the curve each morning?”',
      say: ['Cheapest checks first: every month present, units, compare with yesterday (flag moves over a threshold), inside broker bid and offer, on-peak above off-peak, seasonal shape, basis sign.',
        'A flag needs a reason before publishing. If I cannot explain it, I hold it and tell the lead.'],
      note: 'The 10% threshold used in these lessons is an example. Ask what the desk uses.',
      card: ['BEFORE PUBLISHING', rows([['Complete + units', 'no gaps, $/MWh'], ['Day on day', 'flag big moves'], ['Market', 'inside broker quotes'], ['Shape + basis', 'season, peak, zone'], ['Explain or hold', 'then escalate']])] },
    { short: 'Bad price', tag: 'PROBLEM', q: '“A price went out wrong. What do you do?”',
      say: [`Scale first: $${RIGHT} entered as $${WRONG.toFixed(2)} on ${fmt(ERR_MWH)} MWh underprices a sale by $${fmt((RIGHT - WRONG) * ERR_MWH)}.`,
        'Then: flag the lead and sales at once, stop further quotes, fix and re-upload, find what was quoted or signed, size the exposure, and add a check so it cannot recur.'],
      note: 'A $100 mark entered for $1,000 is the same failure. Escalate before you fix quietly.',
      card: ['RECOVERY', rows([['Flag', 'lead and sales, now'], ['Contain', 'stop quotes on that curve'], ['Correct', 're-upload, second check'], ['Size', 'what was signed on it'], ['Prevent', 'add a validation rule']])] },
    { short: 'Lookups', tag: 'METHOD', q: '“Which formulas do you use?”',
      say: ['Answer with a task: “XLOOKUP or INDEX-MATCH to pull a curve price onto each deal, SUMIFS to total by zone and month, SUMPRODUCT for a volume-weighted price, pivots to summarise, conditional formatting to flag moves.”',
        'If asked about a model, name the formulas early, not only pivot tables.'],
      note: 'Only claim formulas you can type live. Practise each in Excel Drills.',
      card: ['SAY THESE', code(['=XLOOKUP(A2,curve[month],curve[price])', '=INDEX(price,MATCH(A2,month,0))', '=SUMIFS(mwh,zone,"AEP",month,"Jul")', '=SUMPRODUCT(mwh,price)/SUM(mwh)', '=ABS(today/yday-1)>0.1', '=IFERROR(x,"MISSING")']), 112] },
    { short: 'Your model', tag: 'METHOD', q: '“Walk me through a model you built.”',
      say: ['Four beats, under 90 seconds: the question, the data, the build (name the real columns, lookup and pivot), the result (what was decided).',
        'Write down the actual formulas and one number from it beforehand.'],
      k: 'warn', note: 'Do not add formulas or results you did not use. A follow-up will expose it.',
      card: ['FILL IN', rows([['Question:', '______'], ['Data:', 'rows and columns ______'], ['Build:', 'formulas used ______'], ['Result:', 'number ______']])] },
    { short: 'SQL', tag: 'METHOD', q: '“Total hedged MWh by zone and month in SQL.”',
      say: ['Filter with WHERE, group with GROUP BY, filter groups with HAVING. Join deals to the curve on month and zone, and check the row count after: a bad join duplicates volume.',
        'Power Query cleans and combines data repeatably; Power BI builds the report on top.'],
      note: 'LEFT JOIN keeps deals with no curve price so you can see them.',
      card: ['QUERY', code(['SELECT zone, month, SUM(mwh) AS mwh', 'FROM deals', "WHERE side = 'buy'", 'GROUP BY zone, month', 'HAVING SUM(mwh) > 0', 'ORDER BY zone, month;']), 112] },
    { short: 'Break', tag: 'PROBLEM', q: '“The position shows a short that was not there yesterday.”',
      say: ['Compare yesterday’s and today’s deal lists. Look for new sales, edited dates or zones, a dropped or duplicated hedge, a load forecast change, a MW and MWh mix-up.',
        'Answer in four parts: what happened, what it does to the position, what I check, what I do and who I tell.'],
      note: 'This four-part frame works for any desk scenario. More in Practice Cases.',
      card: ['FOUR PARTS', rows([['What happened', 'one sentence'], ['Position effect', 'long/short, MWh, when'], ['Checks', 'data first, market second'], ['Action', 'next step and who']])] },
  ],
});

export const fit = qa({
  id: 'fit', title: 'Panel: Experience & Fit', icon: 'bulb', time: 8,
  tagline: 'Frames for the experience, collaboration and problem-solving questions. Fill them with your own stories.',
  boxes: [['you', 'your story', 'green', 'check'], ['team', 'team', 'cream', 'house'], ['sales', 'sales', 'blue', 'factory']],
  steps: [
    { short: 'Intro', tag: 'METHOD', q: '“Walk us through your background.” (60 seconds)',
      say: ['Past, proof, why here: what you studied or did, one or two results, and why this role is next.'],
      note: 'Stop at 60 seconds and let them ask.',
      card: ['PAST, PROOF, WHY HERE', rows([['Past', 'study and work'], ['Proof', 'one or two results'], ['Why here', 'what this role adds']])] },
    { short: 'Why power', tag: 'CONCEPT', q: '“Why power trading? You have not done it.”',
      say: ['Admit the gap in one sentence. Show something adjacent you did, something you started yourself, and what you will own by three months.'],
      note: 'No apology. A plan beats an excuse.',
      card: ['GAP, THEN PROOF', rows([['Admit it', 'one sentence'], ['Adjacent work', '______'], ['Self-started', '______'], ['Goal', 'by three months']])] },
    { short: 'Pressure', tag: 'METHOD', q: '“A time you decided quickly under pressure.”',
      say: ['Situation, task, action, result, in 90 seconds. Say how you ranked the options, then link it to a hedge that cannot wait.'],
      note: 'End on a result with a number.',
      card: ['STAR, 90 SECONDS', rows([['Situation', '______'], ['Task', '______'], ['Action', 'how you ranked options'], ['Result', 'add a number']])] },
    { short: 'Detail', tag: 'METHOD', q: '“A time detail mattered.”',
      say: ['Follow the check, verify the source, document the finding, fix the process so it does not recur. Give one concrete catch and what it prevented.'],
      note: 'One real example beats a description of your habits.',
      card: ['CHECK, VERIFY, DOCUMENT', rows([['Example catch', '______'], ['How found', '______'], ['Impact avoided', '______'], ['Fix that stayed', '______']])] },
    { short: 'Negotiate', tag: 'METHOD', q: '“A negotiation or a disagreement.”',
      say: ['Listen first, use plain words, match the offer to what the other side needs, and state the outcome.',
        'For buying power: know volume, location, hours and your walk-away price, and get more than one quote.'],
      note: '“Negotiation is not winning every point” is a good close.',
      card: ['FOR A PURCHASE', rows([['Prepare', 'volume, zone, hours, curve'], ['Compare', 'more than one quote'], ['Limit', 'know when to walk'], ['Relationship', 'you will trade again']])] },
    { short: 'Teamwork', tag: 'CONCEPT', q: '“How do you work with sales and the team?”',
      say: ['Give a clear answer, the reason, and when they will have it. When you do not know, say so and find out.'],
      note: 'Be the reliable source of answers.',
      card: ['WITH SALES', rows([['Listen', 'what do they need to quote?'], ['Answer plainly', 'number + reason'], ['Set a time', 'and keep it'], ['Document', 'so it is not asked twice']])] },
    { short: 'Problem', tag: 'METHOD', q: '“How do you solve something new?” and “A mistake?”',
      say: ['New problem: restate the question, find the data, check it, make a simple first version, sanity-check with someone, then document.',
        'Mistake: pick a real one, own it in a sentence, give the fix and the habit you kept.'],
      k: 'warn', note: '“I work too hard” will not do.',
      card: ['TWO FRAMES', rows([['Problem', 'ask, data, draft, check'], ['Mistake', 'own it, fix it, keep habit'], ['Keep it short', 'then stop talking']])] },
    { short: 'Hours', tag: 'CONCEPT', q: '“Early mornings, evenings, relocation?”',
      say: ['Answer yes or no first, then give one short reason.'],
      note: 'Have your start date and work authorization answers ready.',
      card: ['SHORT ANSWERS', rows([['Mornings', 'answer first'], ['Evenings', 'answer first'], ['Relocation', 'answer first'], ['Start date', 'know yours']])] },
  ],
});

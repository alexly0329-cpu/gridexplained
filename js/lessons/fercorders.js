import { list, table } from './cards.js';

// Consultant track. FERC orders are public at ferc.gov. Order 2222 dates for PJM and MISO: JD Supra summary of the compliance schedule. Order 2023 upheld: Bloomberg Law, July 31, 2026.
// June 18, 2026 show-cause orders: dockets EL26-67 to EL26-72. Links are in the README.
const ROW = [['PURPA', 1978, 'small independent plants'], ['888', 1996, 'equal use of the wires'], ['2000', 1999, 'regional grid operators'], ['1000', 2011, 'regional planning'], ['841', 2018, 'storage in the markets'], ['2222', 2020, 'small resources in groups'], ['2023', 2023, 'faster grid connection'], ['1920', 2024, 'planning 20 years out']];
const key = (t) => `o${t.toLowerCase()}`, ALL = ROW.map(([t]) => key(t));

export default {
  id: 'fercorders', group: 'consultant', track: 'consultant', title: 'FERC Orders', icon: 'shield', time: 13, level: 'Intermediate',
  tagline: 'The numbered orders people quote in meetings, what each one changed, and how to read a FERC case.',
  stats: [
    { id: 'open', label: 'Open wires since', icon: 'tower' }, { id: 'der', label: 'Order 2222 in PJM', icon: 'battery' },
    { id: 'q', label: 'Projects studied in', icon: 'layers' }, { id: 'days', label: 'Section 205 clock', icon: 'clock' },
  ],
  legend: [['#7db4e0', 'access'], ['#b2d491', 'planning'], ['#cfc0e8', 'resources']],
  learn: [
    { t: 'What FERC covers and what it leaves to states', at: 0 }, { t: 'How the grid was opened to competitors', at: 1 },
    { t: 'Which orders shape transmission planning', at: 2 }, { t: 'How batteries and small resources got in', at: 3 },
    { t: 'What changed in the connection queue', at: 4 }, { t: 'The difference between sections 205 and 206', at: 5 },
    { t: 'How to read a docket number', at: 6 },
  ],
  build(s) {
    s.floor(10, 10, 'concrete');
    s.box('ferc', 1.0, 1.0, 0, 2.2, 1.8, 1.2, 'white', { label: { t: 'FERC', icon: 'shield' }, lopt: { dy: -28 } });
    s.box('ferc', 0.8, 0.8, 1.2, 2.6, 2.2, 0.2, 'steel', { k: 6.1, shadow: false });
    s.box('iso', 6.6, 7.0, 0, 1.7, 1.5, 0.9, 'navy', { label: { t: 'grid operators', icon: 'layers' } });
    // One block per order, oldest on the left, each a little taller than the last.
    ROW.forEach(([t], i) => s.box(key(t), 0.5 + i * 1.12, 7.9 - i * 0.96, 0, 1.0, 1.0, 0.35 + i * 0.2, ['blue', 'blue', 'blue', 'green', 'violet', 'violet', 'green', 'green'][i], { label: { t } }));
    s.flow('f-order', [[3.2, 2.2, 0.05], [7.4, 5.0, 0.05], [7.4, 7.0, 0.05]], 'light', { cls: 'slow' });
    s.flow('f-file', [[6.6, 7.8, 0.05], [2.0, 8.8, 0.05], [0.3, 5.6, 0.05], [1.6, 2.8, 0.05]], 'ac', { from: 5 });
    s.card('row', 'EIGHT TO RECOGNISE', table(['Name', 'Year', 'What it was for'], ROW.map(([t, y, w]) => [t, y, w]), { cols: [12, 74, 122], rowH: 17, W: 288 }), { w: 300, h: 186, until: 0 });
    s.card('open', 'FROM ONE OWNER TO MANY', list([['PURPA, 1978', 'utilities must buy from some small plants'], ['Order 888, 1996', 'wires open to everyone on equal terms'], ['Order 2000, 1999', 'regional operators encouraged']], { gap: 36 }), { w: 300, h: 150, from: 1, until: 1 });
    s.card('plan', 'TWO PLANNING ORDERS', table(['', 'Order 1000', 'Order 1920'], [['Year', '2011', '2024'], ['Looks ahead', 'often 10 years', 'at least 20'], ['States', 'can comment', 'larger formal role']], { cols: [12, 92, 192], rowH: 26, W: 288 }), { w: 300, h: 134, from: 2, until: 2 });
    s.card('new', 'WHO GOT INTO THE MARKETS', list([['Order 841, 2018', 'batteries, from 100 kW'], ['Order 2222, 2020', 'small resources sold as one group'], ['PJM and MISO start dates', 'February 1, 2028 and June 1, 2029']], { gap: 36 }), { w: 300, h: 150, from: 3, until: 3 });
    s.card('queue', 'CONNECTING A NEW PLANT', table(['', 'Before', 'Order 2023'], [['Studied', 'one by one', 'in groups'], ['To stay in', 'easy', 'deposits and land'], ['Leaving late', 'cheap', 'a penalty'], ['Late studies', 'no fine', 'a fine for the grid']], { cols: [12, 92, 178], rowH: 26, W: 288 }), { w: 300, h: 160, from: 4, until: 4 });
    s.card('sec', 'TWO WAYS TO CHANGE A RATE', table(['', 'Section 205', 'Section 206'], [['Who starts', 'the owner', 'a complaint, or FERC'], ['Must show', 'new rate is fair', 'old rate is not fair'], ['Timing', '60 days', 'no fixed end']], { cols: [12, 78, 178], rowH: 26, W: 288 }), { w: 300, h: 134, from: 5, until: 5 });
    s.card('doc', 'WHAT THE LETTERS MEAN', table(['Prefix', 'Kind of case'], [['ER', 'a new rate or rule, section 205'], ['EL', 'a complaint or inquiry, section 206'], ['RM', 'a rule for the whole industry'], ['IN', 'an enforcement case'], ['EC', 'a merger or sale of assets'], ['QF', 'a small plant claiming PURPA status']], { cols: [12, 70], rowH: 19, W: 288 }), { w: 300, h: 162, from: 6 });
  },
  steps: [
    {
      short: 'The row', tag: 'CONCEPT', title: 'Numbers people use as words',
      body: ['The Federal Energy Regulatory Commission, or FERC, changes the power business through numbered orders. People quote the numbers without explaining them, so learn the main ones.',
        'FERC covers wholesale power and transmission between states. States cover retail rates and where plants are built. ERCOT’s market rules are set in Texas, because its grid stays inside one state.'],
      callout: { k: 'know', t: 'The blocks run from the oldest on the left to the newest on the right.' },
      focus: ['ferc', ...ALL], flows: ['f-order'],
    },
    {
      short: 'Open wires', tag: 'CONCEPT', title: 'Letting others onto the grid',
      body: ['Utilities used to own the plants and the wires and sell only their own power. In 1978 a law called PURPA made them buy from certain small plants, at the cost they saved by not making that power themselves.',
        'Order 888 went further in 1996. Owners of transmission had to let other sellers use it on the same terms as themselves. Order 2000 then encouraged them to let regional operators run it.'],
      callout: { k: 'key', t: 'Every power trade that crosses someone else’s wires rests on Order 888.' },
      focus: ['ferc', key('PURPA'), key('888'), key('2000')], flows: ['f-order'], stats: { open: '1996' },
    },
    {
      short: 'Planning', tag: 'CONCEPT', title: 'Who plans new lines, and who pays',
      body: ['Order 1000 told neighbouring utilities in 2011 to plan lines together and to agree in advance how to share the cost. It led to few lines that crossed from one region to another.',
        'Order 1920 followed in 2024. Regions must now look at least 20 years ahead, count a set list of benefits, and give states a formal say in how costs are split. It has been challenged in court, so check its status before you rely on it.'],
      callout: { k: 'know', t: 'The benefits a planner is allowed to count often decide whether a line gets built.' },
      focus: ['ferc', key('1000'), key('1920'), 'iso'], flows: ['f-order'],
    },
    {
      short: 'New resources', tag: 'CONCEPT', title: 'Batteries and small resources',
      body: ['Order 841 made the grid operators FERC oversees write rules that fit batteries, which both buy and sell. Before 2018 many market rules assumed a plant could only sell.',
        'Order 2222 lets rooftop solar, home batteries, electric cars and flexible loads join as one group. Progress is slow. PJM plans to open on February 1, 2028 and MISO on June 1, 2029.'],
      callout: { k: 'know', t: 'Order 745, from 2011, is the matching rule for customers who cut their use. It made markets pay them the full energy price when that saves everyone money.' },
      focus: ['ferc', key('841'), key('2222'), 'iso'], flows: ['f-order'], stats: { der: 'Feb 2028' },
    },
    {
      short: 'The queue', tag: 'PROBLEM', title: 'Fixing the line to connect',
      body: ['Far more plants ask to connect than ever get built. Under first come, first served, one project leaving could force everyone behind it to be studied again.',
        'Order 2023 has projects studied in groups called clusters. A developer must pay deposits, control the land, and pay a penalty for leaving late. Grid owners can be fined for late studies. A federal appeals court upheld the order in July 2026.'],
      callout: { k: 'key', t: 'When you value a project, ask which cluster it is in, what it has paid, and what share of upgrades it was assigned.' },
      focus: ['ferc', key('2023'), 'iso'], flows: ['f-order'], stats: { q: 'clusters' },
    },
    {
      short: '205 and 206', tag: 'METHOD', title: 'Two doors to a rate change',
      body: ['Under section 205 of the Federal Power Act, a utility or grid operator files a change to its own rates or rules. If FERC does nothing for 60 days, the change takes effect.',
        'Under section 206, someone complains about a rate already in force, or FERC opens the case itself. They must first show that the current rate is unfair. Only then can FERC replace it, so a 206 case is harder to win.'],
      callout: { k: 'key', t: 'The tariff is filed with FERC. Manuals explain it and change more easily. If the two disagree, the tariff wins.' },
      focus: ['ferc', 'iso'], flows: ['f-file', 'f-order'], stats: { days: '60 days' },
    },
    {
      short: 'Dockets', tag: 'METHOD', title: 'Reading a case number',
      body: ['On June 18, 2026 FERC used section 206 on all six grid operators it oversees. It said their rules for large loads such as data centres might be unfair, and told each to defend or change them, with replies due August 17.',
        'Those cases are EL26-67 to EL26-72. EL means a complaint or an inquiry, and 26 is the fiscal year. Type the number into FERC’s eLibrary to read every public filing for free.'],
      callout: { k: 'know', t: 'Read an order’s summary and its “Commission Determination” section. The rest mostly repeats each side’s case.' },
      focus: ['ferc', 'iso'], flows: ['f-order', 'f-file'],
    },
  ],
};

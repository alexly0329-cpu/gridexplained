# GRID / EXPLAINED — interactive guide to electricity

Step-through isometric lessons in a dashboard layout (top bar, stage + stepper on the left, step card + checklist on the right), painted in a forest / paper / acid-lime palette with DM Sans and IBM Plex Mono, inspired by gridohio100.netlify.app. No build step, no dependencies.

`archive/` holds the earlier single-page editorial version (hero, source index, comparison table). It is not loaded.

## Run

```bash
python3 -m http.server 8765   # any static server works (ES modules need http, not file://)
# open http://localhost:8765/#/solar/1
```

Keys: `←` `→` step · `Space` play / pause · `R` replay step · `⌘K` search. **Play** runs every step of a lesson in order (dwell time scales with the step's text; speed 0.5×–2×; Step, Previous and Reset buttons), the same pattern as the Protocol Explorer.

## Layout

| File | Job |
|---|---|
| `css/app.css` | Dashboard layout and palette tokens, light + dark |
| `css/scene.css` | Isometric scene, flows and animation styles (the interactive part) |
| `js/iso.js` | Isometric SVG toolkit: `box`, `cyl`, `dome`, `cooling`, `water`, `flow`, `label`, `card`; icon sprite |
| `js/main.js` | Shell, drawer menu, ⌘K search, hash router (`#/lesson/step`), stepper, stats, theme, label declutter |
| `js/lessons/*.js` | One file per lesson: `build(s)` draws the scene, `steps[]` drives it. Group 02 holds the nine source lessons, group 03 the four grid lessons (`balance`, `frequency`, `transmission`, `market`) |
| `js/lessons/{electricity,energy}.js` | Group 01, “Foundations”, written from the Renewable Energy Technology Fundamentals notes: circuits, Ohm's law, AC/DC, high-voltage lines; energy forms, efficiency, the six pathways, units |
| `js/lessons/{geothermal,bioenergy,csp}.js` | Added to group 02, “Sources”, from the same Technology Fundamentals notes |
| `js/lessons/{feasibility,siting,returns,lcoe,financing,build}.js` | Group 04, “Projects & finance”, written from the Renewable Energy Projects course notes. Money figures are computed in `fin.js`, not typed in |
| `js/lessons/{metrics,loadcurves,variable,storage,demand,models}.js` | Group 05, “Electricity systems”, written from the Renewable Power and Electricity Systems course notes |
| `js/lessons/{history,costs,enabling,der,spiral,zerocost}.js` | Group 06, “The energy transition”, written from the Renewable Energy Futures course notes; `access` and `efficiency` were added later. The spiral and cost-split numbers are computed from stated inputs |
| `js/lessons/{windeng,pveng,storagetech}.js` | Group 07, “Deep dives & sandbox”, from the Technology Fundamentals notes: wind physics and siting, PV cells and yield, storage families and costs |
| `js/lessons/{bvp,inverters,sandbox}.js` | Also group 07, “Deep dives & sandbox”. `sandbox.js` is an interactive one-day dispatch model (sliders, weather, presets); it sets `sandbox: true` and mounts its own controls instead of steps |
| `js/lessons/{wholesale,retailer,forwards,position,loadweather}.js` | Trader-track lessons mixed into groups 03, 04 and 05 (wholesale markets, retail supplier economics, forward curves and hedging, the position report, load and weather risk). Written from general market knowledge, not the course notes; figures are illustrative and computed in code |
| `js/lessons/{sqldrills,auctions,regulation,fundamentals}.js` | Group 08, “Trader desk”: Excel and SQL drills, auctions and credit, regulation and contracts, writing a market note |
| `js/lessons/{marketday,lmpmath,ftr,virtuals,options,ancillary,batterydesk,enforcement}.js` | Also group 08: the day-ahead timetable and generator offers, nodal prices worked by hand, FTRs, virtual bids, options, ancillary services, running a battery, and FERC penalty cases |
| `js/lessons/{capmarkets,ratemaking,fercorders,largeloads,west}.js` | Group 09, “Consultant desk”: capacity rules by region, how utility rates are set, FERC orders, large loads, and western markets |
| `js/lessons/cards.js`, `fin.js` | Chart-card builders (bars, lists, tables, and `code()` with `row()` for lined-up figures) and finance maths (NPV, IRR, annuities, loans) for the project lessons |
| `js/lessons/common.js` | Helpers for the grid lessons: houses, pylons, spinning rotors, smooth chart lines |

## Add a lesson

1. Copy a file in `js/lessons/`, change `id`, `title`, `stats`, `build`, `steps`.
2. Import it in `js/main.js` and add it to `SOURCES` or `GRID_LESSONS`.

Per step you can set: `focus` (ids kept in colour, labels shown), `flows` (animated flow ids), `stats`
(values accumulate), `vars` (CSS variables on the SVG, e.g. `--rotor` spin time), `callout`.
Items take `from` / `until` step indexes to appear/disappear. Painter's order is by `x+y` of the far
corner; pass `k` to override when two neighbours overlap wrongly.

## Next: intertwined concepts

The menu lists four upcoming topics under “Coming soon” (`SOON` in `js/main.js`). Ideas: duck curve & dispatch
order, frequency and inertia, transmission losses, capacity vs energy, a whole-grid scene mixing all six sources.

## Study notes

`js/lessons/deskbasics.js` holds three lessons I am working through for my own learning: `techmarket` (group 03), `techbook` (group 04) and `techdesk` (group 08).

## Trader and consultant labels

Set `track: 'trader'` or `track: 'consultant'` on a lesson to give it a TRADER or CONSULTANT badge in the menu and header and to include it in the menu's All / Core / Trader / Consultant filter (stored in `localStorage` as `grid-filter`).

## Menu, landing page and tab title

- The menu opens on **Core**; the reader can switch to **Trader**, **Consultant** or **All**. The choice is remembered (`grid-filter` in `localStorage`). Only one menu group is open at a time.
- The Next button follows the filter, so Core readers skip Trader and Consultant lessons.
- `LANDING` in `js/main.js` sets the lesson shown when the page opens without a `#/lesson` link (currently `wholesale`).
- The browser tab title is always “Grid Explained” (`TAB_TITLE`).
- Trader group 08 also holds `capacity`, `ohio`, `excel`, `cases` and `settlements` (ISO settlements, uplift, virtuals, offer rules, market data; written from the FERC Energy Primer, Dec 2023); `js/lessons/buckets.js` computes hours per power block for a month.

## Layout

- On desktop (861 px wide and up) every lesson except the sandbox fills the window height (`.layout.fit` in `css/app.css`): diagram 65% and step card 35%, stats on top of the diagram, legend and playback controls laid over its bottom, stepper under it with every step title under its number, step card and Knowledge Check on the right.
- At 860 px and below the page stacks into one column (phone layout). Below about 860 px the stepper shows numbers only.

## Sources for the trader and consultant lessons

Read in December 2026. Prices, dates and court cases change, so check a figure again before you quote it. Worked examples are made up and computed in the lesson files. The years of the older FERC orders, the local names for FTRs and the start of the gas day are general market knowledge and have no link here.

- **Capacity** (`capacity`, `techmarket`, `capmarkets`): [PJM 2029/30 auction report](https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf), [PJM ELCC class ratings](https://www.pjm.com/-/media/DotCom/planning/res-adeq/elcc/29-30-bra-elcc-class-ratings.pdf), [Utility Dive on the 2029/30 auction](https://www.utilitydive.com/news/pjm-auction-falls-16-gw-short-of-reliability-requirement-prices-hit-cap-ag/886687/), [MISO 2026/27 results](https://www.enelnorthamerica.com/insights/blogs/miso-2026-2027-capacity-auction-results), [SPP reserve margins](https://www.spp.org/news-list/spp-board-approves-new-planning-reserve-margins-to-protect-against-high-winter-summer-use/), [ISO-NE reforms](https://isonewswire.com/2026/03/31/ferc-accepts-iso-nes-1st-batch-of-capacity-market-reforms/), [NYISO auctions](https://www.cmegroup.com/education/articles-and-reports/introducing-the-nyiso-eletricity-capacity-market.html), [California resource adequacy](https://cpuc.ca.gov/-/media/cpuc-website/divisions/energy-division/documents/resource-adequacy-homepage/fact-sheet-on-ra-d2406004-on-track-1-of-ra-oir-r2310011.pdf), [ERCOT offer caps](https://www.yesenergy.com/ercot-rtcb-market-changes), [Winter Storm Elliott settlement](https://insidelines.pjm.com/ferc-approves-winter-storm-elliott-settlement-agreement/)
- **Market day** (`marketday`): [PJM Manual 11](https://www.pjm.com/-/media/DotCom/documents/manuals/m11.pdf)
- **Virtual trades** (`virtuals`): [uplift on up-to-congestion trades](https://www.jdsupra.com/legalnews/ferc-affirms-previous-order-requiring-77062/)
- **Ancillary services** (`ancillary`): [PJM regulation redesign](https://insidelines.pjm.com/regulation-redesign-enters-final-phase/), [PJM reserve proposal](https://www.pjm.com/-/media/DotCom/committees-groups/committees/mrc/2026/20260924/20260924-item-02a---1-pjm-rcstf-proposal-summary---presentation.pdf), [ERCOT real-time co-optimisation](https://www.ercot.com/news/release/12052025-ercot-goes-live) and [what changed](https://www.yesenergy.com/ercot-rtcb-market-changes), [Order 904 on reactive power](https://www.mayerbrown.com/en/insights/publications/2024/10/ferc-ends-reactive-power-compensation), [Modo Energy on ERCOT battery revenue](https://modoenergy.com/research/ercot-2025-august-revenue-stack-batteries-bess-energy-arbitrage-benchmark-june-nodal-spreads)
- **Battery desk** (`batterydesk`): [California ISO filing on storage offers](https://www.caiso.com/documents/aug27-2021-tariffamendment-energystoragedistributedenergyresource-phase4-er21-2779.pdf)
- **Penalties** (`enforcement`): [penalty cap](https://www.law.cornell.edu/cfr/text/18/385.1602) and its [2025 adjustment](https://www.federalregister.gov/documents/2025/01/14/2025-00516/civil-monetary-penalty-inflation-adjustments), [Enron’s Death Star](https://en.wikipedia.org/wiki/Death_Star_%28business%29), [Constellation order](https://www.ferc.gov/sites/default/files/enforcement/civil-penalties/actions/138FERC61168.pdf), [J.P. Morgan settlement](https://www.cbsnews.com/news/us-jpmorgan-owes-410m-for-energy-price-manipulation), [GreenHat order](https://www.ferc.gov/sites/default/files/2021-05/E-7.pdf), American Efficient: [FERC](https://ferc.gov/news-events/news/ferc-penalizes-money-nothing-energy-efficiency-fraud-american-efficient), [bankruptcy](https://indyweek.com/news/business/energy/american-efficient-bankruptcy-ferc/), [court ruling](https://www.steptoe.com/en/news-publications/district-court-rules-that-ferc-enforcement-proceedings-do-not-violate-the-constitutional-right-to-trial-by-jury.html)
- **Rates** (`ratemaking`): [allowed returns in 2026](https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/12/modest-decline-in-authorized-roes-for-us-electric-gas-utilities), Vogtle [cost](https://www.gpb.org/news/2023/05/25/georgia-nuclear-rebirth-arrives-7-years-late-17b-over-cost) and [rate decision](https://www.gpb.org/news/2023/12/19/regulators-approve-deal-pay-for-georgia-powers-new-nuclear-reactors)
- **FERC orders** (`fercorders`): [Order 2222 dates](https://jdsupra.com/legalnews/der-aggregations-in-rto-iso-markets-an-6757679), [Order 1920 court case](https://www.ferc.gov/enforcement-legal/legal/court-cases/appalachian-voices-et-al-v-ferc-24), [Order 2023 upheld](https://news.bloomberglaw.com/environment-and-energy/ferc-defeats-challenges-to-rule-aimed-at-easing-grid-backlog), [June 2026 order to PJM](https://www.pjm.com/-/media/DotCom/documents/ferc/orders/2026/20260618-el26-67-000.pdf) and a [summary of all six](https://www.foley.com/insights/publications/2026/06/ferc-issues-six-tailored-show-cause-orders-to-accelerate-large-load-interconnection/)
- **Large loads** (`largeloads`): [PJM 2027/28 auction report](https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2027-2028/2027-2028-bra-report.pdf), [market monitor’s estimate](https://www.utilitydive.com/news/data-centers-pjm-capacity-auction/808951/), AEP Ohio: [tariff](https://www.aepohio.com/company/about/rates/data-center-tariff), [commission notice](https://content.govdelivery.com/accounts/OHPUC/bulletins/3e8bb79), [signed contracts](https://newprojectmedia.com/policy-aep-ohio-touts-right-sized-load-as-data-center-pipeline-shrinks-further-under-new-tariff/), co-location orders of [June](https://www.ferc.gov/sites/default/files/2026-06/EL25-49-002_0.pdf) and [December 2026](https://www.ferc.gov/sites/default/files/2026-12/EL25-49-003.pdf), [FERC docket RM26-4](https://www.ferc.gov/rm26-4), the December 2026 law: [Morgan Lewis](https://www.morganlewis.com/pubs/2026/12/spurred-by-increasing-energy-demands-federal-permitting-reform-is-now-law), [Orrick](https://www.orrick.com/en/Insights/2026/12/The-President-Signs-Law-to-Speed-Transmission-Development)
- **Western markets** (`west`): [WECC on the interconnection](https://feature.wecc.org/soti2026/), [California ISO report, December 2026](https://www.caiso.com/documents/ceo-report-dec-2026.pdf), [EDAM launch](https://www.caiso.com/about/news/news-releases/edam-is-live-pacificorp-and-caiso-successfully-launch-new-market-may-1), [SPP in the West](https://www.tdworld.com/utility-business/news/55370299/southwest-power-pool-expands-service-territory-into-the-western-interconnection-of-the-nations-power-grid), [Markets+](https://www.spp.org/western-services/marketsplus/) and the [BPA letter](https://www.bpa.gov/-/media/Aep/projects/day-ahead-market/2026/bpa-proposed-decision-to-join-Markets-plus-letter-031626.pdf), laws in [California](https://calmatters.digitaldemocracy.org/bills/ca_202520260ab825), [Colorado](https://leg.colorado.gov/bills/sb21-072) and [Nevada](https://www.utilitydive.com/news/nevada-passes-clean-energy-bill-requiring-state-to-join-rto-accelerating/601106/)

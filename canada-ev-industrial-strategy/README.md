# Canada’s EV Transition

Green Industrial Strategy vs. Free-Trade Offshoring is a five-chapter SystemicNotes project by Joshua Adesida about household costs, trade rules, industrial capacity and working-class policy.

[Live project](https://joshuaadesida.github.io/systemicnotes/canada-ev-industrial-strategy/) · [SystemicNotes](https://joshuaadesida.github.io/systemicnotes/)

## Run or publish

On Node.js 22.12+ or 24:

```sh
npm ci
npm test
npm run dev
npm run build
```

The finished static project goes in `dist/`. Serve it over HTTP. The established SystemicNotes GitHub Pages site deploys from its main branch. Copy the contents of `dist/` into its `canada-ev-industrial-strategy/` folder. Vite builds relative URLs and HashRouter links work when shared or reloaded at the project’s subpath.

## Evidence and model

- `data/evidence.json` and `public/evidence.json` contain the same dated aggregates. Statistics Canada data include annual manufacturing union coverage (14-10-0132-01), monthly Canadian auto payroll and earnings (14-10-0220, views -01/-02), monthly Winnipeg regular self-service gasoline (18-10-0001-01), and quarterly Canada and Manitoba zero-emission new registrations (20-10-0025-01).
- The Global Affairs Canada Nov. 27, 2026, 15:00 ET utilization report provides the annual total and both windows. The parser reconciles each category and month against window totals and the annual cap. November is partial. Selected codes in the public display are grouped by the report’s descriptions, not used as country-of-brand or retail transaction identifiers.
- The quota projection compounds the published annual growth rate. Only the published Year 1, 2, and 5 reserve shares are displayed. The model rounds estimates to whole vehicles. It does not project utilization.
- The household calculator adapts the supplied vehicle-class, efficiency, maintenance and winter inputs. Its assumptions can be changed. Home electricity uses Manitoba Hydro’s published 9.970¢/kWh standard energy charge unless changed. Public electricity is illustrative. Enter electricity amounts including taxes or fees where applicable. The Winnipeg gasoline default is the trailing 12-month average ending October 2026, rounded to cents. Rebate switches are off at reset and scenario-based. The project distinguishes invoice cost from the later Manitoba payment. Full costs outside the model include financing, resale values, large repairs and real changes in prices.
- The policy scorecard is a set of proposals with measures and trade-offs. The statistical series do not estimate causal effects of the quota on jobs.

## Rebuild the aggregate snapshot

The downloader needs `curl` and Python 3.10 or newer. It uses public bulk CSVs and GAC’s published HTM report. Raw downloads can be large. The live tables are revised and a future refresh can differ from this release.

```sh
python3 research/update_data.py --download --as-of 2026-11-30
cp data/evidence.json public/evidence.json
```

Exact replication requires the same dated raw report and Statistics Canada release vintages. With those inputs in `raw/`, omit `--download`. The parser deliberately fails on a report it cannot reconcile. Review the linked policy notices, narrative dates and projections before publishing a refresh.

## Photography

The live project displays Joshua’s supplied wide crop of the Brampton Assembly Plant and a separate photograph of a red Dodge Challenger alongside his editorial. Both photographs are © 2016 Jordan Lenssen. See the [original photo essay](https://lenssenphoto.com/4561016358/fiat-chrysler-brampton-assembly-plant-photoshoot). The code archive omits the Lenssen photographs. To build a local copy with imagery, place authorized files at `public/brampton-assembly-2016.png` (cover) and `public/brampton-dodge-challenger-2016.jpg` (editorial), and update the descriptions and credits for any replacements.

The chapters also use two resized images licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). That license applies to the photographs and their resized copies. They are included in the code archive.

- [Nissan Leaf charging in Lévis](https://commons.wikimedia.org/wiki/File:Nissan_Leaf_Charging_(cropped).jpg) by Bouchecl.
- [Winnipeg Transit bus 296](https://commons.wikimedia.org/wiki/File:296_(FX3_Regent).jpg) by Winni134.

# The Missing Workforce

**A childcare benefit business case for a (hypothetical) Utah manufacturer, built from the National Database of Childcare Prices**

**🌐 Live dashboard:** https://jeremyhunt-dsml.github.io/wasatch-childcare-business-case/

Infant care eats about 16% of a typical family's income - more than double the 7% the federal government calls affordable - and that's in pretty much every county in America. This project turns that into a pitch the C-suite can actually say yes to: a data-backed business case for **Wasatch Wonder Works**, a made-up 2,000-person manufacturer on Utah's Wasatch Front that runs early-morning and evening shifts.

| | |
|---|---|
| **Audience** | The C-suite and HR leadership of Wasatch Wonder Works |
| **The question** | Should we pay for a childcare benefit for our shift workers, and if so, which one? |
| **The answer** | Yes: an extended-hours daycare partnership plus backup care. It runs **$98K a year** after the federal 45F tax credit and pays for itself if we keep **four skilled technicians**. |
| **The ask** | Approve the pilot budget, sign a daycare partner open 5 AM to 11 PM within 60 days, launch in Q1 2027, and compare retention after one year. |

![All twelve slides of the executive deck](images/deck_overview.png)

## The story in three mediums

Each medium has its own job and its own charts - no analysis shows up twice.

| Medium | Who it's for | File |
|---|---|---|
| **Executive slide deck** | The leadership meeting. Twelve slides with action titles and a "What This Tells Us" panel on every chart, ending on the ask and a pilot timeline. | [`WWW_Childcare_Business_Case.pdf`](deliverables/WWW_Childcare_Business_Case.pdf) ([.pptx](deliverables/WWW_Childcare_Business_Case.pptx)) |
| **Interactive dashboard** | HR and finance folks who want to check a particular county. Pick a state, county, and year; click the map or a ranking bar and everything rewrites itself for that county. | [`docs/index.html`](docs/index.html) (served live on GitHub Pages - link at the top) and a narrated walkthrough, [`WWW_Dashboard_Walkthrough.mp4`](deliverables/WWW_Dashboard_Walkthrough.mp4) |
| **One-page executive summary** | Anyone who misses the meeting. Three headline numbers, two charts, and the recommendation in 60 seconds. Prints cleanly in grayscale. | [`WWW_Executive_Summary.pdf`](deliverables/WWW_Executive_Summary.pdf) |

The write-up behind all of it - findings, assumptions, design decisions, ethics, and lessons learned - is in [`The_Missing_Workforce_Paper.pdf`](deliverables/The_Missing_Workforce_Paper.pdf).

<p align="center">
  <img src="images/deck_slide03_cost.png" width="49%" alt="Deck slide 3: infant care costs more than twice the 7% benchmark">
  <img src="images/deck_slide10_ask.png" width="49%" alt="Deck slide 10: the ask, $98K a year after the 45F credit">
</p>

<p align="center">
  <img src="images/dashboard_saltlake.png" width="62%" alt="Dashboard drilled into Salt Lake County, Utah">
  <img src="images/onepager.png" width="34%" alt="One-page executive summary">
</p>

<p align="center"><sub>🎬 <a href="deliverables/WWW_Dashboard_Walkthrough.mp4"><code>WWW_Dashboard_Walkthrough.mp4</code></a> is a two-minute captioned tour of the dashboard, narrated by me (yes, that's my actual voice).</sub></p>

## What the data says

- **Affordable childcare is basically a myth.** In 2018, 99.8% of the 2,360 counties with a reported price blew past the 7% benchmark. Only 4 came in at or under it.
- **It's not getting better.** From 2014 to 2018, prices outran incomes three years in a row, so families stayed stuck around 16%.
- **Moms of young kids work less.** About 72% of mothers with a child under 6 are in the labor force, versus 79% of moms whose kids are all school-age. The gap halved since 2008, but mostly because school-age moms dropped, not because young-kid moms rose.
- **The talent pool is real.** 95,930 Wasatch Front households have a child under six, two parents, and only Dad bringing home a paycheck. Utah's share of those households runs 1.7 times the national rate.
- **Cost doesn't predict who works.** The county-level correlation between cost burden and participation is about -0.04. That's why the pitch is about *keeping* the people already on the payroll, not recruiting new ones.

## Repo layout

```
.
├── notebooks/
│   ├── 01_childcare_analysis.ipynb   # the findings: cost burden, participation gap, trends, data coverage
│   └── 02_chart_build.ipynb          # every deck and one-pager chart, the cost model, and the dashboard extract
├── src/
│   ├── build_deck.js                 # 12-slide deck (pptxgenjs)
│   ├── build_onepager.py             # one-page summary PDF (reportlab)
│   ├── build_dashboard.py            # packs data, county shapes, and plotly.js into one self-contained HTML page
│   ├── dashboard_template.html       # the dashboard's layout, styling, and interactivity
│   ├── record_walkthrough.js         # records the captioned dashboard walkthrough (Playwright + ffmpeg)
│   └── vendor/apply_theme.js         # writes the deck's theme colors (Apache-2.0)
├── data/                             # the dataset goes here (not committed, see data/README.md)
├── deliverables/                     # the finished deck, video, one-pager, and paper
├── docs/index.html                   # the finished dashboard, served by GitHub Pages
├── images/                           # previews for this README
└── outputs/                          # everything the pipeline generates (not committed)
```

## Run it yourself

You'll need Python 3.11+, Node.js 20+, and (only for the video) ffmpeg.

```bash
pip install -r requirements.txt
npm install
npx playwright install chromium      # only needed for the walkthrough video
```

1. **Get the data.** Download the National Database of Childcare Prices into `data/` - see [`data/README.md`](data/README.md).
2. **Run the notebooks in order** from the `notebooks/` folder. The first takes about a minute just to read the 35 MB spreadsheet.
   ```bash
   cd notebooks
   jupyter nbconvert --to notebook --execute --inplace 01_childcare_analysis.ipynb
   jupyter nbconvert --to notebook --execute --inplace 02_chart_build.ipynb
   cd ..
   ```
3. **Build the mediums.** Each script writes into `outputs/`.
   ```bash
   node src/build_deck.js               # outputs/WWW_Childcare_Business_Case.pptx
   python src/build_onepager.py         # outputs/WWW_Executive_Summary.pdf
   python src/build_dashboard.py        # outputs/WWW_Childcare_Cost_Explorer.html (downloads county shapes the first time)
   node src/record_walkthrough.js       # outputs/WWW_Dashboard_Walkthrough_silent.mp4 (about 2 minutes)
   ```

The script records a silent, captioned walkthrough. The narrated version in `deliverables/` has a voiceover laid on top.

Fonts: everything is set in Calibri. On Linux, the metric-compatible Carlito font (`fonts-crosextra-carlito`) stands in for it.

## Data and caveats

- **Childcare prices, incomes, and labor force figures:** [National Database of Childcare Prices](https://www.dol.gov/agencies/wb/topics/featured-childcare), U.S. Department of Labor, Women's Bureau - 34,567 county-year rows and 227 columns covering 3,144 counties, 2008-2018.
- **County boundaries (dashboard map only):** U.S. Census Bureau 2010 county boundaries as GeoJSON, via [plotly/datasets](https://github.com/plotly/datasets).
- **Benchmarks:** the HHS 7% affordability benchmark; SHRM's estimate that replacing an employee costs 50% to 200% of salary; the 2026 rules for the Section 45F employer childcare credit (40%, $500,000 cap) and the $7,500 dependent-care FSA limit.

A few things worth knowing before you quote any of this:

- **Wasatch Wonder Works is made up.** Its headcount, salaries, and pilot costs are hypothetical and labeled that way everywhere.
- **The prices stop in 2018**, but the tax rules are 2026's, so today's real price tag is likely higher.
- **Plenty of prices are estimates.** Only 22% of the 2018 county prices needed no adjustment. Utah reports just two prices for all 29 counties (urban and rural), and nine states plus DC reported no 2018 prices at all (CO, DC, FL, GA, IA, IN, LA, MT, NM, NV), so "national" medians really mean reporting states. The dashboard flags estimated prices with a banner and hatched bars.
- **Correlation isn't the pitch.** Nothing here claims cheaper childcare pulls people into the workforce. The data doesn't show that, so the business case is built on retention instead.

## Design notes

- One palette across all three mediums: navy carries the story, orange marks the highlights, gray stays in the background. It passed a colorblindness check, and the one-pager survives a grayscale printer.
- Every slide has an action title, so a skimmer gets the whole story from the headlines alone.
- Chart types follow the finding: a histogram for nearly every county clearing the 7% line, a waffle chart to make "150 employees" visible, and a dumbbell for center versus home-based prices.

## Built with

Python (pandas, NumPy, matplotlib, reportlab, plotly.js), Node.js (pptxgenjs, Playwright), and ffmpeg.

`src/vendor/apply_theme.js` is included under the Apache License 2.0 (see [`src/vendor/LICENSE-apply_theme.txt`](src/vendor/LICENSE-apply_theme.txt)). Everything else is MIT - see [`LICENSE`](LICENSE).

## 🔗 Related

- Want the shorter visualization projects? They live in the [Data Storytelling Gallery](https://github.com/JeremyHunt-DSML/data-storytelling-gallery).

---

*Part of my MS in Data Science & AI coursework. Built end-to-end by me, with an AI assistant riding shotgun.*

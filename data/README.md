# Data

The dataset isn't committed here (it's 35 MB and publicly available). To run the notebooks, put it in this folder:

| File | Where to get it | Used by |
|---|---|---|
| `nationaldatabaseofchildcareprices.xlsx` | The [National Database of Childcare Prices](https://www.dol.gov/agencies/wb/topics/featured-childcare) page from the U.S. Department of Labor, Women's Bureau. Download the full database (Excel), and rename it to this name if needed. | Both notebooks |
| `geojson-counties-fips.json` | Downloaded automatically by `src/build_dashboard.py` the first time it runs, from [plotly/datasets](https://github.com/plotly/datasets/blob/master/geojson-counties-fips.json) (U.S. Census Bureau 2010 county boundaries). | The dashboard map |

The Women's Bureau also publishes a technical guide that explains how missing prices were estimated. The dashboard's data-quality labels decode the imputation codes it describes.

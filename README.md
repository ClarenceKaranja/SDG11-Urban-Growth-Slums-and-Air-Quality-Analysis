# SDG 11: Who gets to breathe clean air?

An interactive dashboard on fine dust in the air, the growth of towns, and slums. Part of a series with one project for each Sustainable Development Goal.

**Finding.** Very few people. Only 14 of 200 countries and territories met the World Health Organization's guideline for fine dust in 2023. The average person breathed 6.6 times the guideline level.

![Two charts. Left: fine dust in the air since 1990 in South Asia, Sub-Saharan Africa and Kenya, all far above the guideline. Right: people living in towns in Sub-Saharan Africa since 1990, rising steeply.](results/air_and_towns.png)

## Open the dashboard

Download the project and open `dashboard/index.html` in a browser. It needs no server and no internet connection. You can:

- guess how many countries have clean air, then check
- compare fine dust in two places
- see where the air has become cleaner
- follow the growth of towns
- compare slums within a region

## Problem

SDG 11 asks for cities that are safe and healthy as they grow. This project looks at the air people breathe, how fast towns are growing and how many people live in slums.

## Key findings

- Only 14 of 200 countries and territories met the guideline of 5 micrograms per cubic metre in 2023. They are home to about 7 million people, fewer than 1 in every 1,000. In 34, the level was more than 35.
- The average person in the world breathed 32.9 micrograms per cubic metre in 2023. In Sub-Saharan Africa it was 35.4, and in Kenya 20.3.
- Fine dust fell in 164 of 200 places between 2000 and 2023. In Kenya it rose from 19.0 to 20.3.
- People in Sub-Saharan Africa's towns rose from 222 million in 2000 to 590 million in 2025.
- An estimated 53.7% of people in those towns lived in slums in 2022.

## Data and ethics

| Series | Code | Original source |
|---|---|---|
| Fine dust (PM2.5) exposure, micrograms per cubic metre | `EN.ATM.PM25.MC.M3` | Institute for Health Metrics and Evaluation |
| Urban population, % of total | `SP.URB.TOTL.IN.ZS` | United Nations Population Division |
| Total population | `SP.POP.TOTL` | United Nations and national statistics |
| People living in slums, % of urban population | `EN.POP.SLUM.UR.ZS` | UN-Habitat |

Licence: CC BY 4.0, as stated in the World Bank's record for each series. Download date, web address and checksum for each file are in [`data/sources.json`](data/sources.json).

The data are national and regional figures, with no personal information. Limits to keep in mind:

- Air figures are modelled from satellites, ground stations and other data. Many African countries have few ground stations, so their figures are less certain.
- Some fine dust is natural, such as desert dust. A high figure is not always caused by traffic or industry.
- The air figures cover whole countries, not single cities.
- Countries define towns and cities in different ways.
- Slum figures jump sharply between years in some countries, which suggests a change in method. This page shows only 2022 and draws no trend.
- There is no forecast here.

## Methods

1. **Guideline.** A place meets it when its yearly average is 5 micrograms per cubic metre or less.
2. **Change.** Each place's level in 2023 compared with 2000.
3. **People in towns.** Total population multiplied by the urban share.
4. **Slums.** Only 2022 is shown, because the series has large breaks.
5. **No forecast.** Air figures are already modelled, and the slum series is not consistent over time.

## Reproduce it

Python 3.13.

```
pip install -r requirements.txt
python src/build.py
python src/check.py
```

`build.py` rebuilds every table and the dashboard data from the files in `data/raw`. `check.py` recalculates the published figures with separate code and confirms they match. To refresh the data, run `python src/download_data.py` first; newer files will change the results. [`notebooks/main.ipynb`](notebooks/main.ipynb) walks through the analysis.

## Future improvements

- Add city-level air data where stations are open to the public.
- Add access to public transport when coverage improves.

Author: Clarence Karanja

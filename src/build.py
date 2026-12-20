"""Turn the raw World Bank files into the results tables and the dashboard data.

Run from anywhere:  python src/build.py
"""
import pandas as pd

import worldbank as wb

AIR, URBAN, PEOPLE, SLUMS = "EN.ATM.PM25.MC.M3", "SP.URB.TOTL.IN.ZS", "SP.POP.TOTL", "EN.POP.SLUM.UR.ZS"
FIRST, YEAR, LAST, SLUM_YEAR = 2000, 2023, 2025, 2022
GUIDELINE = 5              # World Health Organization, 2021: yearly average PM2.5


def air_change(air, people):
    """Fine dust in both years, one row per place."""
    table = pd.DataFrame({"country": people["name"], "region": people["region"], "then": air[FIRST], "now": air[YEAR]})
    return table.reindex(people.index).dropna()


def town_people(share, population):
    """People in towns, in millions."""
    return share * population / 100 / 1e6


def main():
    """Build everything."""
    air, slums = wb.load(AIR), wb.load(SLUMS)
    towns = town_people(wb.load(URBAN), wb.load(PEOPLE)).loc[:, 1990:]
    people = wb.countries(AIR)
    table = air_change(air, people)
    africa = table[table["region"] == "SSF"]
    homes = slums[SLUM_YEAR].reindex(people.index).dropna()
    head = {
        "first": FIRST, "year": YEAR, "last": LAST, "places": len(table), "clean": int((table["now"] <= GUIDELINE).sum()), "dirty": int((table["now"] > 35).sum()),
        "clean_people": round(wb.load(PEOPLE).loc[table.index[table["now"] <= GUIDELINE], YEAR].sum() / 1e6),
        "fell": int((table["now"] < table["then"]).sum()), "africa_places": len(africa), "africa_fell": int((africa["now"] < africa["then"]).sum()),
        "world": round(air.loc["WLD", YEAR], 1), "times": round(air.loc["WLD", YEAR] / GUIDELINE, 1), "africa": round(air.loc["SSF", YEAR], 1),
        "kenya": round(air.loc["KEN", YEAR], 1), "kenya_then": round(air.loc["KEN", FIRST], 1),
        "urban_then": round(towns.loc["SSF", FIRST]), "urban": round(towns.loc["SSF", LAST]),
        "slum_year": SLUM_YEAR, "slum_africa": round(slums.loc["SSF", SLUM_YEAR], 1), "slum_kenya": round(slums.loc["KEN", SLUM_YEAR], 1),
    }
    wb.write_table("air_change", table.round(1).rename_axis("code").reset_index())
    wb.write_table("slums", pd.DataFrame({"country": people["name"], "share": homes.round(1)}).dropna().rename_axis("code").reset_index())
    wb.publish(11, head, {"air": air, "towns": towns}, people, digits=2, slums={c: round(float(v), 1) for c, v in homes.items()})
    return table


if __name__ == "__main__":
    main()

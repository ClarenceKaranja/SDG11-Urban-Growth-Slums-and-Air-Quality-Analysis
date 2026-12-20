"""Check the published figures against the raw files, without using build.py.

Run:  python src/check.py
"""
import sys

from checklib import claims, expect, finish, headline, opening, points_match, read


def main():
    """Run every check."""
    head, data = opening()
    air, share, people, slums = (read(c) for c in ("EN.ATM.PM25.MC.M3", "SP.URB.TOTL.IN.ZS", "SP.POP.TOTL", "EN.POP.SLUM.UR.ZS"))
    towns = {c: {y: v * people[c][y] / 1e8 for y, v in line.items() if y >= 1990 and y in people.get(c, {})} for c, line in share.items()}
    points_match(data, {"air": (air, 1), "towns": (towns, 1)}, digits=2)
    both = [c for c in data["countries"] if {2000, 2023} <= set(air.get(c, {}))]
    now = {c: air[c][2023] for c in both}
    africa = [c for c in both if data["countries"][c]["region"] == "SSF"]
    fell = {c for c in both if now[c] < air[c][2000]}
    homes = {c: slums[c][2022] for c in data["countries"] if 2022 in slums.get(c, {})}
    expect(set(homes) == set(data["slums"]) and all(abs(data["slums"][c] - v) < 0.0501 and 0 <= v <= 100 for c, v in homes.items()), "slum figures match the raw file")
    clean = sum(people[c][2023] for c, v in now.items() if v <= 5)
    expect(clean < people["WLD"][2023] / 1000, "fewer than 1 in 1,000 people live where the guideline is met")
    headline(head, {
        "first": 2000, "year": max(air["WLD"]), "last": max(towns["SSF"]), "places": len(both), "clean": sum(v <= 5 for v in now.values()), "dirty": sum(v > 35 for v in now.values()), "clean_people": clean / 1e6,
        "fell": len(fell), "africa_places": len(africa), "africa_fell": len(fell & set(africa)), "world": air["WLD"][2023], "times": air["WLD"][2023] / 5, "africa": air["SSF"][2023],
        "kenya": air["KEN"][2023], "kenya_then": air["KEN"][2000], "urban_then": towns["SSF"][2000], "urban": towns["SSF"][2025],
        "slum_year": max(slums["SSF"]), "slum_africa": slums["SSF"][2022], "slum_kenya": slums["KEN"][2022],
    }, dict.fromkeys(("urban_then", "urban", "clean_people"), 0.5001))
    claims(f"Only {head['clean']} of {head['places']} countries and territories met the World Health Organization's guideline for fine dust in 2023. The average person breathed {head['times']} times the guideline level.")
    return finish()


if __name__ == "__main__":
    sys.exit(main())

/* SDG 11 dashboard. Every figure shown comes from data.js, which src/build.py writes. */
(function () {
  "use strict";
  const { el, lineChart, scatter, bars, countryList, placeList, at, guess, dates } = window.SDGKit;
  const D = window.SDG_DATA, H = D.head;
  const $ = (id) => document.getElementById(id);
  const dust = (v) => v.toFixed(1), get = (id) => D.regions[id] || D.countries[id];

  guess({ shape: "M8 2a6 6 0 1 1 0 12a6 6 0 0 1 0-12Z", size: [16, 16], columns: 20, truth: H.clean, near: 5,
    reveal: [`It is ${H.clean} of ${H.places}.`, `Together they are home to about ${H.clean_people} million people, fewer than 1 in every 1,000. In ${H.dirty} places, the level was more than seven times the guideline.`] });

  /* Fine dust in two places */
  const first = $("first"), second = $("second");
  for (const s of [first, second]) placeList(s, D, (id, p) => (p.s.air || []).length);
  let air;
  function drawAir() {
    const ids = [...new Set([first.value, second.value])], series = ids.map((id, i) => ({ name: get(id).name, colour: i ? "var(--c2)" : "var(--c1)", values: get(id).s.air }));
    $("says").replaceChildren(...ids.map((id) => { const v = at(get(id).s.air, H.year);
      return el("span", {}, el("b", {}, get(id).name), `: ${dust(v)} micrograms in ${H.year}, ${v <= 5 ? "within the guideline" : `${(v / 5).toFixed(1)} times the guideline`}.`); }));
    const view = { series, format: dust, from: 1990, to: H.year, rest: H.year, max: Math.max(20, ...series.flatMap((s) => s.values.map((v) => v[1]))), target: [5, "Guideline"], height: 320,
      label: `Fine dust in the air since 1990: ${series.map((s) => s.name).join(" and ")}.` };
    if (air) air.update(view); else air = lineChart($("air"), view);
  }
  first.value = "KEN"; second.value = "SAS";
  first.addEventListener("change", drawAir); second.addEventListener("change", drawAir); drawAir();

  /* Then against now */
  const dots = Object.entries(D.countries).map(([id, c]) => ({ id, name: c.name, x: at(c.s.air, H.first), y: at(c.s.air, H.year), colour: c.region === "SSF" ? "var(--c2)" : "var(--c1)" })).filter((p) => p.x !== null && p.y !== null);
  const country = $("country"), names = Object.fromEntries(Object.entries(D.regions).map(([k, r]) => [k, r.name]));
  countryList(country, D.countries, names, (id) => dots.some((p) => p.id === id));
  const low = Math.min(...dots.flatMap((p) => [p.x, p.y])) * 0.85, high = Math.max(...dots.flatMap((p) => [p.x, p.y])) * 1.15;
  const plot = scatter($("scatter"), { points: dots, chosen: "KEN", log: true, x: [low, high], y: [low, high], xTicks: [2, 5, 10, 20, 50, 100], yTicks: [2, 5, 10, 20, 50, 100], line: [[low, low], [high, high]],
    xName: `Fine dust in ${H.first} (up: in ${H.year})`, key: [["Sub-Saharan Africa", "var(--c2)"], ["Other places", "var(--c1)"]],
    describe: (p) => `${dust(p.x)} micrograms in ${H.first} and ${dust(p.y)} in ${H.year}.`,
    columns: [["Country", (p) => p.name], [String(H.first), (p) => dust(p.x)], [String(H.year), (p) => dust(p.y)]],
    label: `Fine dust by country, ${H.first} against ${H.year}. Both scales grow by multiples.`, onPick: (id) => { country.value = id; plot.update({ chosen: id }); } });
  country.value = "KEN"; country.addEventListener("change", () => plot.update({ chosen: country.value }));

  /* People in towns */
  const place = $("place"), count = (v) => (v >= 1 ? `${v.toFixed(1)} million` : `${Math.round(v * 1000).toLocaleString("en-GB")} thousand`);
  placeList(place, D, (id, p) => (p.s.towns || []).length);
  let towns;
  function drawTowns() {
    const p = get(place.value), max = Math.max(...p.s.towns.map((v) => v[1])), small = max < 2;
    const view = { series: [{ name: "People in towns", colour: "var(--c3)", values: p.s.towns }], format: count, tick: (t) => (t === 0 ? "0" : small ? `${+(t * 1000).toFixed(1)}k` : `${t}m`), from: 1990, to: H.last, max: Math.max(max, 0.001), height: 280, label: `${p.name}: people living in towns and cities since 1990.` };
    if (towns) towns.update(view); else towns = lineChart($("towns"), view);
  }
  place.value = "SSF"; place.addEventListener("change", drawTowns); drawTowns();

  /* Slums */
  const region = $("region");
  for (const r of ["SSF", "MEA", "SAS", "EAS", "LCN", "ECS", "NAC"]) if (Object.keys(D.slums).some((id) => D.countries[id].region === r)) region.append(el("option", { value: r }, names[r]));
  const slums = () => bars($("slums"), { max: 100, rows: Object.entries(D.slums).filter(([id]) => D.countries[id].region === region.value).sort((a, b) => b[1] - a[1])
    .map(([id, v]) => ({ name: D.countries[id].name, strong: id === "KEN", values: [{ value: v, text: v.toFixed(1), colour: "var(--c4)" }] })) });
  region.addEventListener("change", slums); slums();

  $("dates").textContent = dates(D.sources);
})();

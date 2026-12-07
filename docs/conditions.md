# Conditions in squares

The view `/conditions/` divides the Baltic into 200 squares and rates each for the conditions seagrass (*Zostera marina*) needs. A click on a square shows its conditions as bars: the higher the bar, the better the conditions.

## Data and rules

- **Data:** the HELCOM / Protect Baltic predictors at 250 m (metadata `d1830d19-ddd7-42c5-a9e7-335a2a7df4d8`): depth, mean Secchi depth, mean bottom salinity and the predicted substrate classes (sand, soft sediment, coarse sediment, hard seabed). These are the data of the Baltic potential map.
- **Conditions:** the HUB fact sheet for seagrass on sand (AA.J1B7), as in `baltic_model.py`:
  1. seabed 1–8 m deep;
  2. light at the bottom: depth no more than 2.5 × the mean Secchi depth;
  3. mean bottom salinity above 6 PSU;
  4. soft seabed: the dominant predicted substrate is sand, soft or coarse sediment, not hard.
- **Squares:** 55 × 55 km in ETRS89-LAEA (EPSG:3035). The script tries sizes from 40 to 150 km in 5 km steps; for the three whose grids come closest to the target (200), it also shifts the grid east and south in 5 km steps and keeps the size and shift that give the target, the smallest shift first. The published grid: 55 km, shifted 35 km east, exactly 200 squares (`square_km` and `shift_km` in the file). A square is kept when at least 5% of it is sea and most of that sea lies in the HELCOM area: the Skagerrak and the Oslofjord drop out, as on the rest of the map. A square takes the name of the HELCOM sub-basin holding most of its water.

## Per square

| Field | Meaning |
| :--- | :--- |
| `water_km2` | sea in the square |
| `shallow_km2` | seabed at 1–8 m |
| `all_km2` | seabed at 1–8 m with all four conditions |
| `depth_pct` | `shallow_km2` as a share of the square's sea |
| `light_pct`, `salinity_pct`, `substrate_pct` | shares of the seabed at 1–8 m with light, with salinity above 6 PSU, with soft seabed |
| `all_pct` | share of the seabed at 1–8 m with all four conditions |

The shares are `null` where a square has no seabed at 1–8 m.

On the map a square is coloured by `all_km2`: under 10, 10–50, 50–150, 150–300, and 300 km² or more (the limits suit a square of about 3,000 km²; they spread the squares with such seabed evenly over the classes), in one green (light to dark on the light map, dim to bright on the dark one; each ramp checked as an ordered scale against its sea). A square with seabed at 1–8 m but none of it meeting all four conditions is grey; a square with no seabed at 1–8 m is only outlined. The bars in the dock are the five shares.

## Result (December 2026)

200 squares: 38 have no seabed at 1–8 m; 57 have some, but none of it meets all four conditions; of the 105 with seabed that does, 23 have under 10 km², 24 have 10–50 km², 27 have 50–150 km², 18 have 150–300 km² and 13 have 300 km² or more (the most: 820 km²). Of the 57 grey squares, 56 fail on salinity alone: the Gulf of Bothnia, most of the Gulf of Finland and the Gulf of Riga are too fresh.

Check: the squares add up to 13,198 km² of seabed with all four conditions; the potential map's sub-basins add up to 13,236 km² under the same rules. The difference (0.3%) comes from the squares left out at the edge of the HELCOM area and the counting of 250 m cells by 5 km block.

An earlier version had 102 squares of 80 km (classes under 25, 25–100, 100–300, 300–600, 600 km² and more).

## Limits

The squares sum up the potential map, so they share its limits: they show conditions, not meadows; wave exposure, ice scour, pressures and colonisation history are left out; Secchi depth and salinity are long-term means and the substrate is a prediction; a 250 m grid misses narrow coastal strips. The bars are shares, so a square with only a little shallow seabed can have tall bars; its colour, the area in km², says how much seabed that is. A 55 km square mixes different coasts.

## Reproduce

```bash
cd tools/pipeline && npm install
node conditions_grid.mjs        # 200 squares; another target: node conditions_grid.mjs 100
```

The predictors are downloaded once to `data/raw/helcom_pred/` (git-ignored) through HELCOM's MADS download tool. Output: `src/assets/data/conditions/grid.geojson`.

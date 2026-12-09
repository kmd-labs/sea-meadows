# Evidence review (2026-12-09)

A claim-by-claim check of the public site, done for the credibility upgrade that added the "Data & methods" page
(`/methods/`, `src/app/features/methods/`, texts in `src/app/core/i18n/methods.*.ts`). References were checked against
Crossref, the publishers' pages and the full texts where they could be reached. This file lists what was verified,
what was corrected, and what still needs the project owner or scientific partners.

Status: **verified** = the cited source says it; **corrected** = the site was changed to match the source;
**qualified** = kept, with its evidence status stated; **source required** = no reliable source yet.

## Corrected on the site

| Claim (where) | Problem found | Now |
| --- | --- | --- |
| Puck Bay meadows "16 km² (1987) → 48 km² (2009)", "grew back on their own once the water became cleaner" (story: loss, recovery; figure) | Attributed to Węsławski et al. 2013, which contains neither figure and maps only ~3.2 km² of eelgrass beds (Table 5). 48 km² is a personal communication in Boström et al. 2014; 16 km² is cited by Jankowska 2017 from Kruk-Dowgiałło 1991, whose text does not give it. Janowski et al. 2025 finds 84–99% of the 1957 cover lost. The causal link to cleaner water was not tested by any source. | Both figures labelled second-hand and uncertain, the conflicting estimates given, no causal claim. The recovery fact is now van Katwijk's 37% trial survival; the loss fact is Janowski et al.'s 84–99%. |
| Inner Puck Bay "103 km²" | The paper gives 104.8 km². | "about 105 km²". |
| Seagrass covers "0.1–0.2%" of the ocean floor, buries ~10% of carbon (story, figure) | Fourqurean et al. 2012 say "<0.2%" of the ocean area; the 10% is quoted from Duarte et al. 2005. | "less than 0.2%", the 10% attributed. |
| "close to 30%" lost since 1879 | Waycott et al. 2009 give 29%. | 29%. |
| Danish depth limits "today 4.3–5.4 m" | Boström et al. 2014: 1989–2010. | 1989–2010. |
| Swedish west coast: "each hectare of lost meadow released 60 t C and 6.6 t N" | Moksnes et al. 2021: 60.2 t C and 6.63 t N per ha, a one-off loss from eroded sediment after historical losses, not a rate. | Stated as an estimate and as a one-off loss. |
| Chlorophyll in good status "only in the Kattegat and Kiel Bay" | True for the open sea only (HELCOM chlorophyll-a indicator 2023); some coastal units are in good status. | "in the open sea". |
| "In Danish trials up to 99.9% of the seeds were lost" | The only Danish source is a quote in an SDU press release naming no study. Peer-reviewed support is Dutch (Govers et al. 2022). | "in seeding trials", Govers et al. 2022 cited. |
| Horsens Fjord "about 70 times denser" | SDU news: 70 times as many shoots (14,400 → ~1,005,000) in two years; area 768 → 1,282 m². The news item calls the area gain "about 30%", which its own figures make ~67%. | Shoots and area given, the source named as a press release. |
| Vejle Fjord "3.4 ha" | 3.43 ha. | 3.43 ha. |
| Helsinki planting "first results cautiously positive" | The city's news gives no counts, area or survival; shoots grew and spread in the shallowest plots about a year after planting. | Stated as short-term, unquantified. |
| van Katwijk et al. 2016 "about 37% survived" | 37% is the estimated survival of trials, not of planting units. | "an estimated 37% of trials survived". |
| AA.J1B7 "Near Threatened (NT)" | HELCOM Red List II (2025, BSEP 206) moved it to Vulnerable. | "NT (2013), VU (2025)". |
| Photic zone "2.5 × Secchi, as the HUB fact sheet advises" | Correct for the HUB sheet "AA", but the HUB technical report (BSEP 139) uses × 2 for the 1% light level. | Both stated. |
| Cole & Moksnes 2016 "used 12.3 kg N/ha/yr for Swedish west-coast meadows" | It is net accumulation measured in one restored bed. | Stated so. |
| Kindeberg et al. 2018 "N:C and P:C 109 and 17 g per 1013 g C" | The paper gives mean stocks; the ratio is this site's derivation, and medians are lower. | Stated as derived. |
| Race For The Baltic "cut phosphorus inputs by 500 t a year by 2030" | The organisation says "reduce 500 tonnes phosphorus per year by 2030" (inflow reduction). | "reduce phosphorus inflow by 500 t a year by 2030", referenced. |
| Olsen et al. 2016 "the first marine flowering plant genome" | The paper hedges: "to our knowledge". | Hedge kept. |
| "Clean water means more meadow"; "how much more seabed clean water would give to meadows" | A model scenario of light conditions, not of meadows. | "Clearer water: more seabed with enough light (a scenario)". |
| CO₂, N and P "these meadows can lock away" (Meadows in numbers, key numbers) | Detected vegetation is not identified to species; eelgrass burial rates from other places are applied to it. | Labelled an illustrative estimate, not a measurement, wherever shown. |
| "Seagrass today (HOLAS 3)", "northernmost meadow", "old squares with seagrass today" | HOLAS 3 squares are records of 2000–2021 generalised to 5 km; the Rauma point is a record. | "records 2000–2021", "record", "also in HOLAS 3". |
| "What meadows lack most is light" | A single-cause framing. | "one of the main pressures", other factors named. |
| Methods text pointing to the removed map layer "Light at HELCOM water clarity" | The layer no longer exists. | Removed. |

## Added after the review

- **Story card "Europe" (2026-12-09).** 20 km squares with records of seagrass beds in EMODnet Seabed Habitats'
  Seagrass cover (EOV) 2025, from its WMS (`tools/pipeline/europe_seagrass.mjs`): points limited to status "Present",
  polygons all used. Labelled as compiled records of any seagrass species with data gaps, not as an inventory. The
  count on the card (1,915 squares) is typed in the dictionaries; update it if the step is rerun.
- **Sentinel-2 wording (2026-12-09).** The yearly analyses are named detections of underwater vegetation everywhere
  ("vegetation occurrence", "underwater vegetation detected by Sentinel-2"), never of seagrass or meadows.

## Still needs the project owner or scientific partners

1. **Burial ranges (`src/app/core/budget/budget.ts`).** The low and high carbon rates (west 0.056–0.539, east
   0.0065–0.107 t C/ha/yr) are scaled with Röhr et al. 2016's regional totals at 0.32 and 4.20 mm/yr. The review found
   those totals inconsistent with the paper's own per-hectare values. A linear scaling of the per-hectare rate with
   sediment accumulation would give about 0.055–0.73 (Denmark) and 0.008–0.105 (Finland). Decide which to use; until
   then the site states that the ranges are its own scaling.
2. **Burial estimates applied to unidentified vegetation.** The Sentinel-2 class is "submerged vegetation". Multiplying
   it by eelgrass burial rates is an assumption. Consider showing these figures only for frames where the vegetation is
   known to be eelgrass-dominated, or dropping the detected-area estimate.
3. **Puck Bay meadow area.** No primary, documented survey supports 16 km² (1987) or 48 km² (2009). The recovery
   figure (`intro-figure.component.ts`, `recovery`) still draws those bars, now captioned as second-hand and uncertain.
   A partner (IO PAN, University of Gdańsk, MARE) should supply a primary source or the figure should be removed.
4. **Duarte 1991, ~11% light.** Checked only through a secondary source (Krause-Jensen et al., DCE 2018).
5. **Kanstinger et al. 2018.** Only the abstract could be checked.
6. **Boström et al. 2014, northernmost record at Rauma (5.6 PSU) and 48 km² in Puck Lagoon.** Both are personal
   communications in the paper, not survey publications.
7. **Story map: surface salinity layer.** The HELCOM background layer's period and metadata record are not documented
   on the site ("not documented" on the methods page).
8. **Story map: chlorophyll status.** Transcribed by hand from the HELCOM indicator; no data file.
9. **Restoration projects (story, "Who brings meadows back").** For GEOMAR ZOBLUC, ZORRO, Tartu, University of Gdańsk
   and MARE, Skärgårdsstiftelsen and the ZOSTERA project, the monitoring period, baseline, sample size, controls and
   outcomes are not documented on the site. The University of Gdańsk and MARE pilot (2025) is the project closest to
   the intended audience: its partners can supply the monitoring design and results.
10. **Statements not checked in this review** (kept, not newly introduced): the Læsø roofs and other uses of eelgrass
    (popular sources), protection law notes (§ 30 BNatSchG, Finnish Nature Conservation Act 2023, Swedish biotope
    protection), the pipefish and Fucus radicans curiosities, the snorkel trails, the salinity values per sub-basin in
    the story (computed from HELCOM data by `tools/pipeline`), and "a seagrass disease destroyed a large part of
    Danish meadows in the 1930s" (source required: no reference given; commonly attributed to wasting disease).
11. **Registry fields in English on the Polish site.** Publisher, resolution and some metadata strings in
    `src/app/core/registry/datasets.ts` are quoted from the providers in English and show untranslated in Polish.

## Not to be used yet in external presentations

- The CO₂, nitrogen and phosphorus figures for the yearly analysis frames, and the "if seagrass grew on all the new
  seabed" figure of the clearer-water scenario.
- Any Puck Bay recovery figure (16 → 48 km²).
- The Sentinel-2 vegetation areas as meadow area. Since 2026-12-09 they are shown everywhere as a satellite estimate
  of submerged vegetation with the threshold range (0.5–0.7), including a total in the Observatory; they can be quoted
  that way, with the range and the words "submerged vegetation of any species", but not as eelgrass meadow area.
- The conditions layers and "Conditions by area" as seagrass distribution: they are potential habitat.

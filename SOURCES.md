# Sources and licences

Only datasets whose licence lets anyone reuse them with attribution enter the pipeline. Each row names what the app uses the dataset for.

## Used

| Dataset | Used for | Licence / terms | Link |
| :--- | :--- | :--- | :--- |
| HELCOM HUB biotope fact sheets: AA, AA.J1, AA.J1B, AA.J1B7 (HELCOM Red List Biotope Expert Team) | Definitions and thresholds: photic zone = 2.5 × Secchi depth; Zostera biotopes salinity > 6 PSU, depth 1–8 m | Cited as published by HELCOM | <https://maps.helcom.fi/website/hub/PDF/AA.J1B7.pdf> |
| HELCOM subbasins 2022 (level 2), 17 sub-basins | Extent of the Baltic potential map and per-sub-basin figures | "Data can be used freely given that the source (HELCOM) is cited." | [d4b6296c-fd19-462c-94d2-4c81b9313d77](https://metadata.helcom.fi/geonetwork/srv/api/records/d4b6296c-fd19-462c-94d2-4c81b9313d77) |
| HELCOM / Protect Baltic predictors, 250 m: depth, mean Secchi depth, mean bottom salinity, substrate (sand, soft, coarse, hard) | Photic zone, substrate class and salinity of the Baltic potential model | "Data can be used freely given that the source (HELCOM) is cited." Origins: Baltic Sea Bathymetry Database, Copernicus Baltic Sea reanalyses, Swedish Maritime Authority | [d1830d19-ddd7-42c5-a9e7-335a2a7df4d8](https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8) |
| HELCOM HOLAS 3 Dataset (2023): Zostera marina (EC_22) and charophyte (EC_23) distribution 2016–2021, 1 km | Reference layers on the map; check of the potential model | CC BY, cited as "HELCOM HOLAS 3 Dataset (2023)" | [0e879921-850a-4fd4-894f-90ce568a2b66](https://metadata.helcom.fi/geonetwork/srv/api/records/0e879921-850a-4fd4-894f-90ce568a2b66) |
| EMODnet Digital Bathymetry (DTM), 1/16′ | Basemap (Baltic detail and coarse context), depth of the 20×20 km frames | CC BY 4.0, EMODnet Bathymetry Consortium | <https://emodnet.ec.europa.eu/en/bathymetry> |
| Copernicus Sentinel-2 L2A, Earth Search on AWS (Element 84), collection `sentinel-2-l2a` | Yearly analyses of the six frames; Baltic layer of the seabed visible from orbit (August 2022–2026) | Free and open, Copernicus legal notice: "Contains modified Copernicus Sentinel data 2017–2026" | <https://earth-search.aws.element84.com/v1> |
| HELCOM (2023) Water clarity, HELCOM core indicator report (HOLAS 3): good-status thresholds and 2016–2021 averages of summer Secchi depth per open-sea area | The clean-water scenario: Secchi depth scaled by threshold / average in each sub-basin | Cited as published by HELCOM | <https://indicators.helcom.fi/indicator/water-clarity/> |
| GBIF occurrences of *Zostera marina* (taxon 2863967), 2010–2026, Baltic and Kattegat, coordinate uncertainty ≤ 100 m or not given; only records under CC0 1.0 or CC BY 4.0; environmental DNA datasets left out | Independent check of the yearly analyses and of the potential map | Per record: CC0 1.0 or CC BY 4.0. Datasets listed below | <https://www.gbif.org/species/2863967> |

Literature:

- Sentinel-2 method: Kuhwald et al. (2022), *How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters?*, Remote Sensing in Ecology and Conservation, <https://oceanrep.geomar.de/id/eprint/54569/>.
- Carbon burial: Röhr, Boström, Canal-Vergés & Holmer (2016), *Blue carbon stocks in Baltic Sea eelgrass (Zostera marina) meadows*, Biogeosciences 13: 6139–6153, <https://doi.org/10.5194/bg-13-6139-2016>. Table 2: 0.352 t C/ha/yr for Danish and 0.052 t C/ha/yr for Finnish meadows at 2.02 mm/yr of sediment accumulation, with ranges for 0.32–4.20 mm/yr.
- Nitrogen and phosphorus: Kindeberg, Ørberg, Röhr, Holmer & Krause-Jensen (2018), *Sediment stocks of carbon, nitrogen, and phosphorus in Danish eelgrass meadows*, Frontiers in Marine Science 5: 474, <https://doi.org/10.3389/fmars.2018.00474>. The app uses their sediment N:C and P:C (109 and 17 g per 1013 g C).
- Cross-check: Cole & Moksnes (2016), *Valuing multiple eelgrass ecosystem services in Sweden: fish production and uptake of carbon and nitrogen*, Frontiers in Marine Science 2: 121, <https://doi.org/10.3389/fmars.2015.00121>.

### GBIF datasets

The records the validation uses come from these datasets (records counted before the water and frame filters). The licence shown is the dataset's; for iNaturalist each record carries its own licence, and only CC0 and CC BY records were taken.

| Dataset | Publisher | Dataset licence | Records | DOI |
| :--- | :--- | :--- | ---: | :--- |
| Norwegian Species Observation Service | Norwegian Biodiversity Information Centre | CC BY 4.0 | 7902 | [10.15468/zjbzel](https://doi.org/10.15468/zjbzel) |
| Artportalen | SLU Artdatabanken | CC0 1.0 | 6433 | [10.15468/kllkyl](https://doi.org/10.15468/kllkyl) |
| SHARK - Regional marine environmental monitoring and monitoring projects of Epibenthos in Sweden since 1994 | The Swedish Meteorological and Hydrological Institute | CC0 1.0 | 1508 | [10.15468/avttsr](https://doi.org/10.15468/avttsr) |
| LajiGIS: Species surveys and monitoring at sea | Metsähallitus | CC BY 4.0 | 1236 | [10.15468/g6fwdc](https://doi.org/10.15468/g6fwdc) |
| ICES Phytobenthos community dataset | Flanders Marine Institute | CC BY 4.0 | 617 | [10.15468/xekgwp](https://doi.org/10.15468/xekgwp) |
| SHARK - National marine environmental monitoring of Epibenthos in Sweden since 1992 | The Swedish Meteorological and Hydrological Institute | CC0 1.0 | 418 | [10.15468/j7qzfw](https://doi.org/10.15468/j7qzfw) |
| Vannmiljø - artsforekomster | Norwegian Environment Agency | CC BY 4.0 | 124 | [10.15468/u35j52](https://doi.org/10.15468/u35j52) |
| NABU/naturgucker | naturgucker.de | CC BY 4.0 | 103 | [10.15468/uc1apo](https://doi.org/10.15468/uc1apo) |
| Species recordings from the Danish National Portal Arter.dk | Styrelsen for Grøn Arealomlægning og Vandmiljø/The Danish Agency for Green Land Use and Aquatic Environment (SGAV) | CC BY 4.0 | 101 | [10.15468/q3yy4u](https://doi.org/10.15468/q3yy4u) |
| iNaturalist Research-grade Observations | iNaturalist.org | CC BY-NC 4.0 | 79 | [10.15468/ab3s5x](https://doi.org/10.15468/ab3s5x) |
| Polish Monitoring Programme - Monitoring of the Baltic Sea: phytobenthos | Flanders Marine Institute | CC BY 4.0 | 36 | [10.15468/mpk3uq](https://doi.org/10.15468/mpk3uq) |
| Kastikka Floristic Archives (H) | Finnish Museum of Natural History -  Botany and Mycology Unit | CC BY 4.0 | 27 | [10.15468/kasmwk](https://doi.org/10.15468/kasmwk) |
| ICES Zoobenthos Community dataset | Flanders Marine Institute | CC BY 4.0 | 16 | [10.15468/psbyfu](https://doi.org/10.15468/psbyfu) |
| Danish government nature monitoring portal "Danmarks Miljøportals Naturdatabase" | Styrelsen for Grøn Arealomlægning og Vandmiljø/The Danish Agency for Green Land Use and Aquatic Environment (SGAV) | CC BY 4.0 | 13 | [10.15468/ku2f82](https://doi.org/10.15468/ku2f82) |
| Biofokus | Biofokus | CC BY 4.0 | 12 | [10.15468/jxbhqx](https://doi.org/10.15468/jxbhqx) |
| Floristic Databases of Mecklenburg-Pomerania - Higher Plants | Ernst-Moritz-Arndt-Universitaet | CC BY 4.0 | 12 | [10.15468/jvupsl](https://doi.org/10.15468/jvupsl) |
| Atlas Flora Danica | Botanical Society of Denmark | CC BY 4.0 | 11 | [10.15468/jzwfql](https://doi.org/10.15468/jzwfql) |
| Microflora Danica: Eukaryotic 18S rRNA genes from operons | Department of Chemistry and Bioscience, Aalborg University | CC BY 4.0 | 10 | [10.15468/ea7jvq](https://doi.org/10.15468/ea7jvq) |
| Resources of protected plant species in Polish botanical gardens and arboreta | University of Gdańsk | CC BY 4.0 | 8 | [10.15468/45npqf](https://doi.org/10.15468/45npqf) |
| Löydös Open Finnish Observation Database | Finnish Biodiversity Information Facility | CC BY 4.0 | 7 | [10.15468/8fzv2j](https://doi.org/10.15468/8fzv2j) |
| Vascular Plant Herbarium, Oslo (O) UiO | University of Oslo | CC BY 4.0 | 7 | [10.15468/wtlymk](https://doi.org/10.15468/wtlymk) |
| Porvoo Museum / Vascular Plant Collections | Porvoo Museum | CC BY 4.0 | 6 | [10.15468/smnyn3](https://doi.org/10.15468/smnyn3) |
| Vascular Plant Herbarium (H): Herbarium Fennoscandicum | Finnish Museum of Natural History -  Botany and Mycology Unit | CC BY 4.0 | 5 | [10.15468/ekpyfw](https://doi.org/10.15468/ekpyfw) |
| Pl@ntNet observations | Pl@ntNet | CC BY 4.0 | 4 | [10.15468/gtebaa](https://doi.org/10.15468/gtebaa) |
| Vascular plant herbarium TRH, NTNU University Museum | Norwegian University of Science and Technology | CC BY 4.0 | 4 | [10.15468/zrlqok](https://doi.org/10.15468/zrlqok) |
| University of Vienna, Institute for Botany - Herbarium WU | University of Vienna - Herbarium WU | CC BY 4.0 | 3 | [10.15468/tnj8wm](https://doi.org/10.15468/tnj8wm) |
| Oskarshamn herbarium (OHN) | Biologiska museet i Oskarshamn | CC0 1.0 | 3 | [10.15468/u5wjib](https://doi.org/10.15468/u5wjib) |
| Estonian Museum of Natural History Department of Botany | Estonian Museum of Natural History | CC BY 4.0 | 3 | [10.15468/bquqpv](https://doi.org/10.15468/bquqpv) |
| International Barcode of Life project (iBOL) | The International Barcode of Life Consortium | CC BY 4.0 | 2 | [10.15468/inygc6](https://doi.org/10.15468/inygc6) |
| MHA Herbarium: collections of vascular plants and bryophytes | Tsitsin Main Botanical Garden Russian Academy of Sciences | CC BY 4.0 | 2 | [10.15468/827lk2](https://doi.org/10.15468/827lk2) |
| HELCOM/OSPAR port sampling | Flanders Marine Institute | CC BY 4.0 | 2 | [10.15468/jfhsfx](https://doi.org/10.15468/jfhsfx) |
| Hatikka.fi observations | Finnish Biodiversity Information Facility | CC BY 4.0 | 2 | [10.15468/te1t6l](https://doi.org/10.15468/te1t6l) |
| EUKARYOME: the rRNA gene reference database for identification of eukaryotes | PlutoF | CC BY 4.0 | 2 | [10.15468/ehkbkt](https://doi.org/10.15468/ehkbkt) |
| INSDC Sequences | European Nucleotide Archive (EMBL-EBI) | CC BY 4.0 | 2 | [10.15468/sbmztx](https://doi.org/10.15468/sbmztx) |
| Phanerogamic Botanical Collections (S) | Swedish Museum of Natural History | CC BY 4.0 | 1 | [10.15468/yo3mmu](https://doi.org/10.15468/yo3mmu) |
| University of Tartu Natural History Museum and Botanical Garden Botanical Collections | University of Tartu, Natural History Museum and Botanical Garden | CC BY 4.0 | 1 | [10.15468/5hqb2z](https://doi.org/10.15468/5hqb2z) |
| Programme BioObs: observations naturalistes en milieux aquatiques-Observations de BioObs. | UAR PatriNat (OFB-MNHN-CNRS-IRD), Paris | CC BY 4.0 | 1 | [10.15468/ldch7a](https://doi.org/10.15468/ldch7a) |
| Vascular plant herbarium (KMN) UiA | University of Agder | CC BY 4.0 | 1 | [10.15468/2g6i0v](https://doi.org/10.15468/2g6i0v) |
| Steiermärkisches Landesmuseum Joanneum - Herbarium GJO | Steiermärkisches Landesmuseum Joanneum - Herbarium GJO | CC BY 4.0 | 1 | [10.15468/dmdck6](https://doi.org/10.15468/dmdck6) |
| HELCOM/OSPAR Sweden ports water sampling | Flanders Marine Institute | CC0 1.0 | 1 | [10.15468/3f54dk](https://doi.org/10.15468/3f54dk) |
| LajiGIS: Species monitoring sites | Metsähallitus | CC BY 4.0 | 1 | [10.15468/eu3jye](https://doi.org/10.15468/eu3jye) |
| Ocean Genome Legacy Collection | United States Geological Survey | CC BY 4.0 | 1 | [10.15468/jzgqtc](https://doi.org/10.15468/jzgqtc) |
| Occurrence data from various smaller projects in Norway | NaturRestaurering AS | CC BY 4.0 | 1 | [10.15468/cuocad](https://doi.org/10.15468/cuocad) |
| Botany (UPS) | Museum of Evolution, Uppsala University | CC0 1.0 | 1 | [10.15468/ufmslw](https://doi.org/10.15468/ufmslw) |
| Notebook, general observations | Finnish Biodiversity Information Facility | CC BY 4.0 | 1 | [10.15468/4g56tp](https://doi.org/10.15468/4g56tp) |

## Considered and not used

| Dataset | Why not |
| :--- | :--- |
| Modelled photic zone polygon (EUSeaMap, via HELCOM) | Licence allows non-commercial use only. The app derives the photic zone from Secchi depth instead, as the HUB fact sheet advises. |
| IOPAN database of Puck Bay vegetation | Reuse terms not confirmed; left out until they are. |
| Natura 2000 sites (EEA) | Not added yet. |
| SatBałtyk Operational Service (euphotic depth, Kd(490), chlorophyll a, cyanobacteria, SST, PAR) | Licence CC BY-SA 2.5 with attribution "data provided by the SatBałtyk Operational Service", but export of the data needs a registered account. Useful next: light at the seabed per scene date (Zeu, Kd(490)) to flag turbid years, and SST for heat stress of Zostera. |
| Asmala et al. (2019), nutrient retention in Baltic coastal ecosystems | Paywalled; not used for the coefficients. |

## Attribution in the app

The map shows: "EMODnet Bathymetry DTM (CC BY 4.0)", "HELCOM (Protect Baltic predictors, HOLAS 3, sub-basins 2022)", "Contains modified Copernicus Sentinel data 2017–2026" and "Contains modified Copernicus Sentinel data 2022–2026". The Sources popup in the app lists the rows above. The "Meadows in numbers" view names the GBIF datasets count and cites the rates it uses.

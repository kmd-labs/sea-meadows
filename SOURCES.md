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
| Copernicus Sentinel-2 L2A, Earth Search on AWS (Element 84), collection `sentinel-2-l2a` | Yearly analyses of the three frames; Baltic layer of the seabed visible from orbit (August 2022–2026) | Free and open, Copernicus legal notice: "Contains modified Copernicus Sentinel data 2017–2026" | <https://earth-search.aws.element84.com/v1> |

Literature behind the Sentinel-2 method: Kuhwald et al. (2022), *How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters?*, Remote Sensing in Ecology and Conservation, <https://oceanrep.geomar.de/id/eprint/54569/>.

## Considered and not used

| Dataset | Why not |
| :--- | :--- |
| Modelled photic zone polygon (EUSeaMap, via HELCOM) | Licence allows non-commercial use only. The app derives the photic zone from Secchi depth instead, as the HUB fact sheet advises. |
| IOPAN database of Puck Bay vegetation | Reuse terms not confirmed; left out until they are. |
| Natura 2000 sites (EEA) | Not added yet. |

## Attribution in the app

The map shows: "EMODnet Bathymetry DTM (CC BY 4.0)", "HELCOM (Protect Baltic predictors, HOLAS 3, sub-basins 2022)", "Contains modified Copernicus Sentinel data 2017–2026" and "Contains modified Copernicus Sentinel data 2022–2026". The Sources popup in the app lists the rows above.

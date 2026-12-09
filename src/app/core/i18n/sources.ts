import { SourceItem } from './i18n.types';

/** Dataset titles and licence terms are quoted as published by the provider, so both languages share them. */
export const SOURCES_COMMON: SourceItem[] = [
  {
    label: 'HELCOM HUB biotope fact sheets: AA, AA.J1, AA.J1B, AA.J1B7',
    licence: 'HELCOM Red List Biotope Expert Team',
    url: 'https://maps.helcom.fi/website/hub/PDF/AA.J1B7.pdf'
  },
  {
    label: 'HELCOM subbasins 2022 (level 2), 17 sub-basins',
    licence: 'Data can be used freely given that the source (HELCOM) is cited.',
    url: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d4b6296c-fd19-462c-94d2-4c81b9313d77'
  },
  {
    label: 'HELCOM / Protect Baltic predictors (250 m): seafloor depth, Secchi depth, bottom salinity, substrate',
    licence: 'Data can be used freely given that the source (HELCOM) is cited. Origins: Baltic Sea Bathymetry Database, Copernicus Baltic Sea reanalyses, Swedish Maritime Authority.',
    url: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8'
  },
  {
    label: 'HELCOM HOLAS 3 Dataset (2023): Zostera marina and charophyte distribution (records 2000–2021)',
    licence: 'CC BY, cited as “HELCOM HOLAS 3 Dataset (2023)”.',
    url: 'https://metadata.helcom.fi/geonetwork/srv/api/records/0e879921-850a-4fd4-894f-90ce568a2b66'
  },
  {
    label: 'EMODnet Digital Bathymetry (DTM), 1/16′',
    licence: 'CC BY 4.0, EMODnet Bathymetry Consortium',
    url: 'https://emodnet.ec.europa.eu/en/bathymetry'
  },
  {
    label: 'Copernicus Sentinel-2 L2A, Earth Search (Element 84, AWS), collection sentinel-2-l2a',
    licence: 'Contains modified Copernicus Sentinel data 2017–2026 (free and open, Copernicus legal notice).',
    url: 'https://earth-search.aws.element84.com/v1'
  },
  {
    label: 'HELCOM (2023): Water clarity, HELCOM core indicator report (HOLAS 3)',
    licence: 'Thresholds and 2016–2021 averages of summer Secchi depth, cited as published by HELCOM.',
    url: 'https://indicators.helcom.fi/indicator/water-clarity/'
  },
  {
    label: 'GBIF occurrences of Zostera marina, 2010–2026, records under CC0 1.0 or CC BY 4.0',
    licence: 'CC0 1.0 / CC BY 4.0, per record',
    url: 'https://www.gbif.org/species/2863967'
  },
  {
    label: 'GBIF occurrences of Zostera noltei since 2000 and of Zostera marina before 2000, records under CC0 1.0 or CC BY 4.0',
    licence: 'CC0 1.0 / CC BY 4.0, per record',
    url: 'https://www.gbif.org/species/2863938'
  },
  {
    label: 'Röhr et al. (2016): Blue carbon stocks in Baltic Sea eelgrass (Zostera marina) meadows',
    licence: 'Biogeosciences 13: 6139–6153',
    url: 'https://doi.org/10.5194/bg-13-6139-2016'
  },
  {
    label: 'Kindeberg et al. (2018): Sediment stocks of carbon, nitrogen, and phosphorus in Danish eelgrass meadows',
    licence: 'Frontiers in Marine Science 5: 474',
    url: 'https://doi.org/10.3389/fmars.2018.00474'
  },
  {
    label: 'Cole & Moksnes (2016): Valuing multiple eelgrass ecosystem services in Sweden',
    licence: 'Frontiers in Marine Science 2: 121',
    url: 'https://doi.org/10.3389/fmars.2015.00121'
  },
  {
    label: 'Kuhwald et al. (2022): How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters?',
    licence: 'Remote Sensing in Ecology and Conservation',
    url: 'https://oceanrep.geomar.de/id/eprint/54569/'
  },
  // cited in the introduction to seagrass meadows (entry screen)
  {
    label: 'Fourqurean et al. (2012): Seagrass ecosystems as a globally significant carbon stock',
    licence: 'Nature Geoscience 5: 505–509',
    url: 'https://doi.org/10.1038/ngeo1477'
  },
  {
    label: 'Waycott et al. (2009): Accelerating loss of seagrasses across the globe threatens coastal ecosystems',
    licence: 'PNAS 106: 12377–12381',
    url: 'https://doi.org/10.1073/pnas.0905620106'
  },
  {
    label: 'Węsławski et al. (2013): Habitat modelling limitations – Puck Bay, Baltic Sea – a case study (inner Puck Bay 104.8 km²; a habitat map with about 3.2 km² of eelgrass beds)',
    licence: 'Oceanologia 55: 167–183',
    url: 'https://doi.org/10.5697/oc.55-1.167'
  },
  {
    label: 'Kanstinger et al. (2018): What is left? Macrophyte meadows and Atlantic herring (Clupea harengus) spawning sites in the Greifswalder Bodden, Baltic Sea',
    licence: 'Estuarine, Coastal and Shelf Science 201: 72–81',
    url: 'https://doi.org/10.1016/j.ecss.2016.03.004'
  },
  {
    label: 'EMODnet Seabed Habitats (2025): Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean, version 2025 (the story’s map of Europe)',
    licence: 'CC BY 4.0 (European subset)',
    url: 'https://emodnet.ec.europa.eu/en/seabed-habitats'
  },
  {
    label: 'Natural Earth: Land, 1:50m (the land of the story’s map of Europe)',
    licence: 'Public domain',
    url: 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/'
  }
];

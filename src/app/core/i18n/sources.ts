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
    label: 'HELCOM HOLAS 3 Dataset (2023): Zostera marina and charophyte distribution 2016–2021',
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
    label: 'Kuhwald et al. (2022): How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters?',
    licence: 'Remote Sensing in Ecology and Conservation',
    url: 'https://oceanrep.geomar.de/id/eprint/54569/'
  }
];

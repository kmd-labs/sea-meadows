import { MethodsRef } from './methods.types';

/**
 * The references of the "Data & methods" page, checked against Crossref and the publishers' pages on 2026-12-09
 * (docs/evidence-review.md). Authors, titles and venues are quoted as published, so both languages share them; only
 * the claim each one supports is in two languages. A field that could not be checked is left out.
 */
type Ref = Omit<MethodsRef, 'supports'> & { supports: { en: string; pl: string } };

const ACCESSED = '2026-12-09';

export const REFS: Ref[] = [
  {
    who: 'Boström C., Baden S., Bockelmann A.-C., Dromph K., Fredriksen S., Gustafsson C., Krause-Jensen D., Möller T., Nielsen S.L., Olesen B., Olsen J., Pihl L., Rinde E.',
    year: '2014',
    title: 'Distribution, structure and function of Nordic eelgrass (Zostera marina) ecosystems: implications for coastal management and conservation',
    venue: 'Aquatic Conservation: Marine and Freshwater Ecosystems 24(3): 410–434',
    doi: '10.1002/aqc.2424',
    supports: {
      en: 'Clones 800–1600 years old in the Finnish archipelago; Danish open-coast depth limits (7 m in 1880–1930, 4.3–5.4 m in 1989–2010); northernmost Baltic record near Rauma at 5.6 PSU (a personal communication in the paper); rare flowering in the north; about 48 km² of eelgrass in the Puck Lagoon (a personal communication in the paper).',
      pl: 'Klony w wieku 800–1600 lat w archipelagu fińskim; zasięg głębokości łąk na otwartych wybrzeżach Danii (7 m w latach 1880–1930, 4,3–5,4 m w latach 1989–2010); najdalej na północ wysunięty zapis przy Raumie przy 5,6 PSU (informacja ustna przytoczona w artykule); rzadkie kwitnienie na północy; ok. 48 km² zostery w Zatoce Puckiej (informacja ustna przytoczona w artykule).'
    }
  },
  {
    who: 'Cole S.G., Moksnes P.-O.',
    year: '2016',
    title: 'Valuing multiple eelgrass ecosystem services in Sweden: fish production and uptake of carbon and nitrogen',
    venue: 'Frontiers in Marine Science 2: 121',
    doi: '10.3389/fmars.2015.00121',
    supports: {
      en: 'For comparison only: 12.3 kg N per hectare and year net accumulation, measured in one restored eelgrass bed on the Swedish west coast.',
      pl: 'Tylko dla porównania: 12,3 kg N na hektar rocznie akumulacji netto, zmierzone na jednej odtworzonej łące zostery na zachodnim wybrzeżu Szwecji.'
    }
  },
  {
    who: 'Duarte C.M.',
    year: '1991',
    title: 'Seagrass depth limits',
    venue: 'Aquatic Botany 40(4): 363–377',
    doi: '10.1016/0304-3770(91)90081-F',
    supports: {
      en: 'Seagrass reaches depths receiving on average about 11% of surface light (checked through a secondary source; the full text was not reviewed).',
      pl: 'Trawy morskie sięgają głębokości, do której dociera średnio ok. 11% światła z powierzchni (sprawdzone przez źródło wtórne; pełnego tekstu nie przejrzano).'
    }
  },
  {
    who: 'Fourqurean J.W. et al. (11 authors)',
    year: '2012',
    title: 'Seagrass ecosystems as a globally significant carbon stock',
    venue: 'Nature Geoscience 5(7): 505–509',
    doi: '10.1038/ngeo1477',
    supports: {
      en: 'Seagrass covers less than 0.2% of the ocean area but buries roughly 10% of the organic carbon buried in the oceans each year (a figure the paper quotes from Duarte et al. 2005).',
      pl: 'Trawy morskie zajmują mniej niż 0,2% powierzchni oceanów, a zakopują ok. 10% węgla organicznego zakopywanego co roku w oceanach (liczba, którą artykuł przytacza za Duarte i in. 2005).'
    }
  },
  {
    who: 'Govers L.L., Heusinkveld J.H.T., Gräfnings M.L.E., Smeele Q., van der Heide T.',
    year: '2022',
    title: 'Adaptive intertidal seed-based seagrass restoration in the Dutch Wadden Sea',
    venue: 'PLOS ONE 17(2): e0262845',
    doi: '10.1371/journal.pone.0262845',
    supports: {
      en: 'Seed losses above 99.9% in seeding trials (Dutch Wadden Sea).',
      pl: 'Straty nasion powyżej 99,9% w próbach wysiewu (holenderskie Morze Wattowe).'
    }
  },
  {
    who: 'HELCOM',
    year: '2013',
    title: 'HELCOM HUB – Technical Report on the HELCOM Underwater Biotope and habitat classification',
    venue: 'Baltic Sea Environment Proceedings No. 139',
    supports: {
      en: 'The HUB classification and its terms. Note: this report estimates the 1% light level as Secchi depth × 2, while the HUB sheet for “AA” advises × 2.5, which this site uses.',
      pl: 'Klasyfikacja HUB i jej pojęcia. Uwaga: raport szacuje poziom 1% światła jako głębokość Secchiego × 2, a karta HUB „AA” zaleca × 2,5, którego używa ta strona.'
    }
  },
  {
    who: 'HELCOM',
    year: 'not dated',
    title: 'HELCOM HUB biotope sheet AA: Baltic photic benthos',
    venue: 'HELCOM Map and Data Service',
    url: 'https://maps.helcom.fi/website/hub/PDF/AA.PDF',
    accessed: ACCESSED,
    supports: {
      en: 'The photic zone mapped as Secchi depth × 2.5, a long-term growth-season average.',
      pl: 'Strefa fotyczna wyznaczana jako głębokość Secchiego × 2,5, średnia wieloletnia z sezonu wegetacyjnego.'
    }
  },
  {
    who: 'HELCOM',
    year: 'not dated',
    title: 'HELCOM HUB biotope sheet AA.J1B7: Baltic photic sand dominated by common eelgrass (Zostera marina)',
    venue: 'HELCOM Map and Data Service',
    url: 'https://maps.helcom.fi/website/hub/PDF/AA.J1B7.pdf',
    accessed: ACCESSED,
    supports: {
      en: 'The conditions for seagrass: salinity above 6 PSU, depth from 1 to about 8 m, eelgrass at least 50% of plant biovolume.',
      pl: 'Warunki dla łąk morskich: zasolenie powyżej 6 PSU, głębokość od 1 do ok. 8 m, zostera co najmniej 50% biowolumenu roślin.'
    }
  },
  {
    who: 'HELCOM',
    year: '2013',
    title: 'Red List of Baltic Sea underwater biotopes, habitats and biotope complexes',
    venue: 'Baltic Sea Environment Proceedings No. 138',
    supports: { en: 'Eelgrass biotope AA.J1B7: Near Threatened (2013).', pl: 'Biotop zostery AA.J1B7: bliski zagrożenia (2013).' }
  },
  {
    who: 'HELCOM',
    year: '2025',
    title: 'HELCOM Red List II',
    venue: 'Baltic Sea Environment Proceedings No. 206',
    supports: { en: 'Eelgrass biotope AA.J1B7: Vulnerable (2025).', pl: 'Biotop zostery AA.J1B7: narażony (2025).' }
  },
  {
    who: 'HELCOM',
    year: '2023',
    title: 'State of the Baltic Sea. Third HELCOM holistic assessment 2016–2021',
    venue: 'Baltic Sea Environment Proceedings No. 194',
    url: 'https://helcom.fi/wp-content/uploads/2023/10/State-of-the-Baltic-Sea-2023.pdf',
    accessed: ACCESSED,
    supports: {
      en: 'Marine protected areas cover about 16.5% of the Baltic Sea; the 2030 target of the Baltic Sea Action Plan is at least 30%.',
      pl: 'Obszary chronione zajmują ok. 16,5% Bałtyku; cel Bałtyckiego Planu Działań na 2030 r. to co najmniej 30%.'
    }
  },
  {
    who: 'HELCOM',
    year: '2023',
    title: 'Chlorophyll-a. HELCOM core indicator report',
    venue: 'HELCOM (ISSN 2343-2543)',
    url: 'https://indicators.helcom.fi/wp-content/uploads/2023/04/Chlorophyll_a_Final_April_2023-1.pdf',
    accessed: ACCESSED,
    supports: {
      en: 'In 2016–2021 chlorophyll-a was in good status in the open sea only in the Kattegat and Kiel Bay.',
      pl: 'W latach 2016–2021 chlorofil a był w dobrym stanie na otwartym morzu tylko w Kattegacie i Zatoce Kilońskiej.'
    }
  },
  {
    who: 'HELCOM',
    year: '2023',
    title: 'Water clarity. HELCOM core indicator report',
    venue: 'HELCOM',
    url: 'https://indicators.helcom.fi/wp-content/uploads/2023/04/Water-clarity_Final_September_2023.pdf',
    accessed: ACCESSED,
    supports: {
      en: 'In 2016–2021 water clarity was in good status in the open sea only in the Kattegat; the summer Secchi thresholds of the clearer-water scenario.',
      pl: 'W latach 2016–2021 przejrzystość wody była w dobrym stanie na otwartym morzu tylko w Kattegacie; letnie progi Secchiego scenariusza czystszej wody.'
    }
  },
  {
    who: 'Jankowska E.K.',
    year: '2017',
    title: 'Structure and functioning of the benthic communities associated with macrophytes meadows in the Gulf of Gdańsk',
    venue: 'PhD thesis, Institute of Oceanology, Polish Academy of Sciences, Sopot',
    url: 'https://www.vliz.be/imisdocs/publications/300397.pdf',
    accessed: ACCESSED,
    supports: {
      en: 'Meadows covered most of inner Puck Bay before the 1950s; about 16 km² in 1987 (citing Kruk-Dowgiałło 1991); about 48 km² in 2009. Second-hand figures.',
      pl: 'Łąki pokrywały większość wewnętrznej Zatoki Puckiej przed latami 50.; ok. 16 km² w 1987 r. (za Kruk-Dowgiałło 1991); ok. 48 km² w 2009 r. Liczby z drugiej ręki.'
    }
  },
  {
    who: 'Janowski Ł., Barańska A., Załęski K., Kubacka M., Michałek M., Tarała A., Niemkiewicz M., Gajewski J.',
    year: '2025',
    title: 'Predictive benthic habitat mapping reveals significant loss of Zostera marina in the Puck Lagoon, Baltic Sea, over six decades',
    venue: 'Remote Sensing 17(22): 3725',
    doi: '10.3390/rs17223725',
    supports: {
      en: '84.1–99.0% loss of eelgrass cover in the Puck Lagoon since 1957 (70–94% after a seasonal adjustment), depending on the model; the present cover is uncertain.',
      pl: 'Utrata 84,1–99,0% pokrycia zostery w Zatoce Puckiej od 1957 r. (70–94% po korekcie sezonowej), zależnie od modelu; obecne pokrycie jest niepewne.'
    }
  },
  {
    who: 'Kanstinger P., Beher J., Grenzdörffer G., Hammer C., Huebert K.B., Stepputis D., Peck M.A.',
    year: '2018',
    title: 'What is left? Macrophyte meadows and Atlantic herring (Clupea harengus) spawning sites in the Greifswalder Bodden, Baltic Sea',
    venue: 'Estuarine, Coastal and Shelf Science 201: 72–81',
    doi: '10.1016/j.ecss.2016.03.004',
    supports: {
      en: 'Herring deposit their eggs on submerged vegetation (macrophytes in general, not eelgrass only).',
      pl: 'Śledź składa ikrę na roślinności dennej (makrofitach w ogóle, nie tylko zosterze).'
    }
  },
  {
    who: 'Kindeberg T., Ørberg S.B., Röhr M.E., Holmer M., Krause-Jensen D.',
    year: '2018',
    title: 'Sediment stocks of carbon, nitrogen, and phosphorus in Danish eelgrass meadows',
    venue: 'Frontiers in Marine Science 5: 474',
    doi: '10.3389/fmars.2018.00474',
    supports: {
      en: 'Mean stocks in the top 10 cm (1013 g C, 109 g N, 17 g P per m²), from which this site derives the N:C and P:C ratios used in the burial estimates.',
      pl: 'Średnie zasoby w wierzchnich 10 cm (1013 g C, 109 g N, 17 g P na m²), z których ta strona wylicza stosunki N:C i P:C użyte w szacunkach zakopywania.'
    }
  },
  {
    who: 'Kruk-Dowgiałło L.',
    year: '1991',
    title: 'Long-term changes in the structure of underwater meadows of the Puck Lagoon',
    venue: 'Acta Ichthyologica et Piscatoria 21(Suppl.): 77–84',
    doi: '10.3750/aip1991.21.s.09',
    supports: {
      en: 'Eelgrass distribution in the Puck Lagoon in 1957–1988 and its contraction. The 16 km² for 1987 cited by others was not found in its text.',
      pl: 'Rozmieszczenie zostery w Zatoce Puckiej w latach 1957–1988 i jego kurczenie się. Przytaczanej przez innych liczby 16 km² dla 1987 r. nie znaleziono w tekście.'
    }
  },
  {
    who: 'Moksnes P.-O., Röhr M.E., Holmer M., Eklöf J.S., Eriander L., Infantes E., Boström C.',
    year: '2021',
    title: 'Major impacts and societal costs of seagrass loss on sediment carbon and nitrogen stocks',
    venue: 'Ecosphere 12(7): e03658',
    doi: '10.1002/ecs2.3658',
    supports: {
      en: 'On the Swedish west coast, eelgrass loss released an estimated 60.2 t C and 6.63 t N per hectare: a one-off loss from eroded sediment, not a yearly rate.',
      pl: 'Na zachodnim wybrzeżu Szwecji utrata zostery uwolniła szacunkowo 60,2 t C i 6,63 t N z hektara: jednorazowa strata z rozmytego osadu, nie tempo roczne.'
    }
  },
  {
    who: 'Olsen J.L. et al. (35 authors)',
    year: '2016',
    title: 'The genome of the seagrass Zostera marina reveals angiosperm adaptation to the sea',
    venue: 'Nature 530(7590): 331–335',
    doi: '10.1038/nature16548',
    supports: {
      en: 'The first fully sequenced marine flowering plant, to the authors’ knowledge; loss of the stomatal genes.',
      pl: 'Pierwsza w pełni zsekwencjonowana morska roślina kwiatowa, według wiedzy autorów; utrata genów aparatów szparkowych.'
    }
  },
  {
    who: 'Röhr M.E., Boström C., Canal-Vergés P., Holmer M.',
    year: '2016',
    title: 'Blue carbon stocks in Baltic Sea eelgrass (Zostera marina) meadows',
    venue: 'Biogeosciences 13: 6139–6153',
    doi: '10.5194/bg-13-6139-2016',
    supports: {
      en: 'Carbon burial of 0.352 (Danish) and 0.052 (Finnish) t C per hectare and year at 2.02 mm/yr sediment accumulation, used in the burial estimates.',
      pl: 'Zakopywanie węgla 0,352 (Dania) i 0,052 (Finlandia) t C na hektar rocznie przy sedymentacji 2,02 mm/rok, użyte w szacunkach zakopywania.'
    }
  },
  {
    who: 'Staehr P.A., Göke C., Holbach A.M., Krause-Jensen D., Timmermann K., Upadhyay S., Ørberg S.B.',
    year: '2019',
    title: 'Habitat model of eelgrass in Danish coastal waters: development, validation and management perspectives',
    venue: 'Frontiers in Marine Science 6: 175',
    doi: '10.3389/fmars.2019.00175',
    supports: {
      en: 'A modelled potential eelgrass area of 2,204 km² in Danish waters, against historical estimates of around 7,000 km².',
      pl: 'Modelowany potencjalny zasięg zostery w wodach Danii 2204 km² wobec historycznych szacunków ok. 7000 km².'
    }
  },
  {
    who: 'van Katwijk M.M. et al. (26 authors)',
    year: '2016',
    title: 'Global analysis of seagrass restoration: the importance of large-scale planting',
    venue: 'Journal of Applied Ecology 53(2): 567–578',
    doi: '10.1111/1365-2664.12562',
    supports: {
      en: 'An estimated 37% of 1,786 planting trials survived; larger plantings, removal of threats and nearby donor beds improved results.',
      pl: 'Przetrwało szacunkowo 37% z 1786 prób nasadzeń; lepsze wyniki przy większych nasadzeniach, po usunięciu zagrożeń i blisko łąk-dawców.'
    }
  },
  {
    who: 'Waycott M. et al. (14 authors)',
    year: '2009',
    title: 'Accelerating loss of seagrasses across the globe threatens coastal ecosystems',
    venue: 'Proceedings of the National Academy of Sciences 106(30): 12377–12381',
    doi: '10.1073/pnas.0905620106',
    supports: { en: '29% of the known seagrass area lost since 1879.', pl: '29% znanej powierzchni łąk trawy morskiej utracone od 1879 r.' }
  },
  {
    who: 'Węsławski J.M., Kryla-Straszewska L., Piwowarczyk J., Urbański J., Warzocha J., Kotwicki L., Włodarska-Kowalczuk M., Wiktor J.',
    year: '2013',
    title: 'Habitat modelling limitations – Puck Bay, Baltic Sea – a case study',
    venue: 'Oceanologia 55(1): 167–183',
    doi: '10.5697/oc.55-1.167',
    supports: {
      en: 'Inner Puck Bay is 104.8 km²; its habitat map gives about 3.2 km² of eelgrass beds. (It does not contain the 16 km² and 48 km² figures sometimes attributed to it.)',
      pl: 'Wewnętrzna Zatoka Pucka ma 104,8 km²; jej mapa siedlisk daje ok. 3,2 km² łąk zostery. (Nie zawiera przypisywanych jej czasem liczb 16 km² i 48 km².)'
    }
  },
  {
    who: 'Race For The Baltic',
    year: 'not dated',
    title: 'Race For The Baltic (home page)',
    venue: 'raceforthebaltic.com',
    url: 'https://www.raceforthebaltic.com/',
    accessed: ACCESSED,
    supports: {
      en: 'The goal to reduce phosphorus inflow to the Baltic by 500 tonnes a year by 2030 (used for scale in “Meadows in numbers”).',
      pl: 'Cel ograniczenia dopływu fosforu do Bałtyku o 500 ton rocznie do 2030 r. (użyty dla skali w „Łąkach w liczbach”).'
    }
  },
  {
    who: 'University of Southern Denmark (Svennevig B.)',
    year: '2022',
    title: 'Endelig breder ålegræsset sig (news, 21 March 2022)',
    venue: 'sdu.dk',
    url: 'https://www.sdu.dk/da/nyheder/forskningsnyheder/endelig-breder-aalegraesset-sig',
    accessed: ACCESSED,
    supports: {
      en: 'Horsens Fjord: 14,400 shoots planted, about 70 times as many shoots two years later and the area from 768 to 1,282 m²; Vejle Fjord: 84,000 shoots on 3.43 ha. A press release, not a peer-reviewed study.',
      pl: 'Fiord Horsens: 14 400 posadzonych pędów, po dwóch latach ok. 70 razy więcej pędów, a powierzchnia z 768 do 1282 m²; fiord Vejle: 84 000 pędów na 3,43 ha. Komunikat prasowy, nie recenzowane badanie.'
    }
  },
  {
    who: 'Tænketanken Hav',
    year: 'not dated',
    title: 'Danmark Planter Ålegræs',
    venue: 'taenketankenhav.dk',
    url: 'https://www.taenketankenhav.dk/aalegraes',
    accessed: ACCESSED,
    supports: {
      en: 'More than 4,000 participants, 91 plantings, 2.3 ha planted since 2024; no survival or establishment data on the page.',
      pl: 'Ponad 4000 uczestników, 91 nasadzeń, 2,3 ha posadzone od 2024 r.; na stronie brak danych o przeżywalności i zadomowieniu.'
    }
  },
  {
    who: 'City of Helsinki',
    year: '2026',
    title: 'Vedenalaisia niittyjä Helsingin edustalle (news, 29 April 2026)',
    venue: 'hel.fi',
    url: 'https://www.hel.fi/fi/uutiset/vedenalaisia-niittyja-helsingin-edustalle',
    accessed: ACCESSED,
    supports: {
      en: 'Plantings in 2024 and 2025 at Lauttasaari, the first such trial in Finland; about a year later shoots reported growing and spreading in the shallowest plots, with no counts, area or survival rate.',
      pl: 'Nasadzenia w latach 2024 i 2025 przy Lauttasaari, pierwsza taka próba w Finlandii; po ok. roku pędy rosną i rozprzestrzeniają się na najpłytszych poletkach, bez liczby pędów, powierzchni ani przeżywalności.'
    }
  }
];

export const refsFor = (lang: 'en' | 'pl'): MethodsRef[] =>
  REFS.map(r => ({ ...r, year: lang === 'pl' && r.year === 'not dated' ? 'b.d.' : r.year, supports: r.supports[lang] }));

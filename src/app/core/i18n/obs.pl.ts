import { ObsDict } from './obs.types';

/** Polskie teksty Bałtyckiego Obserwatorium Traw Morskich. Liczby w tekstach pochodzą z plików danych (zob. SOURCES.md). */
export const OBS_PL: ObsDict = {
  brand: 'Bałtyckie Obserwatorium Traw Morskich',
  tagline: 'Odkrywaj. Mierz. Zrozum.',
  views: { observatory: 'Obserwatorium', explorer: 'Porównaj źródła danych', data: 'Otwarte dane' },
  categories: {
    occurrence: 'Zapisy występowania',
    assessment: 'Ocena regionalna',
    field: 'Obserwacje terenowe',
    habitatMap: 'Mapy siedlisk dna',
    model: 'Siedlisko modelowane',
    satellite: 'Z obrazów satelitarnych',
    environment: 'Dane środowiskowe'
  },
  categoryNotes: {
    occurrence: 'Miejsca, w których ktoś odnotował gatunek. Wysiłek badawczy bardzo się różni; brak zapisu nie oznacza braku.',
    assessment: 'Ekspercka kompilacja zapisów na siatce. Kwadrat to obecność gdzieś w nim, nie powierzchnia łąki.',
    field: 'Pomiar na miejscu, np. pokrycie wzdłuż transektów. Dokładny, ale tylko tam, gdzie badano.',
    habitatMap: 'Poligony i punkty siedlisk z badań, zebrane przez EMODnet; metody i daty różnią się między źródłami.',
    model: 'Przewidywanie z warunków środowiska. Pokazuje, gdzie siedlisko mogłoby być, nie gdzie trawę zaobserwowano.',
    satellite: 'Z obrazów satelitarnych; nie rozróżnia gatunków.',
    environment: 'Zmienne środowiskowe, nie obserwacje traw morskich.'
  },
  groups: { historical: 'Zapisy historyczne', regional: 'Oceny regionalne', field: 'Monitoring terenowy', habitat: 'Mapy siedlisk', other: 'Inne dane' },
  geometry: { point: 'Punkty', grid: 'Kwadraty siatki', polygon: 'Poligony', raster: 'Raster' },
  regions: { baltic: 'Morze Bałtyckie', kattegat: 'Kattegat i cieśniny duńskie', denmark: 'Dania', germany: 'Niemcy', europe: 'Cała Europa' },
  datasets: {
    'gbif-hist': {
      name: 'Zapisy historyczne (GBIF, przed 2000)',
      short: 'Zapisy sprzed 2000',
      type: 'Zapisy występowania (punkty)',
      coverage: 'Obszar HELCOM; 71% zapisów ze Szwecji, reszta głównie z Danii i Finlandii; prawie nic z Niemiec, Polski i krajów bałtyckich',
      represents:
        'Jeden punkt to jeden zapis Zostera marina ze współrzędnymi. Mówi, że gatunek tam odnotowano, a nie jak duża była łąka. Miejsce bez punktów mogło po prostu nigdy nie być odwiedzone.',
      about: {
        origin: 'GBIF.org, z 35 zbiorów danych: zielników, kolekcji muzealnych, krajowych systemów obserwacji gatunków i projektów kodów kreskowych DNA.',
        collection: 'Okazy zielnikowe, obserwacje terenowe i próbki, zbierane przez wiele osób w różnych celach.',
        processing:
          'Zapisy sprzed 2000 ze współrzędnymi, zachowane, gdy niepewność położenia wynosi najwyżej 5 km albo nie jest podana i punkt leży w obszarze HELCOM (tools/pipeline/explorer_gbif_hist.mjs). Z 2096 zapisów z API 613 odpadło przez niepewność, 320 przez położenie poza obszarem.',
        temporal: '1818–1999. 64% zapisów pochodzi z lat 90., więc warstwa pokazuje głównie lata 90.',
        spatial: 'Punkty. Niepewność położenia sięga 5 km, a dla 368 zapisów nie jest podana; stare zapisy często umieszczano na mapie później, według nazw miejsc.',
        biases: 'Silne skrzywienie próby: zapisy są tam, gdzie pracowali botanicy i programy monitoringu, przede wszystkim w Szwecji. Brak zapisów nie oznacza braku trawy.',
        quality: 'Poza filtrami nie sprawdzane przez Sea Meadows; oznaczenia i współrzędne jak opublikowano.',
        licence: 'CC0 1.0 lub CC BY 4.0, zależnie od zapisu; cytuj GBIF.org i zbiory danych.'
      }
    },
    'gbif-hist-grid': {
      name: 'Zapisy historyczne na siatce HELCOM (przed 2000)',
      short: 'Zapisy sprzed 2000 (5 km)',
      type: 'Zapisy występowania na kwadratach 5 km',
      coverage: 'Obszar HELCOM, przycięty do głębokości poniżej 10 m jak HOLAS 3',
      represents:
        'Jeden kwadrat zawiera co najmniej jeden zapis GBIF sprzed 2000. To siatka HOLAS 3, więc kwadraty pasują jeden do jednego, ale kwadrat to obecność gdzieś na 25 km², nie powierzchnia łąki.',
      about: {
        origin: 'Zapisy GBIF.org przeniesione przez Sea Meadows na siatkę 5 km HELCOM.',
        collection: 'Jak warstwa punktowa: okazy, obserwacje i próbki zbierane w różnych celach.',
        processing: 'Zapisy sprzed 2000 z niepewnością położenia do 5 km, na siatce 5 km EPSG:3035, przycięte do głębokości poniżej 10 m jak HOLAS 3 (tools/pipeline/then_now.py).',
        temporal: '1806–1999; każdy kwadrat zachowuje pierwszy i ostatni rok oraz liczbę zapisów.',
        spatial: 'Kwadraty 5 × 5 km.',
        biases: 'Wysiłek badawczy jak dla punktów: kwadrat bez zapisów nie jest kwadratem bez trawy.',
        quality: 'Produkt pochodny; dziedziczy jakość zapisów.',
        licence: 'CC0 1.0 lub CC BY 4.0, zależnie od zapisu.'
      }
    },
    holas2: {
      name: 'HELCOM HOLAS II: rozmieszczenie Zostera marina',
      short: 'HOLAS II (2018)',
      type: 'Ocena regionalna (siatka 5 km)',
      coverage: 'Cały Bałtyk z Kattegatem; dane z krajów HELCOM',
      represents: 'Jeden kwadrat: gatunek zgłoszono w tym kwadracie 5 × 5 km w danych zebranych do HOLAS II (głównie 1995–2016). Nie podaje powierzchni łąki ani pokrycia.',
      about: {
        origin: 'HELCOM, druga całościowa ocena Morza Bałtyckiego (HOLAS II, 2018); oficjalny plik z HELCOM Map and Data Service.',
        collection: 'Zebrane przez kraje HELCOM z krajowego monitoringu, inwentaryzacji i literatury.',
        processing: 'Oficjalny raster 1 km odtworzono z powrotem do kwadratów 5 km, które leżą na siatce HOLAS 3: 99,6% jego komórek 1 km mieści się w jednym kwadracie (tools/pipeline/explorer_holas2.mjs).',
        temporal: 'Okres oceny 2011–2016; obserwacje z lat ok. 1995–2016, zależnie od kraju.',
        spatial: 'Kwadraty 5 × 5 km (EPSG:3035), opublikowane jako raster 1 km.',
        biases: 'Kraje raportują różnie. HOLAS 3 używa większości tych danych, więc obie oceny nie są niezależne.',
        quality: 'Oficjalny produkt HELCOM. Dwie oceny to nie szereg czasowy.',
        licence: 'Wolne użycie z cytowaniem „HELCOM HOLAS II Dataset: Zostera marina distribution (2018)”.'
      }
    },
    holas3: {
      name: 'HELCOM HOLAS 3: rozmieszczenie Zostera marina 2016–2021',
      short: 'HOLAS 3 (2023)',
      type: 'Ocena regionalna (siatka 5 km)',
      coverage: 'Cały Bałtyk z Kattegatem, głębokości poniżej 10 m',
      represents:
        'Jeden kwadrat: Zostera marina zgłoszona w tym kwadracie 5 × 5 km, na głębokości poniżej 10 m. Obecność gdzieś w kwadracie, nie powierzchnia łąki. Blade kwadraty leżą tam, gdzie woda przy dnie ma mniej niż 5 PSU.',
      about: {
        origin: 'HELCOM, HOLAS 3 (2023), „Benthic species 2016–2021”; oficjalny zbiór biodiversity130.',
        collection: 'Zbiórka danych HOLAS 3, dane HOLAS II i baza HELCOM Biodiversity; miejscami model rozmieszczenia zostery HELCOM.',
        processing: 'Pominięta wartość 3 (nieoceniane, głębiej niż 10 m); kwadraty odtworzone z rastra 1 km (tools/pipeline/then_now.py); kwadraty, gdzie zasolenie przy dnie jest poniżej 5 PSU, są oznaczone i blade.',
        temporal: 'Okres oceny 2016–2021; obserwacje z lat 2000–2021.',
        spatial: 'Kwadraty 5 × 5 km na rastrze 1 km, tylko głębokości poniżej 10 m.',
        biases: 'Dzieli wiele danych z HOLAS II: różnice między nimi to częściowo różnice w danych, nie w trawie.',
        quality: 'Oficjalny produkt HELCOM.',
        licence: 'CC BY 4.0, cytowane jako „HELCOM HOLAS 3 Dataset (2023)”.'
      }
    },
    novana: {
      name: 'Transekty zostery NOVANA (Dania)',
      short: 'NOVANA (Dania)',
      type: 'Obserwacje terenowe (pokrycie wzdłuż transektów)',
      coverage: 'Tylko duńskie wody przybrzeżne',
      represents: 'Jeden punkt byłby jedną obserwacją pokrycia zosterą (% miękkiego dna) na danej głębokości wzdłuż transektu monitoringu. Niewczytane: dane nie są publicznie dostępne do pobrania.',
      about: {
        origin: 'NOVANA, duński krajowy program monitoringu i oceny (Duńska Agencja Ochrony Środowiska, samorządy); dane w bazie ODA. Używane np. przez Upadhyay Stæhr i in. (2026).',
        collection: 'Nurkowie i holowana kamera wzdłuż transektów w kształcie litery T, od brzegu do granicy głębokości, na stanowiskach monitoringu.',
        processing: 'Niewczytane. tools/pipeline/novana_ingest.mjs sprawdza eksport CSV (transekt, data, położenie, głębokość, pokrycie) i zapisuje jego pochodzenie; nic nie jest symulowane.',
        temporal: '2011–2022 według pracy referencyjnej; niesprawdzone na danych.',
        spatial: 'Punkty wzdłuż transektów (odcinki wideo ok. 2 × 5–10 m).',
        biases: 'Stałe transekty wybrane do monitoringu; tylko wody duńskie.',
        quality: 'Oczekuje: praca podaje „Data will be made available on request”, a ODA wymaga logowania.',
        licence: 'Nieustalona; zostanie zapisana razem z danymi.'
      }
    },
    'emodnet-eov': {
      name: 'Pokrycie traw morskich EMODnet (EOV), 2025',
      short: 'Trawy morskie EMODnet',
      type: 'Mapy siedlisk dna (punkty i poligony)',
      coverage: 'Europa; w tym regionie głównie Kattegat oraz wody duńskie i niemieckie, prawie nic w Bałtyku Właściwym',
      represents: 'Łąki traw morskich jako zbadane punkty i poligony z wielu źródeł (głównie zapisy OSPAR „Zostera beds”). Kształt to zmapowana łąka lub zapis; jego data i metoda zależą od źródła.',
      about: {
        origin: 'EMODnet Seabed Habitats (2025), „Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean”.',
        collection: 'Zebrane z krajowych i OSPAR-owych zapisów siedlisk, map z badań i literatury.',
        processing: 'Pokazane jak opublikowano, przez serwis mapowy EMODnet (WMS), i odpytywane na żywo w profilu miejsca; nie są kopiowane do aplikacji.',
        temporal: 'Różne daty badań, wiele z lat 90. do 2010.; wiele zapisów bez daty.',
        spatial: 'Jak zbadano: punkty i poligony o różnej dokładności.',
        biases: 'Zasięg odzwierciedla, gdzie dane przekazano do OSPAR lub EMODnet: puste obszary to luki, nie brak.',
        quality: 'Każdy zapis ma źródło i status (np. present).',
        licence: 'CC BY 4.0 (część europejska); cytuj EMODnet Seabed Habitats.'
      }
    },
    'emodnet-hub': {
      name: 'Biotopy Zostera HELCOM HUB, niemiecki Bałtyk (EMODnet)',
      short: 'Biotopy zostery (DE)',
      type: 'Mapy siedlisk dna (poligony biotopów)',
      coverage: 'Tylko niemieckie wybrzeże Bałtyku (mapa DE005001)',
      represents:
        'Poligony biotopów HELCOM HUB zdominowanych przez Zostera marina: AA.H1B7 na mulistym i AA.J1B7 na piaszczystym osadzie. Obrys to obszar objęty mapą; poza nim mapa nic nie mówi.',
      about: {
        origin: 'Leibniz-Institut für Ostseeforschung Warnemünde, „Habitats and Biotopes in the German Baltic Sea”, zebrane przez EMODnet Seabed Habitats.',
        collection: 'Dane z badań z lat 2010–2021 połączone z modelowaniem; metoda nie jest podana dla poligonów („NA”).',
        processing: 'Pokazane przez WMS EMODnet, z filtrem na biotopy …1B7 (w dniu pobrania 71 poligonów AA.H1B7 i 92 AA.J1B7).',
        temporal: '2010–2021.',
        spatial: '1 km w całym regionie, 50 m na wybranych obszarach.',
        biases: 'Tylko jeden kraj i częściowo model, więc nie każdy poligon to obserwacja.',
        quality: 'Mapa nie ma oceny pewności (0 lub puste).',
        licence: 'CC BY 4.0.'
      }
    },
    'emodnet-eusm': {
      name: 'EUSeaMap 2025: siedliska w dużej skali (HELCOM HUB)',
      short: 'EUSeaMap (model)',
      type: 'Siedlisko modelowane (szerokie klasy siedlisk)',
      coverage: 'Cały Bałtyk i Europa',
      represents:
        'Przewidywana szeroka klasa siedliska (np. „Baltic photic sand”) z głębokości, światła, podłoża, zasolenia i energii falowania. Nie dotyczy traw: fotyczny piasek to miejsce, gdzie trawa mogłaby rosnąć, nie gdzie rośnie.',
      about: {
        origin: 'EMODnet Seabed Habitats, EUSeaMap 2025.',
        collection: 'Model z warstw środowiskowych: batymetrii, światła przy dnie, podłoża, zasolenia, energii fal i prądów.',
        processing: 'Pokazane przez WMS EMODnet; serwer rysuje uproszczenie pasujące do przybliżenia (od 800 m do pełnej szczegółowości).',
        temporal: 'Przebieg modelu 2023–2025; dane wejściowe z różnych lat.',
        spatial: 'Siatka modelu ok. 100 m, uproszczona w małych skalach.',
        biases: 'Tak dobry jak jego warstwy wejściowe, zwłaszcza mapy podłoża.',
        quality: 'Zob. osobną warstwę pewności (niska, średnia, wysoka).',
        licence: 'CC BY 4.0.'
      }
    },
    'emodnet-eusm-conf': {
      name: 'EUSeaMap 2025: pewność',
      short: 'Pewność EUSeaMap',
      type: 'Siedlisko modelowane: pewność klas',
      coverage: 'Cały Bałtyk i Europa',
      represents: 'Jak bardzo EUSeaMap jest pewny swojej klasy siedliska w danym miejscu: 1 niska, 2 średnia, 3 wysoka. Nic nie mówi o samej trawie.',
      about: {
        origin: 'EMODnet Seabed Habitats, EUSeaMap 2025.',
        collection: 'Wyprowadzona z pewności warstw wejściowych modelu i jego progów.',
        processing: 'Pokazana przez WMS EMODnet i odpytywana na żywo w profilu miejsca.',
        temporal: 'Przebieg modelu 2023–2025.',
        spatial: 'Raster ok. 100 m.',
        biases: 'Pewność modelu, nie sprawdzenie z danymi terenowymi.',
        quality: 'Jak opublikował EMODnet.',
        licence: 'CC BY 4.0.'
      }
    },
    'gbif-noltei': {
      name: 'Zapisy Zostera noltei (GBIF, od 2000)',
      short: 'Zostera noltei',
      type: 'Zapisy występowania (punkty)',
      coverage: 'Zachodni Bałtyk i Kattegat',
      represents: 'Jeden punkt to jeden zapis zostery drobnej (Zostera noltei), innego, mniejszego gatunku.',
      about: {
        origin: 'GBIF.org.',
        collection: 'Obserwacje z krajowych portali gatunków (np. Artportalen) i badań.',
        processing: 'Zapisy z lat 2000–2026 z niepewnością położenia do 1 km (tools/pipeline/noltei_fetch.py).',
        temporal: '2000–2026.',
        spatial: 'Punkty, niepewność do 1 km.',
        biases: 'Wysiłek badawczy jak przy każdych zapisach.',
        quality: 'Jak opublikowano.',
        licence: 'CC0 1.0 lub CC BY 4.0, zależnie od zapisu.'
      }
    },
    's2-sites': {
      name: 'Coroczne analizy Sentinel-2 miejsc przybrzeżnych',
      short: 'Miejsca Sentinel-2',
      type: 'Z obrazów satelitarnych (roślinność podwodna)',
      coverage: 'Ramki 20 × 20 km; obecnie pokazane: Fehmarn – Zatoka Kilońska i Zatoka Pucka',
      represents: 'Ciemna roślinność podwodna wykryta na jednej scenie z końca lata na rok; nie rozróżnia gatunków.',
      about: {
        origin: 'Copernicus Sentinel-2 L2A (Earth Search, Element 84), analiza Sea Meadows.',
        collection: 'Obrazy satelitarne 10 m.',
        processing: 'tools/pipeline/s2_fetch.py i site_analysis.py; metoda opisana w widoku corocznym.',
        temporal: '2017–2026, jedna scena na rok.',
        spatial: '10 m.',
        biases: 'Przejrzystość wody, odblaski słońca i zakwity zmieniają to, co widać; ciemne dno może być inną roślinnością.',
        quality: 'Oznaczenia jakości dla każdego roku i walidacja w widoku liczb.',
        licence: 'Zawiera zmodyfikowane dane Copernicus Sentinel.'
      }
    },
    'conditions-grid': {
      name: 'Warunki dla traw morskich na obszarach (Sea Meadows)',
      short: 'Warunki na obszarach',
      type: 'Siedlisko modelowane (warunki), zsumowane na obszar',
      coverage: 'Obszar HELCOM',
      represents: 'Na kwadrat 55 km i na podakwen HELCOM: dno na głębokości 1–8 m i odsetki tego dna ze światłem, zasoleniem powyżej 6 PSU, miękkim podłożem i wszystkimi czterema warunkami. Warunki, nie obecność.',
      about: {
        origin: 'Sea Meadows, z predyktorów HELCOM / Protect Baltic, według reguł warstw warunków.',
        collection: 'Predyktory środowiskowe 250 m.',
        processing: 'tools/pipeline/conditions_grid.mjs (docs/conditions.md).',
        temporal: 'Średnie predyktorów z różnych okresów.',
        spatial: '200 kwadratów 55 km w ETRS89-LAEA oraz 17 podakwenów HELCOM z 2022 r., zsumowanych z komórek 250 m.',
        biases: 'Prosty model progowy, bez czynników biologicznych; kwadrat łączy różne wybrzeża, a jego odsetki mogą być wysokie przy bardzo małym płytkim dnie.',
        quality: 'Łączna powierzchnia dna ze wszystkimi czterema warunkami zgadza się z warstwami warunków z dokładnością do 0,3% (kwadraty) i 1,1% (podakweny; każdy podakwen do 4%, Morze Alandzkie 5%).',
        licence: 'Pochodna danych HELCOM (cytuj HELCOM).'
      }
    },
    potential: {
      name: 'Dno z warunkami dla traw morskich (model Sea Meadows)',
      short: 'Potencjał siedliska',
      type: 'Siedlisko modelowane (warunki)',
      coverage: 'Obszar HELCOM',
      represents: 'Dno, gdzie głębokość, światło, zasolenie i podłoże spełniają definicje HELCOM HUB dla zostery i roślin zakorzenionych. Potencjał, nie obecność.',
      about: {
        origin: 'Sea Meadows, z predyktorów HELCOM / Protect Baltic.',
        collection: 'Predyktory środowiskowe 250 m.',
        processing: 'tools/pipeline/baltic_model.py.',
        temporal: 'Średnie predyktorów z różnych okresów.',
        spatial: '250 m.',
        biases: 'Prosty model progowy, bez czynników biologicznych.',
        quality: 'Porównany z kwadratami HOLAS 3 w widoku liczb.',
        licence: 'Pochodna danych HELCOM (cytuj HELCOM).'
      }
    },
    'helcom-predictors': {
      name: 'Predyktory HELCOM / Protect Baltic',
      short: 'Predyktory HELCOM',
      type: 'Dane środowiskowe (raster)',
      coverage: 'Obszar HELCOM',
      represents: 'Głębokość, przejrzystość wody (widzialność krążka Secchiego), zasolenie i podłoże w rozdzielczości 250 m. Nie są to obserwacje traw.',
      about: {
        origin: 'HELCOM, projekt Protect Baltic.',
        collection: 'Zebrane z reanaliz Copernicus dla Bałtyku i Baltic Sea Bathymetry Database.',
        processing: 'Pobierane przez tools/pipeline/helcom_fetch.py; użyte w warstwach warunków.',
        temporal: 'Różne okresy.',
        spatial: '250 m.',
        biases: 'Warstwy oparte na modelach, z własną niepewnością.',
        quality: 'Jak opublikowano.',
        licence: 'Wolne użycie z podaniem HELCOM jako źródła.'
      }
    }
  },
  fields: {
    id: 'ID',
    publisher: 'Wydawca',
    title: 'Oficjalny tytuł',
    taxon: 'Takson',
    type: 'Rodzaj danych',
    assessmentPeriod: 'Okres oceny',
    observationPeriod: 'Okres obserwacji',
    coverage: 'Zasięg',
    resolution: 'Rozdzielczość',
    geometry: 'Geometria',
    published: 'Opublikowano',
    retrieved: 'Pobrano',
    licence: 'Licencja',
    attribution: 'Uznanie autorstwa',
    source: 'Źródło',
    metadata: 'Rekord metadanych',
    pipeline: 'Krok przetwarzania',
    notStated: 'nie podano'
  },
  status: { available: 'dostępne', pending: 'oczekuje: brak wczytanych danych' },
  about: {
    title: 'O tym zbiorze danych',
    button: 'Opis',
    sections: {
      origin: 'Pochodzenie',
      collection: 'Jak zebrano',
      processing: 'Przetwarzanie',
      temporal: 'Zakres czasu',
      spatial: 'Rozdzielczość przestrzenna',
      biases: 'Znane skrzywienia',
      quality: 'Jakość',
      licence: 'Licencja'
    },
    legend: 'Legenda EMODnet'
  },
  note: 'Te zbiory danych to różne rodzaje dowodów naukowych. Różnice między warstwami na mapie nie muszą oznaczać zmiany ekologicznej.',
  explorer: {
    left: 'Lewa',
    right: 'Prawa',
    sideAria: { left: 'Zbiór danych na lewo od suwaka', right: 'Zbiór danych na prawo od suwaka' },
    swap: 'Zamień strony',
    presetsAria: 'Szybkie porównania',
    presets: {
      A: { label: 'Kiedyś i dziś', hint: 'Zapisy GBIF sprzed 2000 wobec HOLAS 3, na tej samej siatce 5 km' },
      B: { label: 'HOLAS II i 3', hint: 'Dwie oceny HELCOM, kwadrat po kwadracie' },
      C: { label: 'HELCOM i NOVANA', hint: 'Ocena regionalna wobec duńskiego monitoringu terenowego (NOVANA oczekuje)' },
      D: { label: 'Obserwacje i mapy', hint: 'Obserwacje terenowe wobec map siedlisk traw EMODnet' },
      E: { label: 'Własne', hint: 'Dowolne dwa zbiory: wybierz je po lewej i po prawej' }
    },
    compare: {
      levels: { same: 'ten sam zbiór', harmonised: 'ta sama siatka', caution: 'porównuj ostrożnie', notComparable: 'nieporównywalne wprost' },
      notes: {
        sameGrid: 'Oba używają siatki 5 km HELCOM, więc kwadraty pasują jeden do jednego.',
        holasShared: 'HOLAS 3 korzysta z wielu danych HOLAS II: {n} z {m} kwadratów HOLAS II jest też w HOLAS 3, a {k} kwadratów jest tylko w HOLAS 3.',
        holasDepth: 'HOLAS 3 ocenia tylko głębokości poniżej 10 m.',
        noTimeSeries: 'Dwie oceny to nie szereg czasowy: różnice łączą nowe dane, nowe metody i prawdziwą zmianę.',
        effort: 'Zapisy historyczne zależą od tego, gdzie szukano: kwadrat bez zapisów nie jest kwadratem bez trawy.',
        units: 'Różne jednostki przestrzenne (punkty, kwadraty, poligony), więc nakładanie się jest przybliżone.',
        kinds: 'Różne rodzaje dowodów (zapisy, oceny, dane terenowe, mapy siedlisk).',
        modelled: 'Jedna strona to model: pokazuje, gdzie siedlisko mogłoby być, a nie gdzie trawę zaobserwowano.',
        danishOnly: 'NOVANA obejmuje tylko wody duńskie.',
        ospar: 'Warstwa traw EMODnet nie ma prawie danych w Bałtyku Właściwym: puste obszary to luki, nie brak.',
        germanOnly: 'Mapa biotopów HUB obejmuje tylko wybrzeże niemieckie.',
        pending: 'Jedna strona nie ma jeszcze wczytanych danych.'
      }
    },
    legend: {
      square: 'kwadrat 5 km z',
      doubtful: 'przy dnie poniżej 5 PSU',
      doubtfulTip: 'Kwadraty z HOLAS 3, gdzie mediana zasolenia przy dnie jest poniżej 5 PSU, czyli według zwykłej granicy za słodko dla Zostera marina; są blade, nie usunięte.',
      record: 'jeden zapis',
      cluster: 'kilka zapisów (liczba w kółku)',
      cover: 'pokrycie, % miękkiego dna (0–100)',
      coverAbsent: '0% (szukano, brak)',
      outline: 'obszar objęty mapą',
      layers: {
        seagrass_eov_poly_2025: 'zmapowana łąka',
        seagrass_eov_points_2025: 'zapis trawy morskiej',
        eusm2025_msfd_bbht_and_eunis2019_conf: 'pewność (ciemniej = wyższa)'
      },
      noData: 'brak zapisu ≠ brak trawy',
      noDataTip: 'Pusta mapa oznacza, że ten zbiór nic tam nie ma: miejsca, których nikt nie badał ani nie zgłosił, wyglądają tak samo jak miejsca bez trawy.',
      countPoints: '{n} zapisów',
      countSquares: '{n} kwadratów'
    },
    loading: 'wczytywanie…',
    error: 'nie udało się wczytać',
    retry: 'Ponów',
    pendingTag: 'oczekuje',
    pendingText: 'Ten zbiór jest opisany, ale niewczytany: jego dane nie są publicznie dostępne. Nic nie jest symulowane w jego miejsce.',
    pendingTitle: 'Brak danych w aplikacji',
    readTitle: 'Jak czytać to porównanie',
    moreNotes: 'więcej ({n})',
    lessNotes: 'mniej',
    modelledTag: 'model',
    area: { aria: 'Obszar: basen HELCOM', all: 'Cały Bałtyk', remoteNote: 'Do basenu przycinane są tylko warstwy rysowane przez aplikację; warstwy EMODnet pokazują cały widok.' },
    otherLayers: 'Inne warstwy mapy',
    clickHint: 'Kliknij mapę, by zobaczyć, co o danym miejscu mówi każdy zbiór.'
  },
  panel: {
    feature: 'Co kliknięto',
    profile: 'Wszystkie dowody w tym miejscu',
    cluster: '{n} zapisów',
    zoomIn: 'Przybliż',
    openRecord: 'Zapis w GBIF',
    more: '+{n} kolejnych zapisów',
    remote: 'Warstwa EMODnet: jej odpowiedź dla tego miejsca jest na liście poniżej.',
    keys: {
      records: 'Zapisy',
      years: 'Lata',
      doubtful: 'przy dnie poniżej 5 PSU',
      inHolas3: 'Także w HOLAS 3',
      square: 'Kwadrat',
      uncertainty: 'Niepewność położenia',
      dataset: 'Zbiór',
      cover: 'Pokrycie',
      depth: 'Głębokość',
      transect: 'Transekt'
    },
    yes: 'tak',
    no: 'nie',
    basis: {
      HUMAN_OBSERVATION: 'obserwacja',
      PRESERVED_SPECIMEN: 'okaz zielnikowy',
      MATERIAL_SAMPLE: 'próbka',
      FOSSIL_SPECIMEN: 'okaz kopalny',
      OBSERVATION: 'obserwacja',
      OCCURRENCE: 'występowanie',
      MACHINE_OBSERVATION: 'obserwacja automatyczna',
      LITERATURE: 'literatura'
    },
    confidence: { '1': 'niska', '2': 'średnia', '3': 'wysoka' }
  },
  profile: {
    title: 'Co mówią dane w tym miejscu',
    outside: 'poza basenami HELCOM',
    absence: 'Pusta odpowiedź oznacza, że zbiór nic tu nie ma, a nie że trawy brak.',
    loading: 'szukanie…',
    error: 'nie udało się odpytać (spróbuj później)',
    pending: 'brak wczytanych danych (oczekuje)',
    records: '{n} zapisów w promieniu {km} km',
    noRecords: 'brak zapisów w promieniu {km} km',
    inSquare: 'zgłoszona w tym kwadracie 5 km',
    noSquare: 'niezgłoszona w tym kwadracie',
    eovPolygon: 'wewnątrz zmapowanego poligonu łąki (źródło {map})',
    eovPoints: '{n} zapisów w promieniu {km} km',
    eovNone: 'nic w promieniu {km} km',
    hubYes: 'wewnątrz biotopu zostery ({code})',
    hubNone: 'w obszarze mapy, ale bez biotopu zostery tutaj',
    hubOutside: 'poza obszarem objętym mapą',
    eusmNone: 'brak klasy (ląd albo poza modelem)',
    confNone: 'brak wartości',
    method: 'Pliki aplikacji są przeszukiwane w przeglądarce; warstwy EMODnet są odpytywane na żywo (WFS/WMS). Zapisy szukane są w promieniu 5 km, czyli wielkości kwadratu HELCOM.'
  },
  observatory: {
    collapse: 'Pokaż mniej',
    expand: 'Pokaż więcej',
    minimize: 'Zminimalizuj panel',
    restore: 'Otwórz panel Obserwatorium',
    intro:
      'Łąki traw morskich w Bałtyku widziane przez wszystkie rodzaje dowodów, jakie udało się znaleźć: zapisy historyczne, oceny HELCOM, monitoring terenowy, mapy siedlisk, modele i obrazy satelitarne. Każde źródło zachowuje swoje znaczenie: zapisy to nie powierzchnia łąk, modele to nie obecność, a miejsce bez danych to nie miejsce bez trawy.',
    numbers: {
      records: { kind: 'Zapisy występowania', source: 'GBIF, sprzed 2000', unit: 'zapisów', note: '{a}–{b}, z {d} zbiorów. Miejsca, gdzie roślinę znaleziono, nie powierzchnia łąk.' },
      assessment: {
        kind: 'Oceny HELCOM',
        source: 'kwadraty 5 × 5 km z Zostera marina',
        unit: 'kwadratów',
        holas3: 'HOLAS 3 · 2016–2021',
        holas2: 'HOLAS II · 2011–2016',
        shared: 'w obu',
        only3: 'tylko w HOLAS 3',
        only2: 'tylko w HOLAS II',
        note: 'Obie oceny dzielą większość danych, więc nie są dwoma niezależnymi obrazami.'
      },
      satellite: { kind: 'Analiza satelitarna', source: 'Sentinel-2, ramki 20 × 20 km', unit: 'ramki', note: 'analiza co rok, {a}–{b}; roślinność podwodna, nie gatunek', estimate: '≈ {ha} ha roślinności dennej w {n} ramkach: szacunek satelitarny (średnia z lat wiarygodnych; {lo}–{hi} ha zależnie od progu), nie powierzchnia łąk' }
    },
    legend: {
      title: 'Na mapie',
      toggle: 'Pokaż lub ukryj: {layer}',
      holas3: 'kwadrat HOLAS 3 z Zostera marina',
      holas3Doubt: 'to samo, gdzie zasolenie przy dnie jest poniżej 5 PSU',
      holas3DoubtShort: 'poniżej 5 PSU (wątpliwe)',
      frames: 'ramki analiz Sentinel-2',
      limit: 'granica Bałtyku (HELCOM)',
      meta: {
        holas3: 'Ocena · HELCOM HOLAS 3 (2023) · kwadraty 5 km · zapisy 2000–2021',
        holas3Doubt: 'Ocena, wątpliwa: według predyktora zasolenia HELCOM woda jest dla trawy morskiej zbyt słodka',
        frames: 'Analiza satelitarna · Sentinel-2 · 20 × 20 km · 2017–2026',
        limit: 'Odniesienie · HELCOM, linia w Skagerraku'
      }
    },
    mapHint: 'Kliknij mapę, by zobaczyć wszystkie dowody w danym miejscu.',
    limitsTitle: 'Zasięg i ograniczenia',
    limits: [
      'Zapisy historyczne są nierówne: 71% zapisów sprzed 2000 pochodzi ze Szwecji, prawie nic z Polski i krajów bałtyckich.',
      'Kwadraty HOLAS to obecność gdzieś na 25 km², nie powierzchnia łąki; HOLAS 3 obejmuje tylko głębokości poniżej 10 m.',
      'HOLAS II i HOLAS 3 dzielą większość danych, więc nie są dwoma niezależnymi obrazami.',
      'Duński monitoring terenowy (NOVANA) nie jest jeszcze publiczny i nie jest pokazany; nic nie jest symulowane w jego miejsce.',
      'Warstwa traw EMODnet nie ma prawie nic w Bałtyku Właściwym; EUSeaMap to model siedlisk, nie mapa traw.',
      'Analizy satelitarne wykrywają ciemną roślinność podwodną, nie gatunek, i zależą od przejrzystości wody.'
    ]
  },
  data: {
    title: 'Otwarte dane',
    intro:
      'Każdy zbiór danych użyty w Obserwatorium, ze źródłem, okresem, zasięgiem, rozdzielczością, licencją i przetwarzaniem. Pliki przygotowane przez Sea Meadows można pobrać tutaj; dane, które dostawca udostępnia sam, prowadzą do oficjalnego pobierania.',
    filtersAria: 'Filtruj zbiory danych',
    filters: { source: 'Źródło', category: 'Dowód', region: 'Obszar', period: 'Czas', all: 'Wszystkie', reset: 'Wyczyść filtry' },
    periods: { before2000: 'przed 2000', from2000: 'od 2000', undated: 'bez daty (modele, mapy)' },
    count: '{n} z {m} zbiorów',
    none: 'Żaden zbiór nie pasuje do tych filtrów.',
    download: 'Pobierz',
    official: 'Oficjalne pobieranie',
    derivedCsv: 'Pliki CSV powstają w przeglądarce z opublikowanego GeoJSON: długość i szerokość geograficzna (punktu lub środka kwadratu), potem wszystkie atrybuty. Przy ponownym użyciu zachowaj uznanie autorstwa każdego źródła.',
    noRedistribution: 'Pobierz u dostawcy',
    pending: 'Brak wczytanych danych: nie są publicznie dostępne. Krok wczytywania opisuje tools/pipeline/novana_ingest.mjs.',
    viewOnMap: 'Pokaż w eksploratorze',
    metadata: 'Metadane',
    methodTitle: 'Metoda',
    method: [
      'Każdy zbiór należy do swojej klasy dowodów (zapisy występowania, ocena regionalna, obserwacje terenowe, mapy siedlisk, siedlisko modelowane) i nigdy nie jest łączony z innym.',
      'Pliki lokalne powstają w krokach tools/pipeline z oficjalnych plików, w dniu pobrania podanym przy każdym zbiorze; surowe pliki nie są publikowane.',
      'Siatki HELCOM są odtwarzane do kwadratów 5 km, więc HOLAS II, HOLAS 3 i zapisy historyczne można porównać kwadrat po kwadracie.',
      'Warstwy EMODnet nie są kopiowane: są rysowane i odpytywane na żywo z serwisów EMODnet.',
      'Zbiory, których nie da się pozyskać, są oznaczone jako oczekujące i nigdy nie zastępuje się ich danymi symulowanymi.'
    ],
    attributionTitle: 'Uznanie autorstwa',
    attribution: 'Prosimy cytować oryginalne źródła tak:',
    exportsPending: 'Zaawansowany eksport (GeoTIFF własnych rastrów aplikacji) i API są zaplanowane na późniejszy etap.'
  }
};

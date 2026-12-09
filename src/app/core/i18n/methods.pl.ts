import { MethodsDict } from './methods.types';
import { refsFor } from './methods.refs';

export const METHODS_PL: MethodsDict = {
  view: 'Dane i metodyka',
  kicker: 'O danych',
  title: 'Dane i metodyka',
  intro:
    'Co pokazuje ta strona, skąd pochodzi każda warstwa, jakiego rodzaju to informacja i czego nie da się z niej wyczytać. Przeczytaj to, zanim użyjesz mapy lub liczby z tej strony w raporcie albo prezentacji.',
  toc: {
    status: 'Status naukowy',
    kinds: 'Trzy rodzaje informacji',
    layers: 'Każda warstwa',
    limits: 'Ograniczenia i niepewność',
    benefits: 'Zmierzone tu czy w literaturze?',
    restoration: 'Odtwarzanie: standard dowodów',
    refs: 'Bibliografia'
  },
  status: {
    title: 'Status naukowy tej strony',
    text: [
      'Łąki podwodne (Sea Meadows) to oparte na danych źródło informacji o trawie morskiej (Zostera marina) i innych łąkach podwodnych Bałtyku. Łączy opublikowane zapisy występowania, oficjalne oceny HELCOM, monitoring terenowy, mapy siedlisk, modele środowiskowe i własne analizy satelitarne, a każde z nich opisuje jako to, czym jest.',
      'To, co mogą pokazać mapy, zależy od dostępności, jakości i rozdzielczości danych źródłowych. Zapisy historyczne, nowsze obserwacje, interpretacje zdjęć satelitarnych i modelowane siedliska są rozdzielone w warstwach, legendach i tekstach.',
      'Część wyników jest wstępna: coroczne analizy satelitarne, szacunki zakopywania węgla i biogenów oraz scenariusz czystszej wody. Służą porównaniom i dyskusji, nie przeszły niezależnej recenzji naukowej i nie należy ich traktować jako ostatecznych ocen ekologicznych.'
    ]
  },
  kinds: {
    title: 'Trzy rodzaje informacji',
    intro: 'Każda warstwa, pozycja legendy i liczba na stronie należy do jednego z trzech rodzajów. Odpowiadają na różne pytania i nie wolno czytać jednego jako drugiego.',
    names: { observed: 'Obserwacje', interpretation: 'Interpretacja', modelled: 'Model lub potencjalne występowanie' },
    defs: {
      observed:
        'Udokumentowane obserwacje: zapisy występowania, badania terenowe i monitoring oraz oceny, które takie zapisy uogólniają (np. kwadraty HELCOM 5 × 5 km). Mówią, gdzie coś zanotowano, kiedy i z jaką dokładnością.',
      interpretation:
        'Wnioski wyciągnięte z danych za pomocą metody: klasyfikacja zdjęć satelitarnych jako „roślinność denna”, porównanie lat, sprawdzenie wobec niezależnych danych i oceny stanu wobec progów.',
      modelled:
        'Miejsca, w których środowisko uznano za odpowiednie albo siedlisko przewiduje model, ale samych roślin nie potwierdzono: warunki dla łąk morskich i ramienic, klasy siedlisk EUSeaMap, scenariusz czystszej wody.'
    },
    examples: {
      observed: 'Na tej stronie: zapisy GBIF sprzed 2000 r., kwadraty HELCOM HOLAS II i HOLAS 3, transekty NOVANA, zapisy łąk EMODnet, zapisy drobnej trawy morskiej.',
      interpretation: 'Na tej stronie: coroczne analizy Sentinel-2 (roślinność podwodna, zmiana, okresy, występowanie roślinności, mozaiki), ich weryfikacja, stan chlorofilu w opowieści.',
      modelled: 'Na tej stronie: warunki dla łąk morskich i ramienic, warunki na obszarach, EUSeaMap 2025, predyktory HELCOM, scenariusz czystszej wody i szacunki zakopywania.'
    },
    rules: [
      'Modelowane warunki to potencjalne siedlisko, nie zasięg trawy morskiej: w miejscu ze wszystkimi czterema warunkami łąki może nie być wcale.',
      'Zapisy historyczne mówią, gdzie trawę morską zanotowano, a nie że nadal tam rośnie; kwadrat ze starym zapisem i bez nowego nie dowodzi straty.',
      'Brak zapisu nie jest dowodem braku: większości dna Bałtyku nigdy nie badano pod kątem trawy morskiej.',
      'Analizy satelitarne wykrywają ciemną roślinność denną, nie gatunek: może to być zostera, inne rośliny zakorzenione, takie jak rdestnice, rupia czy ramienice, albo glony.'
    ]
  },
  layers: {
    title: 'Każda warstwa: pochodzenie i ograniczenia',
    intro:
      'Jedna karta na zbiór danych lub warstwę mapy, pogrupowane według rodzaju informacji. Fakty pochodzą z metadanych dostawcy odczytanych w dniu pobrania; pole, którego dostawca nie podaje, ma oznaczenie „nie udokumentowano”.',
    cols: {
      layer: 'Warstwa',
      kind: 'Rodzaj informacji',
      producer: 'Autor',
      period: 'Okres danych',
      coverage: 'Zasięg',
      resolution: 'Rozdzielczość / dokładność położenia',
      processing: 'Przetwarzanie na tej stronie',
      limits: 'Główne ograniczenia',
      retrieved: 'Pobrano'
    },
    notDocumented: 'nie udokumentowano',
    kindNotes: {
      holas3:
        'Obserwacje uogólnione przez HELCOM do kwadratów 5 × 5 km. Dla Estonii HELCOM dodał swój model występowania zostery, więc tam kwadraty są częściowo modelowane.',
      holas2: 'Obserwacje uogólnione przez HELCOM do kwadratów 5 × 5 km; dzieli wiele danych z HOLAS 3.',
      'gbif-hist-grid': 'Obserwacje przeniesione przez Sea Meadows na kwadraty HELCOM 5 × 5 km: kwadrat oznacza zapis, nie łąkę.',
      'emodnet-eov': 'Zestawione zapisy z różnych lat i różnymi metodami; wiele nie ma daty.',
      'emodnet-hub': 'Dane z badań połączone z modelowaniem; dostawca nie podaje, które poligony są obserwacją, a które modelem.',
      's2-sites': 'Klasyfikacja odbicia światła na zdjęciach satelitarnych: wnioskuje o roślinności dennej nieznanego gatunku; to nie jest obserwacja trawy morskiej.',
      'helcom-predictors': 'Wyniki modeli i reanaliz środowiskowych (głębokość, głębokość Secchiego, zasolenie, podłoże); nie są obserwacjami trawy morskiej.',
      potential: 'Model progowy na predyktorach HELCOM według definicji HELCOM HUB: potencjalne siedlisko, nie występowanie.',
      'conditions-grid': 'Ten sam model progowy zsumowany na kwadraty i podakweny: potencjalne siedlisko, nie występowanie.'
    },
    extra: [
      {
        name: 'Analizy roczne: roślinność podwodna, zmiana, okresy, występowanie roślinności',
        kind: 'interpretation',
        producer: 'Sea Meadows, ze zdjęć Copernicus Sentinel-2 L2A (archiwum Earth Search)',
        period: '2017–2026, jedna scena z późnego lata na rok',
        coverage: 'Dwie ramki 20 × 20 km: Fehmarn – Zatoka Kilońska i Zatoka Pucka',
        resolution: 'piksele 10 m',
        processing:
          'Każdy piksel porównuje się z jego najjaśniejszym stanem z lat 2017–2026; co najmniej o 40% ciemniejszy liczy się jako porośnięty (próg 0,6, pokazany zakres 0,5–0,7); sceny mętne i nietypowe są oznaczane i pomijane w trendach (tools/pipeline/site_analysis.py).',
        limits:
          'Nie rozpoznaje gatunku; mętna woda, fale i odblaski słońca przyciemniają dno; roślinność gęsta co roku nie ma jasnego stanu i może zostać pominięta; pod chmurami liczby są dolnym oszacowaniem; projekt nie prowadzi walidacji terenowej.'
      },
      {
        name: 'Analizy roczne: mozaika roczna i jakość obserwacji',
        kind: 'interpretation',
        producer: 'Sea Meadows, ze zdjęć Copernicus Sentinel-2 L2A',
        period: '15 lipca – 30 września każdego roku (czerwiec lub październik do uzupełnienia luk)',
        coverage: 'Te same dwie ramki',
        resolution: 'piksele 10 m',
        processing: 'Mediana czystych obserwacji po sprawdzeniu każdej sceny pod kątem chmur i ich cieni, odblasków słońca, mętnej wody lub zakwitów i wątpliwej korekcji atmosferycznej (tools/pipeline/s2_mosaic.mjs, docs/s2-mosaic.md).',
        limits: '„Niewystarczające dane optyczne” oznacza brak użytecznej obserwacji; nigdy nie jest czytane jako brak roślinności.'
      },
      {
        name: 'Batymetria mapy podkładowej (EMODnet Digital Bathymetry)',
        kind: 'modelled',
        producer: 'Konsorcjum EMODnet Bathymetry',
        period: 'Zestawienie pomiarów z wielu lat (daty poszczególnych pomiarów: nie udokumentowano na tej stronie)',
        coverage: 'Morza europejskie',
        resolution: 'siatka 1/16 minuty kątowej (ok. 115 m)',
        processing: 'Rysowana jako cieniowana rzeźba dna; używana w regułach głębokości analiz rocznych (tools/pipeline/basemap.py).',
        limits: 'Powierzchnia siatkowa, częściowo interpolowana: zgrubna tam, gdzie pomiarów jest mało, i w wąskich pasach przybrzeżnych.'
      },
      {
        name: 'Mapa opowieści: zapisy łąk trawy morskiej u wybrzeży Europy',
        kind: 'observed',
        producer: 'EMODnet Seabed Habitats, Seagrass cover (EOV) 2025, przetworzone przez Sea Meadows; ląd z Natural Earth 1:50m',
        period: 'Różne daty badań (zestawienie zapisów; wiele bez daty)',
        coverage: 'Europa od Portugalii po Morze Czarne i północną Norwegię',
        resolution: 'kwadraty 20 km, odczytane z serwisu mapowego dostawcy przy 1 km na piksel',
        processing: 'Punkty ze statusem „Present” (ok. 14 tys. pozostałych, głównie zapisów braku, pominięto) i wszystkie zmapowane poligony łąk, narysowane przez WMS EMODnet w EPSG:3035; kwadrat się liczy, gdy narysowano w nim choć jeden piksel (tools/pipeline/europe_seagrass.mjs).',
        limits: 'Tylko to, co przekazano do EMODnet: puste wybrzeża to często luki w danych (np. Estonia i Finlandia). Symbol punktu może zaświecić sąsiedni kwadrat. Kwadraty oznaczają zapisy łąk dowolnego gatunku traw morskich, nie powierzchnię łąk.'
      },
      {
        name: 'Mapa opowieści: stan chlorofilu a w podakwenach',
        kind: 'interpretation',
        producer: 'HELCOM, ocena eutrofizacji HOLAS 3 (jak podano w State of the Baltic Sea 2023)',
        period: '2016–2021',
        coverage: 'Jednostki oceny otwartego morza Bałtyku',
        resolution: 'Całe jednostki oceny',
        processing: 'Podakweny w dobrym stanie przepisano ręcznie na mapę opowieści; nie używa się pliku danych.',
        limits: 'Stan wobec progów HELCOM, nie pomiar; tylko jednostki otwartego morza, wody przybrzeżne ocenia się osobno.'
      },
      {
        name: 'Mapa opowieści: średnie zasolenie powierzchniowe',
        kind: 'modelled',
        producer: 'HELCOM Map and Data Service, warstwa tła „surface salinity mean” (250 m)',
        period: 'nie udokumentowano',
        coverage: 'Obszar HELCOM',
        resolution: '250 m',
        processing: 'Przepróbkowane i narysowane w skali rozciągniętej poniżej 10 PSU (tools/pipeline/entry_map.py).',
        limits: 'Wieloletnia średnia przy powierzchni; zasolenie przy dnie, ważne dla trawy morskiej, może być inne.'
      }
    ],
    more:
      'Granice na mapach (granica Bałtyku według HELCOM, podakweny HELCOM 2022) to linie odniesienia, nie dane o łąkach. Licencje i pliki do pobrania każdego zbioru są na stronie „Otwarte dane”; każdy krok przetwarzania jest w katalogach tools/pipeline i docs/ publicznego repozytorium projektu.'
  },
  limits: {
    title: 'Ograniczenia i niepewność',
    intro: 'Te ograniczenia dotyczą całej strony. Ograniczenia poszczególnych warstw są na ich kartach powyżej i w „O zbiorze danych”.',
    items: [
      {
        title: 'Niepełne zapisy historyczne',
        text: 'Zapisy sprzed 2000 r. pochodzą z rozproszonych badań, zielników i literatury. Jest ich mało, są nierówno rozmieszczone, a wiele odpada, bo ich licencja nie jest otwarta (większość estońskich) albo położenie jest zbyt niepewne.'
      },
      {
        title: 'Różne metody i daty',
        text: 'Zapisy, transekty, mapy siedlisk i oceny zbierano różnymi metodami, na różnych głębokościach i w różnych latach. Różnice między dwiema warstwami to często różnice w danych, nie w łąkach.'
      },
      {
        title: 'Niepewność położenia i rozdzielczość',
        text: 'Kwadraty HELCOM mają 5 × 5 km: kwadrat oznacza obszar z zapisem, nie samą łąkę. Modele działają na komórkach 250 m i pomijają wąskie pasy przybrzeżne. Stare zapisy mogą mieć położenie podane z dokładnością do kilku kilometrów.'
      },
      {
        title: 'Rozpoznanie gatunku',
        text: 'Zapisy mogą być błędnie oznaczone, a Zostera marina rośnie razem z rdestnicami, rupią, zamętnicą i ramienicami. Zdjęcia satelitarne nie odróżnią ich od siebie ani od mat glonów.'
      },
      {
        title: 'Luki w zasięgu',
        text: 'Intensywność badań i udostępniania danych różni się między krajami: nie każdy kraj przekazał dane do HOLAS 3, wybrzeże obwodu kaliningradzkiego opiera się na starszych zbiorach, a zapisów łąk EMODnet w Bałtyku Właściwym prawie nie ma. Puste obszary to często luki w danych.'
      },
      {
        title: 'Obserwacja a model',
        text: 'Warstwy warunków to prosty model progowy. Pomijają falowanie, zdzieranie dna przez lód, temperaturę, wyjadanie przez zwierzęta, dynamikę osadów, niszczenie mechaniczne i historię zasiedlenia, a opierają się na wieloletnich średnich zmiennych przewidywanych przez modele.'
      },
      {
        title: 'Nakładanie się nie jest przyczynowością',
        text: 'To, że dwie warstwy się pokrywają albo że łąki zmieniały się w czasie zmian jakości wody, nie dowodzi, że jedno spowodowało drugie. Strona nie testuje hipotez przyczynowych.'
      },
      {
        title: 'Migawki satelitarne',
        text: 'Analizy roczne opierają się na jednej scenie na rok (albo mozaice z krótkiego sezonu). Mętność, zakwity, fale i odblaski zmieniają to, co widać; wyniki to wskaźniki do porównywania lat, nie inwentaryzacja powierzchni łąk.'
      }
    ],
    inventory:
      'Żadna mapa na tej stronie nie jest pełną ani ostateczną inwentaryzacją bałtyckich łąk trawy morskiej. Czytaj każdą warstwę jako to, czym jest: gdzie trawę morską zanotowano, gdzie wykryto roślinność albo gdzie warunki są odpowiednie.'
  },
  benefits: {
    title: 'Funkcje ekosystemu: udokumentowane w literaturze czy zmierzone tutaj?',
    intro:
      'Łąki trawy morskiej mają funkcje dobrze opisane w literaturze naukowej. Ten projekt nie mierzy żadnej z nich w pokazanych miejscach. Liczby dotyczące węgla, azotu i fosforu na stronie to szacunki poglądowe zbudowane ze stawek z literatury, nie pomiary.',
    cols: { fn: 'Funkcja', literature: 'W literaturze naukowej', here: 'Na tej stronie', sources: 'Źródła' },
    rows: [
      {
        fn: 'Magazynowanie i zakopywanie węgla',
        literature: 'Osady łąk trawy morskiej magazynują i zakopują węgiel organiczny; tempo bardzo różni się między regionami i w części Bałtyku jest niskie.',
        here: 'Nie zmierzono. „Łąki w liczbach” mnożą powierzchnię wykrytej roślinności (gatunek nieznany) przez stawki zakopywania łąk zostery z Danii i Finlandii: poglądowy rząd wielkości.',
        sources: 'Fourqurean i in. 2012; Röhr i in. 2016'
      },
      {
        fn: 'Zakopywanie azotu i fosforu',
        literature: 'Osady łąk zatrzymują azot i fosfor; zanik łąk może uwolnić zmagazynowany węgiel i azot.',
        here: 'Nie zmierzono. Oszacowano jak wyżej z zakopywania węgla i stosunków N:C i P:C w osadzie. Zakopanie to magazynowanie w dnie, nie zmniejszenie ładunków docierających do morza.',
        sources: 'Kindeberg i in. 2018; Moksnes i in. 2021'
      },
      {
        fn: 'Siedlisko ryb i innych zwierząt',
        literature: 'Łąki są miejscem wzrostu i żerowania młodych ryb, a śledź atlantycki składa ikrę na roślinności dennej.',
        here: 'Nie zmierzono.',
        sources: 'Boström i in. 2014; Kanstinger i in. 2018'
      },
      {
        fn: 'Stabilizacja osadów i przejrzystość wody',
        literature: 'Liście tłumią fale i prądy, korzenie i kłącza wiążą osad, co może poprawiać lokalną przejrzystość wody.',
        here: 'Nie zmierzono.',
        sources: 'Boström i in. 2014'
      },
      {
        fn: 'Potencjał odtworzenia',
        literature: 'Nasadzenia udają się częściej w dużej skali, tam, gdzie usunięto pierwotne presje, i w pobliżu istniejących łąk; przeżywalność jest zmienna.',
        here: 'Nie oceniano. Warstwy warunków pokazują, gdzie środowisko spełnia definicje HELCOM, a nie, gdzie odtworzenie by się udało.',
        sources: 'van Katwijk i in. 2016'
      }
    ],
    rules: [
      'Eutrofizacja, przez ograniczenie światła, jest powszechnie uznawana za jedną z głównych presji na bałtyckie łąki, ale nie jedyny czynnik: o tym, gdzie rosną łąki, decydują też głębokość, osad, ruchy wody i lód, zasolenie, temperatura, wyjadanie i niszczenie mechaniczne.',
      'Odtwarzanie łąk nie zastąpi ograniczenia dopływu biogenów u źródła; w najlepszym razie je uzupełnia.',
      'Liczb z innych regionów ani z literatury nie przenosi się na pokazane tu miejsca tak, jakby zostały tam zmierzone.'
    ]
  },
  restoration: {
    title: 'Odtwarzanie i powrót łąk: standard dowodów',
    intro:
      'Posadzenie pędów to nie to samo co odtworzenie łąki. Opowieść wymienia projekty odtwarzania; tabela poniżej mówi, co każdy z nich, w przytoczonym tu źródle, rzeczywiście podaje, a czego nie udokumentowano.',
    stagesTitle: 'Etapy, od najsłabszego do najmocniejszego dowodu powodzenia',
    stages: [
      { name: 'Posadzenie lub przesadzenie:', def: 'pędy lub nasiona umieszczone w dnie (powierzchnia, liczba pędów).' },
      { name: 'Przeżycie krótkoterminowe:', def: 'odsetek posadzonych pędów żywych po tygodniach lub miesiącach.' },
      { name: 'Ukorzenienie się (zadomowienie):', def: 'rośliny przeżywają co najmniej jeden lub dwa pełne sezony, łącznie z zimą.' },
      { name: 'Wzrost i rozmnażanie:', def: 'gęstość pędów rośnie przez wzrost wegetatywny; kwitnienie i zawiązywanie nasion.' },
      { name: 'Rozprzestrzenianie się:', def: 'powierzchnia łąki rośnie poza posadzone poletka.' },
      { name: 'Długoterminowe odtworzenie ekosystemu:', def: 'samopodtrzymująca się łąka przez wiele lat, z funkcjami zmierzonymi wobec stanu wyjściowego i miejsc kontrolnych.' }
    ],
    tableIntro:
      'Przy twierdzeniu o sukcesie szukaj okresu monitoringu, stanu wyjściowego, liczby poletek lub miejsc, wielkości próby, miejsc kontrolnych lub referencyjnych i zmierzonego wyniku. Czego nie podano poniżej, tego nie udokumentowano na tej stronie; sprawdź stronę projektu.',
    cols: { project: 'Projekt lub badanie', reported: 'Co podano (w przytoczonym źródle)', stage: 'Najwyższy udokumentowany etap', details: 'Szczegóły monitoringu' },
    rows: [
      {
        project: 'Światowy przegląd 1786 prób nasadzeń (van Katwijk i in. 2016)',
        reported: 'Przetrwało szacunkowo 37% prób; lepsze wyniki przy dużych nasadzeniach, w miejscach uwolnionych od dawnych presji i blisko zdrowych łąk.',
        stage: 'Przeżycie krótkoterminowe (metaanaliza)',
        details: 'Recenzowana metaanaliza; definicje przeżycia i okresy różnią się między próbami.'
      },
      {
        project: 'Zatoka Pucka, opisywany naturalny powrót',
        reported: 'Ok. 16 km² zostery w 1987 r. i ok. 48 km² w 2009 r. podawane z drugiej ręki (Jankowska 2017; Boström i in. 2014, informacja ustna).',
        stage: 'Nie ustalono',
        details: 'Pierwotne kartowania i ich metody nie są udokumentowane; mapa siedlisk z 2013 r. daje ok. 3,2 km² łąk zostery (Węsławski i in. 2013), a badanie modelowe z 2025 r. wskazuje utratę 84–99% pokrycia z 1957 r. (Janowski i in. 2025). Czy i w jakim stopniu łąki wróciły, jest niepewne.'
      },
      {
        project: 'Uniwersytet Południowej Danii, fiordy Horsens i Vejle',
        reported: '14 400 pędów na 51 × 78 m w fiordzie Horsens; po dwóch latach ok. 70 razy więcej pędów (ok. 1 005 000), a powierzchnia porośnięta z 768 do 1282 m². 84 000 pędów na 3,43 ha w fiordzie Vejle.',
        stage: 'Wzrost i rozprzestrzenienie (2 lata, jedno poletko)',
        details: 'Komunikat uczelni (2022), nie recenzowane badanie; nie podano daty posadzenia, powtórzeń ani miejsc kontrolnych, a podany w nim przyrost powierzchni („ok. 30%”) nie zgadza się z jego liczbami (ok. 67%).'
      },
      {
        project: 'GEOMAR, ZOBLUC (Niemcy)',
        reported: 'Nurkowie-wolontariusze przesadzają pędy, ok. 8 na m², w dziewięciu miejscach od Holnis po Fehmarn.',
        stage: 'Posadzenie',
        details: 'Przeżywalność i monitoring: nie udokumentowano tutaj.'
      },
      {
        project: 'Tænketanken Hav, Danmark Planter Ålegræs',
        reported: 'Ponad 4000 osób posadziło 2,3 ha w 91 nasadzeniach od 2024 r.',
        stage: 'Posadzenie',
        details: 'Strona projektu nie podaje danych o przeżywalności ani zadomowieniu; mówi, że Uniwersytet Południowej Danii kontroluje jakość danych zbieranych przez wolontariuszy.'
      },
      {
        project: 'Uniwersytet w Göteborgu, ZORRO (Szwecja)',
        reported: 'Podręcznik z 2025 r. podsumowuje 59 nasadzeń w 37 miejscach od 2011 r.',
        stage: 'Zależnie od nasadzenia',
        details: 'Wyniki poszczególnych nasadzeń są w podręczniku; nie streszczono ich tutaj.'
      },
      {
        project: 'Fundacja Johna Nurminena, Metsähallitus, miasto Helsinki',
        reported: 'Zostera posadzona przy Lauttasaari w 2024 i 2025 r.; po ok. roku pędy rosną i rozprzestrzeniają się na najpłytszych poletkach („ostrożnie pozytywne”).',
        stage: 'Przeżycie krótkoterminowe',
        details: 'Nie podano liczby pędów, powierzchni ani przeżywalności; planowane są kolejne nurkowania (komunikat miasta Helsinki, 2026).'
      },
      {
        project: 'Uniwersytet w Tartu (Estonia)',
        reported: 'Zostera posadzona na 2–5 m w trzech miejscach przy wyspie Prangli w 2022 r.',
        stage: 'Posadzenie',
        details: 'Wynik: nie udokumentowano tutaj.'
      },
      {
        project: 'Uniwersytet Gdański i Fundacja MARE (Polska)',
        reported: 'Pilotażowe nasadzenie sadzonek zostery w Zatoce Puckiej w 2025 r., z porównaniem metod przesadzania.',
        stage: 'Posadzenie (pilotaż)',
        details: 'Wynik: nie udokumentowano tutaj.'
      },
      {
        project: 'Skärgårdsstiftelsen i WWF Szwecja, Skydd under ytan',
        reported: 'Boje cumownicze, by łodzie nie kotwiczyły w łące, i próba przesadzania (2019–2022).',
        stage: 'Ochrona; próba nasadzeń',
        details: 'Wynik próby nasadzeń: nie udokumentowano tutaj.'
      },
      {
        project: 'IOW, SEAGUARD-HIGHRES (Niemcy)',
        reported: 'Szczegółowe modelowanie Zatoki Greifswaldzkiej, by wybrać miejsca, gdzie trawa morska może przetrwać (2025–2029).',
        stage: 'Wybór miejsc (bez nasadzeń)',
        details: 'W toku.'
      },
      {
        project: 'Projekt ZOSTERA, Zatoka Pucka (2010–2015)',
        reported: 'Działania na rzecz przywrócenia naturalnego zasięgu zostery w wewnętrznej Zatoce Puckiej.',
        stage: 'Nie udokumentowano tutaj',
        details: 'Wynik: nie udokumentowano tutaj.'
      }
    ],
    note:
      'Przeżycie krótkoterminowe ani jedno posadzone poletko nie dowodzą długoterminowego odtworzenia. Ta strona nie ocenia żadnego z powyższych projektów; podaje tylko to, co mówią ich źródła.'
  },
  refs: {
    title: 'Bibliografia i pochodzenie danych',
    intro:
      'Najpierw publikacje naukowe i oficjalne raporty, potem zbiory danych. Przy każdej pozycji podano, które twierdzenie lub którą warstwę na tej stronie wspiera. Źródła zdjęć i linki do projektów podano tam, gdzie zostały użyte.',
    literature: 'Publikacje i raporty',
    data: 'Zbiory danych',
    accessed: 'dostęp',
    supports: 'Wspiera:',
    dataSupports: 'warstwę',
    items: refsFor('pl')
  },
  link: 'Dane i metodyka'
};

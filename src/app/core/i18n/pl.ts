import { Dict } from './i18n.types';
import { SOURCES_COMMON } from './sources';
import { OBS_PL } from './obs.pl';
import { METHODS_PL } from './methods.pl';

export const PL: Dict = {
  htmlLang: 'pl',
  docTitle: 'Łąki podwodne Bałtyku · KMD',
  langName: 'Polski',

  settingsTitle: 'Ustawienia',
  themeLabel: 'Motyw',
  themeLight: 'Jasny',
  themeDark: 'Ciemny',
  changeLanguage: 'Język',
  chooseView: 'Wybierz widok',
  stageAriaLabel: 'Mapa Morza Bałtyckiego: łąki morskie dawniej i dziś oraz potencjał łąk podwodnych',

  timelineLabel: 'Rok analizy',
  glossary: 'Pojęcia',
  glossaryDesc: 'Pojęcia i definicje HELCOM używane w aplikacji.',
  close: 'Zamknij',

  appName: 'Łąki podwodne',
  loading: 'Wczytywanie danych…',
  loadError: 'Nie udało się wczytać danych.',
  views: { history: 'Łąki morskie dawniej i dziś', conditions: 'Warunki na obszarach', sites: 'Analizy roczne', numbers: 'Łąki w liczbach' },
  squares: {
    aria: 'Warunki dla łąk morskich na obszarach',
    legendTitle: 'Dno ze wszystkimi czterema warunkami, km² na kwadrat',
    legendTitleSub: 'Dno ze wszystkimi czterema warunkami, km² na podakwen',
    zero: 'brak',
    noShallow: 'brak dna na 1–8 m',
    legendTip:
      'Cztery warunki, których trawa morska (Zostera marina) potrzebuje według definicji HELCOM: dno na głębokości 1–8 m, światło przy dnie (głębokość nie większa niż 2,5 × średnia głębokość Secchiego), zasolenie przy dnie powyżej 6 PSU i dno miękkie (piasek, muł lub osad gruboziarnisty). Kwadraty {km} × {km} km. Modelowane potencjalne siedlisko, nie zaobserwowane łąki.',
    legendTipSub:
      'Cztery warunki, których trawa morska (Zostera marina) potrzebuje według definicji HELCOM: dno na głębokości 1–8 m, światło przy dnie (głębokość nie większa niż 2,5 × średnia głębokość Secchiego), zasolenie przy dnie powyżej 6 PSU i dno miękkie (piasek, muł lub osad gruboziarnisty). 17 podakwenów HELCOM z 2022 r., policzonych z tych samych komórek 250 m co kwadraty. Modelowane potencjalne siedlisko, nie zaobserwowane łąki.',
    hint: 'Kliknij obszar, by zobaczyć jego warunki na słupkach: im wyższy, tym lepiej.',
    headline: 'km² dna ze wszystkimi czterema warunkami',
    ofShallow: 'z {km2} km² na głębokości 1–8 m',
    noShallowHere: 'W tym obszarze nie ma dna na głębokości 1–8 m: brak miejsca dla trawy morskiej.',
    where: '{sub} · {lat}° N, {lon}° E',
    bars: { depth: 'głębokość 1⁠–⁠8 m', light: 'światło', salinity: 'zasolenie', substrate: 'dno miękkie', all: 'wszystkie cztery' },
    tips: {
      depth: 'Odsetek morza w obszarze o głębokości 1–8 m: miejsce, jakie ma trawa morska. Większość Bałtyku jest głębsza, więc ten słupek prawie wszędzie jest niski.',
      light: 'Odsetek dna na 1–8 m, do którego dociera światło: głębokość nie większa niż 2,5 × średnia głębokość Secchiego.',
      salinity: 'Odsetek dna na 1–8 m, gdzie średnie zasolenie przy dnie przekracza 6 PSU; słodsza woda jest dla trawy morskiej zbyt słodka.',
      substrate: 'Odsetek dna na 1–8 m, które jest miękkie: piasek, muł lub osad gruboziarnisty, a nie skała.',
      all: 'Odsetek dna na 1–8 m, które ma jednocześnie światło, zasolenie i miękkie podłoże.'
    },
    axis: '%, im wyżej, tym lepiej',
    sharesNote: 'Głębokość 1–8 m: odsetek morza w obszarze; pozostałe: odsetki jego dna na 1–8 m.',
    chartAria: 'Warunki w tym obszarze',
    clear: 'Odznacz obszar',
    tip: '{sub}: {km2} km² dna ze wszystkimi czterema warunkami',
    read: 'Kolor mówi, ile dna w obszarze ma wszystkie cztery warunki; słupki mówią, które warunki je ograniczają.',
    by: { aria: 'Obszary', squares: 'Kwadraty', subbasins: 'Podakweny HELCOM' }
  },
  siteAria: 'Lokalizacja',
  siteLayerAria: 'Warstwa mapy',
  siteLayers: { cls: 'Roślinność', rgb: 'Zdjęcie', chg: 'Zmiana', periods: 'Okresy', years: 'Występowanie roślinności', mosaic: 'Mozaika', mquality: 'Jakość obserwacji', mdate: 'Daty obserwacji' },
  mosaic: {
    none: 'brak jeszcze mozaiki dla tego roku',
    scenes: 'sceny: {good} dobrych, {limited} ograniczonych, {unsuitable} nieprzydatnych',
    shallow: 'wiarygodna obserwacja na {p}% płytkiego dna',
    dates: 'mediana daty {d}',
    extended: 'luki uzupełnione scenami z czerwca lub października',
    reliable: 'wiarygodna obserwacja',
    limited: 'ograniczona widoczność dna',
    noObs: 'za mało danych optycznych',
    noObsTip: 'W sezonie nie ma przydatnej obserwacji satelitarnej tego dna. Nie mówi to nic o trawie morskiej: to nie jest jej ubytek.',
    datesFrom: 'czerwiec',
    datesTo: 'październik',
    about:
      'Jakość obserwacji satelitarnych. Mozaika to mediana czystych obserwacji Sentinel-2 z 15 lipca – 30 września, po sprawdzeniu każdej sceny pod kątem chmur i ich cieni, odblasku słońca, mętnej lub zakwitniętej wody oraz podejrzanej korekcji atmosferycznej. Wiarygodna: co najmniej trzy dobre obserwacje. Ograniczona widoczność dna: mniej albo ograniczone. Za mało danych optycznych: brak; nigdy nie oznacza braku trawy.'
  },
  siteConditionsAria: 'Warstwy warunków',
  mapNotes: {
    kaliningradLabel: 'Dlaczego obwód kaliningradzki wygląda tak dziwnie?',
    kaliningrad:
      'Dlaczego obwód kaliningradzki wygląda tak dziwnie? Dane do HOLAS 3 przekazały tylko Dania, Niemcy, Estonia i Finlandia, więc kwadraty u jego wybrzeży pochodzą ze starszych zbiorów HELCOM (HOLAS II i baza bioróżnorodności, lata 2000–2021). W Zalewie Wiślanym i Kurońskim leżą w równych odstępach, co ok. 10 km: to ślad danych zapisanych na siatce, a nie kształt łąk. Woda w zalewach jest przy tym za słodka dla trawy morskiej, dlatego mapa rysuje te kwadraty jako wątpliwe. Wzdłuż otwartego brzegu dno szybko opada, a HELCOM wycina z kwadratów wszystko, co głębsze niż 10 m, więc zostają z nich wąskie skrawki.'
  },
  legend: {
    sav: 'roślinność denna',
    bare: 'jasne dno',
    nodata: 'brak danych (chmury)',
    gain: 'przybyło',
    loss: 'ubyło',
    stable: 'porośnięte w obu latach',
    periodsGain: 'częściej w 2024–2026',
    periodsLoss: 'rzadziej w 2024–2026',
    periodsStable: 'porośnięte w obu okresach',
    yearsCaption: 'lat z roślinnością (z {n})',
    yearsPick: 'kliknij słupki, by pokazać ich dno na mapie (kilka naraz)',
    yearsAll: 'pokaż wszystkie',
    yearsTip: 'porośnięte w {k} z {n} lat: {ha} ha',
    yearsTipNone: 'nieporośnięte w żadnym z {n} lat: {ha} ha',
    zostera: 'Warunki dla łąk morskich (model)',
    rooted: 'Warunki dla ramienic (model)',
    hard: 'Fotyczne dno twarde',
    holasZostera: 'Łąki morskie obserwowane (HOLAS 3)',
    holasCharophytes: 'Ramienice obserwowane (HOLAS 3)',
    frames: 'Ramki analiz 20×20 km',
    s2Visible: 'Dno widoczne z orbity',
    s2Seen: 'na ≥ 25% czystych zdjęć z sierpnia i września',
    clarity: 'Światło przy przejrzystości HELCOM',
    clarityZostera: 'nowe warunki dla łąk morskich',
    clarityRooted: 'nowe warunki dla roślin zakorzenionych',
    clarityHard: 'nowe fotyczne dno twarde',
    holasDoubtful: 'wątpliwe: za słodka woda',
    noltei: 'Drobna trawa morska (GBIF)',
    helcomLimit: 'granica Bałtyku (HELCOM)'
  },
  layerHints: {
    seagrass:
      'Fotyczne dno miękkie na głębokości 1–8 m, gdzie zasolenie przy dnie przekracza 6 PSU: warunki HELCOM HUB dla łąk morskich (…1B7). W Zatoce Botnickiej i we wschodniej części Zatoki Fińskiej ich nie ma: woda jest tam za słodka.',
    rooted:
      'Reszta fotycznego dna miękkiego, bez ograniczenia zasolenia: warunki dla ramienic, rdestnic i innych roślin zakorzenionych (HELCOM HUB …1B). W Zatoce Botnickiej i we wschodniej części Zatoki Fińskiej to one tworzą łąki; HOLAS 3 notuje tam ramienice.',
    hard: 'Fotyczne dno skaliste, kamieniste lub głazowe (podłoże HELCOM A): miejsce raczej dla glonów niż roślin zakorzenionych.',
    s2Visible: 'Światło odbite od dna na zdjęciach Sentinel-2 z sierpnia i września 2022–2026: zaznaczone tam, gdzie sygnał dna widać na co najmniej 25% zdjęć, na których to miejsce nie było zakryte chmurami (co najmniej czterech takich zdjęć).',
    holasZostera:
      'HELCOM uogólnia rekordy łąk morskich (trawy morskiej Zostera marina) z lat 2000–2021 do kwadratów 5×5 km przyciętych do głębokości poniżej 10 m, więc kwadrat oznacza obszar z rekordem, a nie samą łąkę. Linia przerywana: zasolenie dna poniżej 5 PSU, za słodka woda dla łąk morskich.',
    holasCharophytes:
      'HELCOM uogólnia rekordy ramienic z lat 2000–2021 do kwadratów 5×5 km przyciętych do głębokości poniżej 10 m. Na północ od Morza Alandzkiego, gdzie woda jest za słodka dla łąk morskich, to ramienice tworzą łąki.',
    frames: 'Ramki 20×20 km z coroczną analizą Sentinel-2; kliknij ramkę, by ją otworzyć.',
    clarity: 'Dno, do którego dotarłoby dość światła, gdyby każdy podakwen osiągnął letni próg przejrzystości HELCOM (głębokość Secchiego).',
    noltei: 'Drobna trawa morska (Zostera noltei), mniejsza krewniaczka trawy tworzącej łąki morskie: rekordy GBIF od 2000 r. (CC0 lub CC BY 4.0, położenie z dokładnością do 1 km). HELCOM nie publikuje mapy tego gatunku.',
    then: 'Kwadraty siatki HELCOM 5×5 km z rekordami łąk morskich (trawy morskiej Zostera marina) sprzed 2000 r. z GBIF, na licencji CC0 lub CC BY 4.0 i z położeniem z dokładnością do 5 km. Przycięte do dna płytszego niż 10 m, które ocenia HOLAS 3, więc obie strony linii są porównywalne. Estonia wygląda na niemal pustą z powodu danych: prawie wszystkie jej dawne rekordy w GBIF mają licencję CC BY-NC, której ta aplikacja nie używa, a reszta ma położenie podane z dokładnością tylko ok. 7 km.',
    now: 'HELCOM HOLAS 3: rekordy łąk morskich z lat 2000–2021, uogólnione przez HELCOM do tych samych kwadratów 5×5 km i przycięte do głębokości poniżej 10 m. Kwadrat oznacza obszar z rekordem, a nie samą łąkę. Dla Estonii HELCOM dodał model miejsc, gdzie łąki są prawdopodobne, więc kwadraty są tam gęstsze, niż dałyby same rekordy.',
    doubtful: 'Zasolenie przy dnie poniżej 5 PSU to za słodka woda dla łąk morskich. Te kwadraty HOLAS 3, głównie w zalewach, to najpewniej skutek uogólnienia do 5 km, więc są narysowane blado.',
    years:
      'Ile lat w każdym miejscu ramki dno było porośnięte, liczone z lat wiarygodnych (bez scen mętnych i nietypowych, tych samych co w trendzie). Skala jest własna dla ramki: od 1 do liczby jej lat wiarygodnych. Gdzie chmury zasłoniły dno w którymś roku, liczba jest dolną granicą. Metoda wskazuje dno co najmniej o 40% ciemniejsze niż jego najjaśniejszy stan z lat 2017–2026, więc miejsce porośnięte w każdym roku nie ma jasnego stanu, z którym można je porównać: najwyższe liczby są rzadkie, a roślinność gęsta co roku może nie być widoczna wcale. Ta warstwa pokazuje przede wszystkim, gdzie roślinność pojawia się i znika.'
  },
  readout: {
    vegetation: 'Roślinność, szacunek satelitarny',
    estimateTip: 'Szacunek z jednej sceny Sentinel-2: dno co najmniej o 40% ciemniejsze od swojego jasnego stanu (próg 0,6), przeliczone na całą strefę analizy; w nawiasie zakres przy progach 0,5–0,7. Roślinność denna dowolnego gatunku (zostera, inne rośliny zakorzenione albo glony), nie zmapowana powierzchnia łąk; mętna woda może ją zawyżać, a roślinność gęsta co roku może zostać pominięta. Sprawdzona wobec HELCOM HOLAS 3 i zapisów GBIF, nie wobec badań terenowych.',
    ofZone: 'strefy',
    scene: 'Scena',
    quality: 'Jakość',
    change: 'vs rok wcześniej',
    noScene: 'Brak sceny Sentinel-2 L2A w archiwum dla tego roku.',
    periods: '2018–2020 → 2024–2026',
    zone: 'Strefa analizy',
    clickHint: 'Kliknij ramkę lub podakwen na mapie',
    noChange: 'Brak porównania: jeden z dwóch lat nie ma sceny.',
    net: 'netto',
    yearsEver: 'choć raz',
    yearsHalf: 'w co najmniej połowie lat',
    yearsReliable: 'lata wiarygodne: {n}'
  },
  quality: { good: 'dobra', turbid: 'mętna woda', atypical: 'nietypowa jasność', clouds: 'częściowo zachmurzona', off_window: 'scena spoza sierpnia' },
  lowContrast: 'Niski kontrast dna w tym miejscu (mediana {c}; Zatoka Pucka 6–7): różnice między latami zależą od stanu wody w scenie w tym samym stopniu co od roślinności. Liczby traktuj wyłącznie orientacyjnie.',
  siteFlag: 'tylko orientacyjnie',
  buttons: {
    share: 'Udostępnij',
    shareCopied: 'Skopiowano link do tego widoku',
    shareFailed: 'Nie udało się skopiować linku; skopiuj go z paska adresu',
    chart: 'Wykres',
    data: 'Dane',
    method: 'Metoda',
    subbasins: 'Podakweny',
    sources: 'Źródła',
    play: 'Odtwórz',
    pause: 'Pauza',
    numbers: 'W liczbach',
    keyNumbers: 'Kluczowe liczby'
  },
  compare: {
    left: 'Przed 2000 · rekordy GBIF',
    right: '2000–2021 · HELCOM HOLAS 3',
    leftShort: 'Przed 2000',
    rightShort: '2000–2021',
    handle: 'Przeciągnij, by porównać dawniej i dziś'
  },
  dock: {
    chart: 'Dno z roślinnością (szacunek satelitarny)',
    budget: 'Zakopywane rocznie (szacunek)',
    kpiPhotic: 'Dno fotyczne',
    kpiZostera: 'Warunki dla łąk morskich',
    kpiRooted: 'Warunki dla ramienic i roślin zakorzenionych',
    kpiVisible: 'Widoczne z orbity',
    kpiClarity: 'Więcej przy przejrzystości HELCOM',
    summary: 'średnio {ha} ha roślinności',
    validation: 'Weryfikacja',
    perYear: 'rocznie'
  },
  keyNumbers: {
    title: 'Kluczowe liczby',
    more: 'Wszystkie liczby w widoku „Łąki w liczbach”',
    subbasins: 'Liczby dla każdego podakwenu',
    validation: 'Jak działa weryfikacja',
    thenSquares: 'Kwadraty z rekordami sprzed 2000 r.',
    nowSquares: 'Kwadraty z łąkami morskimi w HOLAS 3',
    still: 'Dawne kwadraty obecne też w HOLAS 3 (2000–2021)',
    records: 'Rekordy sprzed 2000 r.',
    oldest: 'Najstarszy rekord',
    ofThen: 'z {n}',
    caveat: 'Rekordy mówią tylko o obecności: brak nowego rekordu w kwadracie nie dowodzi, że łąka zniknęła, a dawne badania obejmowały inne miejsca niż dzisiejszy monitoring. Estonii nie da się porównać: jej dawne rekordy nie mają otwartej licencji, a kwadraty HOLAS 3 obejmują model.',
    budgetNote: 'Szacunek poglądowy, nie pomiar: wykryta roślinność (gatunek nieznany) razy stawki zakopywania łąk zostery z literatury; {r}.',
    tips: {
      thenSquares: 'Kwadraty siatki HELCOM 5×5 km z co najmniej jednym rekordem łąk morskich sprzed 2000 r. z GBIF, przycięte do dna ocenianego przez HOLAS 3 (płytszego niż 10 m).',
      nowSquares: 'Kwadraty z łąkami morskimi w HELCOM HOLAS 3 (rekordy 2000–2021), łącznie z bladymi, w wodzie za słodkiej dla łąk morskich.',
      still: 'Kwadraty z dawnym rekordem, które mają łąki morskie także w HOLAS 3, i ich odsetek wśród wszystkich kwadratów z dawnymi rekordami.',
      records: 'Rekordy łąk morskich sprzed 2000 r. z GBIF w ocenianych kwadratach: tylko CC0 lub CC BY 4.0, położenie z dokładnością do 5 km, bez próbek DNA środowiskowego.',
      oldest: 'Rok najstarszego użytego rekordu GBIF.',
      photic: 'Dno nie głębsze niż 2,5 × średnia głębokość Secchiego (strefa fotyczna HELCOM HUB „AA”), zsumowane dla 17 podakwenów HELCOM.',
      zostera: 'Fotyczne dno miękkie na głębokości 1–8 m, gdzie zasolenie przy dnie przekracza 6 PSU: warunki HELCOM HUB dla łąk morskich (…1B7).',
      rooted: 'Reszta fotycznego dna miękkiego: warunki dla ramienic, rdestnic i innych roślin zakorzenionych (HUB …1B), bez ograniczenia zasolenia.',
      visible: 'Dno, którego odbite światło widać na co najmniej 25% czystych zdjęć Sentinel-2 z sierpnia i września 2022–2026.',
      clarity: 'Dodatkowe dno z warunkami dla łąk, gdyby każdy podakwen osiągnął letni próg przejrzystości HELCOM. Kliknij, by zobaczyć scenariusz.',
      meanHa: 'Szacunek satelitarny: dno porośnięte w strefie analizy przy progu 0,6, średnio z lat wiarygodnych 2017–2026. Roślinność denna dowolnego gatunku, nie zmapowana powierzchnia łąk.',
      budget: 'Szacunek poglądowy, nie pomiar: węgiel organiczny (jako CO₂), azot i fosfor, które roślinność wykryta przez Sentinel-2 zakopywałaby w osadzie w ciągu roku, gdyby robiła to w tempie zmierzonym na łąkach zostery. Tempo środkowe; pod spodem zakres od wolnej do szybkiej sedymentacji.',
      verdict: 'Na ile roślinność wykryta przez Sentinel-2 zgadza się z danymi, których metoda nie używała: HELCOM HOLAS 3 i rekordami GBIF.'
    }
  },
  numbers: {
    title: 'Łąki w liczbach',
    intro:
      'Ramki 20×20 km analiz rocznych: ile roślinności dennej Sentinel-2 widzi w każdym sierpniu, poglądowy szacunek, ile mogłaby zakopać w osadzie, na ile wynik zgadza się z niezależnymi danymi i ile dna dostałoby dość światła przy celach przejrzystości wody HELCOM (scenariusz modelowy).',
    toc: { sites: 'Lokalizacje', budget: 'Wychwyt', validation: 'Weryfikacja', clarity: 'Czysta woda' },
    sitesTitle: 'Lokalizacje rok po roku',
    sitesIntro:
      'Dno porośnięte roślinnością w strefie analizy każdej ramki, sierpnie 2017–2026. Pełne punkty: sceny wiarygodne, z których liczony jest trend. Puste punkty: sceny mętne lub nietypowe. Pasmo: progi 0,5–0,7.',
    meanHa: 'szacunek satelitarny, średnia z lat wiarygodnych',
    trend: 'trend {slope} pp/rok',
    noTrend: 'za mało wiarygodnych lat na trend',
    zone: 'strefa {ha} ha',
    showOnMap: 'Pokaż na mapie',
    budgetTitle: 'Ile ta roślinność mogłaby zakopać w ciągu roku: szacunek poglądowy',
    budgetIntro:
      'Nie zmierzono w tych miejscach. Powierzchnię wykrytej roślinności (gatunek nieznany: zostera, inne rośliny zakorzenione albo glony) mnoży się przez stawki zakopywania zmierzone na łąkach zostery gdzie indziej, tak jakby cała była zosterą. Węgiel organiczny (jako CO₂), azot i fosfor zakopywane w osadzie łąki. Tempo pochodzi z badań bałtyckich łąk morskich: łąki duńskie dla akwenów od Kattegatu po Zatokę Meklemburską, łąki fińskie od Basenu Arkońskiego na wschód. Kropka: wartość środkowa. Linia: zakres od wolnej do szybkiej sedymentacji.',
    basisDetected: 'roślinność podwodna wykryta przez Sentinel-2 (średnia z lat wiarygodnych)',
    basisPotential: 'całe dno z warunkami dla łąk morskich w ramce',
    co2: 'CO₂',
    n: 'Azot',
    p: 'Fosfor',
    unitCo2: 't CO₂ rocznie',
    unitN: 'kg N rocznie',
    unitP: 'kg P rocznie',
    perHa: 'Na hektar łąki rocznie. Zachód: {wco2} t CO₂, {wn} kg N, {wp} kg P. Wschód: {eco2} t CO₂, {en} kg N, {ep} kg P.',
    region: { west: 'stawki zakopywania z łąk duńskich', east: 'stawki zakopywania z łąk fińskich' },
    caveat:
      'Zakopanie w osadzie to magazyn w dnie, a nie zmniejszenie ładunku, który trafia do morza: część tych biogenów i tak osiadłaby gdzie indziej, a żadna łąka nie zastąpi ograniczenia dopływu biogenów u źródła. Dla skali: Race For The Baltic chce do 2030 r. ograniczyć dopływ fosforu do Bałtyku o 500 t rocznie. Traktuj liczby jako rząd wielkości.',
    noPotential: 'brak dna z warunkami dla łąk morskich (zasolenie przy dnie poniżej 6 PSU)',
    validationTitle: 'Czy wykryta roślinność podwodna zgadza się z niezależnymi danymi?',
    validationIntro:
      'Sentinel-2 widzi światło, nie rośliny. Każdą ramkę porównujemy z danymi, których metoda nie używała: obserwacjami łąk morskich HELCOM HOLAS 3 (rekordy 2000–2021 uogólnione do kwadratów 5 km, w rastrze 1 km) i rekordami trawy morskiej Zostera marina z GBIF (CC0 lub CC BY, od 2010 r., położenie z dokładnością do 100 m). „Roślinność” oznacza tu dno porośnięte w co najmniej połowie lat wiarygodnych.',
    cols: {
      site: 'Lokalizacja',
      verdict: 'Ocena',
      holas: 'HOLAS 3 (AUC)',
      gbif: 'Trafienia GBIF',
      dark: 'Dno stale ciemne',
      depth: 'Głębiej niż 8 m',
      hard: 'Dno twarde',
      spread: 'Rozrzut lat'
    },
    hints: {
      holas: 'AUC: szansa, że komórka 1 km z łąką morską w HOLAS 3 ma więcej wykrytej roślinności niż komórka bez niej (0,5 = przypadek, 1 = idealnie). HELCOM zaznacza całe kwadraty 5×5 km, więc to zgrubny test. „–”: HOLAS 3 oznacza łąkę morską w całej strefie, więc nie ma z czym porównać.',
      gbif: 'Rekordy w promieniu 10 m od wykrytej roślinności wobec udziału strefy, w którym zdarzyłoby się to przypadkiem.',
      dark: 'Dno na głębokości 0,5–6 m, które nigdy nie jest jasne, więc metoda go nie ocenia: stała łąka, muł albo kamienie. Powierzchnia i AUC wobec HOLAS 3 jak wyżej.',
      depth: 'Udział wykrytej roślinności głębiej niż 8 m, granicy głębokości HUB dla łąk morskich.',
      hard: 'Udział wykrytej roślinności na twardym lub gruboziarnistym podłożu HELCOM, gdzie ciemne plamy to raczej glony niż trawa morska.',
      spread: 'Najmniejszy i największy udział porośniętej strefy wśród lat wiarygodnych.'
    },
    verdict: { good: 'potwierdzone', partial: 'częściowo', weak: 'niepotwierdzone', unverified: 'brak odniesienia' },
    lessons:
      'Co pokazuje weryfikacja: metoda wykrywa dno, które ciemnieje względem własnego jasnego stanu. Dobrze śledzi zmienną roślinność na piasku, jak w Zatoce Puckiej, ale gubi roślinność gęstą co roku: pozostaje ciemna i wypada poza strefę. Tam, gdzie HOLAS 3 pokazuje łąkę morską w całej ramce, liczby roczne opisują zmianę, a nie zasięg łąki.',
    balticTitle: 'Mapa Bałtyku wobec rekordów GBIF',
    balticIntro: 'Gdzie na warstwach warunków wypada {n} rekordów łąk morskich (Zostera marina) z GBIF (od 2010 r., położenie z dokładnością do 1 km), wobec udziału każdej klasy w powierzchni morza.',
    balticRows: {
      zostera: 'Warunki dla łąk morskich',
      rooted: 'Warunki dla roślin zakorzenionych',
      hard: 'Fotyczne dno twarde',
      deep: 'Poza strefą fotyczną',
      visible: 'Dno widoczne z orbity (rekordy w strefie fotycznej)'
    },
    balticRecords: 'rekordów',
    balticArea: 'powierzchni morza',
    clarityTitle: 'Czystsza woda: więcej dna z dość światła (scenariusz)',
    clarityIntro:
      'HELCOM wyznacza dla każdego akwenu otwartego morza letnią głębokość Secchiego oznaczającą dobry stan; w latach 2016–2021 spełnił ją tylko Kattegat. W tym scenariuszu modelowym każdy podakwen osiąga swój próg, więc światło sięga głębiej; pokazuje to, gdzie warunki pozwalałyby na łąki, a nie, że łąki by tam wyrosły. Słupki: dno z warunkami dla łąk (łąki morskie i rośliny zakorzenione) teraz i przy progu.',
    clarityNow: 'teraz',
    clarityTarget: 'przy progu HELCOM',
    clarityTotal: 'Cały Bałtyk: {now} → {target} km² dna z warunkami dla łąk (+{pct}%)',
    clarityZostera: 'w tym warunki dla łąk morskich: {now} → {target} km²',
    clarityCapture: 'Hipotetyczna górna granica, nie prognoza: gdyby całe nowe dno porosła łąka morska, zakopywałaby ok. {co2} t CO₂, {n} t N i {p} t P rocznie (tempo środkowe).',
    clarityNoZostera:
      'Łąki morskie nic tu nie zyskują: w tym modelu rosną na 1–8 m tam, gdzie zasolenie przy dnie przekracza 6, a wszędzie tam światło już dziś sięga 8 m. Czystsza woda daje dno ramienicom, rdestnicom i innym roślinom zakorzenionym. Ich tempo zakopywania na Bałtyku jest słabo zmierzone, więc nie podajemy liczby.',
    clarityFactor: 'Secchi ×{k}',
    clarityNote:
      'Scenariusz: głębokość Secchiego z predyktorów HELCOM pomnożona przez próg / średnią 2016–2021 danego podakwenu (HELCOM 2023, wskaźnik przejrzystości wody), a potem strefa fotyczna i klasy przeliczone jak w warstwach warunków. Progi dla otwartego morza zastosowane przy brzegu, więc wynik jest orientacyjny.',
    coefTitle: 'Tempo i źródła',
    coefText:
      'Węgiel: Röhr i in. 2016 (Biogeosciences 13:6139), tabela 2: 0,352 t C/ha/rok dla duńskich i 0,052 t C/ha/rok dla fińskich łąk morskich przy sedymentacji 2,02 mm/rok. Zakresy to własne przeskalowanie tej strony według sum regionalnych z artykułu dla 0,32 i 4,20 mm/rok: artykuł podaje stawki na hektar tylko dla 2,02 mm/rok. Azot i fosfor: to samo tempo zakopywania razy stosunek N:C i P:C w osadzie duńskich łąk, wyliczony tu ze średnich zasobów w wierzchnich 10 cm, 109 i 17 g na 1013 g C (Kindeberg i in. 2018, Front. Mar. Sci. 5:474; mediany są niższe). Dla porównania Cole i Moksnes (2016) zmierzyli 12,3 kg N/ha/rok akumulacji netto na jednej odtworzonej łące na zachodnim wybrzeżu Szwecji. CO₂ = C × 44/12.',
    gbifCredit: 'Rekordy GBIF pochodzą z {n} zbiorów, tylko rekordy na licencji CC0 lub CC BY 4.0; próbki DNA środowiskowego są pominięte.'
  },
  chart: {
    title: 'Roślinność denna oszacowana z Sentinel-2, rok po roku',
    yAxis: 'ha',
    band: 'pasmo: progi 0,5–0,7',
    weak: 'pusty punkt: słabsza scena, poza trendem',
    caption: 'Hektary dna porośniętego przy progu 0,6, przeliczone na całą strefę analizy z części widocznej w danym roku.',
    noData: 'brak sceny',
    trend: 'Trend Theila–Sena ({n} lat wiarygodnych): {slope} pp/rok · Spearman ρ = {rho}, p = {p}'
  },
  yearLine: {
    aria: 'Porośnięte dno w ramce {site}, rok po roku: {values}.',
    tip: '{year}: porośnięte {ha} ha ({pct}% strefy) · progi 0,5–0,7: {range} ha · {quality}',
    weak: 'poza trendem'
  },
  table: {
    title: 'Dane roczne',
    year: 'Rok',
    date: 'Scena',
    contrast: 'Kontrast dna',
    coverage: 'Pokrycie',
    sav: 'Roślinność [ha]',
    range: 'Progi 0,5–0,7',
    pct: '% strefy',
    depth95: 'Głęb. p95 [m]',
    change: 'Zmiana [ha]',
    quality: 'Jakość',
    note: 'Kontrast dna = jasny piasek / głęboka woda w paśmie zielonym. Pokrycie = część strefy widoczna bez chmur. Głęb. p95 = 95. percentyl głębokości (EMODnet) porośniętych pikseli.'
  },
  subTable: {
    title: 'Podakweny HELCOM',
    code: 'Kod',
    name: 'Podakwen',
    photic: 'Fotyczne [km²]',
    zostera: 'Łąki morskie [km²]',
    rooted: 'Zakorzenione [km²]',
    holasZ: 'Łąki morskie HOLAS 3',
    holasC: 'Ramienice HOLAS 3',
    total: 'Razem',
    note: 'Powierzchnie warunków (potencjału) w km². Kolumny HOLAS 3: liczba komórek 1 km z obserwacjami i odsetek tych, które leżą w modelowanym potencjale.'
  },
  subCard: {
    photic: 'Dno fotyczne',
    zostera: 'Warunki dla łąk morskich',
    rooted: 'Warunki dla ramienic i innych roślin zakorzenionych',
    hard: 'Fotyczne dno twarde',
    holasZ: 'Obserwacje łąk morskich (HOLAS 3) w potencjale',
    holasC: 'Obserwacje ramienic (HOLAS 3) w potencjale',
    hub: 'Warunki dla łąk morskich wg podłoża HUB',
    ofCells: 'z {n} komórek 1 km',
    s2: 'Dno widoczne z orbity (Sentinel-2)',
    s2Photic: 'Część dna fotycznego widoczna z orbity',
    fresh:
      'Za słodko dla łąk morskich: zasolenie przy dnie nie przekracza tu 6 PSU, progu HELCOM HUB dla łąk trawy morskiej. Łąki tworzą tu ramienice, rdestnice i inne rośliny zakorzenione; HOLAS 3 notuje je w {n} komórkach 1 km. Model pomija lód morski, który co zimę szoruje płytkie, odsłonięte brzegi, więc tam zawyża warunki.'
  },
  method: {
    siteTitle: 'Analizy roczne 20×20 km (Sentinel-2)',
    siteSteps: [
      'Dane: Sentinel-2 L2A z archiwum Earth Search (AWS), kolekcja sentinel-2-l2a, jeden kafel MGRS na ramkę. Jedna scena na rok: sierpniowa, w której maska chmur Sen2Cor z buforem 1 km zostawia co najmniej 80% płycizny, a spośród takich ta o najwyższym kontraście dna. Wrzesień albo 15–31 lipca tylko wtedy, gdy sierpień nie ma czystej sceny.',
      'Normalizacja sceny (jak w raporcie z hand-offu): pasmo zielone przeskalowane tak, że jasny piasek = 1, a głęboka woda = 0. Odniesienia wybierane automatycznie z batymetrii EMODnet: piasek to 5% najjaśniejszych pikseli płycizny 0–3 m oddalonych o co najmniej 300 m od lądu, głęboka woda to dno głębsze niż 15 m, co najmniej 500 m od lądu.',
      '„Jasny stan” dna: 90. percentyl znormalizowanej jasności piksela ze scen dobrej jakości z lat 2017–2026.',
      'Strefa analizy: woda morska (bez jezior) co najmniej 30 m od lądu, dno 0–10 m według EMODnet i tylko tam, gdzie dno bywa widoczne z orbity (p90 ≥ 0,2).',
      'Klasyfikacja: piksel jest porośnięty, gdy jest co najmniej o 40% ciemniejszy niż jego jasny stan (próg 0,6); filtr medianowy 3×3. Pasmo na wykresie to progi 0,5–0,7.',
      'Jakość sceny: „mętna”, gdy kontrast dna jest niższy niż 0,8 × mediana lokalizacji; „nietypowa”, gdy mediana znormalizowanej jasności całego dna odstaje od pozostałych lat o ponad 2 odporne odchylenia (MAD), co oznacza, że normalizacja zawiodła. Takie sceny nie wchodzą do jasnego stanu, trendu ani porównania okresów.',
      'Odporność: ta sama analiza na pasmach niebieskim i czerwonym daje ranking lat porównywany korelacją Spearmana; korelacja z kontrastem dna pokazuje wpływ przejrzystości wody. Lokalizacja z medianą kontrastu dna poniżej 3 jest oznaczona jako orientacyjna.'
    ],
    siteLimits:
      'Sentinel-2 nie odróżni trawy morskiej od innych roślin dennych ani od mat glonów, więc wynik to „roślinność denna” (poziom HUB …1B), a nie gatunek. Jedna scena na rok to migawka: mętna woda albo falowanie zaciemniają dno i zawyżają wynik (takie lata są oznaczone). Brak walidacji terenowej i korekcji atmosferycznej dla wód przybrzeżnych. Miejsce porośnięte przez całą dekadę może wyglądać jak „jasne dno”. Liczby to wskaźnik do porównań w czasie, nie inwentaryzacja.',
    balticTitle: 'Warstwy warunków dla łąk morskich i ramienic (HELCOM HUB)',
    balticSteps: [
      'Obszar: obszar Konwencji Helsińskiej z Kattegatem, w podziale na 17 podakwenów HELCOM 2022 (level 2). Siatka 250 m w ETRS89-LAEA (EPSG:3035), ta sama co predyktory HELCOM.',
      'Strefa fotyczna (HUB „AA, Baltic photic benthos”): dno nie głębsze niż 2,5 × średnia głębokość Secchiego, zgodnie z zaleceniem karty HUB „AA” (raport techniczny HUB przyjmuje × 2 dla poziomu 1% światła, co dałoby płytszą strefę). Głębokość i Secchi pochodzą z predyktorów HELCOM / Protect Baltic.',
      'Podłoże: klasa dominująca z predykcji HELCOM, czyli piasek (HUB J), osad miękki lub muł (H), osad gruboziarnisty (I) albo dno twarde (A).',
      'Warunki dla łąk morskich (trawa morska Zostera marina; biotopy HUB …1B7, np. AA.J1B7): fotyczne dno miękkie, zasolenie przy dnie powyżej 6 PSU i głębokość 1–8 m. To progi z karty biotopu AA.J1B7.',
      'Warunki dla roślin zakorzenionych (HUB …1B, m.in. rdestnice, ramienice, Zannichellia, Ruppia): pozostałe fotyczne dno miękkie, bez ograniczenia zasolenia.',
      'Sprawdzenie: odsetek komórek 1 km z obserwowanymi łąkami morskimi lub ramienicami (HELCOM HOLAS 3, rekordy 2000–2021), które zawierają modelowany potencjał.'
    ],
    balticLimits:
      'To mapa warunków, nie występowania: łąka może tu rosnąć, ale nie musi. Model pomija ekspozycję na falowanie, zdzieranie dna przez lód, presje (zanieczyszczenia, kotwiczenie, pogłębianie) i historię zasiedlenia. Secchi i zasolenie pochodzą z reanaliz Copernicus, uśrednione w czasie, a podłoże z modelu predykcyjnego. Rozdzielczość 250 m nie oddaje wąskich pasów przybrzeżnych.',
    conditionsTitle: 'Warunki na obszarach',
    conditionsSteps: [
      'Kwadraty: obszar HELCOM w 200 kwadratach 55 × 55 km w ETRS89-LAEA (EPSG:3035): rozmiar (co 5 km) i położenie siatki dobrane tak, by dały 200 kwadratów. Kwadrat zostaje, gdy co najmniej 5% jego powierzchni to morze, a większość tego morza leży w obszarze HELCOM (Skagerrak jest pominięty); nazwę bierze od podakwenu HELCOM, w którym leży większość jego wody.',
      'Podakweny: te same obliczenia dla 17 podakwenów HELCOM z 2022 r. Każda komórka 250 m liczy się do podakwenu, w którym leży jej środek; komórki przy brzegu, których uproszczone granice podakwenów nie obejmują, liczą się do najbliższego w promieniu 3 km. Dno ze wszystkimi czterema warunkami zgadza się w każdym podakwenie z warstwami warunków (HELCOM HUB) z dokładnością do 4% (5% w Morzu Alandzkim).',
      'Dane: predyktory HELCOM / Protect Baltic w rozdzielczości 250 m, jak dla warstw warunków (HELCOM HUB): głębokość, średnia głębokość Secchiego, średnie zasolenie przy dnie i przewidywane klasy podłoża.',
      'Warunki z karty HUB dla łąk trawy morskiej na piasku (AA.J1B7): dno na głębokości 1–8 m; światło przy dnie (głębokość nie większa niż 2,5 × średnia głębokość Secchiego); średnie zasolenie przy dnie powyżej 6 PSU; dno miękkie (dominujące przewidywane podłoże to piasek, muł lub osad gruboziarnisty, nie dno twarde).',
      'Słupki: odsetek morza w obszarze o głębokości 1–8 m, a z tego dna odsetki ze światłem, z zasoleniem powyżej 6 PSU, z miękkim podłożem i ze wszystkimi naraz. Im wyższy słupek, tym lepsze warunki.',
      'Kolor: powierzchnia dna ze wszystkimi czterema warunkami w km² (kwadraty: poniżej 10, 10–50, 50–150, 150–300, 300 i więcej; podakweny: poniżej 250, 250–500, 500–1000, 1000–2000, 2000 i więcej); szary, gdy obszar ma dno na 1–8 m, ale żadne nie spełnia wszystkich czterech, bez koloru, gdy nie ma dna na 1–8 m.'
    ],
    conditionsLimits:
      'Obszary podsumowują warstwy warunków (HELCOM HUB; te same dane i reguły), więc mają te same ograniczenia: pokazują warunki, nie łąki; pomijają falowanie, lód, presje i historię zasiedlenia; Secchi i zasolenie to średnie wieloletnie, a podłoże to predykcja; siatka 250 m nie oddaje wąskich pasów przybrzeżnych. Słupki to odsetki, więc obszar z niewielkim płytkim dnem może mieć wysokie słupki: jego kolor, powierzchnia w km², mówi, ile to dna. Kwadrat 55 km łączy różne wybrzeża, podakwen jeszcze bardziej.',
    historyTitle: 'Łąki morskie dawniej i dziś',
    historySteps: [
      'Dziś: HELCOM HOLAS 3 (2023), rekordy łąk morskich (trawy morskiej Zostera marina) z lat 2000–2021, które HELCOM uogólnił do kwadratów 5×5 km i przyciął do dna płytszego niż 10 m. Dla Estonii HELCOM dodaje modelowane łąki.',
      'Dawniej: rekordy Zostera marina sprzed 2000 r. z GBIF, tylko na licencji CC0 1.0 lub CC BY 4.0, z położeniem z dokładnością do 5 km albo bez podanej niepewności; zbiory DNA środowiskowego są pominięte.',
      'Obie warstwy trafiają na tę samą siatkę HELCOM 5×5 km (ETRS89-LAEA, EPSG:3035, początek przesunięty o 2 km, by pasował do kwadratów HOLAS 3) i są przycięte do tego samego dna płytszego niż 10 m.',
      'Kwadraty, w których zasolenie przy dnie (predyktor HELCOM) nie przekracza 5 PSU, zostają, ale są blade: woda jest tam, głównie w zalewach, za słodka dla łąk morskich.',
      'Linia pokazuje po lewej dawne rekordy, a po prawej HOLAS 3; obie warstwy są rysowane raz i tylko przycinane, gdy przesuwasz linię.'
    ],
    historyLimits:
      'Rekordy mówią tylko o obecności. Dawnych badań było mniej i obejmowały inne miejsca niż dzisiejszy monitoring, więc mapa pokazuje, gdzie łąki morskie notowano, a nie bilans strat. Kwadrat 5 km oznacza obszar z rekordem, a nie samą łąkę. Estonii nie da się porównać wcale: 150 z jej 165 rekordów sprzed 2000 r. w GBIF ma licencję CC BY-NC (Estońskie Towarzystwo Przyrodników, zielnik Estońskiego Uniwersytetu Przyrodniczego), 14 z pozostałych 15 ma położenie podane z dokładnością tylko ok. 7 km, a jej kwadraty HOLAS 3 obejmują model łąk HELCOM.',
    terms: [
      { term: 'HELCOM', def: 'Komisja Helsińska, organ Konwencji o ochronie środowiska morskiego obszaru Morza Bałtyckiego.' },
      { term: 'HUB', def: 'HELCOM Underwater Biotope and habitat classification: hierarchiczna klasyfikacja siedlisk dna Bałtyku (strefa, podłoże, struktury biotyczne, dominujące taksony).' },
      { term: 'AA', def: 'Bałtycka strefa fotyczna: dno, do którego dociera dość światła do fotosyntezy. Karta HUB „AA” zaleca wyznaczać ją jako 2,5 × głębokość Secchiego (raport techniczny HUB przyjmuje × 2 dla poziomu 1% światła).' },
      { term: 'AA.J1B', def: 'Fotyczny piasek z roślinami zakorzenionymi (w tym ramienicami) pokrywającymi co najmniej 10% dna.' },
      { term: 'AA.J1B7', def: 'Fotyczny piasek z łąką morską, zdominowany przez trawę morską Zostera marina (co najmniej 50% biowolumenu roślin); zasolenie > 6 PSU, głębokość od 1 do ok. 8 m. Na Czerwonej Liście HELCOM: bliski zagrożenia (2013), narażony (2025).' },
      { term: 'Podakweny HELCOM', def: 'Podział Bałtyku na 17 jednostek oceny (scale 2) używany w raportach HOLAS.' },
      { term: 'HOLAS 3', def: 'Trzecia holistyczna ocena stanu Bałtyku (2023), obejmująca lata 2016–2021; jej mapy łąk morskich i ramienic korzystają z rekordów z lat 2000–2021.' },
      { term: 'Głębokość Secchiego', def: 'Głębokość, na której znika biały krążek opuszczany do wody; miara przejrzystości.' }
    ]
  },
  sources: {
    title: 'Źródła i licencje',
    items: SOURCES_COMMON
  },
  intro: {
    baltic: 'Gdzie na dnie Bałtyku są warunki dla łąk podwodnych? Mapa łączy strefę fotyczną, podłoże i zasolenie według definicji HELCOM HUB.',
    sites: 'Coroczna analiza Sentinel-2 (sierpień) dla ramki 20×20 km: gdzie dno jest ciemniejsze niż jego jasny stan, tam jest roślinność.'
  },
  entry: {
    lookNames: { classic: 'Atlas', midnight: 'Midnight' },
    lookKinds: { classic: 'Tryb jasny', midnight: 'Tryb ciemny' },
    lookNotes: {
      classic: 'Jasna mapa: łąki jak zielony tusz na papierze.',
      midnight: 'Nocna mapa: łąki świecą w ciemnej wodzie.'
    },
    lookPick: 'Wybierz ten tryb',
    lookCurrent: 'obecny',
    lookChange: 'Zmień tryb',
    formatTitle: 'Jak chcesz poznać łąki morskie?',
    formatKicker: 'Wybór formy wstępu',
    formatLead: 'To tylko wybór formy wstępu: treść jest ta sama. Do opowieści wrócisz w każdej chwili z menu widoków, a formę zmienisz przyciskiem u góry.',
    formatRecommended: 'polecana',
    formats: {
      cards: {
        kind: 'Karuzela',
        name: 'Karty',
        note: 'Kilka krótkich kart, jedna po drugiej. Przełączasz je przyciskami, strzałkami albo przesunięciem palca.'
      },
      scroll: {
        kind: 'Przewijana strona',
        name: 'Opowieść',
        note: 'Jedna długa strona: przewijasz tekst, a mapa obok zmienia się razem z nim, jak w story mapach.'
      }
    },
    formatPick: 'Wybierz tę formę',
    formatCurrent: 'obecna',
    formatChange: 'Zmień formę wstępu',
    close: 'Zamknij'
  },
  primer: {
    view: 'Opowieść o łąkach morskich',
    guideView: 'Instrukcja mapy',
    slides: [
      {
        id: 'cover',
        kicker: 'Łąki morskie Bałtyku',
        title: 'Łąki, których nie widać z brzegu',
        text: [
          'Kilka metrów pod powierzchnią, na piaszczystym dnie, rosną łąki trawy morskiej. W Bałtyku żyją na granicy swoich możliwości: woda jest tu słonawa, często mętna, a na północy już za słodka.',
          'Krótka opowieść: czym są te łąki, czego potrzebują, dlaczego znikają i jak wracają. Mapa zmienia się razem z nią.'
        ]
      },
      {
        id: 'what',
        kicker: 'Czym jest łąka morska',
        title: 'Trawa, która kwitnie pod wodą',
        text: [
          'Trawa morska (Zostera marina) to roślina kwiatowa, nie glon. Ma korzenie i kłącza, które wiążą piasek, i wąskie liście jak wstążki. Kwitnie i wydaje nasiona pod wodą, a kłączami rozrasta się w gęste łąki. Na zachodzie Bałtyku rośnie też drobna trawa morska (Zostera noltei).',
          'Bałtyckie łąki bywają mieszane: obok trawy morskiej rosną rośliny słodkowodnego pochodzenia, jak rdestnice, zamętnica i rupia. Na północy trawa morska rzadko kwitnie, a jej nasiona nie dojrzewają; trwa dzięki kłączom.'
        ],
        fact: { value: '800–1600 lat', label: 'tyle mogą mieć klony trawy morskiej w szkierach Finlandii' },
        source: 'Boström i in. 2014'
      },
      {
        id: 'europe',
        kicker: 'Europa',
        title: 'Łąki wzdłuż wybrzeży Europy',
        text: [
          'Łąki trawy morskiej zanotowano wzdłuż większości wybrzeży Europy, od północnej Norwegii po Morze Śródziemne i Czarne. Na mapie każdy kwadrat 20 km ma co najmniej jeden zapis łąki trawy morskiej przekazany do EMODnet, dowolnego gatunku: na przykład zostery na północy i posydonii na Morzu Śródziemnym.',
          'To zestawienie badań z wielu lat i różnymi metodami, a nie pełna inwentaryzacja: puste wybrzeże często oznacza brak przekazanych badań, a nie brak łąk. Puste są tu na przykład wybrzeża Estonii i Finlandii, choć dane HELCOM na kolejnych kartach notują tam łąki.'
        ],
        fact: { value: '1915', label: 'kwadratów 20 km z zapisem łąki trawy morskiej (EMODnet, 2025)' },
        source: 'EMODnet Seabed Habitats 2025; ląd: Natural Earth'
      },
      {
        id: 'chara',
        kicker: 'Ramienice',
        title: 'Łąki z glonów, które wyglądają jak rośliny',
        text: [
          'Ramienice to zielenice o budowie rośliny: mają łodyżkę z okółkami „ramion” i trzymają się dna chwytnikami zamiast korzeni. Wiele z nich pokrywa się warstewką węglanu wapnia, stąd angielska nazwa stoneworts.',
          'Większość gatunków pochodzi z wód słodkich. W Bałtyku tworzą łąki tam, gdzie woda jest najsłodsza i najspokojniejsza: w płytkich zatokach, zalewach i na północy. Część z nich trafiła na Czerwoną listę HELCOM.'
        ],
        fact: { value: '51 825', label: 'komórek 1 km z ramienicami w Zatoce Botnickiej' },
        source: 'HELCOM HOLAS 3; Czerwona lista HELCOM'
      },
      {
        id: 'needs',
        kicker: 'Warunki',
        title: 'Czego potrzebuje łąka morska',
        text: ['Jasne kropki na mapie to dno, które według modelu tej strony spełnia warunki HELCOM dla łąk morskich.'],
        points: [
          { title: 'Światła', text: 'Do dna musi docierać średnio ok. 11% światła z powierzchni. W mętnej wodzie łąka kończy się płycej.' },
          { title: 'Soli', text: 'To roślina morska. W Bałtyku dochodzi do ok. 5–6 PSU (praktycznych jednostek zasolenia; 1 PSU to z grubsza 1 g soli na kilogram wody); HELCOM wyznacza jej siedliska powyżej 6 PSU.' },
          { title: 'Miękkiego dna', text: 'Piasku lub mułu, w którym zakorzenią się kłącza; w Bałtyku zwykle na głębokości 1–8 m.' },
          { title: 'Spokoju', text: 'Osłony od silnych fal i lodu oraz dna, którego nie rozrywają trałowanie, pogłębianie i kotwice.' }
        ],
        source: 'Duarte 1991; Boström i in. 2014; HELCOM HUB'
      },
      {
        id: 'north',
        kicker: 'Północ',
        title: 'Dlaczego nie ma ich na północy',
        text: [
          'Bałtyk to słona woda z Morza Północnego rozcieńczana przez rzeki. Przy płytkim dnie Kattegatu ma ok. 24 PSU, w Basenie Arkońskim ok. 9, w Basenie Gotlandzkim ok. 6, w Morzu Botnickim ok. 5, a na północnym krańcu Zatoki Botnickiej ok. 2.',
          'Najdalej na północ trawę morską znaleziono w szkierach Raumy w Finlandii, przy 5,6 PSU. To nieco dalej, niż sięga model: warunki HELCOM (powyżej 6 PSU) kończą się ok. 60° N. Dalej woda jest dla niej za słodka, a zimą lód skuwa płytkie dno. Północ nie jest jednak pusta: łąki tworzą tam ramienice, rdestnice i inne rośliny słodkowodne.',
          'Tę samą granicę ma Zatoka Fińska, tylko biegnie ona z północy na południe: woda słodnieje ku Newie, na wschód od ok. 27° E ma na powierzchni mniej niż 4,5 PSU, a przy ujściu mniej niż 2. Najdalej na wschód wysunięte kwadraty z trawą morską w HELCOM HOLAS 3 leżą ok. 26,6° E przy wybrzeżu Estonii, gdzie HOLAS 3 korzysta też z modelu HELCOM dla trawy morskiej.'
        ],
        fact: { value: '61° N', label: 'najdalej na północ znaleziona trawa morska w Bałtyku' },
        source: 'mediany zasolenia dna do 10 m wg danych HELCOM; Boström i in. 2014'
      },
      {
        id: 'why',
        kicker: 'Znaczenie',
        title: 'Dlaczego są ważne',
        text: [
          'Te funkcje są opisane w literaturze naukowej; ta strona nie mierzy ich na pokazanych łąkach.',
          'Gdy łąka znika, może oddać to, co zgromadziła: na zachodnim wybrzeżu Szwecji utrata zostery uwolniła według szacunków ok. 60 t węgla i 6,6 t azotu z hektara, gdy niechroniony osad uległ rozmyciu.'
        ],
        points: [
          { title: 'Magazyn węgla', text: 'Zajmują mniej niż 0,2% powierzchni oceanów, a według szacunków zakopują ok. 10% węgla organicznego zakopywanego co roku w oceanach.' },
          { title: 'Żłobek dla ryb', text: 'Śledź przykleja ikrę do roślin dna, a młode ryby chowają się między liśćmi przed drapieżnikami.' },
          { title: 'Czystsza woda', text: 'Liście wyhamowują fale i prądy, korzenie wiążą piasek, a łąka zatrzymuje w dnie azot i fosfor.' }
        ],
        source: 'Fourqurean i in. 2012; Kanstinger i in. 2018; Moksnes i in. 2021',
        more: [
          {
            title: 'Co ludzie robili z trawy morskiej',
            intro: 'Prawie zawsze z zostery wyrzuconej przez morze, a nie z żywych łąk.',
            items: [
              {
                title: 'Dachy na Læsø (Dania)',
                text: 'Dachy z wyrzuconej na brzeg zostery, kładzionej grubą warstwą, która izoluje; sól w trawie ponoć utrudnia jej zapalenie.',
                url: 'https://videnskab.dk/naturvidenskab/aalegraes-er-vaerdifuldt-paa-din-havbund-og-paa-dit-hus/'
              },
              {
                title: 'Materace (Holandia)',
                text: 'Suszona zostera wypełniała materace; na Wieringen i Texel wiele rodzin żyło z jej zbierania.',
                url: 'https://www.bnnvara.nl/vroegevogels/artikelen/hoe-zeegras-uit-onze-zeeen-verdween'
              },
              {
                title: 'Wały (Zuiderzee)',
                text: 'Wały z ubitej zostery trzymanej drewnianymi palami; ostatni zachował się na Wieringen.',
                url: 'https://en.hhnk.nl/steenglooiing-westzaner-zeedijk'
              },
              {
                title: 'Panele akustyczne (Dania)',
                text: 'Søuld robi panele wygłuszające z zostery zbieranej na duńskich plażach, około 200 ton rocznie.',
                url: 'https://www.sould.dk/'
              },
              {
                title: 'Izolacja (Dania)',
                text: 'Maty izolacyjne z zostery z Læsø: klasa ogniowa E bez impregnacji, izolują mniej więcej jak wełna mineralna (raport duńskiej agencji ochrony środowiska, 2018).',
                url: 'https://www2.mst.dk/Udgiv/publikationer/2018/06/978-87-93710-35-1.pdf'
              }
            ],
            note: 'Żywe łąki są chronione: w Niemczech jako biotopy (§ 30 BNatSchG), w Finlandii jako typ siedliska od ustawy o ochronie przyrody z 2023 r., a w Szwecji można je objąć ochroną biotopu.'
          }
        ]
      },
      {
        id: 'loss',
        kicker: 'Straty',
        title: 'Jak łąki znikały',
        text: [
          'Według opisów sprzed lat 50. łąki pokrywały większość dna wewnętrznej Zatoki Puckiej (ok. 105 km²), a w 1987 r. ok. 16 km²; badanie modelowe z 2025 r. szacuje utratę pokrycia zostery w Zatoce Puckiej od 1957 r. na 84–99%. W Danii w latach 30. choroba trawy morskiej zniszczyła ogromną część łąk; dziś model daje im ok. 2200 km² możliwego zasięgu wobec ok. 7000 km² dawniej.',
          'Łąki schodzą też płycej: na otwartych wybrzeżach Danii sięgały średnio do 7 m w latach 1880–1930, a w latach 1989–2010 do 4,3–5,4 m. Na świecie od 1879 r. zniknęło 29% znanej powierzchni łąk.'
        ],
        fact: { value: '84–99%', label: 'pokrycia zostery w Zatoce Puckiej utracone od 1957 r., według modelu siedlisk' },
        source: 'Jankowska 2017; Janowski i in. 2025; Staehr i in. 2019; Boström i in. 2014; Waycott i in. 2009'
      },
      {
        id: 'pressures',
        kicker: 'Zagrożenia',
        title: 'Chronione na papierze',
        text: [
          'Brak światła uchodzi za jedną z głównych presji na bałtyckie łąki. Azot i fosfor z pól i ścieków karmią fitoplankton i glony porastające liście, które mącą wodę i zacieniają rośliny. W ocenie HELCOM za lata 2016–2021 chlorofil, miara zakwitów, był w dobrym stanie na otwartym morzu tylko w Kattegacie i Zatoce Kilońskiej.',
          'Eutrofizacja nie jest jedynym czynnikiem: o tym, gdzie rosną łąki, decydują też głębokość, osad, fale i lód, zasolenie, temperatura i wyjadanie. Do tego dno rozrywają trałowanie denne, pogłębianie, kotwice i śruby łodzi. Obszary chronione zajmują ok. 16,5% Bałtyku (cel to 30%), ale w wielu z nich brakuje działań, które naprawdę chroniłyby dno.'
        ],
        fact: { value: '16,5%', label: 'Bałtyku w obszarach chronionych; cel na 2030 r. to 30%' },
        source: 'HELCOM, State of the Baltic Sea 2023; wskaźnik HELCOM chlorofil a 2023'
      },
      {
        id: 'recovery',
        kicker: 'Powrót',
        title: 'Jak łąki wracają',
        text: [
          'Łąka może wrócić tylko tam, gdzie osłabło to, co spowodowało jej zanik, a naturalny powrót wymaga pobliskiej łąki, z której przyjdą kłącza i nasiona, oraz spokojnego dna.',
          'Zatoka Pucka pokazuje, jak niepewny jest powrót. Dla 2009 r. podaje się ok. 48 km² zostery wobec ok. 16 km² w 1987 r., ale obie liczby są z drugiej ręki; mapa siedlisk z 2013 r. daje ok. 3 km² łąk zostery, a badanie modelowe z 2025 r. wskazuje utratę 84–99% pokrycia z 1957 r. Czy i w jakim stopniu łąki wróciły po latach 80., nie jest rozstrzygnięte, a nic tu nie pokazuje, co spowodowało zmiany.',
          'Gdzie łąki zniknęły całkiem, nurkowie sadzą pędy z łąk-dawców. Posadzenie to jeszcze nie odtworzenie: sukces to rośliny, które przeżywają, rozrastają się i trwają latami. W światowym przeglądzie 1786 prób nasadzeń przetrwało szacunkowo 37%; lepiej wypadały duże nasadzenia, miejsca bez dawnych zagrożeń i bliskość zdrowych łąk.'
        ],
        fact: { value: '37%', label: 'z 1786 prób nasadzeń trawy morskiej na świecie przetrwało' },
        source: 'Jankowska 2017; Boström i in. 2014; Węsławski i in. 2013; Janowski i in. 2025; van Katwijk i in. 2016'
      },
      {
        id: 'restore',
        kicker: 'Odtwarzanie',
        title: 'Kto przywraca łąki',
        text: [
          'Wokół Bałtyku instytuty badawcze, fundacje, organizacje pozarządowe i wolontariusze sadzą zosterę tam, gdzie zniknęła. Najczęściej przenoszą pędy ręcznie, jeden po drugim, ze zdrowej łąki dawczej; wysiew nasion na razie słabo się sprawdza: w próbach wysiewu przepadało do 99,9% nasion. Każdy projekt poniżej prowadzi do swojej strony.'
        ],
        points: [
          {
            title: 'GEOMAR, Kilonia (Niemcy)',
            text: 'ZOBLUC: wolontariusze nurkowie, przeszkoleni w programie nauki obywatelskiej, przesadzają pędy jeden po drugim, około 8 na m², na dziewięciu obszarach od Holnis po Fehmarn, z Sea Shepherd Germany, Mission Förde, Lake Divers, SeaGCon i Greenpeace.',
            url: 'https://www.geomar.de/en/news/article/start-in-die-unterwasser-pflanzsaison'
          },
          {
            title: 'IOW, Warnemünde (Niemcy)',
            text: 'SEAGUARD-HIGHRES (2025–2029, finansowany przez WWF Niemcy) szczegółowo modeluje Zatokę Greifswaldzką, by wskazać miejsca, gdzie trawa może się utrzymać.',
            url: 'https://www.iow.de/project/383/seaguard-highres.html'
          },
          {
            title: 'Uniwersytet Południowej Danii',
            text: 'W fiordzie Horsens posadzono 14 400 pędów na 51 × 78 m; po dwóch latach na poletku było ok. 70 razy więcej pędów, a powierzchnia porośnięta wzrosła z 768 do 1282 m² (komunikat uczelni, 2022). W fiordzie Vejle 84 000 pędów trafiło na 3,43 ha.',
            url: 'https://www.sdu.dk/da/nyheder/forskningsnyheder/endelig-breder-aalegraesset-sig'
          },
          {
            title: 'Tænketanken Hav: Danmark Planter Ålegræs',
            text: 'Snorkelujący i wolontariusze sadzą zosterę i zbierają dane z Uniwersytetem Południowej Danii; w latach 2024–2026 ponad 4000 osób posadziło 2,3 ha w 91 nasadzeniach.',
            url: 'https://www.taenketankenhav.dk/aalegraes'
          },
          {
            title: 'Uniwersytet w Göteborgu: ZORRO (Szwecja)',
            text: 'Od 2011 r.: przykrywanie dna piaskiem, sadzenie przez nurków, monitoring z dronów i satelitów; podręcznik z 2025 r. podsumowuje 59 nasadzeń w 37 miejscach na zachodnim wybrzeżu i nad Bałtykiem.',
            url: 'https://www.gu.se/en/research/zorro'
          },
          {
            title: 'Skärgårdsstiftelsen i WWF Szwecja',
            text: '„Skydd under ytan” (2019–2022): 25 boi cumowniczych przy Nåttarö w archipelagu sztokholmskim, by łodzie nie kotwiczyły w łące, i próba ponownego sadzenia zostery.',
            url: 'https://skargardsstiftelsen.se/app/uploads/2023/01/Slutrapport-Skydd-under-ytan-2022.pdf'
          },
          {
            title: 'Fundacja Johna Nurminena, Metsähallitus i Helsinki',
            text: 'Zostera posadzona w latach 2024–2025 przy Lauttasaari, w naturalnym osadzie i na nawiezionym piasku, pierwsza taka próba w Finlandii; pierwsze wyniki opisano jako ostrożnie pozytywne, a długoterminowe zadomowienie nie jest jeszcze znane.',
            url: 'https://www.hel.fi/fi/uutiset/vedenalaisia-niittyja-helsingin-edustalle'
          },
          {
            title: 'Uniwersytet w Tartu (Estonia)',
            text: 'W 2022 r. zosterę z pobliskiej łąki posadzono na głębokości 2–5 m w trzech miejscach przy wyspie Prangli.',
            url: 'https://sisu.ut.ee/v66rliikidejakliimamuutustem6ju/climate-change-effects/?lang=en'
          },
          {
            title: 'Uniwersytet Gdański i Fundacja MARE (Polska)',
            text: '2025: pilotażowe sadzenie siewek zostery w Zatoce Puckiej, z porównaniem sposobów przesadzania.',
            url: 'https://www.ug.edu.pl/news/en/node/9175'
          },
          {
            title: 'Projekt ZOSTERA, Zatoka Pucka (Polska)',
            text: '2010–2015: Celowy Związek Gmin Zatoki Puckiej, Morski Instytut Rybacki i IO PAN pracowały nad przywróceniem naturalnego zasięgu łąk zostery w Zatoce Puckiej wewnętrznej.',
            url: 'https://old.iopan.pl/projects/Zostera/'
          }
        ],
        more: [
          {
            title: 'Gdzie zobaczyć łąkę na własne oczy',
            intro: 'Oznakowane szlaki do snorkelingu nad bałtyckimi łąkami. Są płytkie, ale nigdy nie pływaj sam.',
            items: [
              {
                title: 'Szlak Kolaviken, Hanko (Finlandia)',
                text: 'Około 500 m długości i 1–2,5 m głębokości, sześć stacji nad łąkami trawy morskiej z iglicznią i flądrą; prowadzi go stacja badawcza w Tvärminne.',
                url: 'https://www.helsinki.fi/en/research-stations/tvarminne-zoological-station/visitors/kolaviken-snorkel-trail'
              },
              {
                title: 'Nåttarö, archipelag sztokholmski (Szwecja)',
                text: 'Tablice na dnie opowiadają o łąkach zostery, pasach morszczynu i lasach ramienic; szlak znaczą żółte boje.',
                url: 'https://www.naturkartan.se/sv/stockholms-lan/badplats-bp7'
              },
              {
                title: 'Stora Karlsö, Gotlandia (Szwecja)',
                text: 'Szlak do snorkelingu z morszczynem pęcherzykowatym, zosterą, skorupiakami, ślimakami i małymi rybami.',
                url: 'https://www.lansstyrelsen.se/gotland/om-oss/nyheter-och-press/nyheter---gotland/2026-07-30-utforska-gotland-under-vattenytan.html'
              },
              {
                title: 'Stenderup Hage, Mały Bełt (Dania)',
                text: 'Miejsce do nurkowania i snorkelingu na 0–6 m, pełne życia w zosterze: iglicznie, babki, cierniki i flądry. Oznacz się na powierzchni: pływają tu wędkarze i łodzie.',
                url: 'https://www.visitdenmark.com/denmark/plan-your-trip/stenderup-hage-gdk1078136'
              },
              {
                title: 'Podwodna ścieżka w Kalvehave, południowa Zelandia (Dania)',
                text: 'Czerwone boje prowadzą nad piaskiem, rafą z kamieni, zosterą i wodorostami; otwarta cały rok, dobra dla początkujących i dzieci.',
                url: 'https://www.visitdenmark.com/denmark/plan-your-trip/underwater-path-near-kalvehave-harbour-gdk1110664'
              }
            ]
          },
          {
            title: 'Jak nie szkodzić łące',
            items: [
              {
                title: 'Nie kotwicz w niej',
                text: 'Kotwica wyrywa kłącza i pędy; kotwicz na gołym piasku albo przy boi.',
                url: 'https://www.schleswig-holstein.de/DE/landesregierung/themen/kueste-wasser-meer/aktionsplan-ostseeschutz/oekosystem/pflanzen/seegras'
              },
              {
                title: 'Unoś się, nie stawaj',
                text: 'Utrzymuj pływalność, płyń spokojnie, by nie wzbijać mułu, nie klękaj ani nie stawaj na roślinach i wchodź do wody po piasku.',
                url: 'https://bsac.com/advice-and-support/protect-our-seas/diver-snorkeller-guidelines'
              },
              {
                title: 'Zostaw rośliny',
                text: 'Nie wyrywaj trawy morskiej: w Niemczech niszczenie łąki jest zakazane prawem.',
                url: 'https://www.gesetze-im-internet.de/bnatschg_2009/__30.html'
              }
            ]
          }
        ],
        source: 'strony projektów podlinkowane wyżej'
      },
      {
        id: 'choice',
        kicker: 'Co dalej?',
        title: 'To była główna opowieść',
        text: [
          'Znasz już łąki morskie Bałtyku: czym są, czego potrzebują, dlaczego zniknęły z północy i jak wracają.',
          'Możesz czytać dalej, bo czeka jeszcze kilka ciekawostek, albo przejść od razu do szybkiej instrukcji mapy, czyli głównego elementu tej aplikacji.',
          'Do tej opowieści możesz wrócić w każdej chwili: jest w menu widoków, w prawym górnym rogu.'
        ]
      },
      {
        id: 'curio1',
        kicker: 'Ciekawostka',
        title: 'Domy w czapkach z trawy morskiej',
        text: [
          'Na duńskiej wyspie Læsø, w Kattegacie, przez stulecia kryto domy trawą morską wyrzucaną przez morze na brzeg. Taki dach bywa gruby nawet na półtora metra i waży kilkadziesiąt ton.',
          'Przetrwało ok. 30 takich dachów, a najstarsze mają ponad 300 lat. Według relacji sól, którą nasiąka trawa, chroni je przed butwieniem.'
        ],
        fact: { value: '300+ lat', label: 'tyle mają najstarsze dachy z trawy morskiej na Læsø' },
        source: 'VisitDenmark; Wikipedia, Seaweed roofs on Læsø'
      },
      {
        id: 'curio2',
        kicker: 'Ciekawostka',
        title: 'Roślina, która wróciła do morza',
        text: [
          'Trawa morska pochodzi od roślin lądowych, które wróciły do morza. Zachowała kwiaty i nasiona, ale straciła część lądowego wyposażenia: w jej genomie brakuje genów aparatów szparkowych, którymi rośliny lądowe wymieniają gazy.',
          'Genom trawy morskiej odczytano w 2016 r.: według wiedzy autorów to pierwsza w pełni zsekwencjonowana morska roślina kwiatowa.'
        ],
        fact: { value: '2016', label: 'rok, w którym odczytano genom trawy morskiej, pierwszej morskiej rośliny kwiatowej' },
        source: 'Olsen i in. 2016'
      },
      {
        id: 'curio3',
        kicker: 'Ciekawostka',
        title: 'Ciąża samca',
        text: [
          'Iglicznia z łąk morskich, bliska krewniaczka ryby ze zdjęcia na jednej z wcześniejszych kart, ma odwrócone role: kilka samic przekazuje ikrę do zamkniętej kieszeni lęgowej na ogonie samca, a on ją zapładnia i przez kilka tygodni zaopatruje zarodki w tlen i pokarm.',
          'Żyje wśród trawy morskiej, a HELCOM zauważa, że łąki, które są jej siedliskiem, w regionie Bałtyku wyraźnie się pogorszyły.',
          'Iglicznia żyje też w innych morzach. Dwa inne organizmy nie występują nigdzie poza Bałtykiem:'
        ],
        points: [
          {
            title: 'Morszczyn wąski (Fucus radicans)',
            text: 'Jedyny gatunek glonu znany tylko z Bałtyku, opisany w 2005 r. ze szwedzkiego wybrzeża Morza Botnickiego. Oddzielił się od morszczynu pęcherzykowatego już po powstaniu Bałtyku: według jednego oszacowania genetycznego w ciągu ostatnich 400 lat, według późniejszych badań dawniej.',
            url: 'https://doi.org/10.1186/1471-2148-9-70'
          },
          {
            title: 'Foka obrączkowana bałtycka (Pusa hispida botnica)',
            text: 'Podgatunek foki obrączkowanej, który żyje tylko w Morzu Bałtyckim.',
            url: 'https://www.gbif.org/species/5219373'
          }
        ],
        fact: { value: 'kilka tygodni', label: 'tyle samiec iglicznia nosi zarodki w kieszeni lęgowej' },
        source: 'Czerwona lista HELCOM: Syngnathus typhle; Bergström i in. 2005; Pereyra i in. 2009; GBIF: Pusa hispida botnica'
      },
      {
        id: 'curio4',
        kicker: 'Ciekawostka',
        title: 'Dziwny obwód kaliningradzki',
        text: [
          'Na mapie wybrzeże obwodu kaliningradzkiego wygląda inaczej niż reszta: w Zalewie Wiślanym i Kurońskim kwadraty leżą w równych odstępach, a wzdłuż otwartego brzegu zostały z nich wąskie skrawki.',
          'Dane do HOLAS 3 przekazały tylko Dania, Niemcy, Estonia i Finlandia, więc te kwadraty pochodzą ze starszych zbiorów HELCOM. Siatka to ślad sposobu zapisu danych, nie kształt łąk, a woda w zalewach jest za słodka dla trawy morskiej, więc mapa rysuje je jako wątpliwe.'
        ],
        fact: { value: '10 km', label: 'odstęp kwadratów w zalewach: ślad siatki danych, nie łąk' },
        source: 'HELCOM HOLAS 3; HELCOM HUB'
      },
      {
        id: 'map',
        kicker: 'Instrukcja',
        title: 'Jak korzystać z mapy',
        text: ['Mapa jest głównym elementem aplikacji i kilka gestów wystarcza, by ją czytać. Widoki przełączasz menu w prawym górnym rogu:'],
        points: [
          { title: 'Warstwy i legenda', text: 'Na dolnej belce włączasz i wyłączasz warstwy. Legenda mówi, co znaczą kolory, a znaczek (i) rozwija dłuższy opis.' },
          { title: 'Dawniej i dziś', text: 'Przeciągnij suwak na mapie, aby porównać rekordy sprzed 2000 r. z dzisiejszymi obserwacjami.' },
          { title: 'Ramki, lata i liczby', text: 'W analizach rocznych wybierz ramkę i rok, a „Kluczowe liczby” otworzą najważniejsze wartości widoku.' },
          { title: 'Dziwny obwód kaliningradzki', text: 'W widoku „Łąki morskie dawniej i dziś” znaczek (?) przy obwodzie kaliningradzkim wyjaśnia, skąd tam dziwne kwadraty.' }
        ]
      }
    ],
    viewNotes: {
      observatory: 'początek: kwadraty HOLAS 3 na jednej mapie, z najważniejszymi liczbami i tym, co dane mogą, a czego nie mogą powiedzieć.',
      history: 'dowolne dwa zbiory danych obok siebie z suwakiem między nimi, od zapisów sprzed 2000 r. wobec HOLAS 3 po mapy siedlisk EMODnet.',
      conditions: 'Bałtyk w 200 kwadratach albo w 17 podakwenach HELCOM, każdy obszar oceniony pod kątem warunków dla trawy morskiej; kliknięcie pokazuje je na słupkach.',
      sites: 'ramki 20×20 km, w których co roku liczymy roślinność dna ze zdjęć Sentinel-2; na zdjęcie można nałożyć warunki dla łąk morskich i dla ramienic według definicji HELCOM.',
      numbers: 'powierzchnia roślinności rok po roku, poglądowe szacunki zakopywania węgla, azotu i fosforu, weryfikacja i scenariusz czystszej wody.',
      data: 'każdy zbiór danych z metadanymi, licencją i plikami do pobrania.',
      methods: 'jakiego rodzaju informacją jest każda warstwa, skąd pochodzi, jakie ma ograniczenia, oraz bibliografia.'
    },
    legend: {
      now: 'zapisy łąk morskich 2000–2021 (HOLAS 3)',
      then: 'rekordy sprzed 2000 r. (GBIF)',
      chara: 'ramienice (HOLAS 3)',
      cond: 'dno z warunkami dla łąk (model)',
      fresh: 'za słodko dla trawy morskiej',
      sal: 'zasolenie powierzchni (HELCOM)',
      good: 'chlorofil w dobrym stanie (HELCOM, 2016–2021)',
      notGood: 'stan niedobry',
      pin: 'miejsce projektu, numer jak na liście (nr 4 sadzi wokół całej Danii)'
    },
    viz: {
      floor: 'Powierzchnia oceanów: trawy morskie zajmują mniej niż 0,2%',
      carbon: 'Węgiel organiczny zakopywany co roku w oceanach: ok. 10% pod trawami',
      shareNote: 'Jeden kwadrat = 0,1%, po 1000 w każdym bloku (Fourqurean i in. 2012, za Duarte i in. 2005 dla 10%)',
      past: 'Zostera w wodach Danii dawniej: ok. 7000 km²',
      today: 'Możliwy zasięg dziś według modelu: ok. 2200 km²',
      areaNote: 'Jeden kwadrat = 5 × 5 km, kwadrat map HELCOM (Staehr i in. 2019)'
    },
    fish: {
      snout: 'długi, rurkowaty pysk',
      rings: 'ciało w kostnych pierścieniach',
      fin: 'płetwa grzbietowa',
      pouch: 'kieszeń lęgowa samca z zarodkami',
      caption: 'Iglicznia (Syngnathus typhle), samiec; szkic, nie w skali'
    },
    europe: {
      legend: 'kwadrat 20 km z co najmniej jednym zapisem łąki trawy morskiej',
      note: 'EMODnet Seabed Habitats, Seagrass cover (EOV) 2025: zestawienie zapisów z wielu lat; wszystkie gatunki traw morskich. Puste wybrzeża to często luki w danych, a nie brak łąk.'
    },
    mapLabels: {
      puck: 'Zatoka Pucka',
      north: 'za słodko dla trawy morskiej',
      gulf: 'za słodko',
      seen: 'najdalej na północ: zapis przy Raumie, 61,0° N',
      east: 'najdalej na wschód: kwadrat HOLAS 3, 26,6° E',
      laeso: 'Læsø',
      kaliningrad: 'obwód kaliningradzki'
    },
    salNote: {
      scale: 'Zasolenie powierzchni (PSU)',
      text: 'Bursztyn: za słodko dla trawy morskiej, która potrzebuje ok. 6 PSU (biel). Skala jest rozciągnięta poniżej 10 PSU, gdzie Bałtyk zmienia się najbardziej. Średnie zasolenie powierzchni wg HELCOM.',
      marker: '6'
    },
    choice: {
      more: 'Czytaj dalej',
      moreNote: 'Jeszcze cztery ciekawostki o łąkach morskich.',
      guide: 'Instrukcja mapy',
      guideNote: 'Jak korzystać z mapy, w minutę.'
    },
    start: 'Zacznij',
    next: 'Dalej',
    prev: 'Wstecz',
    stepNav: 'Części opowieści',
    prevPart: 'Poprzednia część',
    nextPart: 'Następna część',
    skip: 'Przejdź do mapy',
    cta: 'Zobacz mapę',
    progress: '{i} z {n}',
    goTo: 'Karta {i}: {title}',
    onMap: 'Na mapie',
    scrollHint: 'Zacznij opowieść',
    meta: '{n} części · ok. {min} min',
    outline: 'W tej opowieści',
    basedOn: 'Na podstawie danych HELCOM i GBIF oraz {n} cytowanych źródeł.',
    basedOnLink: 'Zobacz źródła',
    figures: {
      photoBy: 'Fot.',
      plateBy: 'Rycina:',
      publicDomain: 'domena publiczna',
      cover: {
        alt: 'Podwodna łąka: gęste, długie liście trawy morskiej w zielonej bałtyckiej wodzie.',
        caption: 'Łąka trawy morskiej (Zostera marina) przy Falckensteiner Strand w Zatoce Kilońskiej (Bałtyk, Niemcy).'
      },
      curio1: {
        alt: 'Biały dom szachulcowy z ogromnym, porośniętym trawą dachem z trawy morskiej, który zwisa nisko nad ścianami.',
        caption: 'Dom z dachem z trawy morskiej na wyspie Læsø (Dania).'
      },
      what: {
        alt: 'Ręcznie kolorowana rycina botaniczna zostery: po lewej pęd z wieloma wąskimi liśćmi i korzeniami na końcu, po prawej długie liście z żółtym kłosem kwiatowym w pochwie liściowej.',
        caption: 'Zostera morska (Zostera marina) we Flora Danica (1761): pęd z korzeniami oraz liście z kłosem kwiatowym.'
      },
      chara: {
        alt: 'Dłoń trzymająca splątane, cienkie, rozgałęzione zielone ramienice nad płytką wodą.',
        caption: 'Ramienica Tolypella nidifica z brzegu Zatoki Puckiej na Półwyspie Helskim (Polska).'
      },
      why: {
        alt: 'Smukła iglicznia o długim pysku nad piaszczystym dnem.',
        caption: 'Iglicznia mała (Syngnathus rostellatus), krewniaczka igliczni z łąk morskich, w Zatoce Lubeckiej (Niemcy).'
      },
      pressures: {
        alt: 'Zdjęcie satelitarne Bałtyku: jasnozielone smugi zakwitu wirują w ciemnej wodzie.',
        caption: 'Zakwit fitoplanktonu na Bałtyku, 20 lipca 2025 r. (Landsat 9, NASA Earth Observatory).'
      },
      needs: {
        caption: 'Schemat: łąka sięga tam, gdzie dociera ok. 11% światła; im mętniejsza woda, tym płycej się kończy.',
        aria: 'Dwa przekroje dna: w przejrzystej wodzie łąka sięga ok. 8 m, w mętnej ok. 4 m.',
        clear: 'Przejrzysta woda',
        murky: 'Mętna woda',
        secchi: 'krążek widać na {m} m',
        limit: 'ok. 11% światła · {m} m'
      },
      north: {
        caption: 'Mediana zasolenia przy dnie do 10 m (PSU) w podakwenach HELCOM; pas: granica trawy morskiej.',
        aria: 'Zasolenie przy dnie spada z ok. 24 PSU w Kattegacie do ok. 2 PSU w Zatoce Botnickiej; trawa morska potrzebuje ok. 5–6 PSU.',
        band: 'granica trawy morskiej',
        basins: ['Kattegat', 'Zatoka Kilońska', 'Basen Arkoński', 'Basen Bornholmski', 'Zach. Basen Gotlandzki', 'Wsch. Basen Gotlandzki', 'Morze Botnickie', 'Kvarken', 'Zatoka Fińska', 'Zatoka Botnicka']
      },
      loss: {
        caption: 'Do jakiej głębokości sięgają łąki na otwartych wybrzeżach Danii (Boström i in. 2014).',
        aria: 'W latach 1880–1930 łąki sięgały średnio 7 m, w latach 1989–2010 4,3–5,4 m.',
        then: '1880–1930',
        now: '1989–2010'
      },
      recovery: {
        caption: 'Zostera w wewnętrznej Zatoce Puckiej (ok. 105 km²) według danych z drugiej ręki: większość dna przed latami 50. i ok. 16 km² w 1987 r. (Jankowska 2017), ok. 48 km² w 2009 r. (Boström i in. 2014, informacja ustna). Inne szacunki są dużo niższe: traktuj jako niepewne.',
        aria: 'Zostera w wewnętrznej Zatoce Puckiej według opisów: większość dna przed latami 50., 16 km² w 1987 r., ok. 48 km² w 2009 r.; inne szacunki są dużo niższe.',
        years: ['przed 1950', '1987', '2009'],
        most: 'większość dna'
      }
    },
    sourceLabel: 'Źródła',
    carousel: 'karuzela',
    slide: 'karta',
    further: 'Więcej o odbudowie łąk: WWF Baltic Sea Programme, „Restoring Baltic seagrass meadows”.',
    furtherLink: 'https://storymaps.arcgis.com/stories/7124721ae76c44ee9ad54db82f3eb60b',
    refs: [
      { text: 'Boström C. i in. 2014. Distribution, structure and function of Nordic eelgrass (Zostera marina) ecosystems. Aquatic Conservation 24: 410–434', url: 'https://doi.org/10.1002/aqc.2424' },
      { text: 'Duarte C.M. 1991. Seagrass depth limits. Aquatic Botany 40: 363–377', url: 'https://doi.org/10.1016/0304-3770(91)90081-F' },
      { text: 'Fourqurean J.W. i in. 2012. Seagrass ecosystems as a globally significant carbon stock. Nature Geoscience 5: 505–509', url: 'https://doi.org/10.1038/ngeo1477' },
      { text: 'Jankowska E.K. 2017. Structure and functioning of the benthic communities associated with macrophytes meadows in the Gulf of Gdańsk. Praca doktorska, IO PAN', url: 'https://www.vliz.be/imisdocs/publications/300397.pdf' },
      { text: 'Kanstinger P. i in. 2018. What is left? Macrophyte meadows and Atlantic herring spawning sites in the Greifswalder Bodden. Estuarine, Coastal and Shelf Science 201: 72–81', url: 'https://doi.org/10.1016/j.ecss.2016.03.004' },
      { text: 'Moksnes P.-O. i in. 2021. Major impacts and societal costs of seagrass loss on sediment carbon and nitrogen stocks. Ecosphere 12: e03658', url: 'https://doi.org/10.1002/ecs2.3658' },
      { text: 'Janowski Ł. i in. 2025. Predictive benthic habitat mapping reveals significant loss of Zostera marina in the Puck Lagoon, Baltic Sea, over six decades. Remote Sensing 17: 3725', url: 'https://doi.org/10.3390/rs17223725' },
      { text: 'Staehr P.A. i in. 2019. Habitat model of eelgrass in Danish coastal waters. Frontiers in Marine Science 6: 175', url: 'https://doi.org/10.3389/fmars.2019.00175' },
      { text: 'van Katwijk M.M. i in. 2016. Global analysis of seagrass restoration: the importance of large-scale planting. Journal of Applied Ecology 53: 567–578', url: 'https://doi.org/10.1111/1365-2664.12562' },
      { text: 'Waycott M. i in. 2009. Accelerating loss of seagrasses across the globe threatens coastal ecosystems. PNAS 106: 12377–12381', url: 'https://doi.org/10.1073/pnas.0905620106' },
      { text: 'Węsławski J.M. i in. 2013. Habitat modelling limitations – Puck Bay, Baltic Sea – a case study. Oceanologia 55: 167–183', url: 'https://doi.org/10.5697/oc.55-1.167' },
      { text: 'Kruk-Dowgiałło L. 1991. Long-term changes in the structure of underwater meadows of the Puck Lagoon. Acta Ichthyologica et Piscatoria 21 (Suppl.): 77–84', url: 'https://doi.org/10.3750/aip1991.21.s.09' },
      { text: 'Govers L.L. i in. 2022. Adaptive intertidal seed-based seagrass restoration in the Dutch Wadden Sea. PLOS ONE 17: e0262845', url: 'https://doi.org/10.1371/journal.pone.0262845' },
      { text: 'HELCOM 2023. Chlorophyll-a. HELCOM core indicator report', url: 'https://indicators.helcom.fi/wp-content/uploads/2023/04/Chlorophyll_a_Final_April_2023-1.pdf' },
      { text: 'HELCOM 2023. State of the Baltic Sea. Third HELCOM holistic assessment 2016–2021 (HOLAS 3)', url: 'https://helcom.fi/post_type_publ/holas3_sobs/' },
      { text: 'Olsen J.L. i in. 2016. The genome of the seagrass Zostera marina reveals angiosperm adaptation to the sea. Nature 530: 331–335', url: 'https://doi.org/10.1038/nature16548' },
      { text: 'HELCOM Red List of Baltic Sea species: Syngnathus typhle (broad-nosed pipefish)', url: 'https://helcom.fi/wp-content/uploads/2019/08/HELCOM-Red-List-Syngnathus-typhle.pdf' },
      { text: 'VisitDenmark: Læsø Tangtage (seaweed roofs)', url: 'https://www.visitdenmark.com/denmark/plan-your-trip/laeso-tangtage-as-gdk1125455' },
      { text: 'HELCOM Map and Data Service: HOLAS 3, HELCOM HUB, Red List', url: 'https://maps.helcom.fi/website/mapservice/' }
    ]
  },
  obs: OBS_PL,
  methods: METHODS_PL
};

import { Dict } from './i18n.types';
import { SOURCES_COMMON } from './sources';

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
  stageAriaLabel: 'Mapa Morza Bałtyckiego z potencjałem łąk podwodnych',

  timelineLabel: 'Rok analizy',
  glossary: 'Pojęcia',
  glossaryDesc: 'Pojęcia i definicje HELCOM używane w aplikacji.',
  close: 'Zamknij',

  appName: 'Łąki podwodne',
  loading: 'Wczytywanie danych…',
  loadError: 'Nie udało się wczytać danych.',
  views: { baltic: 'Potencjał Bałtyku', sites: 'Analizy roczne' },
  siteAria: 'Lokalizacja',
  siteLayerAria: 'Warstwa mapy',
  siteLayers: { cls: 'Roślinność', rgb: 'Zdjęcie', chg: 'Zmiana', periods: 'Okresy' },
  balticLayersAria: 'Warstwy mapy Bałtyku',
  legend: {
    potential: 'Warunki dla łąk',
    sav: 'roślinność denna',
    bare: 'jasne dno',
    nodata: 'brak danych (chmury)',
    gain: 'przybyło',
    loss: 'ubyło',
    stable: 'porośnięte w obu latach',
    periodsGain: 'częściej w 2024–2026',
    periodsLoss: 'rzadziej w 2024–2026',
    periodsStable: 'porośnięte w obu okresach',
    zostera: 'warunki dla Zostery (HUB …1B7)',
    rooted: 'warunki dla roślin zakorzenionych (HUB …1B)',
    hard: 'fotyczne dno twarde',
    holasZostera: 'Zostera obserwowana (HOLAS 3)',
    holasCharophytes: 'ramienice obserwowane (HOLAS 3)',
    subbasins: 'podakweny HELCOM',
    frames: 'ramki analiz 20×20 km',
    s2Visible: 'Dno widoczne z orbity',
    s2Often: 'w co najmniej połowie sierpni 2022–2026',
    s2Sometimes: 'w niektórych sierpniach'
  },
  layerHints: {
    potential: 'Strefa fotyczna z dnem miękkim, w definicjach HELCOM HUB',
    s2Visible: 'Światło odbite od dna w sierpniowych scenach Sentinel-2 2022–2026',
    holasZostera: 'Komórki 1 km z obserwacjami 2016–2021',
    holasCharophytes: 'Komórki 1 km z obserwacjami 2016–2021',
    subbasins: '17 podakwenów HELCOM 2022; kliknij, by zobaczyć liczby',
    frames: 'Kliknij ramkę, by przejść do analizy rocznej'
  },
  readout: {
    vegetation: 'Roślinność',
    ofZone: 'strefy',
    scene: 'Scena',
    quality: 'Jakość',
    change: 'vs rok wcześniej',
    noScene: 'Brak sceny Sentinel-2 L2A w archiwum dla tego roku.',
    periods: '2018–2020 → 2024–2026',
    zone: 'Strefa analizy',
    clickHint: 'Kliknij ramkę lub podakwen na mapie',
    noChange: 'Brak porównania: jeden z dwóch lat nie ma sceny.',
    net: 'netto'
  },
  quality: { good: 'dobra', turbid: 'mętna woda', atypical: 'nietypowa jasność', clouds: 'częściowo zachmurzona', off_window: 'scena spoza sierpnia' },
  lowContrast: 'Niski kontrast dna w tym miejscu (mediana {c}; Zatoka Pucka 6–7): różnice między latami zależą od stanu wody w scenie w tym samym stopniu co od roślinności. Liczby traktuj wyłącznie orientacyjnie.',
  buttons: { chart: 'Wykres', data: 'Dane', method: 'Metoda', subbasins: 'Podakweny', sources: 'Źródła', play: 'Odtwórz', pause: 'Pauza' },
  chart: {
    title: 'Powierzchnia roślinności dennej, rok po roku',
    yAxis: 'ha',
    band: 'pasmo: progi 0,5–0,7',
    weak: 'pusty punkt: słabsza scena, poza trendem',
    caption: 'Hektary dna porośniętego przy progu 0,6, przeliczone na całą strefę analizy z części widocznej w danym roku.',
    noData: 'brak sceny',
    trend: 'Trend Theila–Sena ({n} lat wiarygodnych): {slope} pp/rok · Spearman ρ = {rho}, p = {p}'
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
    zostera: 'Zostera [km²]',
    rooted: 'Zakorzenione [km²]',
    holasZ: 'Zostera HOLAS 3',
    holasC: 'Ramienice HOLAS 3',
    total: 'Razem',
    note: 'Powierzchnie warunków (potencjału) w km². Kolumny HOLAS 3: liczba komórek 1 km z obserwacjami i odsetek tych, które leżą w modelowanym potencjale.'
  },
  subCard: {
    photic: 'Dno fotyczne',
    zostera: 'Warunki dla Zostery',
    rooted: 'Warunki dla roślin zakorzenionych',
    hard: 'Fotyczne dno twarde',
    holasZ: 'Obserwacje Zostery (HOLAS 3) w potencjale',
    holasC: 'Obserwacje ramienic (HOLAS 3) w potencjale',
    hub: 'Zostera wg podłoża HUB',
    ofCells: 'z {n} komórek 1 km',
    s2: 'Dno widoczne z orbity (Sentinel-2)',
    s2Photic: 'Część dna fotycznego widoczna z orbity'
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
    balticTitle: 'Potencjał Bałtyku (HELCOM HUB)',
    balticSteps: [
      'Obszar: obszar Konwencji Helsińskiej z Kattegatem, w podziale na 17 podakwenów HELCOM 2022 (level 2). Siatka 250 m w ETRS89-LAEA (EPSG:3035), ta sama co predyktory HELCOM.',
      'Strefa fotyczna (HUB „AA, Baltic photic benthos”): dno nie głębsze niż 2,5 × średnia głębokość Secchiego, zgodnie z zaleceniem karty HUB. Głębokość i Secchi pochodzą z predyktorów HELCOM / Protect Baltic.',
      'Podłoże: klasa dominująca z predykcji HELCOM, czyli piasek (HUB J), osad miękki lub muł (H), osad gruboziarnisty (I) albo dno twarde (A).',
      'Warunki dla Zostery (biotopy HUB …1B7, np. AA.J1B7): fotyczne dno miękkie, zasolenie przy dnie powyżej 6 PSU i głębokość 1–8 m. To progi z karty biotopu AA.J1B7.',
      'Warunki dla roślin zakorzenionych (HUB …1B, m.in. rdestnice, ramienice, Zannichellia, Ruppia): pozostałe fotyczne dno miękkie, bez ograniczenia zasolenia.',
      'Sprawdzenie: odsetek komórek 1 km z obserwowaną Zosterą lub ramienicami (HELCOM HOLAS 3, 2016–2021), które zawierają modelowany potencjał.'
    ],
    balticLimits:
      'To mapa warunków, nie występowania: łąka może tu rosnąć, ale nie musi. Model pomija ekspozycję na falowanie, zdzieranie dna przez lód, presje (zanieczyszczenia, kotwiczenie, pogłębianie) i historię zasiedlenia. Secchi i zasolenie pochodzą z reanaliz Copernicus, uśrednione w czasie, a podłoże z modelu predykcyjnego. Rozdzielczość 250 m nie oddaje wąskich pasów przybrzeżnych.',
    s2Title: 'Dno widoczne z orbity (Sentinel-2)',
    s2Steps: [
      'Dane: jedna sierpniowa scena Sentinel-2 L2A na kafel MGRS na rok 2022–2026 (najmniej zachmurzona), odczytana w 160 m i złożona na siatce HELCOM 250 m.',
      'Odniesienie: w każdej scenie mediana odbicia w paśmie zielonym i czerwonym bezchmurnego morza głębszego niż 25 m w tym samym kaflu, czyli wody optycznie głębokiej.',
      'Sygnał dna: zielone co najmniej o 30% powyżej głębokiej wody i rosnące ponad dwa razy bardziej niż czerwone (woda pochłania czerwień, więc światło odbite od dna przez kilka metrów wody jest zielone, a mętność i zamglenie podnoszą oba pasma), na dnie nie głębszym niż 30 m. Zakwity przy powierzchni (red-edge powyżej czerwieni) i chmury z marginesem 320 m są maskowane.',
      'Mapa: „widoczne”, gdzie sygnał występuje w co najmniej połowie lat z danymi (minimum dwóch), „czasem”, gdzie w mniejszej liczbie lat. Karta podakwenu porównuje to z modelowaną strefą fotyczną.'
    ],
    s2Limits:
      'To wskaźnik, nie pomiar: mętna woda i fitoplankton pod powierzchnią mogą udawać sygnał dna, a ciemne dno (gęsta roślinność, muł) może go ukryć. Kafle bez głębokiej wody nie mają odniesienia. W rozdzielczości 160–250 m giną wąskie pasy przybrzeżne.',
    terms: [
      { term: 'HELCOM', def: 'Komisja Helsińska, organ Konwencji o ochronie środowiska morskiego obszaru Morza Bałtyckiego.' },
      { term: 'HUB', def: 'HELCOM Underwater Biotope and habitat classification: hierarchiczna klasyfikacja siedlisk dna Bałtyku (strefa, podłoże, struktury biotyczne, dominujące taksony).' },
      { term: 'AA', def: 'Bałtycka strefa fotyczna: dno, do którego dociera dość światła do fotosyntezy. HUB zaleca wyznaczać ją jako 2,5 × głębokość Secchiego.' },
      { term: 'AA.J1B', def: 'Fotyczny piasek z roślinami zakorzenionymi (w tym ramienicami) pokrywającymi co najmniej 10% dna.' },
      { term: 'AA.J1B7', def: 'Fotyczny piasek zdominowany przez trawę morską Zostera marina (co najmniej 50% biowolumenu roślin); zasolenie > 6 PSU, głębokość 1–8 m. Na Czerwonej Liście HELCOM: bliski zagrożenia (NT).' },
      { term: 'Podakweny HELCOM', def: 'Podział Bałtyku na 17 jednostek oceny (scale 2) używany w raportach HOLAS.' },
      { term: 'HOLAS 3', def: 'Trzecia holistyczna ocena stanu Bałtyku (2023), obejmująca dane z lat 2016–2021.' },
      { term: 'Głębokość Secchiego', def: 'Głębokość, na której znika biały krążek opuszczany do wody; miara przejrzystości.' }
    ]
  },
  sources: {
    title: 'Źródła i licencje',
    intro: 'Do pipeline’u wchodzą tylko zbiory, których licencja nie wymaga zgody autorów. Pełny rejestr: SOURCES.md w repozytorium.',
    items: SOURCES_COMMON
  },
  intro: {
    baltic: 'Gdzie na dnie Bałtyku są warunki dla łąk podwodnych? Mapa łączy strefę fotyczną, podłoże i zasolenie według definicji HELCOM HUB.',
    sites: 'Coroczna analiza Sentinel-2 (sierpień) dla ramki 20×20 km: gdzie dno jest ciemniejsze niż jego jasny stan, tam jest roślinność.'
  }
};

import type { ElectionRound } from "../types";

export interface ElectionTurnoutMetrics {
  /** Eleitorado apto a votar (cadastro oficial TSE). */
  aptos: number;
  /** Comparecimento (eleitores que foram às urnas). */
  comparecimento: number;
  /** Abstenções (aptos que não compareceram). */
  abstencoes: number;
  /** Votos nominais válidos (base dos percentuais de candidatos). */
  votosValidos: number;
  /** Votos em branco. */
  brancos: number;
  /** Votos nulos totais. */
  nulos: number;
  /** Votos anulados / sub judice / apurados em separado. */
  anulados: number;
}

export type OfficialCycleKey =
  | "2018_1t"
  | "2018_2t"
  | "2022_1t"
  | "2022_2t"
  | "2026_1t"
  | "2026_2t";

export interface OfficialStateSeries {
  uf: string;
  official: Record<OfficialCycleKey, ElectionTurnoutMetrics>;
}

export interface ElectorateProjectionRow {
  uf: string;
  electorate2018: number;
  electorate2022: number;
  electorate2026: number;
  validVotes2018_1t: number;
  validVotes2018_2t: number;
  validVotes2022_1t: number;
  validVotes2022_2t: number;
  validVotes2026_1t: number;
  validVotes2026_2t: number;
  /** Taxa composta anual de crescimento (CAGR) do eleitorado apto entre 2018 e 2026. */
  cagrAptos2018To2026: number;
  /** Taxa composta anual de crescimento (CAGR) do eleitorado apto entre 2022 e 2026. */
  cagrAptos2022To2026: number;
  /** Taxa composta anual combinada (limitada pelo piso/teto) usada para projeções futuras (> 2026). */
  projectedAnnualGrowthRate: number;
  /** Taxa média de conversão (votos válidos / eleitorado apto) nos ciclos 2022-2026 por turno. */
  validVoteRatio1t: number;
  validVoteRatio2t: number;
  turnoutRatio1t: number;
  turnoutRatio2t: number;
  /** Projeção explícita para 2030 (não reutiliza 2026). */
  projectedElectorate2030: number;
  projectedValidVotes2030_1t: number;
  projectedValidVotes2030_2t: number;
  /** Campos legados mantidos para compatibilidade com código existente. */
  electorateLatest: number;
  projectedElectorate2026: number;
  growthRate2022To2026: number;
}

/**
 * Limites explícitos para projeções de anos futuros (> 2026):
 * - Piso de -0,5%/ano evita colapso exponencial em UFs que tiveram recadastramento/redução.
 * - Teto de +2,5%/ano evita explosão exponencial em UFs menores com pico recente.
 * - Razão votos válidos / aptos limitada a [65%, 90%] conforme histórico oficial do TSE.
 */
export const PROJECTION_BOUNDS = {
  baseOfficialYear: 2026,
  minAnnualCagr: -0.005,
  maxAnnualCagr: 0.025,
  minValidRatio: 0.65,
  maxValidRatio: 0.90,
  maxTurnoutRatio: 0.95,
} as const;

export const PROJECTION_METHOD_ONE_LINE =
  "Projeção por UF: CAGR 2018–2026 (piso -0,5%/ano, teto +2,5%/ano) × taxa média de votos válidos/aptos (TSE 2022–2026).";

export const EXTERIOR_ZZ_RULE =
  "Exterior (ZZ) é armazenado separadamente das 27 UFs do mapa; entra rotulado no total nacional oficial do TSE (2018, 2022 e 2026) e fica fora da distribuição por UF em cenários personalizados.";

export const ELECTORATE_PROJECTION_SOURCE = {
  historical2018: "TSE Dados Abertos — detalhe_votacao_munzona_2018_BR.csv (oficial)",
  historical2018Url: "https://dadosabertos.tse.jus.br/dataset/resultados-2018",
  historical2022: "TSE Dados Abertos — detalhe_votacao_munzona_2022_BR.csv (oficial)",
  historical2022Url: "https://dadosabertos.tse.jus.br/dataset/resultados-2022",
  historical2026: "TSE Dados Abertos — detalhe_votacao_munzona_2026_BR.csv (oficial)",
  historical2026Url: "https://dadosabertos.tse.jus.br/dataset/resultados-2026",
  latest: "TSE Dados Abertos — Resultados Oficiais 2026 (1º e 2º turno)",
  latestUrl: "https://dadosabertos.tse.jus.br/dataset/resultados-2026",
  latestGeneratedAt: "Eleições Gerais 2026 (oficial TSE)",
  projectionMethod: PROJECTION_METHOD_ONE_LINE,
  exteriorRule: EXTERIOR_ZZ_RULE,
} as const;

/**
 * Série oficial completa por UF (27 UFs do Brasil) extraída diretamente de
 * detalhe_votacao_munzona_{2018,2022,2026}_BR.csv (TSE Dados Abertos).
 */
export const OFFICIAL_STATE_SERIES: readonly OfficialStateSeries[] = [
  {"uf": "AC", "official": {"2018_1t": {"aptos": 547608, "comparecimento": 443634, "abstencoes": 103974, "votosValidos": 421778, "brancos": 5499, "nulos": 16357, "anulados": 0}, "2018_2t": {"aptos": 547590, "comparecimento": 399129, "abstencoes": 148461, "votosValidos": 381876, "brancos": 6594, "nulos": 10659, "anulados": 0}, "2022_1t": {"aptos": 587738, "comparecimento": 455903, "abstencoes": 131835, "votosValidos": 440917, "brancos": 4664, "nulos": 10322, "anulados": 0}, "2022_2t": {"aptos": 587765, "comparecimento": 420760, "abstencoes": 167005, "votosValidos": 409316, "brancos": 4722, "nulos": 6722, "anulados": 0}, "2026_1t": {"aptos": 613742, "comparecimento": 488330, "abstencoes": 125412, "votosValidos": 469066, "brancos": 5579, "nulos": 13685, "anulados": 0}, "2026_2t": {"aptos": 613715, "comparecimento": 453654, "abstencoes": 160061, "votosValidos": 432228, "brancos": 5016, "nulos": 16410, "anulados": 0}}},
  {"uf": "AL", "official": {"2018_1t": {"aptos": 2187948, "comparecimento": 1693503, "abstencoes": 494445, "votosValidos": 1535746, "brancos": 46692, "nulos": 111065, "anulados": 0}, "2018_2t": {"aptos": 2187735, "comparecimento": 1644459, "abstencoes": 543276, "votosValidos": 1522127, "brancos": 25919, "nulos": 96413, "anulados": 0}, "2022_1t": {"aptos": 2326491, "comparecimento": 1805971, "abstencoes": 520520, "votosValidos": 1724217, "brancos": 28792, "nulos": 52962, "anulados": 0}, "2022_2t": {"aptos": 2325814, "comparecimento": 1784988, "abstencoes": 540826, "votosValidos": 1664658, "brancos": 23376, "nulos": 96954, "anulados": 0}, "2026_1t": {"aptos": 2442126, "comparecimento": 1938428, "abstencoes": 503698, "votosValidos": 1818856, "brancos": 33712, "nulos": 85860, "anulados": 0}, "2026_2t": {"aptos": 2442081, "comparecimento": 1951632, "abstencoes": 490449, "votosValidos": 1896761, "brancos": 16983, "nulos": 37888, "anulados": 0}}},
  {"uf": "AM", "official": {"2018_1t": {"aptos": 2428842, "comparecimento": 1958878, "abstencoes": 469964, "votosValidos": 1853591, "brancos": 29010, "nulos": 76277, "anulados": 0}, "2018_2t": {"aptos": 2428821, "comparecimento": 1909279, "abstencoes": 519542, "votosValidos": 1761246, "brancos": 29353, "nulos": 118680, "anulados": 0}, "2022_1t": {"aptos": 2646924, "comparecimento": 2113771, "abstencoes": 533069, "votosValidos": 2056676, "brancos": 19570, "nulos": 37525, "anulados": 0}, "2022_2t": {"aptos": 2647123, "comparecimento": 2067875, "abstencoes": 579164, "votosValidos": 1966732, "brancos": 21594, "nulos": 79549, "anulados": 0}, "2026_1t": {"aptos": 2798611, "comparecimento": 2234549, "abstencoes": 564062, "votosValidos": 2170763, "brancos": 24402, "nulos": 39384, "anulados": 0}, "2026_2t": {"aptos": 2798661, "comparecimento": 2192059, "abstencoes": 606602, "votosValidos": 2121028, "brancos": 18324, "nulos": 52707, "anulados": 0}}},
  {"uf": "AP", "official": {"2018_1t": {"aptos": 512119, "comparecimento": 426620, "abstencoes": 85499, "votosValidos": 409757, "brancos": 4739, "nulos": 12124, "anulados": 0}, "2018_2t": {"aptos": 512117, "comparecimento": 394939, "abstencoes": 117178, "votosValidos": 368712, "brancos": 6589, "nulos": 19638, "anulados": 0}, "2022_1t": {"aptos": 550165, "comparecimento": 442842, "abstencoes": 107323, "votosValidos": 432161, "brancos": 3289, "nulos": 7392, "anulados": 0}, "2022_2t": {"aptos": 550131, "comparecimento": 400683, "abstencoes": 149448, "votosValidos": 390465, "brancos": 4018, "nulos": 6200, "anulados": 0}, "2026_1t": {"aptos": 576988, "comparecimento": 476562, "abstencoes": 100426, "votosValidos": 464858, "brancos": 4415, "nulos": 7289, "anulados": 0}, "2026_2t": {"aptos": 576910, "comparecimento": 429975, "abstencoes": 146935, "votosValidos": 421642, "brancos": 3320, "nulos": 5013, "anulados": 0}}},
  {"uf": "BA", "official": {"2018_1t": {"aptos": 10392015, "comparecimento": 8236847, "abstencoes": 2155168, "votosValidos": 7368545, "brancos": 169806, "nulos": 697750, "anulados": 746}, "2018_2t": {"aptos": 10391945, "comparecimento": 8200327, "abstencoes": 2191618, "votosValidos": 7545283, "brancos": 107203, "nulos": 547841, "anulados": 0}, "2022_1t": {"aptos": 11283405, "comparecimento": 8874841, "abstencoes": 2408564, "votosValidos": 8423008, "brancos": 123450, "nulos": 328383, "anulados": 0}, "2022_2t": {"aptos": 11282999, "comparecimento": 8971728, "abstencoes": 2311271, "votosValidos": 8454843, "brancos": 121221, "nulos": 395664, "anulados": 0}, "2026_1t": {"aptos": 11312752, "comparecimento": 9053601, "abstencoes": 2259151, "votosValidos": 8560291, "brancos": 154936, "nulos": 338374, "anulados": 0}, "2026_2t": {"aptos": 11312891, "comparecimento": 9422047, "abstencoes": 1890844, "votosValidos": 9094019, "brancos": 92721, "nulos": 235307, "anulados": 0}}},
  {"uf": "CE", "official": {"2018_1t": {"aptos": 6343897, "comparecimento": 5244712, "abstencoes": 1099185, "votosValidos": 4880155, "brancos": 111881, "nulos": 252676, "anulados": 0}, "2018_2t": {"aptos": 6343848, "comparecimento": 5158343, "abstencoes": 1185505, "votosValidos": 4792117, "brancos": 78178, "nulos": 288048, "anulados": 0}, "2022_1t": {"aptos": 6818732, "comparecimento": 5628610, "abstencoes": 1190122, "votosValidos": 5429264, "brancos": 72246, "nulos": 127100, "anulados": 0}, "2022_2t": {"aptos": 6818192, "comparecimento": 5649398, "abstencoes": 1168794, "votosValidos": 5442368, "brancos": 67045, "nulos": 139985, "anulados": 0}, "2026_1t": {"aptos": 6996545, "comparecimento": 5910471, "abstencoes": 1086074, "votosValidos": 5617814, "brancos": 103295, "nulos": 189362, "anulados": 0}, "2026_2t": {"aptos": 6996521, "comparecimento": 6024843, "abstencoes": 971678, "votosValidos": 5855602, "brancos": 56386, "nulos": 112855, "anulados": 0}}},
  {"uf": "DF", "official": {"2018_1t": {"aptos": 2085825, "comparecimento": 1695724, "abstencoes": 390101, "votosValidos": 1604517, "brancos": 31995, "nulos": 59212, "anulados": 0}, "2018_2t": {"aptos": 2086086, "comparecimento": 1691396, "abstencoes": 394690, "votosValidos": 1543751, "brancos": 44657, "nulos": 102988, "anulados": 0}, "2022_1t": {"aptos": 2206996, "comparecimento": 1819900, "abstencoes": 387096, "votosValidos": 1762575, "brancos": 25162, "nulos": 32163, "anulados": 0}, "2022_2t": {"aptos": 2207628, "comparecimento": 1838492, "abstencoes": 369136, "votosValidos": 1770626, "brancos": 29663, "nulos": 38203, "anulados": 0}, "2026_1t": {"aptos": 2258320, "comparecimento": 1831396, "abstencoes": 426924, "votosValidos": 1772808, "brancos": 25362, "nulos": 33226, "anulados": 0}, "2026_2t": {"aptos": 2258995, "comparecimento": 1868280, "abstencoes": 390715, "votosValidos": 1804766, "brancos": 22386, "nulos": 41128, "anulados": 0}}},
  {"uf": "ES", "official": {"2018_1t": {"aptos": 2754739, "comparecimento": 2224259, "abstencoes": 530480, "votosValidos": 2049148, "brancos": 61910, "nulos": 113201, "anulados": 0}, "2018_2t": {"aptos": 2754749, "comparecimento": 2178495, "abstencoes": 576254, "votosValidos": 2024379, "brancos": 51580, "nulos": 102536, "anulados": 0}, "2022_1t": {"aptos": 2922379, "comparecimento": 2315889, "abstencoes": 606490, "votosValidos": 2221130, "brancos": 39541, "nulos": 55218, "anulados": 0}, "2022_2t": {"aptos": 2922264, "comparecimento": 2322269, "abstencoes": 599995, "votosValidos": 2208912, "brancos": 37214, "nulos": 76143, "anulados": 0}, "2026_1t": {"aptos": 2991650, "comparecimento": 2352282, "abstencoes": 639368, "votosValidos": 2251078, "brancos": 43211, "nulos": 57993, "anulados": 0}, "2026_2t": {"aptos": 2991515, "comparecimento": 2409214, "abstencoes": 582301, "votosValidos": 2296469, "brancos": 33080, "nulos": 79665, "anulados": 0}}},
  {"uf": "GO", "official": {"2018_1t": {"aptos": 4454402, "comparecimento": 3554934, "abstencoes": 899468, "votosValidos": 3264789, "brancos": 81276, "nulos": 208869, "anulados": 0}, "2018_2t": {"aptos": 4454429, "comparecimento": 3491824, "abstencoes": 962605, "votosValidos": 3242799, "brancos": 59568, "nulos": 189457, "anulados": 0}, "2022_1t": {"aptos": 4870292, "comparecimento": 3812597, "abstencoes": 1057695, "votosValidos": 3681469, "brancos": 48539, "nulos": 82589, "anulados": 0}, "2022_2t": {"aptos": 4870621, "comparecimento": 3860351, "abstencoes": 1010270, "votosValidos": 3735156, "brancos": 43610, "nulos": 81585, "anulados": 0}, "2026_1t": {"aptos": 5080590, "comparecimento": 3971587, "abstencoes": 1109003, "votosValidos": 3827823, "brancos": 45643, "nulos": 98121, "anulados": 0}, "2026_2t": {"aptos": 5080385, "comparecimento": 4047280, "abstencoes": 1033105, "votosValidos": 3930889, "brancos": 43214, "nulos": 73177, "anulados": 0}}},
  {"uf": "MA", "official": {"2018_1t": {"aptos": 4536954, "comparecimento": 3605316, "abstencoes": 931638, "votosValidos": 3366947, "brancos": 60409, "nulos": 177960, "anulados": 0}, "2018_2t": {"aptos": 4536973, "comparecimento": 3477517, "abstencoes": 1059456, "votosValidos": 3315478, "brancos": 42274, "nulos": 119765, "anulados": 0}, "2022_1t": {"aptos": 5039287, "comparecimento": 3920435, "abstencoes": 1118852, "votosValidos": 3781645, "brancos": 35605, "nulos": 103185, "anulados": 0}, "2022_2t": {"aptos": 5039307, "comparecimento": 3854804, "abstencoes": 1184503, "votosValidos": 3751174, "brancos": 35807, "nulos": 67823, "anulados": 0}, "2026_1t": {"aptos": 5183115, "comparecimento": 4160343, "abstencoes": 1022772, "votosValidos": 4010439, "brancos": 46315, "nulos": 103589, "anulados": 0}, "2026_2t": {"aptos": 5183049, "comparecimento": 4127771, "abstencoes": 1055278, "votosValidos": 4038202, "brancos": 30855, "nulos": 58714, "anulados": 0}}},
  {"uf": "MG", "official": {"2018_1t": {"aptos": 15698955, "comparecimento": 12214681, "abstencoes": 3484274, "votosValidos": 10987714, "brancos": 381959, "nulos": 845008, "anulados": 0}, "2018_2t": {"aptos": 15699063, "comparecimento": 12067502, "abstencoes": 3631561, "votosValidos": 10483059, "brancos": 309049, "nulos": 1275394, "anulados": 0}, "2022_1t": {"aptos": 16283828, "comparecimento": 12655228, "abstencoes": 3628600, "votosValidos": 12016633, "brancos": 229425, "nulos": 409170, "anulados": 0}, "2022_2t": {"aptos": 16284615, "comparecimento": 12866284, "abstencoes": 3418331, "votosValidos": 12332270, "brancos": 183206, "nulos": 350808, "anulados": 0}, "2026_1t": {"aptos": 16372372, "comparecimento": 12637274, "abstencoes": 3735098, "votosValidos": 11976235, "brancos": 268302, "nulos": 392737, "anulados": 0}, "2026_2t": {"aptos": 16372144, "comparecimento": 13044203, "abstencoes": 3327941, "votosValidos": 12592885, "brancos": 164141, "nulos": 287177, "anulados": 0}}},
  {"uf": "MS", "official": {"2018_1t": {"aptos": 1877705, "comparecimento": 1479308, "abstencoes": 398397, "votosValidos": 1396945, "brancos": 30951, "nulos": 51412, "anulados": 0}, "2018_2t": {"aptos": 1877747, "comparecimento": 1449977, "abstencoes": 427770, "votosValidos": 1337074, "brancos": 27014, "nulos": 85889, "anulados": 0}, "2022_1t": {"aptos": 1995932, "comparecimento": 1555149, "abstencoes": 440783, "votosValidos": 1506989, "brancos": 17651, "nulos": 30509, "anulados": 0}, "2022_2t": {"aptos": 1996066, "comparecimento": 1549873, "abstencoes": 446193, "votosValidos": 1480153, "brancos": 18062, "nulos": 51658, "anulados": 0}, "2026_1t": {"aptos": 2024430, "comparecimento": 1541220, "abstencoes": 483210, "votosValidos": 1490278, "brancos": 21270, "nulos": 29672, "anulados": 0}, "2026_2t": {"aptos": 2024437, "comparecimento": 1594460, "abstencoes": 429977, "votosValidos": 1556865, "brancos": 14958, "nulos": 22637, "anulados": 0}}},
  {"uf": "MT", "official": {"2018_1t": {"aptos": 2330024, "comparecimento": 1757938, "abstencoes": 572086, "votosValidos": 1634136, "brancos": 33540, "nulos": 90262, "anulados": 0}, "2018_2t": {"aptos": 2330011, "comparecimento": 1718877, "abstencoes": 611134, "votosValidos": 1634825, "brancos": 23071, "nulos": 60981, "anulados": 0}, "2022_1t": {"aptos": 2469604, "comparecimento": 1892180, "abstencoes": 577424, "votosValidos": 1842888, "brancos": 18680, "nulos": 30612, "anulados": 0}, "2022_2t": {"aptos": 2469797, "comparecimento": 1913231, "abstencoes": 556566, "votosValidos": 1869516, "brancos": 16317, "nulos": 27398, "anulados": 0}, "2026_1t": {"aptos": 2637801, "comparecimento": 2052133, "abstencoes": 585668, "votosValidos": 1993288, "brancos": 20756, "nulos": 38089, "anulados": 0}, "2026_2t": {"aptos": 2637879, "comparecimento": 2085334, "abstencoes": 552545, "votosValidos": 2045266, "brancos": 15431, "nulos": 24637, "anulados": 0}}},
  {"uf": "PA", "official": {"2018_1t": {"aptos": 5498941, "comparecimento": 4401798, "abstencoes": 1097143, "votosValidos": 4142735, "brancos": 70590, "nulos": 188473, "anulados": 0}, "2018_2t": {"aptos": 5498812, "comparecimento": 4218043, "abstencoes": 1280769, "votosValidos": 3854957, "brancos": 60908, "nulos": 302178, "anulados": 0}, "2022_1t": {"aptos": 6079280, "comparecimento": 4789311, "abstencoes": 1289969, "votosValidos": 4679936, "brancos": 40902, "nulos": 68473, "anulados": 0}, "2022_2t": {"aptos": 6078857, "comparecimento": 4701740, "abstencoes": 1377117, "votosValidos": 4582979, "brancos": 43602, "nulos": 75159, "anulados": 0}, "2026_1t": {"aptos": 6262397, "comparecimento": 5066504, "abstencoes": 1195893, "votosValidos": 4863172, "brancos": 54203, "nulos": 149129, "anulados": 0}, "2026_2t": {"aptos": 6262063, "comparecimento": 4989573, "abstencoes": 1272490, "votosValidos": 4890389, "brancos": 36501, "nulos": 62683, "anulados": 0}}},
  {"uf": "PB", "official": {"2018_1t": {"aptos": 2868028, "comparecimento": 2436874, "abstencoes": 431154, "votosValidos": 2165544, "brancos": 67039, "nulos": 204291, "anulados": 0}, "2018_2t": {"aptos": 2868023, "comparecimento": 2407269, "abstencoes": 460754, "votosValidos": 2233436, "brancos": 36933, "nulos": 136900, "anulados": 0}, "2022_1t": {"aptos": 3092053, "comparecimento": 2557479, "abstencoes": 534574, "votosValidos": 2421688, "brancos": 41922, "nulos": 93869, "anulados": 0}, "2022_2t": {"aptos": 3091719, "comparecimento": 2574215, "abstencoes": 517504, "votosValidos": 2404455, "brancos": 35467, "nulos": 134293, "anulados": 0}, "2026_1t": {"aptos": 3248531, "comparecimento": 2683988, "abstencoes": 564543, "votosValidos": 2513747, "brancos": 52297, "nulos": 117944, "anulados": 0}, "2026_2t": {"aptos": 3248434, "comparecimento": 2743560, "abstencoes": 504874, "votosValidos": 2659269, "brancos": 25943, "nulos": 58348, "anulados": 0}}},
  {"uf": "PE", "official": {"2018_1t": {"aptos": 6569262, "comparecimento": 5393186, "abstencoes": 1176076, "votosValidos": 4725216, "brancos": 153557, "nulos": 514413, "anulados": 0}, "2018_2t": {"aptos": 6569316, "comparecimento": 5377444, "abstencoes": 1191872, "votosValidos": 4959107, "brancos": 76515, "nulos": 341822, "anulados": 0}, "2022_1t": {"aptos": 7015421, "comparecimento": 5738371, "abstencoes": 1277050, "votosValidos": 5452009, "brancos": 90092, "nulos": 196270, "anulados": 0}, "2022_2t": {"aptos": 7015086, "comparecimento": 5800735, "abstencoes": 1214351, "votosValidos": 5439765, "brancos": 74435, "nulos": 286535, "anulados": 0}, "2026_1t": {"aptos": 7223450, "comparecimento": 5911062, "abstencoes": 1312388, "votosValidos": 5601017, "brancos": 109491, "nulos": 200554, "anulados": 0}, "2026_2t": {"aptos": 7223227, "comparecimento": 6126467, "abstencoes": 1096760, "votosValidos": 5950067, "brancos": 56758, "nulos": 119642, "anulados": 0}}},
  {"uf": "PI", "official": {"2018_1t": {"aptos": 2370421, "comparecimento": 1997932, "abstencoes": 372489, "votosValidos": 1848943, "brancos": 32809, "nulos": 116180, "anulados": 0}, "2018_2t": {"aptos": 2370422, "comparecimento": 1946971, "abstencoes": 423451, "votosValidos": 1839208, "brancos": 20914, "nulos": 86849, "anulados": 0}, "2022_1t": {"aptos": 2570433, "comparecimento": 2115645, "abstencoes": 454788, "votosValidos": 2044386, "brancos": 19477, "nulos": 51782, "anulados": 0}, "2022_2t": {"aptos": 2570253, "comparecimento": 2088530, "abstencoes": 481723, "votosValidos": 2018448, "brancos": 19027, "nulos": 51055, "anulados": 0}, "2026_1t": {"aptos": 2704758, "comparecimento": 2240883, "abstencoes": 463875, "votosValidos": 2146394, "brancos": 28329, "nulos": 66160, "anulados": 0}, "2026_2t": {"aptos": 2704695, "comparecimento": 2239830, "abstencoes": 464865, "votosValidos": 2179848, "brancos": 16137, "nulos": 43845, "anulados": 0}}},
  {"uf": "PR", "official": {"2018_1t": {"aptos": 7972308, "comparecimento": 6620465, "abstencoes": 1351843, "votosValidos": 6145689, "brancos": 165991, "nulos": 308785, "anulados": 0}, "2018_2t": {"aptos": 7972415, "comparecimento": 6595854, "abstencoes": 1376561, "votosValidos": 6173206, "brancos": 132345, "nulos": 290303, "anulados": 0}, "2022_1t": {"aptos": 8480435, "comparecimento": 6828543, "abstencoes": 1651892, "votosValidos": 6566764, "brancos": 108894, "nulos": 152885, "anulados": 0}, "2022_2t": {"aptos": 8480626, "comparecimento": 6900420, "abstencoes": 1580206, "votosValidos": 6665948, "brancos": 95555, "nulos": 138917, "anulados": 0}, "2026_1t": {"aptos": 8613657, "comparecimento": 6841457, "abstencoes": 1772200, "votosValidos": 6585243, "brancos": 122499, "nulos": 133715, "anulados": 0}, "2026_2t": {"aptos": 8613628, "comparecimento": 7059339, "abstencoes": 1554289, "votosValidos": 6857948, "brancos": 82572, "nulos": 118819, "anulados": 0}}},
  {"uf": "RJ", "official": {"2018_1t": {"aptos": 12406805, "comparecimento": 9479580, "abstencoes": 2927225, "votosValidos": 8543393, "brancos": 282605, "nulos": 653582, "anulados": 0}, "2018_2t": {"aptos": 12406861, "comparecimento": 9421512, "abstencoes": 2985349, "votosValidos": 8342445, "brancos": 219829, "nulos": 859238, "anulados": 0}, "2022_1t": {"aptos": 12826356, "comparecimento": 9909463, "abstencoes": 2916893, "votosValidos": 9456677, "brancos": 159773, "nulos": 293013, "anulados": 0}, "2022_2t": {"aptos": 12827044, "comparecimento": 9973822, "abstencoes": 2853222, "votosValidos": 9560111, "brancos": 126645, "nulos": 287066, "anulados": 0}, "2026_1t": {"aptos": 12857648, "comparecimento": 9859802, "abstencoes": 2997846, "votosValidos": 9369700, "brancos": 201979, "nulos": 288123, "anulados": 0}, "2026_2t": {"aptos": 12857526, "comparecimento": 10077449, "abstencoes": 2780077, "votosValidos": 9734426, "brancos": 111682, "nulos": 231341, "anulados": 0}}},
  {"uf": "RN", "official": {"2018_1t": {"aptos": 2373957, "comparecimento": 1967735, "abstencoes": 406222, "votosValidos": 1792253, "brancos": 44605, "nulos": 130877, "anulados": 0}, "2018_2t": {"aptos": 2373876, "comparecimento": 1943331, "abstencoes": 430545, "votosValidos": 1783589, "brancos": 29990, "nulos": 129752, "anulados": 0}, "2022_1t": {"aptos": 2554716, "comparecimento": 2090604, "abstencoes": 464112, "votosValidos": 2007264, "brancos": 26151, "nulos": 57189, "anulados": 0}, "2022_2t": {"aptos": 2554326, "comparecimento": 2108799, "abstencoes": 445527, "votosValidos": 2038166, "brancos": 20585, "nulos": 50048, "anulados": 0}, "2026_1t": {"aptos": 2659825, "comparecimento": 2171013, "abstencoes": 488812, "votosValidos": 2071898, "brancos": 33172, "nulos": 65943, "anulados": 0}, "2026_2t": {"aptos": 2659867, "comparecimento": 2232823, "abstencoes": 427044, "votosValidos": 2151005, "brancos": 19939, "nulos": 61879, "anulados": 0}}},
  {"uf": "RO", "official": {"2018_1t": {"aptos": 1175617, "comparecimento": 913340, "abstencoes": 262277, "votosValidos": 864901, "brancos": 15329, "nulos": 33110, "anulados": 0}, "2018_2t": {"aptos": 1175634, "comparecimento": 882221, "abstencoes": 293413, "votosValidos": 824311, "brancos": 13856, "nulos": 44054, "anulados": 0}, "2022_1t": {"aptos": 1229998, "comparecimento": 926827, "abstencoes": 303171, "votosValidos": 903235, "brancos": 9350, "nulos": 14242, "anulados": 0}, "2022_2t": {"aptos": 1230172, "comparecimento": 926517, "abstencoes": 303655, "votosValidos": 896140, "brancos": 9428, "nulos": 20949, "anulados": 0}, "2026_1t": {"aptos": 1265893, "comparecimento": 991080, "abstencoes": 274813, "votosValidos": 968059, "brancos": 9846, "nulos": 13175, "anulados": 0}, "2026_2t": {"aptos": 1265926, "comparecimento": 988489, "abstencoes": 277437, "votosValidos": 968828, "brancos": 8361, "nulos": 11300, "anulados": 0}}},
  {"uf": "RR", "official": {"2018_1t": {"aptos": 333591, "comparecimento": 287150, "abstencoes": 46441, "votosValidos": 276788, "brancos": 2833, "nulos": 7529, "anulados": 0}, "2018_2t": {"aptos": 333576, "comparecimento": 270651, "abstencoes": 62925, "votosValidos": 256140, "brancos": 3700, "nulos": 10811, "anulados": 0}, "2022_1t": {"aptos": 366632, "comparecimento": 305404, "abstencoes": 61228, "votosValidos": 298369, "brancos": 2255, "nulos": 4780, "anulados": 0}, "2022_2t": {"aptos": 366641, "comparecimento": 286269, "abstencoes": 80372, "votosValidos": 280646, "brancos": 2173, "nulos": 3450, "anulados": 0}, "2026_1t": {"aptos": 401521, "comparecimento": 332772, "abstencoes": 68749, "votosValidos": 325545, "brancos": 2618, "nulos": 4609, "anulados": 0}, "2026_2t": {"aptos": 401540, "comparecimento": 308597, "abstencoes": 92943, "votosValidos": 303180, "brancos": 2176, "nulos": 3241, "anulados": 0}}},
  {"uf": "RS", "official": {"2018_1t": {"aptos": 8353657, "comparecimento": 6838548, "abstencoes": 1515109, "votosValidos": 6372436, "brancos": 235396, "nulos": 230716, "anulados": 0}, "2018_2t": {"aptos": 8353814, "comparecimento": 6777418, "abstencoes": 1576396, "votosValidos": 6156908, "brancos": 208909, "nulos": 411601, "anulados": 0}, "2022_1t": {"aptos": 8589432, "comparecimento": 6890016, "abstencoes": 1699416, "votosValidos": 6637752, "brancos": 129345, "nulos": 122919, "anulados": 0}, "2022_2t": {"aptos": 8589684, "comparecimento": 6930852, "abstencoes": 1658832, "votosValidos": 6625036, "brancos": 122456, "nulos": 183360, "anulados": 0}, "2026_1t": {"aptos": 8522545, "comparecimento": 6702903, "abstencoes": 1819642, "votosValidos": 6423046, "brancos": 148339, "nulos": 131518, "anulados": 0}, "2026_2t": {"aptos": 8522318, "comparecimento": 6889638, "abstencoes": 1632680, "votosValidos": 6698930, "brancos": 89463, "nulos": 101245, "anulados": 0}}},
  {"uf": "SC", "official": {"2018_1t": {"aptos": 5073479, "comparecimento": 4246278, "abstencoes": 827201, "votosValidos": 3955783, "brancos": 103220, "nulos": 187275, "anulados": 0}, "2018_2t": {"aptos": 5073146, "comparecimento": 4217534, "abstencoes": 855612, "votosValidos": 3906966, "brancos": 88680, "nulos": 221888, "anulados": 0}, "2022_1t": {"aptos": 5501478, "comparecimento": 4487474, "abstencoes": 1014004, "votosValidos": 4330984, "brancos": 66871, "nulos": 89619, "anulados": 0}, "2022_2t": {"aptos": 5501284, "comparecimento": 4542817, "abstencoes": 958467, "votosValidos": 4399548, "brancos": 56475, "nulos": 86794, "anulados": 0}, "2026_1t": {"aptos": 5734651, "comparecimento": 4648159, "abstencoes": 1086492, "votosValidos": 4500897, "brancos": 69007, "nulos": 78255, "anulados": 0}, "2026_2t": {"aptos": 5734687, "comparecimento": 4762303, "abstencoes": 972384, "votosValidos": 4638385, "brancos": 48674, "nulos": 75244, "anulados": 0}}},
  {"uf": "SE", "official": {"2018_1t": {"aptos": 1577123, "comparecimento": 1280300, "abstencoes": 296823, "votosValidos": 1140380, "brancos": 32124, "nulos": 107796, "anulados": 0}, "2018_2t": {"aptos": 1577191, "comparecimento": 1264754, "abstencoes": 312437, "votosValidos": 1123921, "brancos": 21087, "nulos": 119746, "anulados": 0}, "2022_1t": {"aptos": 1671376, "comparecimento": 1364724, "abstencoes": 306652, "votosValidos": 1298432, "brancos": 20224, "nulos": 46068, "anulados": 0}, "2022_2t": {"aptos": 1671241, "comparecimento": 1355467, "abstencoes": 315774, "votosValidos": 1284037, "brancos": 18240, "nulos": 53190, "anulados": 0}, "2026_1t": {"aptos": 1740135, "comparecimento": 1439082, "abstencoes": 301053, "votosValidos": 1364196, "brancos": 24859, "nulos": 50027, "anulados": 0}, "2026_2t": {"aptos": 1740093, "comparecimento": 1466659, "abstencoes": 273434, "votosValidos": 1422395, "brancos": 13135, "nulos": 31129, "anulados": 0}}},
  {"uf": "SP", "official": {"2018_1t": {"aptos": 33042545, "comparecimento": 25930749, "abstencoes": 7111796, "votosValidos": 23352779, "brancos": 837211, "nulos": 1740759, "anulados": 0}, "2018_2t": {"aptos": 33042569, "comparecimento": 25846143, "abstencoes": 7196426, "votosValidos": 22518155, "brancos": 746949, "nulos": 2581039, "anulados": 0}, "2022_1t": {"aptos": 34684927, "comparecimento": 27189714, "abstencoes": 7495213, "votosValidos": 25656334, "brancos": 571257, "nulos": 962123, "anulados": 0}, "2022_2t": {"aptos": 34684876, "comparecimento": 27380491, "abstencoes": 7304385, "votosValidos": 25736469, "brancos": 526677, "nulos": 1117345, "anulados": 0}, "2026_1t": {"aptos": 34122892, "comparecimento": 26431992, "abstencoes": 7690900, "votosValidos": 24882948, "brancos": 632801, "nulos": 916243, "anulados": 0}, "2026_2t": {"aptos": 34123591, "comparecimento": 27364389, "abstencoes": 6759202, "votosValidos": 26258452, "brancos": 389606, "nulos": 716331, "anulados": 0}}},
  {"uf": "TO", "official": {"2018_1t": {"aptos": 1039188, "comparecimento": 831599, "abstencoes": 207589, "votosValidos": 756760, "brancos": 8915, "nulos": 65924, "anulados": 0}, "2018_2t": {"aptos": 1039178, "comparecimento": 781076, "abstencoes": 258102, "votosValidos": 728277, "brancos": 7688, "nulos": 45111, "anulados": 0}, "2022_1t": {"aptos": 1094346, "comparecimento": 891449, "abstencoes": 202897, "votosValidos": 861792, "brancos": 6795, "nulos": 22862, "anulados": 0}, "2022_2t": {"aptos": 1094302, "comparecimento": 871238, "abstencoes": 223064, "votosValidos": 846247, "brancos": 7158, "nulos": 17833, "anulados": 0}, "2026_1t": {"aptos": 1182023, "comparecimento": 965196, "abstencoes": 216827, "votosValidos": 930447, "brancos": 8344, "nulos": 26405, "anulados": 0}, "2026_2t": {"aptos": 1182041, "comparecimento": 954763, "abstencoes": 227278, "votosValidos": 910878, "brancos": 8059, "nulos": 35826, "anulados": 0}}},
];

/**
 * Exterior (ZZ) — tratado explicitamente e separado das 27 UFs do mapa.
 */
export const OFFICIAL_EXTERIOR_ZZ_SERIES: OfficialStateSeries = {"uf": "ZZ", "official": {"2018_1t": {"aptos": 500340, "comparecimento": 202766, "abstencoes": 297104, "votosValidos": 193381, "brancos": 5046, "nulos": 4339, "anulados": 0}, "2018_2t": {"aptos": 500347, "comparecimento": 201166, "abstencoes": 298711, "votosValidos": 185401, "brancos": 7241, "nulos": 8524, "anulados": 0}, "2022_1t": {"aptos": 695355, "comparecimento": 304032, "abstencoes": 390750, "votosValidos": 294525, "brancos": 4857, "nulos": 4650, "anulados": 0}, "2022_2t": {"aptos": 695578, "comparecimento": 310148, "abstencoes": 384857, "votosValidos": 298169, "brancos": 5900, "nulos": 6079, "anulados": 0}, "2026_1t": {"aptos": 916534, "comparecimento": 341766, "abstencoes": 574345, "votosValidos": 330882, "brancos": 5816, "nulos": 5068, "anulados": 0}, "2026_2t": {"aptos": 916683, "comparecimento": 381443, "abstencoes": 534817, "votosValidos": 371651, "brancos": 4675, "nulos": 5117, "anulados": 0}}};

export const OFFICIAL_STATE_SERIES_BY_UF: Record<string, OfficialStateSeries> = Object.fromEntries(
  OFFICIAL_STATE_SERIES.map((row) => [row.uf, row]),
);

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeBoundedAnnualCagr(
  aptos2018: number,
  aptos2022: number,
  aptos2026: number,
): { cagr18To26: number; cagr22To26: number; boundedAnnualCagr: number } {
  const cagr18To26 = aptos2018 > 0 ? Math.pow(aptos2026 / aptos2018, 1 / 8) - 1 : 0;
  const cagr22To26 = aptos2022 > 0 ? Math.pow(aptos2026 / aptos2022, 1 / 4) - 1 : 0;
  const blended = 0.5 * cagr18To26 + 0.5 * cagr22To26;
  const boundedAnnualCagr = clampNumber(
    blended,
    PROJECTION_BOUNDS.minAnnualCagr,
    PROJECTION_BOUNDS.maxAnnualCagr,
  );
  return { cagr18To26, cagr22To26, boundedAnnualCagr };
}

export const ELECTORATE_PROJECTION: ElectorateProjectionRow[] = OFFICIAL_STATE_SERIES.map((series) => {
  const m18_1 = series.official["2018_1t"];
  const m18_2 = series.official["2018_2t"];
  const m22_1 = series.official["2022_1t"];
  const m22_2 = series.official["2022_2t"];
  const m26_1 = series.official["2026_1t"];
  const m26_2 = series.official["2026_2t"];

  const { cagr18To26, cagr22To26, boundedAnnualCagr } = computeBoundedAnnualCagr(
    m18_2.aptos,
    m22_2.aptos,
    m26_2.aptos,
  );

  const validVoteRatio1t = clampNumber(
    (m22_1.votosValidos / m22_1.aptos + m26_1.votosValidos / m26_1.aptos) / 2,
    PROJECTION_BOUNDS.minValidRatio,
    PROJECTION_BOUNDS.maxValidRatio,
  );
  const validVoteRatio2t = clampNumber(
    (m22_2.votosValidos / m22_2.aptos + m26_2.votosValidos / m26_2.aptos) / 2,
    PROJECTION_BOUNDS.minValidRatio,
    PROJECTION_BOUNDS.maxValidRatio,
  );
  const turnoutRatio1t = clampNumber(
    (m22_1.comparecimento / m22_1.aptos + m26_1.comparecimento / m26_1.aptos) / 2,
    validVoteRatio1t,
    PROJECTION_BOUNDS.maxTurnoutRatio,
  );
  const turnoutRatio2t = clampNumber(
    (m22_2.comparecimento / m22_2.aptos + m26_2.comparecimento / m26_2.aptos) / 2,
    validVoteRatio2t,
    PROJECTION_BOUNDS.maxTurnoutRatio,
  );

  const projectedElectorate2030 = Math.round(
    m26_2.aptos * Math.pow(1 + boundedAnnualCagr, 2030 - PROJECTION_BOUNDS.baseOfficialYear),
  );

  return {
    uf: series.uf,
    electorate2018: m18_2.aptos,
    electorate2022: m22_2.aptos,
    electorate2026: m26_2.aptos,
    validVotes2018_1t: m18_1.votosValidos,
    validVotes2018_2t: m18_2.votosValidos,
    validVotes2022_1t: m22_1.votosValidos,
    validVotes2022_2t: m22_2.votosValidos,
    validVotes2026_1t: m26_1.votosValidos,
    validVotes2026_2t: m26_2.votosValidos,
    cagrAptos2018To2026: cagr18To26,
    cagrAptos2022To2026: cagr22To26,
    projectedAnnualGrowthRate: boundedAnnualCagr,
    validVoteRatio1t,
    validVoteRatio2t,
    turnoutRatio1t,
    turnoutRatio2t,
    projectedElectorate2030,
    projectedValidVotes2030_1t: Math.round(projectedElectorate2030 * validVoteRatio1t),
    projectedValidVotes2030_2t: Math.round(projectedElectorate2030 * validVoteRatio2t),
    electorateLatest: m26_2.aptos,
    projectedElectorate2026: m26_2.aptos,
    growthRate2022To2026: m22_2.aptos > 0 ? m26_2.aptos / m22_2.aptos - 1 : 0,
  };
});

export const ELECTORATE_PROJECTION_BY_UF = Object.fromEntries(
  ELECTORATE_PROJECTION.map((row) => [row.uf, row]),
) as Record<string, ElectorateProjectionRow>;

export const DEFAULT_OFFICIAL_VALID_VOTES_2026_1T = ELECTORATE_PROJECTION.reduce(
  (sum, row) => sum + row.validVotes2026_1t,
  0,
);

export const DEFAULT_OFFICIAL_VALID_VOTES_2026_2T = ELECTORATE_PROJECTION.reduce(
  (sum, row) => sum + row.validVotes2026_2t,
  0,
);

export const DEFAULT_PROJECTED_ELECTORATE_2026 = ELECTORATE_PROJECTION.reduce(
  (sum, row) => sum + row.electorate2026,
  0,
);

export const DEFAULT_PROJECTED_VALID_VOTES_2030_1T = ELECTORATE_PROJECTION.reduce(
  (sum, row) => sum + row.projectedValidVotes2030_1t,
  0,
);

export const DEFAULT_PROJECTED_VALID_VOTES_2030_2T = ELECTORATE_PROJECTION.reduce(
  (sum, row) => sum + row.projectedValidVotes2030_2t,
  0,
);

export function getOfficialCycleKey(year: 2018 | 2022 | 2026, round: ElectionRound): OfficialCycleKey {
  return `${year}_${round === "primeiro" ? "1t" : "2t"}` as OfficialCycleKey;
}

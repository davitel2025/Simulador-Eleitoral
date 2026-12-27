import type { ElectionRound } from "../types";
import {
  DEFAULT_OFFICIAL_VALID_VOTES_2026_1T,
  DEFAULT_OFFICIAL_VALID_VOTES_2026_2T,
  ELECTORATE_PROJECTION,
  ELECTORATE_PROJECTION_BY_UF,
  ELECTORATE_PROJECTION_SOURCE,
  EXTERIOR_ZZ_RULE,
  OFFICIAL_STATE_SERIES_BY_UF,
  PROJECTION_BOUNDS,
  PROJECTION_METHOD_ONE_LINE,
  getOfficialCycleKey,
  type ElectionTurnoutMetrics,
} from "../data/electorateProjection";

export interface StateYearElectorateEstimate extends ElectionTurnoutMetrics {
  uf: string;
  year: number;
  round: ElectionRound;
  isOfficial: boolean;
  isProjection: boolean;
  annualGrowthRateUsed: number;
  validVoteRatio: number;
  turnoutRatio: number;
}

export interface YearSourceSummary {
  year: number;
  round: ElectionRound;
  isOfficial: boolean;
  isProjection: boolean;
  badge: string;
  sourceLabel: string;
  methodOneLine: string;
  exteriorRule: string;
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function interpolateMetrics(
  from: ElectionTurnoutMetrics,
  to: ElectionTurnoutMetrics,
  t: number,
): ElectionTurnoutMetrics {
  const lerp = (a: number, b: number) => Math.max(0, Math.round(a + (b - a) * t));
  const aptos = lerp(from.aptos, to.aptos);
  const comparecimento = Math.min(aptos, lerp(from.comparecimento, to.comparecimento));
  const abstencoes = Math.max(0, aptos - comparecimento);
  const votosValidos = Math.min(comparecimento, lerp(from.votosValidos, to.votosValidos));
  const brancos = Math.min(Math.max(0, comparecimento - votosValidos), lerp(from.brancos, to.brancos));
  const nulos = Math.max(0, comparecimento - votosValidos - brancos);
  return {
    aptos,
    comparecimento,
    abstencoes,
    votosValidos,
    brancos,
    nulos,
    anulados: 0,
  };
}

/**
 * Retorna eleitorado apto, comparecimento, abstenção, brancos, nulos e votos válidos
 * de uma UF para qualquer ano e turno:
 * - Anos oficiais (2018, 2022, 2026): dados exatos do TSE Dados Abertos.
 * - Anos intermediários (2019–2021, 2023–2025): interpolação linear entre ciclos oficiais.
 * - Anos futuros (> 2026, ex.: 2030): projeção explícita por UF via CAGR 2018–2026 com
 *   piso (-0,5%/ano) e teto (+2,5%/ano), convertida para comparecimento e votos válidos
 *   pela taxa média oficial da própria UF (TSE 2022–2026). Nunca reutiliza 2026 como 2030.
 */
export function getStateMetricsForYear(
  uf: string,
  year: number,
  round: ElectionRound = "segundo",
): StateYearElectorateEstimate | null {
  const upperUf = uf.toUpperCase();
  const series = OFFICIAL_STATE_SERIES_BY_UF[upperUf];
  const projection = ELECTORATE_PROJECTION_BY_UF[upperUf];
  if (!series || !projection) return null;

  const safeYear = Number.isFinite(year) ? Math.round(year) : PROJECTION_BOUNDS.baseOfficialYear;

  if (safeYear === 2018 || safeYear === 2022 || safeYear === 2026) {
    const key = getOfficialCycleKey(safeYear, round);
    const metrics = series.official[key];
    return {
      ...metrics,
      uf: upperUf,
      year: safeYear,
      round,
      isOfficial: true,
      isProjection: false,
      annualGrowthRateUsed: 0,
      validVoteRatio: metrics.aptos > 0 ? metrics.votosValidos / metrics.aptos : 0,
      turnoutRatio: metrics.aptos > 0 ? metrics.comparecimento / metrics.aptos : 0,
    };
  }

  if (safeYear < 2018) {
    const key = getOfficialCycleKey(2018, round);
    const metrics = series.official[key];
    return {
      ...metrics,
      uf: upperUf,
      year: safeYear,
      round,
      isOfficial: false,
      isProjection: true,
      annualGrowthRateUsed: 0,
      validVoteRatio: metrics.aptos > 0 ? metrics.votosValidos / metrics.aptos : 0,
      turnoutRatio: metrics.aptos > 0 ? metrics.comparecimento / metrics.aptos : 0,
    };
  }

  if (safeYear > 2018 && safeYear < 2022) {
    const from = series.official[getOfficialCycleKey(2018, round)];
    const to = series.official[getOfficialCycleKey(2022, round)];
    const metrics = interpolateMetrics(from, to, (safeYear - 2018) / 4);
    return {
      ...metrics,
      uf: upperUf,
      year: safeYear,
      round,
      isOfficial: false,
      isProjection: true,
      annualGrowthRateUsed: 0,
      validVoteRatio: metrics.aptos > 0 ? metrics.votosValidos / metrics.aptos : 0,
      turnoutRatio: metrics.aptos > 0 ? metrics.comparecimento / metrics.aptos : 0,
    };
  }

  if (safeYear > 2022 && safeYear < 2026) {
    const from = series.official[getOfficialCycleKey(2022, round)];
    const to = series.official[getOfficialCycleKey(2026, round)];
    const metrics = interpolateMetrics(from, to, (safeYear - 2022) / 4);
    return {
      ...metrics,
      uf: upperUf,
      year: safeYear,
      round,
      isOfficial: false,
      isProjection: true,
      annualGrowthRateUsed: 0,
      validVoteRatio: metrics.aptos > 0 ? metrics.votosValidos / metrics.aptos : 0,
      turnoutRatio: metrics.aptos > 0 ? metrics.comparecimento / metrics.aptos : 0,
    };
  }

  // Anos futuros (> 2026, ex.: 2030): projeção explícita com CAGR limitado por UF
  const yearsAhead = safeYear - PROJECTION_BOUNDS.baseOfficialYear;
  const base2026 = series.official[getOfficialCycleKey(2026, round)];
  const annualRate = clampNumber(
    projection.projectedAnnualGrowthRate,
    PROJECTION_BOUNDS.minAnnualCagr,
    PROJECTION_BOUNDS.maxAnnualCagr,
  );
  const projectedAptos = Math.max(
    1,
    Math.round(base2026.aptos * Math.pow(1 + annualRate, yearsAhead)),
  );
  const validVoteRatio =
    round === "primeiro" ? projection.validVoteRatio1t : projection.validVoteRatio2t;
  const turnoutRatio =
    round === "primeiro" ? projection.turnoutRatio1t : projection.turnoutRatio2t;

  const comparecimento = Math.min(projectedAptos, Math.round(projectedAptos * turnoutRatio));
  const abstencoes = Math.max(0, projectedAptos - comparecimento);
  const votosValidos = Math.min(comparecimento, Math.round(projectedAptos * validVoteRatio));
  const invalidPool = Math.max(0, comparecimento - votosValidos);
  const baseInvalidTotal = base2026.brancos + base2026.nulos;
  const blankShare = baseInvalidTotal > 0 ? base2026.brancos / baseInvalidTotal : 0.35;
  const brancos = Math.round(invalidPool * blankShare);
  const nulos = Math.max(0, invalidPool - brancos);

  return {
    uf: upperUf,
    year: safeYear,
    round,
    aptos: projectedAptos,
    comparecimento,
    abstencoes,
    votosValidos,
    brancos,
    nulos,
    anulados: 0,
    isOfficial: false,
    isProjection: true,
    annualGrowthRateUsed: annualRate,
    validVoteRatio,
    turnoutRatio,
  };
}

/**
 * Peso da UF no cálculo nacional: baseado em VOTOS VÁLIDOS do ano e turno escolhidos
 * (nunca no eleitorado apto bruto, que ignora diferenças de abstenção e brancos/nulos).
 */
export function getValidVoteWeightByUF(
  uf: string,
  year: number = 2026,
  round: ElectionRound = "segundo",
): number {
  return getStateMetricsForYear(uf, year, round)?.votosValidos ?? 0;
}

/**
 * Alias mantido por compatibilidade: agora retorna o peso correto em votos válidos.
 */
export function getProjectedElectorateWeightByUF(
  uf: string,
  year: number = 2026,
  round: ElectionRound = "segundo",
): number {
  return getValidVoteWeightByUF(uf, year, round);
}

/**
 * Retorna a participação relativa (0 a 1) de uma UF no total de votos válidos
 * das UFs selecionadas para o ano e turno escolhidos.
 */
export function getStateWeightShare(
  uf: string,
  selectedUFs: string[],
  year: number = 2026,
  round: ElectionRound = "segundo",
): number {
  const upperUf = uf.toUpperCase();
  const uniqueUFs = Array.from(new Set(selectedUFs.map((item) => item.toUpperCase())));
  const totalWeight = uniqueUFs.reduce(
    (sum, item) => sum + getValidVoteWeightByUF(item, year, round),
    0,
  );
  if (totalWeight <= 0) return 0;
  return getValidVoteWeightByUF(upperUf, year, round) / totalWeight;
}

/**
 * Distribui um total nacional de votos válidos entre as UFs selecionadas usando
 * os pesos oficiais (2018, 2022, 2026) ou projetados (ex.: 2030) daquele ano/turno.
 * Fecha exatamente no total pelo método do maior resto (Hamilton), garantindo
 * valores sempre >= 0 e percentuais sempre em [0, 100].
 */
export function distributeNationalElectorate(
  total: number,
  selectedUFs: string[],
  year: number = 2026,
  round: ElectionRound = "segundo",
): Record<string, number> {
  const safeTotal = Math.max(0, Math.round(Number.isFinite(total) ? total : 0));
  const uniqueUFs = Array.from(new Set(selectedUFs.map((item) => item.toUpperCase())));
  const weightedUFs = uniqueUFs
    .map((uf, index) => ({
      uf,
      index,
      weight: getValidVoteWeightByUF(uf, year, round),
    }))
    .filter((item) => item.weight > 0);

  const totalWeight = weightedUFs.reduce((sum, item) => sum + item.weight, 0);
  if (safeTotal === 0 || totalWeight === 0) {
    return Object.fromEntries(uniqueUFs.map((uf) => [uf, 0]));
  }

  const rows = weightedUFs.map((item) => {
    const exact = (item.weight / totalWeight) * safeTotal;
    const base = Math.max(0, Math.floor(exact));
    return {
      ...item,
      exact,
      base,
      remainder: exact - base,
    };
  });

  const result: Record<string, number> = {};
  rows.forEach((row) => {
    result[row.uf] = row.base;
  });

  let diff = safeTotal - rows.reduce((sum, row) => sum + row.base, 0);
  [...rows]
    .sort((a, b) => {
      if (b.remainder !== a.remainder) return b.remainder - a.remainder;
      return a.index - b.index;
    })
    .forEach((row) => {
      if (diff <= 0) return;
      result[row.uf] += 1;
      diff -= 1;
    });

  return result;
}

export function getDefaultNationalValidVotes(
  year: number = 2026,
  round: ElectionRound = "segundo",
  selectedUFs?: string[],
): number {
  const ufs = selectedUFs ?? ELECTORATE_PROJECTION.map((row) => row.uf);
  return ufs.reduce((sum, uf) => sum + getValidVoteWeightByUF(uf, year, round), 0);
}

export function getDefaultNationalAptos(
  year: number = 2026,
  round: ElectionRound = "segundo",
  selectedUFs?: string[],
): number {
  const ufs = selectedUFs ?? ELECTORATE_PROJECTION.map((row) => row.uf);
  return ufs.reduce(
    (sum, uf) => sum + (getStateMetricsForYear(uf, year, round)?.aptos ?? 0),
    0,
  );
}

export function getDefaultProjectedNationalElectorate(
  round: ElectionRound = "segundo",
): number {
  return round === "primeiro"
    ? DEFAULT_OFFICIAL_VALID_VOTES_2026_1T
    : DEFAULT_OFFICIAL_VALID_VOTES_2026_2T;
}

export function getYearSourceSummary(
  year: number,
  round: ElectionRound = "segundo",
): YearSourceSummary {
  const safeYear = Number.isFinite(year) ? Math.round(year) : 2026;
  const roundLabel = round === "primeiro" ? "1º turno" : "2º turno";

  if (safeYear === 2018 || safeYear === 2022 || safeYear === 2026) {
    return {
      year: safeYear,
      round,
      isOfficial: true,
      isProjection: false,
      badge: `Oficial TSE ${safeYear}`,
      sourceLabel: `TSE Dados Abertos — Votos válidos oficiais ${safeYear} (${roundLabel})`,
      methodOneLine: `Pesos por UF calculados sobre votos válidos oficiais do TSE em ${safeYear} (${roundLabel}), descontando abstenção, brancos e nulos.`,
      exteriorRule: EXTERIOR_ZZ_RULE,
    };
  }

  if (safeYear > 2026) {
    return {
      year: safeYear,
      round,
      isOfficial: false,
      isProjection: true,
      badge: `Projeção ${safeYear}`,
      sourceLabel: `Projeção estatística ${safeYear} (base TSE 2018–2026, ${roundLabel})`,
      methodOneLine: PROJECTION_METHOD_ONE_LINE,
      exteriorRule: EXTERIOR_ZZ_RULE,
    };
  }

  return {
    year: safeYear,
    round,
    isOfficial: false,
    isProjection: true,
    badge: `Referência ${safeYear}`,
    sourceLabel:
      safeYear < 2018
        ? `Referência TSE 2018 aplicada ao ano ${safeYear} (${roundLabel})`
        : `Interpolação entre ciclos oficiais TSE para ${safeYear} (${roundLabel})`,
    methodOneLine:
      safeYear < 2018
        ? "Usa pesos oficiais de votos válidos de 2018 como referência histórica mais próxima disponível."
        : "Interpolação linear por UF entre os ciclos oficiais do TSE (votos válidos, comparecimento e aptos).",
    exteriorRule: EXTERIOR_ZZ_RULE,
  };
}

export { ELECTORATE_PROJECTION_SOURCE, PROJECTION_BOUNDS, PROJECTION_METHOD_ONE_LINE, EXTERIOR_ZZ_RULE };

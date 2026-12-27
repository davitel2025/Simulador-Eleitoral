import assert from "node:assert/strict";
import test from "node:test";
import {
  HISTORICAL_MUNICIPALITY_RESULTS,
  HISTORICAL_NATIONAL_SUMMARY,
  HISTORICAL_STATE_TURNOUT,
  HISTORICAL_STATE_VOTES_BY_NUMBER,
  buildHistoricalStateResults,
} from "../src/data/historicalElectionResults";
import {
  ELECTORATE_PROJECTION,
  OFFICIAL_STATE_SERIES,
  PROJECTION_BOUNDS,
} from "../src/data/electorateProjection";
import {
  distributeNationalElectorate,
  getDefaultNationalValidVotes,
  getStateMetricsForYear,
  getStateWeightShare,
  getValidVoteWeightByUF,
} from "../src/lib/electorate";
import { PRESET_CANDIDATES } from "../src/data/presetCandidates";
import { POLITICAL_SCENARIOS } from "../src/data/scenarios";
import { STATES } from "../src/data/states";
import type { HistoricalMunicipalityScenarioKey } from "../src/types";

const ALL_27_UFS = STATES.map((s) => s.uf);

const OFFICIAL_EXPECTED: Record<
  HistoricalMunicipalityScenarioKey,
  {
    brazil27Valid: number;
    zzValid: number;
    totalValid: number;
    topCandidates: Record<string, number>;
  }
> = {
  "2018_1t": {
    brazil27Valid: 106857368,
    zzValid: 193381,
    totalValid: 107050749,
    topCandidates: { "17": 49277010, "13": 31342051, "12": 13344371 },
  },
  "2018": {
    brazil27Valid: 104653352,
    zzValid: 185401,
    totalValid: 104838753,
    topCandidates: { "17": 57797847, "13": 47040906 },
  },
  "2022_1t": {
    brazil27Valid: 117935194,
    zzValid: 294525,
    totalValid: 118229719,
    topCandidates: { "13": 57259504, "22": 51072345, "15": 4915423, "12": 3599287 },
  },
  "2022": {
    brazil27Valid: 118254184,
    zzValid: 298169,
    totalValid: 118552353,
    topCandidates: { "13": 60345999, "22": 58206354 },
  },
  "2026_1t": {
    brazil27Valid: 118969906,
    zzValid: 330882,
    totalValid: 119300788,
    topCandidates: {
      "22": 56104503,
      "13": 53879538,
      "70": 3448569,
      "14": 2675887,
      "55": 2605148,
    },
  },
  "2026": {
    brazil27Valid: 123710622,
    zzValid: 371651,
    totalValid: 124082273,
    topCandidates: { "13": 64256232, "22": 59826041 },
  },
};

test("TSE 2018–2026: soma dos municípios == total da UF == total nacional oficial (com Exterior ZZ explícito)", () => {
  const keys = Object.keys(OFFICIAL_EXPECTED) as HistoricalMunicipalityScenarioKey[];

  for (const key of keys) {
    const expected = OFFICIAL_EXPECTED[key];
    const muns = HISTORICAL_MUNICIPALITY_RESULTS[key];
    const ufVotes = HISTORICAL_STATE_VOTES_BY_NUMBER[key];
    const turnout = HISTORICAL_STATE_TURNOUT[key];
    const summary = HISTORICAL_NATIONAL_SUMMARY[key];

    assert.equal(summary.exteriorPolicy, "included_in_official_national_total");
    assert.equal(summary.brazil27.votosValidos, expected.brazil27Valid, `${key} 27 UFs válidos`);
    assert.equal(summary.exteriorZZ.votosValidos, expected.zzValid, `${key} ZZ válidos`);
    assert.equal(summary.totalOfficial.votosValidos, expected.totalValid, `${key} total oficial válidos`);
    assert.equal(
      summary.brazil27.votosValidos + summary.exteriorZZ.votosValidos,
      summary.totalOfficial.votosValidos,
      `${key} 27UFs + ZZ == totalOfficial`,
    );

    for (const [candNum, expectedVotes] of Object.entries(expected.topCandidates)) {
      assert.equal(
        summary.totalOfficial.candidateVotes[candNum],
        expectedVotes,
        `${key} candidato #${candNum} total oficial`,
      );
    }

    // Verifica que nenhum município tem prefixo ZZ (Exterior separado explicitamente)
    for (const mkey of Object.keys(muns)) {
      assert.ok(!mkey.startsWith("ZZ:"), `${key} não deve misturar ZZ em municípios: ${mkey}`);
    }

    // Para cada uma das 27 UFs: soma dos municípios por candidato == total da UF == detalhe TSE
    const brazil27CandidateTotals: Record<string, number> = {};
    for (const uf of ALL_27_UFS) {
      const prefix = `${uf}:`;
      const sumByCand: Record<string, number> = {};
      for (const [mkey, votesMap] of Object.entries(muns)) {
        if (!mkey.startsWith(prefix)) continue;
        for (const [num, v] of Object.entries(votesMap)) {
          sumByCand[num] = (sumByCand[num] ?? 0) + v;
        }
      }

      const expectedUfMap = ufVotes[uf];
      assert.ok(expectedUfMap, `${key} UF ${uf} presente`);
      for (const [num, ufCandVotes] of Object.entries(expectedUfMap)) {
        assert.equal(
          sumByCand[num] ?? 0,
          ufCandVotes,
          `${key} ${uf} #${num}: soma municípios != total UF`,
        );
        brazil27CandidateTotals[num] = (brazil27CandidateTotals[num] ?? 0) + ufCandVotes;
      }

      const ufValidSum = Object.values(expectedUfMap).reduce((s, v) => s + v, 0);
      const t = turnout[uf];
      assert.equal(ufValidSum, t.votosValidos, `${key} ${uf} soma candidatos != votosValidos`);
      assert.equal(
        t.comparecimento,
        t.votosValidos + t.brancos + t.nulos + t.anulados,
        `${key} ${uf} comparecimento != válidos + brancos + nulos + anulados`,
      );
    }

    // Confere ZZ separadamente no detalhe e nos votos de candidatos
    const zzTurnout = turnout["ZZ"];
    const zzValidSum = Object.values(ufVotes["ZZ"]).reduce((s, v) => s + v, 0);
    assert.equal(zzValidSum, zzTurnout.votosValidos, `${key} ZZ soma candidatos != votosValidos`);
    assert.equal(
      zzTurnout.comparecimento,
      zzTurnout.votosValidos + zzTurnout.brancos + zzTurnout.nulos + zzTurnout.anulados,
      `${key} ZZ comparecimento fechado`,
    );

    // Confere soma das 27 UFs + ZZ == totalOfficial por candidato
    for (const [num, totalCand] of Object.entries(summary.totalOfficial.candidateVotes)) {
      const br27 = brazil27CandidateTotals[num] ?? 0;
      const zz = ufVotes["ZZ"][num] ?? 0;
      assert.equal(br27, summary.brazil27.candidateVotes[num], `${key} #${num} 27 UFs`);
      assert.equal(zz, summary.exteriorZZ.candidateVotes[num], `${key} #${num} ZZ`);
      assert.equal(br27 + zz, totalCand, `${key} #${num} 27 UFs + ZZ == total oficial`);
    }

    // buildHistoricalStateResults não deve incluir ZZ no mapa de 27 UFs
    const scenario = POLITICAL_SCENARIOS.find((s) => s.municipalityResultStrategy === key);
    assert.ok(scenario, `Cenário ${key} deve existir em POLITICAL_SCENARIOS`);
    assert.equal(scenario.isOfficial, true);
    assert.equal(scenario.includeExteriorZZ, true);
    const mapResults = buildHistoricalStateResults(key, scenario.candidates);
    assert.equal(Object.keys(mapResults).length, 27);
    assert.equal("ZZ" in mapResults, false);
  }
});

test("Eleitorado: peso de SP em 2018, 2022 e 2026 bate exatamente com votos válidos UF / votos válidos BR", () => {
  const checks: Array<{ year: 2018 | 2022 | 2026; round: "primeiro" | "segundo"; key: HistoricalMunicipalityScenarioKey }> = [
    { year: 2018, round: "primeiro", key: "2018_1t" },
    { year: 2018, round: "segundo", key: "2018" },
    { year: 2022, round: "primeiro", key: "2022_1t" },
    { year: 2022, round: "segundo", key: "2022" },
    { year: 2026, round: "primeiro", key: "2026_1t" },
    { year: 2026, round: "segundo", key: "2026" },
  ];

  for (const { year, round, key } of checks) {
    const spOfficialValid = HISTORICAL_STATE_TURNOUT[key]["SP"].votosValidos;
    const brOfficialValid = HISTORICAL_NATIONAL_SUMMARY[key].brazil27.votosValidos;
    const expectedShare = spOfficialValid / brOfficialValid;

    const computedWeight = getValidVoteWeightByUF("SP", year, round);
    const computedShare = getStateWeightShare("SP", ALL_27_UFS, year, round);

    assert.equal(computedWeight, spOfficialValid, `SP votos válidos ${year} ${round}`);
    assert.ok(
      Math.abs(computedShare - expectedShare) < 1e-12,
      `Peso de SP em ${year} ${round}: ${computedShare} != ${expectedShare}`,
    );

    // Garante que peso de SP em votos válidos é diferente (menor) que peso em eleitorado apto bruto
    const spAptosShare =
      HISTORICAL_STATE_TURNOUT[key]["SP"].aptos / HISTORICAL_NATIONAL_SUMMARY[key].brazil27.aptos;
    assert.ok(
      computedShare < spAptosShare,
      `Em ${year} ${round}, SP em votos válidos (${computedShare}) deve ser menor que em aptos (${spAptosShare})`,
    );
  }
});

test("Distribuição nacional fecha exatamente no total, sem voto negativo e sem percentual fora de 0–100", () => {
  const testTotals = [0, 1, 27, 1000, 123_456_789, -500];
  const years = [2018, 2022, 2026, 2030];

  for (const year of years) {
    for (const total of testTotals) {
      const dist = distributeNationalElectorate(total, ALL_27_UFS, year, "segundo");
      const values = Object.values(dist);
      const sum = values.reduce((acc, v) => acc + v, 0);
      const expectedTotal = Math.max(0, Math.round(total));

      assert.equal(sum, expectedTotal, `Ano ${year}, total ${total}: soma ${sum} != ${expectedTotal}`);
      for (const [uf, v] of Object.entries(dist)) {
        assert.ok(v >= 0, `Ano ${year}, UF ${uf}: voto negativo (${v})`);
        const pct = sum > 0 ? (v / sum) * 100 : 0;
        assert.ok(pct >= 0 && pct <= 100, `Ano ${year}, UF ${uf}: percentual inválido (${pct})`);
      }
    }
  }
});

test("Projeção 2030 por UF respeita piso/teto definidos e não reutiliza números de 2026", () => {
  const total2026 = getDefaultNationalValidVotes(2026, "segundo");
  const total2030 = getDefaultNationalValidVotes(2030, "segundo");
  assert.notEqual(total2030, total2026, "Projeção 2030 não pode reutilizar o total de 2026");

  for (const series of OFFICIAL_STATE_SERIES) {
    const m2026 = getStateMetricsForYear(series.uf, 2026, "segundo");
    const m2030 = getStateMetricsForYear(series.uf, 2030, "segundo");
    const row = ELECTORATE_PROJECTION.find((item) => item.uf === series.uf);
    assert.ok(m2026 && m2030 && row);

    assert.equal(m2026.isOfficial, true);
    assert.equal(m2030.isOfficial, false);
    assert.equal(m2030.isProjection, true);

    assert.ok(
      m2030.annualGrowthRateUsed >= PROJECTION_BOUNDS.minAnnualCagr - 1e-12 &&
        m2030.annualGrowthRateUsed <= PROJECTION_BOUNDS.maxAnnualCagr + 1e-12,
      `UF ${series.uf} CAGR ${m2030.annualGrowthRateUsed} fora de [${PROJECTION_BOUNDS.minAnnualCagr}, ${PROJECTION_BOUNDS.maxAnnualCagr}]`,
    );

    const minAptos2030 = Math.floor(m2026.aptos * Math.pow(1 + PROJECTION_BOUNDS.minAnnualCagr, 4));
    const maxAptos2030 = Math.ceil(m2026.aptos * Math.pow(1 + PROJECTION_BOUNDS.maxAnnualCagr, 4));
    assert.ok(
      m2030.aptos >= minAptos2030 && m2030.aptos <= maxAptos2030,
      `UF ${series.uf} aptos 2030 (${m2030.aptos}) fora de [${minAptos2030}, ${maxAptos2030}]`,
    );
    assert.ok(m2030.votosValidos <= m2030.comparecimento && m2030.comparecimento <= m2030.aptos);
  }
});

test("Presets de simulação 2030 completos, sem duplicatas e sem placeholder silencioso", () => {
  const required2030 = [
    "Tarcísio de Freitas",
    "Ratinho Jr.",
    "Eduardo Leite",
    "Kim Kataguiri",
    "Guilherme Boulos",
    "Simone Tebet",
    "Ciro Gomes",
    "Marina Silva",
    "Renan Santos",
    "Flávio Bolsonaro",
    "Romeu Zema",
    "Ronaldo Caiado",
    "Lula",
  ];

  const names = PRESET_CANDIDATES.map((c) => c.name);
  assert.equal(new Set(names).size, names.length, "Presets não devem ter nomes duplicados");

  for (const expectedName of required2030) {
    const found = PRESET_CANDIDATES.find((c) => c.name === expectedName);
    assert.ok(found, `Preset 2030 obrigatório ausente: ${expectedName}`);
    assert.equal(found.presetGroup, "simulacao_2030", `${expectedName} deve ser rotulado como simulacao_2030`);
    assert.ok(found.photo && found.photo.startsWith("https://"), `${expectedName} sem URL de foto válida`);
    assert.ok(!found.photo.includes("userAvatar"), `${expectedName} não pode usar placeholder`);
    assert.ok(found.party.trim().length > 0, `${expectedName} sem partido`);
    assert.ok(found.number.trim().length > 0, `${expectedName} sem número`);
  }
});

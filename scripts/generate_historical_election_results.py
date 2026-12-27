import csv
import json
import unicodedata
from collections import defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

SOURCES = {
    "2018_1t": (
        ROOT / "tse_tmp/2018/votacao_candidato_munzona_2018_BR.csv",
        ROOT / "tse_tmp/2018/detalhe_votacao_munzona_2018_BR.csv",
        "1",
        2018,
    ),
    "2018": (
        ROOT / "tse_tmp/2018/votacao_candidato_munzona_2018_BR.csv",
        ROOT / "tse_tmp/2018/detalhe_votacao_munzona_2018_BR.csv",
        "2",
        2018,
    ),
    "2022_1t": (
        ROOT / "tse_tmp/2022/votacao_candidato_munzona_2022_BR.csv",
        ROOT / "tse_tmp/2022/detalhe_votacao_munzona_2022_BR.csv",
        "1",
        2022,
    ),
    "2022": (
        ROOT / "tse_tmp/2022/votacao_candidato_munzona_2022_BR.csv",
        ROOT / "tse_tmp/2022/detalhe_votacao_munzona_2022_BR.csv",
        "2",
        2022,
    ),
    "2026_1t": (
        ROOT / "tse_tmp/2026/votacao_candidato_munzona_2026_BR.csv",
        ROOT / "tse_tmp/2026/detalhe_votacao_munzona_2026_BR.csv",
        "1",
        2026,
    ),
    "2026": (
        ROOT / "tse_tmp/2026/votacao_candidato_munzona_2026_BR.csv",
        ROOT / "tse_tmp/2026/detalhe_votacao_munzona_2026_BR.csv",
        "2",
        2026,
    ),
}

BRAZIL_27_UFS = (
    "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
    "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
    "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
)


def normalize_name(value: str) -> str:
    without_accents = "".join(
        char
        for char in unicodedata.normalize("NFD", value)
        if unicodedata.category(char) != "Mn"
    )
    normalized_chars = []
    for char in without_accents.lower():
        if char.isalnum() or char.isspace():
            normalized_chars.append(char)
        elif char in {"'", "’", "`", "´", ".", "-", "‐", "‑", "‒", "–", "—", "―"}:
            normalized_chars.append(" ")
        else:
            normalized_chars.append(" ")
    return " ".join("".join(normalized_chars).split())


def read_detalhe(path: Path, turn: str):
    uf_totals = defaultdict(
        lambda: {
            "aptos": 0,
            "comparecimento": 0,
            "abstencoes": 0,
            "votosValidos": 0,
            "brancos": 0,
            "nulos": 0,
            "anulados": 0,
        }
    )

    with path.open(encoding="latin-1", newline="") as handle:
        reader = csv.DictReader(handle, delimiter=";")
        for row in reader:
            if row["NR_TURNO"] != turn:
                continue
            if row["DS_CARGO"].upper() != "PRESIDENTE":
                continue
            uf = row["SG_UF"].upper()
            target = uf_totals[uf]
            target["aptos"] += int(row["QT_APTOS"] or 0)
            target["comparecimento"] += int(row["QT_COMPARECIMENTO"] or 0)
            target["abstencoes"] += int(row["QT_ABSTENCOES"] or 0)
            target["votosValidos"] += int(row["QT_VOTOS_NOMINAIS_VALIDOS"] or 0)
            target["brancos"] += int(row["QT_VOTOS_BRANCOS"] or 0)
            target["nulos"] += int(row.get("QT_TOTAL_VOTOS_NULOS") or row.get("QT_VOTOS_NULOS") or 0)
            target["anulados"] += (
                int(row.get("QT_TOTAL_VOTOS_ANULADOS") or 0)
                + int(row.get("QT_TOTAL_VOTOS_ANUL_SUBJUD") or 0)
                + int(row.get("QT_VOTOS_ANULADOS_APU_SEP") or 0)
            )

    return dict(uf_totals)


def read_scenario(vot_path: Path, det_path: Path, turn: str):
    municipalities = defaultdict(lambda: defaultdict(int))
    states = defaultdict(lambda: defaultdict(int))
    candidates = {}
    candidate_totals = defaultdict(int)

    with vot_path.open(encoding="latin-1", newline="") as handle:
        reader = csv.DictReader(handle, delimiter=";")
        for row in reader:
            if row["NR_TURNO"] != turn:
                continue
            if row["DS_CARGO"].upper() != "PRESIDENTE":
                continue

            number = row["NR_CANDIDATO"]
            uf = row["SG_UF"].upper()
            votes = int(row.get("QT_VOTOS_NOMINAIS_VALIDOS") or row.get("QT_VOTOS_NOMINAIS") or 0)

            if uf != "ZZ":
                municipality_key = f"{uf}:{normalize_name(row['NM_MUNICIPIO'])}"
                municipalities[municipality_key][number] += votes

            states[uf][number] += votes
            candidate_totals[number] += votes
            if votes > 0 or number not in candidates:
                candidates[number] = {
                    "number": number,
                    "name": row["NM_URNA_CANDIDATO"],
                    "party": row["SG_PARTIDO"],
                }

    # Remove candidates with zero valid votes nationally (e.g. indeferido/anulado with 0 valid votes)
    valid_numbers = {num for num, tot in candidate_totals.items() if tot > 0}
    candidates = {num: info for num, info in candidates.items() if num in valid_numbers}
    for key in list(municipalities.keys()):
        municipalities[key] = {num: v for num, v in municipalities[key].items() if num in valid_numbers}
    for uf in list(states.keys()):
        states[uf] = {num: v for num, v in states[uf].items() if num in valid_numbers}

    detalhe = read_detalhe(det_path, turn)

    # Strict zero-tolerance validation:
    # 1. Sum of municipalities per UF == UF candidate totals (for all 27 UFs)
    # 2. Sum of UF candidate valid votes == detalhe_votacao_munzona QT_VOTOS_NOMINAIS_VALIDOS (27 UFs + ZZ)
    # 3. Comparecimento == votosValidos + brancos + nulos + anulados (27 UFs + ZZ)
    for uf in BRAZIL_27_UFS:
        prefix = f"{uf}:"
        mun_sum_by_num = defaultdict(int)
        for mkey, votes_by_num in municipalities.items():
            if mkey.startswith(prefix):
                for num, v in votes_by_num.items():
                    mun_sum_by_num[num] += v
        for num in valid_numbers:
            assert mun_sum_by_num[num] == states[uf].get(num, 0), (
                f"Municipality vs UF mismatch in {uf} candidate #{num}: "
                f"{mun_sum_by_num[num]} != {states[uf].get(num, 0)}"
            )

    for uf in list(BRAZIL_27_UFS) + ["ZZ"]:
        uf_valid_from_cands = sum(states[uf].values())
        uf_det = detalhe[uf]
        assert uf_valid_from_cands == uf_det["votosValidos"], (
            f"Candidate sum vs detalhe valid votes mismatch in {uf}: "
            f"{uf_valid_from_cands} != {uf_det['votosValidos']}"
        )
        comp_check = uf_det["votosValidos"] + uf_det["brancos"] + uf_det["nulos"] + uf_det["anulados"]
        assert uf_det["comparecimento"] == comp_check, (
            f"Comparecimento check mismatch in {uf}: {uf_det['comparecimento']} != {comp_check}"
        )

    def build_aggregate(uf_list):
        agg = {
            "aptos": 0,
            "comparecimento": 0,
            "abstencoes": 0,
            "votosValidos": 0,
            "brancos": 0,
            "nulos": 0,
            "anulados": 0,
            "candidateVotes": {num: 0 for num in sorted(valid_numbers, key=int)},
        }
        for uf in uf_list:
            d = detalhe[uf]
            for field in ("aptos", "comparecimento", "abstencoes", "votosValidos", "brancos", "nulos", "anulados"):
                agg[field] += d[field]
            for num, v in states[uf].items():
                agg["candidateVotes"][num] += v
        assert sum(agg["candidateVotes"].values()) == agg["votosValidos"]
        return agg

    brazil27 = build_aggregate(BRAZIL_27_UFS)
    exterior_zz = build_aggregate(["ZZ"])
    total_official = build_aggregate(list(BRAZIL_27_UFS) + ["ZZ"])

    summary = {
        "exteriorPolicy": "included_in_official_national_total",
        "brazil27": brazil27,
        "exteriorZZ": exterior_zz,
        "totalOfficial": total_official,
    }

    return municipalities, states, candidates, detalhe, summary


def to_plain_votes(data):
    return {
        key: {number: votes for number, votes in sorted(votes_by_number.items(), key=lambda item: int(item[0]))}
        for key, votes_by_number in sorted(data.items())
    }


def to_percentages_by_number(data):
    output = {}
    for key, votes_by_number in sorted(data.items()):
        total = sum(votes_by_number.values())
        output[key] = {
            number: (votes / total) * 100 if total else 0
            for number, votes in sorted(votes_by_number.items(), key=lambda item: int(item[0]))
        }
    return output


def ts_object(value) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def ts_json_parse(value) -> str:
    return f"JSON.parse({json.dumps(ts_object(value), ensure_ascii=False)})"


def generate_electorate_projection_ts(turnout_by_scenario):
    rows_lines = []
    for uf in BRAZIL_27_UFS:
        d18_1 = turnout_by_scenario["2018_1t"][uf]
        d18_2 = turnout_by_scenario["2018"][uf]
        d22_1 = turnout_by_scenario["2022_1t"][uf]
        d22_2 = turnout_by_scenario["2022"][uf]
        d26_1 = turnout_by_scenario["2026_1t"][uf]
        d26_2 = turnout_by_scenario["2026"][uf]
        row = {
            "uf": uf,
            "official": {
                "2018_1t": d18_1,
                "2018_2t": d18_2,
                "2022_1t": d22_1,
                "2022_2t": d22_2,
                "2026_1t": d26_1,
                "2026_2t": d26_2,
            },
        }
        rows_lines.append("  " + json.dumps(row, ensure_ascii=False) + ",")

    zz_row = {
        "uf": "ZZ",
        "official": {
            "2018_1t": turnout_by_scenario["2018_1t"]["ZZ"],
            "2018_2t": turnout_by_scenario["2018"]["ZZ"],
            "2022_1t": turnout_by_scenario["2022_1t"]["ZZ"],
            "2022_2t": turnout_by_scenario["2022"]["ZZ"],
            "2026_1t": turnout_by_scenario["2026_1t"]["ZZ"],
            "2026_2t": turnout_by_scenario["2026"]["ZZ"],
        },
    }

    content = f'''import type {{ ElectionRound }} from "../types";

export interface ElectionTurnoutMetrics {{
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
}}

export type OfficialCycleKey =
  | "2018_1t"
  | "2018_2t"
  | "2022_1t"
  | "2022_2t"
  | "2026_1t"
  | "2026_2t";

export interface OfficialStateSeries {{
  uf: string;
  official: Record<OfficialCycleKey, ElectionTurnoutMetrics>;
}}

export interface ElectorateProjectionRow {{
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
}}

/**
 * Limites explícitos para projeções de anos futuros (> 2026):
 * - Piso de -0,5%/ano evita colapso exponencial em UFs que tiveram recadastramento/redução.
 * - Teto de +2,5%/ano evita explosão exponencial em UFs menores com pico recente.
 * - Razão votos válidos / aptos limitada a [65%, 90%] conforme histórico oficial do TSE.
 */
export const PROJECTION_BOUNDS = {{
  baseOfficialYear: 2026,
  minAnnualCagr: -0.005,
  maxAnnualCagr: 0.025,
  minValidRatio: 0.65,
  maxValidRatio: 0.90,
  maxTurnoutRatio: 0.95,
}} as const;

export const PROJECTION_METHOD_ONE_LINE =
  "Projeção por UF: CAGR 2018–2026 (piso -0,5%/ano, teto +2,5%/ano) × taxa média de votos válidos/aptos (TSE 2022–2026).";

export const EXTERIOR_ZZ_RULE =
  "Exterior (ZZ) é armazenado separadamente das 27 UFs do mapa; entra rotulado no total nacional oficial do TSE (2018, 2022 e 2026) e fica fora da distribuição por UF em cenários personalizados.";

export const ELECTORATE_PROJECTION_SOURCE = {{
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
}} as const;

/**
 * Série oficial completa por UF (27 UFs do Brasil) extraída diretamente de
 * detalhe_votacao_munzona_{{2018,2022,2026}}_BR.csv (TSE Dados Abertos).
 */
export const OFFICIAL_STATE_SERIES: readonly OfficialStateSeries[] = [
{chr(10).join(rows_lines)}
];

/**
 * Exterior (ZZ) — tratado explicitamente e separado das 27 UFs do mapa.
 */
export const OFFICIAL_EXTERIOR_ZZ_SERIES: OfficialStateSeries = {json.dumps(zz_row, ensure_ascii=False)};

export const OFFICIAL_STATE_SERIES_BY_UF: Record<string, OfficialStateSeries> = Object.fromEntries(
  OFFICIAL_STATE_SERIES.map((row) => [row.uf, row]),
);

function clampNumber(value: number, min: number, max: number): number {{
  return Math.min(max, Math.max(min, value));
}}

export function computeBoundedAnnualCagr(
  aptos2018: number,
  aptos2022: number,
  aptos2026: number,
): {{ cagr18To26: number; cagr22To26: number; boundedAnnualCagr: number }} {{
  const cagr18To26 = aptos2018 > 0 ? Math.pow(aptos2026 / aptos2018, 1 / 8) - 1 : 0;
  const cagr22To26 = aptos2022 > 0 ? Math.pow(aptos2026 / aptos2022, 1 / 4) - 1 : 0;
  const blended = 0.5 * cagr18To26 + 0.5 * cagr22To26;
  const boundedAnnualCagr = clampNumber(
    blended,
    PROJECTION_BOUNDS.minAnnualCagr,
    PROJECTION_BOUNDS.maxAnnualCagr,
  );
  return {{ cagr18To26, cagr22To26, boundedAnnualCagr }};
}}

export const ELECTORATE_PROJECTION: ElectorateProjectionRow[] = OFFICIAL_STATE_SERIES.map((series) => {{
  const m18_1 = series.official["2018_1t"];
  const m18_2 = series.official["2018_2t"];
  const m22_1 = series.official["2022_1t"];
  const m22_2 = series.official["2022_2t"];
  const m26_1 = series.official["2026_1t"];
  const m26_2 = series.official["2026_2t"];

  const {{ cagr18To26, cagr22To26, boundedAnnualCagr }} = computeBoundedAnnualCagr(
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

  return {{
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
  }};
}});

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

export function getOfficialCycleKey(year: 2018 | 2022 | 2026, round: ElectionRound): OfficialCycleKey {{
  return `${{year}}_${{round === "primeiro" ? "1t" : "2t"}}` as OfficialCycleKey;
}}
'''
    out = ROOT / "src/data/electorateProjection.ts"
    out.write_text(content, encoding="utf-8")
    print("generated", out)


def main():
    municipalities_by_scenario = {}
    states_votes_by_scenario = {}
    states_pcts_by_scenario = {}
    candidates_by_scenario = {}
    turnout_by_scenario = {}
    national_summary_by_scenario = {}

    for scenario_key, (vot_path, det_path, turn, _year) in SOURCES.items():
        municipalities, states, candidates, detalhe, summary = read_scenario(vot_path, det_path, turn)
        municipalities_by_scenario[scenario_key] = to_plain_votes(municipalities)
        states_votes_by_scenario[scenario_key] = to_plain_votes(states)
        states_pcts_by_scenario[scenario_key] = to_percentages_by_number(states)
        candidates_by_scenario[scenario_key] = {
            number: candidates[number]
            for number in sorted(candidates, key=int)
        }
        turnout_by_scenario[scenario_key] = {
            uf: detalhe[uf] for uf in sorted(detalhe.keys())
        }
        national_summary_by_scenario[scenario_key] = summary

    generate_electorate_projection_ts(turnout_by_scenario)

    output = ROOT / "src/data/historicalElectionResults.ts"
    output.write_text(
        "\n".join(
            [
                'import type { Candidate, CandidateId, HistoricalMunicipalityScenarioKey } from "../types";',
                'import type { ElectionTurnoutMetrics } from "./electorateProjection";',
                "",
                "export type HistoricalMunicipalityVotes = Record<string, number>;",
                "export type HistoricalStateResultsByNumber = Record<string, Record<string, number>>;",
                "export interface HistoricalAggregateSummary extends ElectionTurnoutMetrics {",
                "  candidateVotes: Record<string, number>;",
                "}",
                "export interface HistoricalNationalSummary {",
                '  exteriorPolicy: "included_in_official_national_total";',
                "  brazil27: HistoricalAggregateSummary;",
                "  exteriorZZ: HistoricalAggregateSummary;",
                "  totalOfficial: HistoricalAggregateSummary;",
                "}",
                "",
                "export const HISTORICAL_MUNICIPALITY_RESULTS = "
                + ts_json_parse(municipalities_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, Record<string, HistoricalMunicipalityVotes>>;",
                "",
                "export const HISTORICAL_STATE_VOTES_BY_NUMBER = "
                + ts_json_parse(states_votes_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, Record<string, Record<string, number>>>;",
                "",
                "export const HISTORICAL_STATE_RESULTS_BY_NUMBER = "
                + ts_json_parse(states_pcts_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, HistoricalStateResultsByNumber>;",
                "",
                "export const HISTORICAL_STATE_TURNOUT = "
                + ts_json_parse(turnout_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, Record<string, ElectionTurnoutMetrics>>;",
                "",
                "export const HISTORICAL_NATIONAL_SUMMARY = "
                + ts_json_parse(national_summary_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, HistoricalNationalSummary>;",
                "",
                "export const HISTORICAL_CANDIDATE_SUMMARY_BY_NUMBER = "
                + ts_json_parse(candidates_by_scenario)
                + " as Record<HistoricalMunicipalityScenarioKey, Record<string, { number: string; name: string; party: string }>>;",
                "",
                "export function normalizeHistoricalMunicipalityName(value: string): string {",
                "  return value",
                "    .normalize('NFD')",
                "    .replace(/[\\u0300-\\u036f]/g, '')",
                "    .toLocaleLowerCase('pt-BR')",
                "    .replace(/[’'`´]/g, ' ')",
                "    .replace(/[.\\u2010-\\u2015-]/g, ' ')",
                "    .replace(/[^a-z0-9\\s]/g, ' ')",
                "    .replace(/\\s+/g, ' ')",
                "    .trim();",
                "}",
                "",
                "const MUNICIPALITY_ALIASES: Record<string, string[]> = {",
                "  'mogi mirim': ['moji mirim'],",
                "  'moji mirim': ['mogi mirim'],",
                "  'embu das artes': ['embu'],",
                "  'embu': ['embu das artes'],",
                "  'sao valerio': ['sao valerio da natividade'],",
                "  'sao valerio da natividade': ['sao valerio'],",
                "  'fortaleza do tabocao': ['tabocao'],",
                "  'tabocao': ['fortaleza do tabocao'],",
                "  'conceicao do lago acu': ['conceicao do lago-acu'],",
                "  'conceicao do lago-acu': ['conceicao do lago acu'],",
                "  'camacan': ['camaca'],",
                "  'camaca': ['camacan'],",
                "  'muquem de sao francisco': ['muquem do sao francisco'],",
                "  'muquem do sao francisco': ['muquem de sao francisco'],",
                "  'quijingue': ['quinjingue'],",
                "  'quinjingue': ['quijingue'],",
                "  'santa teresinha': ['santa terezinha'],",
                "  'santa terezinha': ['santa teresinha'],",
                "  'itapage': ['itapaje'],",
                "  'itapaje': ['itapage'],",
                "  'santarem': ['joca claudino'],",
                "  'joca claudino': ['santarem'],",
                "  'serido': ['sao vicente do serido'],",
                "  'sao vicente do serido': ['serido'],",
                "  'campo de santana': ['tacima'],",
                "  'tacima': ['campo de santana'],",
                "  'belem de sao francisco': ['belem do sao francisco'],",
                "  'belem do sao francisco': ['belem de sao francisco'],",
                "  'iguaraci': ['iguaracy'],",
                "  'iguaracy': ['iguaraci'],",
                "  'lagoa do itaenga': ['lagoa de itaenga'],",
                "  'lagoa de itaenga': ['lagoa do itaenga'],",
                "  'assu': ['acu'],",
                "  'acu': ['assu'],",
                "  'ares': ['arez'],",
                "  'arez': ['ares'],",
                "  'augusto severo': ['campo grande'],",
                "  'campo grande': ['augusto severo'],",
                "  'governador dix sept rosado': ['governador dix-sept rosado'],",
                "  'governador dix-sept rosado': ['governador dix sept rosado'],",
                "  'januario cicco': ['boa saude'],",
                "  'boa saude': ['januario cicco'],",
                "  'presidente juscelino': ['serra caiada'],",
                "  'serra caiada': ['presidente juscelino'],",
                "  'gracho cardoso': ['graccho cardoso'],",
                "  'graccho cardoso': ['gracho cardoso'],",
                "  'poxoreo': ['poxoreu'],",
                "  'poxoreu': ['poxoreo'],",
                "  'brasopolis': ['brazopolis'],",
                "  'brazopolis': ['brasopolis'],",
                "  'florinia': ['florinea'],",
                "  'florinea': ['florinia'],",
                "  'boa esperanca do norte': ['boa esperanca do norte'],",
                "};",
                "",
                "function buildHistoricalMunicipalityNameVariants(name: string): string[] {",
                "  const base = normalizeHistoricalMunicipalityName(name);",
                "  const variants = new Set<string>([base]);",
                "  const add = (value: string) => {",
                "    const normalized = value.replace(/\\s+/g, ' ').trim();",
                "    if (normalized) variants.add(normalized);",
                "  };",
                "",
                "  add(base.replace(/\\s+/g, '-'));",
                "  add(base.replace(/-/g, ' '));",
                "  add(base.replace(/\\s+/g, ''));",
                "  add(base.replace(/\\bd\\s+/g, 'do '));",
                "  add(base.replace(/\\bd\\s+/g, 'de '));",
                "  add(base.replace(/\\bdo\\s+/g, 'd '));",
                "  add(base.replace(/\\bde\\s+/g, 'd '));",
                "  add(base.replace(/^(de|do|da|dos|das)\\s+/, ''));",
                "  MUNICIPALITY_ALIASES[base]?.forEach(add);",
                "",
                "  Array.from(variants).forEach((variant) => {",
                "    MUNICIPALITY_ALIASES[variant]?.forEach(add);",
                "    add(variant.replace(/\\s+/g, '-'));",
                "    add(variant.replace(/\\s+/g, ''));",
                "  });",
                "",
                "  return Array.from(variants);",
                "}",
                "",
                "export function getHistoricalMunicipalityVotes(scenarioKey: HistoricalMunicipalityScenarioKey | undefined, uf: string, name: string): HistoricalMunicipalityVotes | undefined {",
                "  if (!scenarioKey) return undefined;",
                "  const source = HISTORICAL_MUNICIPALITY_RESULTS[scenarioKey];",
                "  if (!source) return undefined;",
                "  const upperUf = uf.toUpperCase();",
                "  for (const nameVariant of buildHistoricalMunicipalityNameVariants(name)) {",
                "    const match = source[`${upperUf}:${nameVariant}`];",
                "    if (match) return match;",
                "  }",
                "  return undefined;",
                "}",
                "",
                "export function getHistoricalMunicipalityCandidatePcts(",
                "  scenarioKey: HistoricalMunicipalityScenarioKey | undefined,",
                "  uf: string,",
                "  name: string,",
                "  candidates: Candidate[]",
                "): Record<CandidateId, number> | undefined {",
                "  const votesByNumber = getHistoricalMunicipalityVotes(scenarioKey, uf, name);",
                "  if (!votesByNumber) return undefined;",
                "  const total = Object.values(votesByNumber).reduce((sum, votes) => sum + votes, 0);",
                "  if (total <= 0) return undefined;",
                "  const result: Record<CandidateId, number> = {};",
                "  candidates.forEach((candidate) => {",
                "    const votes = votesByNumber[candidate.number] ?? 0;",
                "    result[candidate.id] = (votes / total) * 100;",
                "  });",
                "  return result;",
                "}",
                "",
                "export function getHistoricalWinnerCandidateId(votes: Record<CandidateId, number> | undefined): CandidateId | null {",
                "  if (!votes) return null;",
                "  let winner: CandidateId | null = null;",
                "  let winnerPct = -1;",
                "  let ties = 0;",
                "  Object.entries(votes).forEach(([id, pct]) => {",
                "    if (pct > winnerPct) {",
                "      winner = Number(id);",
                "      winnerPct = pct;",
                "      ties = 1;",
                "    } else if (pct === winnerPct) {",
                "      ties += 1;",
                "    }",
                "  });",
                "  return winnerPct > 0 && ties === 1 ? winner : null;",
                "}",
                "",
                "export function buildHistoricalStateResults(",
                "  scenarioKey: HistoricalMunicipalityScenarioKey,",
                "  candidates: Omit<Candidate, 'id'>[]",
                "): Record<string, Record<number, number>> {",
                "  const source = HISTORICAL_STATE_RESULTS_BY_NUMBER[scenarioKey];",
                "  return Object.fromEntries(",
                "    Object.entries(source)",
                "      .filter(([uf]) => uf !== 'ZZ')",
                "      .map(([uf, byNumber]) => [",
                "        uf,",
                "        Object.fromEntries(candidates.map((candidate, index) => [index + 1, byNumber[candidate.number] ?? 0])),",
                "      ])",
                "  );",
                "}",
                "",
                "export function buildHistoricalOfficialNationalPcts(",
                "  scenarioKey: HistoricalMunicipalityScenarioKey,",
                "  candidates: Omit<Candidate, 'id'>[]",
                "): Record<number, number> {",
                "  const total = HISTORICAL_NATIONAL_SUMMARY[scenarioKey].totalOfficial;",
                "  return Object.fromEntries(",
                "    candidates.map((candidate, index) => [",
                "      index + 1,",
                "      total.votosValidos > 0 ? ((total.candidateVotes[candidate.number] ?? 0) / total.votosValidos) * 100 : 0,",
                "    ])",
                "  );",
                "}",
                "",
            ]
        ),
        encoding="utf-8",
    )

    print("generated", output)
    for scenario_key, municipalities in municipalities_by_scenario.items():
        summary = national_summary_by_scenario[scenario_key]
        print(
            scenario_key,
            f"muns={len(municipalities)}",
            f"27UFs_valid={summary['brazil27']['votosValidos']:,}",
            f"ZZ_valid={summary['exteriorZZ']['votosValidos']:,}",
            f"ALL_valid={summary['totalOfficial']['votosValidos']:,}",
        )


if __name__ == "__main__":
    main()

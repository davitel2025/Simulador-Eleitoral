export type CandidateId = number;
export type ElectionRound = "primeiro" | "segundo";
export type RegionName = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";
export type AnalyticsTab = "regioes" | "desempenho" | "ranking" | "candidatos";
export type PhotoCardShape = "circle" | "portrait";
export type HistoricalMunicipalityScenarioKey =
  | "2018_1t"
  | "2018"
  | "2022_1t"
  | "2022"
  | "2026_1t"
  | "2026";
export type MunicipalityMapStyle = "original" | "broadcast";

export interface Candidate {
  id: CandidateId;
  name: string;
  vice: string;
  party: string;
  number: string;
  color: string;
  photo?: string;
  vicePhoto?: string;
  partyLogo?: string;
  ideology?: string;
  coalition?: string;
  locked?: boolean;
  presetGroup?: "simulacao_2030" | "historico";
  presetNote?: string;
}

export interface StateInfo {
  uf: string;
  name: string;
  region: RegionName;
  /** Eleitorado apto oficial TSE 2026 (mantido no campo legacy voters). */
  voters: number;
  voters2018: number;
  voters2022: number;
  voters2026: number;
  /** Votos nominais válidos oficiais TSE (2º turno, 27 UFs). */
  validVotes2018: number;
  validVotes2022: number;
  validVotes2026: number;
  ibgeCode: string;
}

export interface CustomStateInfo {
  uf: string;
  /** Base de votos válidos configurada para a UF no cenário personalizado. */
  voters: number;
}

export interface StateResult {
  uf: string;
  votes: Record<CandidateId, number>;
  winner: CandidateId | null;
  usesMunicipalities: boolean;
  municipalities: Record<string, Record<CandidateId, number>>;
  municipalityPaint: Record<string, CandidateId>;
  excluded?: boolean; // quando true, não entra na contagem nacional
}

export interface PathData {
  uf: string;
  d: string;
  centroid: [number, number];
}

export interface MunicipalityPath {
  code: string;
  name: string;
  d: string;
}

export interface RegionalMunicipalityPath {
  uf: string;
  code: string;
  name: string;
  d: string;
}

export interface RankedItem {
  candidate: Candidate;
  pct: number;
  votes?: number;
}

export interface PoliticalScenario {
  id: string;
  name: string;
  year: number;
  round?: ElectionRound;
  description: string;
  candidates: Omit<Candidate, "id">[];
  results?: Record<string, Record<number, number>>;
  nationalResults?: Record<number, number>; // percentuais nacionais por ordem de candidato do cenário
  customStates?: CustomStateInfo[]; // para cenários personalizados
  nationalVoters?: number; // base nacional de votos válidos configurada no cenário
  municipalityResultStrategy?: HistoricalMunicipalityScenarioKey;
  isOfficial?: boolean; // true apenas para resultados oficiais TSE 100% totalizados
  sourceLabel?: string; // rótulo explícito da origem (TSE oficial vs projeção/cenário)
  includeExteriorZZ?: boolean; // regra explícita para inclusão do Exterior (ZZ)
  isCustom?: boolean;
  generatedAt?: string;
}

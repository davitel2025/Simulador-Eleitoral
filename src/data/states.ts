import type { RegionName, StateInfo } from "../types";
import { ELECTORATE_PROJECTION_BY_UF } from "./electorateProjection";

export const REGIONS: RegionName[] = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];

const STATE_METADATA = [
  { uf: "AC", name: "Acre", region: "Norte", ibgeCode: "12" },
  { uf: "AP", name: "Amapá", region: "Norte", ibgeCode: "16" },
  { uf: "AM", name: "Amazonas", region: "Norte", ibgeCode: "13" },
  { uf: "PA", name: "Pará", region: "Norte", ibgeCode: "15" },
  { uf: "RO", name: "Rondônia", region: "Norte", ibgeCode: "11" },
  { uf: "RR", name: "Roraima", region: "Norte", ibgeCode: "14" },
  { uf: "TO", name: "Tocantins", region: "Norte", ibgeCode: "17" },

  { uf: "AL", name: "Alagoas", region: "Nordeste", ibgeCode: "27" },
  { uf: "BA", name: "Bahia", region: "Nordeste", ibgeCode: "29" },
  { uf: "CE", name: "Ceará", region: "Nordeste", ibgeCode: "23" },
  { uf: "MA", name: "Maranhão", region: "Nordeste", ibgeCode: "21" },
  { uf: "PB", name: "Paraíba", region: "Nordeste", ibgeCode: "25" },
  { uf: "PE", name: "Pernambuco", region: "Nordeste", ibgeCode: "26" },
  { uf: "PI", name: "Piauí", region: "Nordeste", ibgeCode: "22" },
  { uf: "RN", name: "Rio Grande do Norte", region: "Nordeste", ibgeCode: "24" },
  { uf: "SE", name: "Sergipe", region: "Nordeste", ibgeCode: "28" },

  { uf: "DF", name: "Distrito Federal", region: "Centro-Oeste", ibgeCode: "53" },
  { uf: "GO", name: "Goiás", region: "Centro-Oeste", ibgeCode: "52" },
  { uf: "MT", name: "Mato Grosso", region: "Centro-Oeste", ibgeCode: "51" },
  { uf: "MS", name: "Mato Grosso do Sul", region: "Centro-Oeste", ibgeCode: "50" },

  { uf: "ES", name: "Espírito Santo", region: "Sudeste", ibgeCode: "32" },
  { uf: "MG", name: "Minas Gerais", region: "Sudeste", ibgeCode: "31" },
  { uf: "RJ", name: "Rio de Janeiro", region: "Sudeste", ibgeCode: "33" },
  { uf: "SP", name: "São Paulo", region: "Sudeste", ibgeCode: "35" },

  { uf: "PR", name: "Paraná", region: "Sul", ibgeCode: "41" },
  { uf: "RS", name: "Rio Grande do Sul", region: "Sul", ibgeCode: "43" },
  { uf: "SC", name: "Santa Catarina", region: "Sul", ibgeCode: "42" },
] as const satisfies ReadonlyArray<{
  uf: string;
  name: string;
  region: RegionName;
  ibgeCode: string;
}>;

// Separa explicitamente eleitorado apto (voters*) de votos válidos (validVotes*).
// Os pesos nacionais por UF usam votos válidos (ver src/lib/electorate.ts).
export const STATES: StateInfo[] = STATE_METADATA.map((state) => {
  const row = ELECTORATE_PROJECTION_BY_UF[state.uf];
  return {
    ...state,
    voters: row.electorate2026,
    voters2018: row.electorate2018,
    voters2022: row.electorate2022,
    voters2026: row.electorate2026,
    validVotes2018: row.validVotes2018_2t,
    validVotes2022: row.validVotes2022_2t,
    validVotes2026: row.validVotes2026_2t,
  };
});

export const STATE_BY_UF = Object.fromEntries(
  STATES.map((state) => [state.uf, state]),
) as Record<string, StateInfo>;

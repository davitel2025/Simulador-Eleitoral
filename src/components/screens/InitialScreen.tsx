import { motion } from "framer-motion";
import { type ChangeEvent, useMemo, useRef, useState } from "react";
import { POLITICAL_SCENARIOS } from "../../data/scenarios";
import { REGIONS, STATES } from "../../data/states";
import { HISTORICAL_NATIONAL_SUMMARY } from "../../data/historicalElectionResults";
import {
  EXTERIOR_ZZ_RULE,
  distributeNationalElectorate,
  getDefaultNationalAptos,
  getDefaultNationalValidVotes,
  getStateMetricsForYear,
  getValidVoteWeightByUF,
  getYearSourceSummary,
} from "../../lib/electorate";
import type { CustomStateInfo, ElectionRound, PoliticalScenario } from "../../types";

type InitialView = "home" | "scenarios" | "custom";

const QUICK_YEARS = [2018, 2022, 2026, 2030] as const;

function formatInteger(value: number): string {
  return Math.max(0, Math.round(Number.isFinite(value) ? value : 0)).toLocaleString("pt-BR");
}

function getScenarioRound(scenario: PoliticalScenario): ElectionRound {
  return scenario.round ?? "segundo";
}

function getScenarioBadge(scenario: PoliticalScenario) {
  if (scenario.isOfficial) {
    return {
      label: getScenarioRound(scenario) === "primeiro" ? "1º Turno · Oficial TSE" : "2º Turno · Oficial TSE",
      className: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
    };
  }
  return {
    label: getScenarioRound(scenario) === "primeiro" ? "1º Turno · Simulação" : "2º Turno · Simulação",
    className: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  };
}

function CandidateThumb({
  candidate,
}: {
  candidate: PoliticalScenario["candidates"][number];
}) {
  const [hasImageError, setHasImageError] = useState(false);
  const initials = candidate.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/60 bg-[#080d18]/80 px-2.5 py-2">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 text-[10px] font-black text-white"
        style={{ borderColor: candidate.color, backgroundColor: `${candidate.color}33` }}
      >
        {candidate.photo && !hasImageError ? (
          <img
            src={candidate.photo}
            alt={candidate.name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setHasImageError(true)}
          />
        ) : (
          initials || candidate.number
        )}
      </div>
      <div className="min-w-0">
        <div className="truncate text-xs font-bold text-slate-100">{candidate.name}</div>
        <div className="text-[11px] font-medium text-slate-400 tabular-nums">
          {candidate.party} · {candidate.number}
        </div>
      </div>
    </div>
  );
}

function CustomScenarioBuilder({
  onBack,
  onSelectScenario,
}: {
  onBack: () => void;
  onSelectScenario: (scenario: PoliticalScenario) => void;
}) {
  const [year, setYear] = useState<number>(2030);
  const [round, setRound] = useState<ElectionRound>("primeiro");
  const [selectedUFs, setSelectedUFs] = useState<string[]>(() => STATES.map((s) => s.uf));
  const [electorateMode, setElectorateMode] = useState<"estado" | "nacional">("nacional");
  const [manualNationalOverride, setManualNationalOverride] = useState<number | null>(null);
  const [manualStateOverrides, setManualStateOverrides] = useState<Record<string, number>>({});

  const yearSummary = useMemo(() => getYearSourceSummary(year, round), [year, round]);

  const defaultNationalValid = useMemo(
    () => getDefaultNationalValidVotes(year, round, selectedUFs),
    [year, round, selectedUFs],
  );

  const defaultNationalAptos = useMemo(
    () => getDefaultNationalAptos(year, round, selectedUFs),
    [year, round, selectedUFs],
  );

  const nationalVotersInput =
    manualNationalOverride !== null ? manualNationalOverride : defaultNationalValid;

  const handleYearChange = (nextYear: number) => {
    const safeYear = Math.min(2100, Math.max(1900, Math.round(Number.isFinite(nextYear) ? nextYear : 2030)));
    setYear(safeYear);
    setManualNationalOverride(null);
    setManualStateOverrides({});
  };

  const handleRoundChange = (nextRound: ElectionRound) => {
    setRound(nextRound);
    setManualNationalOverride(null);
    setManualStateOverrides({});
  };

  const toggleUF = (uf: string) => {
    setSelectedUFs((prev) =>
      prev.includes(uf) ? prev.filter((item) => item !== uf) : [...prev, uf],
    );
  };

  const toggleAll = () => {
    if (selectedUFs.length === STATES.length) {
      setSelectedUFs([]);
    } else {
      setSelectedUFs(STATES.map((s) => s.uf));
    }
  };

  const selectedStates = useMemo(
    () => STATES.filter((s) => selectedUFs.includes(s.uf)),
    [selectedUFs],
  );

  const distributedVoters = useMemo(
    () =>
      electorateMode === "nacional"
        ? distributeNationalElectorate(nationalVotersInput, selectedUFs, year, round)
        : {},
    [electorateMode, nationalVotersInput, selectedUFs, year, round],
  );

  const distributedTotal = useMemo(
    () => Object.values(distributedVoters).reduce((sum, value) => sum + value, 0),
    [distributedVoters],
  );

  const perStateVoters = useMemo(() => {
    const map: Record<string, number> = {};
    selectedUFs.forEach((uf) => {
      const override = manualStateOverrides[uf];
      map[uf] =
        override !== undefined
          ? Math.max(0, Math.round(override))
          : getValidVoteWeightByUF(uf, year, round);
    });
    return map;
  }, [selectedUFs, manualStateOverrides, year, round]);

  const perStateTotal = useMemo(
    () => Object.values(perStateVoters).reduce((sum, value) => sum + value, 0),
    [perStateVoters],
  );

  const distributionPreview = useMemo(() => {
    return selectedStates
      .map((state) => {
        const voters = distributedVoters[state.uf] ?? 0;
        const metrics = getStateMetricsForYear(state.uf, year, round);
        return {
          ...state,
          voters,
          aptos: metrics?.aptos ?? 0,
          validRatio: metrics?.validVoteRatio ?? 0,
          annualRate: metrics?.annualGrowthRateUsed ?? 0,
          percent: distributedTotal > 0 ? (voters / distributedTotal) * 100 : 0,
        };
      })
      .sort((a, b) => b.voters - a.voters);
  }, [selectedStates, distributedVoters, distributedTotal, year, round]);

  const maxDistributedVoters = distributionPreview[0]?.voters ?? 0;

  const handleConfirm = () => {
    if (selectedUFs.length === 0) return;

    const finalVoters = electorateMode === "nacional" ? distributedVoters : perStateVoters;
    const totalValid = Object.values(finalVoters).reduce((sum, v) => sum + Math.max(0, v), 0);

    const customStates: CustomStateInfo[] = selectedUFs.map((uf) => ({
      uf,
      voters: Math.max(0, Math.round(finalVoters[uf] ?? getValidVoteWeightByUF(uf, year, round))),
    }));

    const scenario: PoliticalScenario = {
      id: `custom_${year}_${Date.now()}`,
      name: `Simulação ${year} — ${round === "primeiro" ? "1º Turno" : "2º Turno"}`,
      year,
      round,
      description: `${yearSummary.sourceLabel} · ${formatInteger(totalValid)} votos válidos em ${selectedUFs.length} UF(s).`,
      candidates:
        round === "primeiro"
          ? [
              { name: "Candidato 1", vice: "Vice 1", party: "Partido 1", number: "13", color: "#dc2626" },
              { name: "Candidato 2", vice: "Vice 2", party: "Partido 2", number: "22", color: "#2563eb" },
              { name: "Candidato 3", vice: "Vice 3", party: "Partido 3", number: "55", color: "#ea580c" },
            ]
          : [
              { name: "Candidato 1", vice: "Vice 1", party: "Partido 1", number: "13", color: "#dc2626" },
              { name: "Candidato 2", vice: "Vice 2", party: "Partido 2", number: "22", color: "#2563eb" },
            ],
      customStates,
      nationalVoters: totalValid,
      isOfficial: false,
      includeExteriorZZ: false,
      sourceLabel: `${yearSummary.badge} · Cenário personalizado`,
      isCustom: true,
    };
    onSelectScenario(scenario);
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-[#0d1424] px-3.5 py-2 text-sm font-bold text-slate-300 transition hover:border-slate-500 hover:text-white"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Voltar ao início
      </button>

      {/* Turno e Ano */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-700/60 bg-[#0d1424] p-5">
          <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-300 mb-3">
            Turno da simulação
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleRoundChange("primeiro")}
              aria-pressed={round === "primeiro"}
              className={`rounded-xl border p-3.5 text-left transition ${
                round === "primeiro"
                  ? "border-emerald-400/70 bg-emerald-500/15 text-white"
                  : "border-slate-700/70 bg-[#080d18] text-slate-300 hover:border-slate-500"
              }`}
            >
              <div className="text-base font-black">1º Turno</div>
              <div className="mt-0.5 text-xs text-slate-400">Múltiplos candidatos</div>
            </button>
            <button
              type="button"
              onClick={() => handleRoundChange("segundo")}
              aria-pressed={round === "segundo"}
              className={`rounded-xl border p-3.5 text-left transition ${
                round === "segundo"
                  ? "border-emerald-400/70 bg-emerald-500/15 text-white"
                  : "border-slate-700/70 bg-[#080d18] text-slate-300 hover:border-slate-500"
              }`}
            >
              <div className="text-base font-black">2º Turno</div>
              <div className="mt-0.5 text-xs text-slate-400">2 candidatos</div>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-[#0d1424] p-5">
          <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-300 mb-3">
            Ano eleitoral
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_YEARS.map((quickYear) => (
              <button
                key={quickYear}
                type="button"
                onClick={() => handleYearChange(quickYear)}
                aria-pressed={year === quickYear}
                className={`rounded-xl border px-3 py-2 text-sm font-black tabular-nums transition ${
                  year === quickYear
                    ? "border-amber-400/70 bg-amber-500/15 text-amber-200"
                    : "border-slate-700/70 bg-[#080d18] text-slate-300 hover:border-slate-500"
                }`}
              >
                {quickYear}
              </button>
            ))}
            <input
              type="number"
              aria-label="Ano personalizado"
              value={year}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              min={1900}
              max={2100}
              className="w-24 rounded-xl border border-slate-600 bg-[#080d18] px-3 py-2 text-sm font-black text-white tabular-nums"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-black ${
                yearSummary.isOfficial
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {yearSummary.badge}
            </span>
            <span className="text-slate-300">{yearSummary.sourceLabel}</span>
          </div>
        </div>
      </div>

      {/* Estados */}
      <div className="rounded-2xl border border-slate-700/60 bg-[#0d1424] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-300">
              Estados participantes
            </h2>
            <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
              {selectedUFs.length} de {STATES.length} UFs selecionadas · Exterior (ZZ) excluído da distribuição por UF
            </p>
          </div>
          <button
            type="button"
            onClick={toggleAll}
            className="rounded-xl border border-slate-600 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            {selectedUFs.length === STATES.length ? "Desmarcar todos" : "Selecionar todos"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REGIONS.map((region) => {
            const regionStates = STATES.filter((s) => s.region === region);
            return (
              <div key={region} className="rounded-xl border border-slate-800 bg-[#080d18]/70 p-3">
                <div className="mb-2 text-[11px] font-black uppercase tracking-[0.16em] text-slate-400">
                  {region}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {regionStates.map((state) => {
                    const selected = selectedUFs.includes(state.uf);
                    return (
                      <button
                        key={state.uf}
                        type="button"
                        onClick={() => toggleUF(state.uf)}
                        aria-pressed={selected}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-black transition ${
                          selected
                            ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                            : "border-slate-700/80 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                        }`}
                      >
                        {state.uf}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Base de Votos Válidos / Eleitorado */}
      <div className="rounded-2xl border border-slate-700/60 bg-[#0d1424] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-slate-300">
              Base de votos válidos ({year})
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {yearSummary.methodOneLine}
            </p>
          </div>
          <div className="flex rounded-xl border border-slate-700 bg-[#080d18] p-1 w-fit shrink-0">
            <button
              type="button"
              onClick={() => setElectorateMode("nacional")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-black transition ${
                electorateMode === "nacional"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Total nacional
            </button>
            <button
              type="button"
              onClick={() => setElectorateMode("estado")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-black transition ${
                electorateMode === "estado"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Por estado
            </button>
          </div>
        </div>

        {/* Separação explícita: Eleitorado apto vs Votos válidos */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3">
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              Eleitorado apto ({year})
            </div>
            <div className="mt-1 text-base font-black text-slate-200 tabular-nums">
              {formatInteger(defaultNationalAptos)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3">
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              Votos válidos ref.
            </div>
            <div className="mt-1 text-base font-black text-emerald-300 tabular-nums">
              {formatInteger(defaultNationalValid)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3">
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              Total distribuído
            </div>
            <div className="mt-1 text-base font-black text-white tabular-nums">
              {formatInteger(electorateMode === "nacional" ? distributedTotal : perStateTotal)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3">
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              Tipo de base
            </div>
            <div className="mt-1 text-xs font-black text-amber-200">
              {yearSummary.isOfficial ? "Oficial TSE" : "Projeção explícita"}
            </div>
          </div>
        </div>

        {electorateMode === "nacional" ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-700/70 bg-[#080d18] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="custom-national-valid-votes"
                  className="text-xs font-black uppercase tracking-[0.14em] text-emerald-300"
                >
                  Total nacional de votos válidos
                </label>
                {manualNationalOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setManualNationalOverride(null)}
                    className="text-xs font-bold text-amber-300 hover:underline"
                  >
                    Restaurar base {year} ({formatInteger(defaultNationalValid)})
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  id="custom-national-valid-votes"
                  type="number"
                  value={nationalVotersInput}
                  min={0}
                  onChange={(e) => {
                    const parsed = Math.max(0, Math.round(Number(e.target.value) || 0));
                    setManualNationalOverride(parsed);
                  }}
                  className="w-full rounded-xl border border-slate-600 bg-[#0d1424] px-4 py-2.5 text-lg font-black text-white tabular-nums sm:w-64"
                />
                <span className="text-xs text-slate-400">
                  Distribuído por UF usando pesos de <strong className="text-slate-200">votos válidos de {year}</strong> (método do maior resto).
                </span>
              </div>
            </div>

            {selectedUFs.length === 0 ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-bold text-amber-200">
                Selecione ao menos um estado para visualizar a distribuição.
              </div>
            ) : (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-black uppercase tracking-[0.14em] text-slate-400">
                    Distribuição por UF ({selectedUFs.length})
                  </span>
                  <span className="text-slate-400">
                    Ordenado por votos válidos
                  </span>
                </div>
                <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {distributionPreview.map((state) => (
                    <div
                      key={state.uf}
                      className="rounded-xl border border-slate-800 bg-[#080d18]/90 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-xs font-black text-white">
                              {state.uf}
                            </span>
                            <span className="truncate text-xs font-bold text-slate-200">
                              {state.name}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
                            Aptos: {formatInteger(state.aptos)} · Válidos/Aptos: {(state.validRatio * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="text-right tabular-nums">
                          <div className="text-sm font-black text-emerald-300">
                            {formatInteger(state.voters)}
                          </div>
                          <div className="text-[11px] font-bold text-slate-300">
                            {state.percent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{
                            width: `${
                              maxDistributedVoters > 0
                                ? Math.max(3, (state.voters / maxDistributedVoters) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <p className="mb-3 text-xs text-slate-400">
              Ajuste os votos válidos de cada UF (padrão: base {yearSummary.isOfficial ? `oficial TSE ${year}` : `projetada ${year}`}).
            </p>
            <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {selectedStates.map((state) => (
                <label
                  key={state.uf}
                  className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#080d18] px-3 py-2"
                >
                  <span className="w-8 text-xs font-black text-emerald-300">{state.uf}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-300">{state.name}</span>
                  <input
                    type="number"
                    min={0}
                    value={perStateVoters[state.uf] ?? 0}
                    onChange={(e) =>
                      setManualStateOverrides((prev) => ({
                        ...prev,
                        [state.uf]: Math.max(0, Math.round(Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-28 rounded-lg border border-slate-700 bg-[#0d1424] px-2 py-1 text-right text-xs font-bold text-white tabular-nums"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
          {EXTERIOR_ZZ_RULE}
        </p>
      </div>

      <button
        type="button"
        onClick={handleConfirm}
        disabled={selectedUFs.length === 0}
        className="w-full rounded-2xl bg-emerald-500 px-6 py-4 text-base font-black text-slate-950 shadow-xl shadow-emerald-950/50 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Configurar candidatos ({year} · {round === "primeiro" ? "1º Turno" : "2º Turno"}) →
      </button>
    </div>
  );
}

export function InitialScreen({
  onSelect,
  onSelectScenario,
  onImportScenario,
}: {
  onSelect: (round: ElectionRound) => void;
  onSelectScenario: (scenario: PoliticalScenario) => void;
  onImportScenario: (payload: unknown) => boolean;
}) {
  const [view, setView] = useState<InitialView>("home");
  const [importError, setImportError] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const groupedScenarios = useMemo(() => {
    const groups = new Map<number, PoliticalScenario[]>();
    POLITICAL_SCENARIOS.forEach((scenario) => {
      const list = groups.get(scenario.year) ?? [];
      list.push(scenario);
      groups.set(scenario.year, list);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
  }, []);

  const handleImportScenario = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError("");
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      try {
        const payload = JSON.parse(String(readerEvent.target?.result ?? ""));
        if (!onImportScenario(payload)) {
          throw new Error("invalid scenario");
        }
      } catch {
        setImportError("Arquivo inválido. Importe um JSON exportado pelo simulador.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <div className="electoral-grid-bg min-h-screen w-full overflow-x-clip px-4 py-8 sm:px-6 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="mx-auto w-full max-w-4xl"
      >
        {/* Masthead eleitoral */}
        <header className="mb-8 text-center sm:mb-10">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-black uppercase tracking-[0.18em] text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Painel de Apuração · Brasil
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Simulador Eleitoral
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-300 sm:text-base">
            Resultados oficiais do TSE (2018, 2022 e 2026) por estado e município, além de simulações livres e projeções demográficas para 2030.
          </p>
        </header>

        {importError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-100"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError("")}
              className="rounded-lg px-2 py-1 text-xs font-black text-red-200 hover:bg-red-500/20"
            >
              Fechar
            </button>
          </div>
        )}

        {view === "home" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onSelect("primeiro")}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-[#0d1424] p-6 text-left shadow-xl transition hover:border-emerald-400/60 hover:bg-[#111b30]"
              >
                <div>
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 font-black text-sm">
                    1º T
                  </div>
                  <h2 className="text-2xl font-black text-white">Primeiro Turno</h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Simulação livre com múltiplos candidatos, presets 2030 e mapa interativo.
                  </p>
                </div>
                <div className="mt-5 text-xs font-black uppercase tracking-[0.16em] text-emerald-300 group-hover:translate-x-0.5 transition-transform">
                  Configurar chapa →
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelect("segundo")}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-[#0d1424] p-6 text-left shadow-xl transition hover:border-amber-400/60 hover:bg-[#111b30]"
              >
                <div>
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300 font-black text-sm">
                    2º T
                  </div>
                  <h2 className="text-2xl font-black text-white">Segundo Turno</h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Confronto direto entre 2 candidatos com apuração estadual e municipal.
                  </p>
                </div>
                <div className="mt-5 text-xs font-black uppercase tracking-[0.16em] text-amber-300 group-hover:translate-x-0.5 transition-transform">
                  Montar disputa →
                </div>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setView("scenarios")}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-500/35 bg-gradient-to-b from-emerald-950/40 to-[#0d1424] p-5 text-left shadow-xl transition hover:border-emerald-400/70"
              >
                <div>
                  <span className="inline-flex rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-200">
                    TSE Oficial
                  </span>
                  <h2 className="mt-3 text-lg font-black text-white">Eleições 2018–2026</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Carregue resultados 100% oficiais (1º e 2º turno), incluindo municípios e Exterior (ZZ).
                  </p>
                </div>
                <div className="mt-4 text-xs font-black text-emerald-300">
                  Ver 6 pleitos oficiais →
                </div>
              </button>

              <button
                type="button"
                onClick={() => setView("custom")}
                className="group flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-[#0d1424] p-5 text-left shadow-xl transition hover:border-amber-400/60 hover:bg-[#111b30]"
              >
                <div>
                  <span className="inline-flex rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-amber-200">
                    Projeção 2030+
                  </span>
                  <h2 className="mt-3 text-lg font-black text-white">Cenário Personalizado</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Escolha ano, UFs participantes e total de votos válidos com pesos corretos por UF.
                  </p>
                </div>
                <div className="mt-4 text-xs font-black text-amber-300">
                  Personalizar base →
                </div>
              </button>

              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="group flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-[#0d1424] p-5 text-left shadow-xl transition hover:border-sky-400/60 hover:bg-[#111b30]"
              >
                <div>
                  <span className="inline-flex rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-sky-200">
                    JSON
                  </span>
                  <h2 className="mt-3 text-lg font-black text-white">Importar Cenário</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Reabra um arquivo JSON exportado anteriormente com estados e municípios.
                  </p>
                </div>
                <div className="mt-4 text-xs font-black text-sky-300">
                  Selecionar arquivo →
                </div>
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportScenario}
              />
            </div>
          </div>
        )}

        {view === "scenarios" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setView("home")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-[#0d1424] px-3.5 py-2 text-sm font-bold text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                Voltar ao início
              </button>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-200">
                Fonte única: TSE Dados Abertos (2018 · 2022 · 2026)
              </span>
            </div>

            {groupedScenarios.map(([groupYear, scenarios]) => {
              const orderedScenarios = [...scenarios].sort((a, b) => {
                if (getScenarioRound(a) === getScenarioRound(b)) return 0;
                return getScenarioRound(a) === "primeiro" ? -1 : 1;
              });
              return (
                <section
                  key={groupYear}
                  className="rounded-2xl border border-slate-700/60 bg-[#0d1424]/90 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-xl font-black text-white tabular-nums">
                      Eleições Presidenciais {groupYear}
                    </h2>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-bold text-slate-300">
                      Oficial TSE · 1º e 2º turno
                    </span>
                  </div>

                  <div className="grid gap-3">
                    {orderedScenarios.map((scenario) => {
                      const badge = getScenarioBadge(scenario);
                      const summary = scenario.municipalityResultStrategy
                        ? HISTORICAL_NATIONAL_SUMMARY[scenario.municipalityResultStrategy]
                        : null;
                      return (
                        <button
                          key={scenario.id}
                          type="button"
                          onClick={() => onSelectScenario(scenario)}
                          className="w-full rounded-2xl border border-slate-700/70 bg-[#131d31]/80 p-4 text-left transition hover:border-emerald-400/60 hover:bg-[#17233b] sm:p-5"
                        >
                          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="text-lg font-black text-white sm:text-xl">
                                {scenario.name}
                              </div>
                              <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                                {scenario.description}
                              </p>
                              {summary && (
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold text-slate-300 tabular-nums">
                                  <span className="rounded-md bg-slate-900/90 px-2 py-0.5">
                                    Válidos: {formatInteger(summary.totalOfficial.votosValidos)}
                                  </span>
                                  <span className="rounded-md bg-slate-900/90 px-2 py-0.5">
                                    Comparecimento: {formatInteger(summary.totalOfficial.comparecimento)}
                                  </span>
                                  <span className="rounded-md bg-slate-900/90 px-2 py-0.5 text-emerald-300">
                                    Exterior (ZZ): +{formatInteger(summary.exteriorZZ.votosValidos)}
                                  </span>
                                </div>
                              )}
                            </div>
                            <span className={`rounded-full border px-3 py-1 text-xs font-black ${badge.className}`}>
                              {badge.label}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {scenario.candidates.slice(0, 6).map((candidate, index) => (
                              <CandidateThumb key={`${scenario.id}-${index}`} candidate={candidate} />
                            ))}
                            {scenario.candidates.length > 6 && (
                              <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#080d18]/60 px-3 py-2 text-xs font-bold text-slate-300">
                                +{scenario.candidates.length - 6} candidatos oficiais
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {view === "custom" && (
          <CustomScenarioBuilder
            onBack={() => setView("home")}
            onSelectScenario={onSelectScenario}
          />
        )}
      </motion.div>
    </div>
  );
}

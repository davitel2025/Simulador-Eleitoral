import { useMemo, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import { PRESET_CANDIDATES } from "../../data/presetCandidates";
import { DEFAULT_COLORS } from "../../lib/constants";
import { readFileAsBase64 } from "../../lib/utils";
import type { Candidate, CandidateId, ElectionRound } from "../../types";

type SetupTab = "presets" | "candidatos" | "ideologia" | "coligacoes";
type PresetFilter = "todos" | "simulacao_2030" | "historico";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getIdeologyColor(ideology = "") {
  const value = ideology.toLowerCase();
  if (value.includes("comunista")) return "bg-red-950/80 text-red-200 border-red-500/35";
  if (value.includes("socialista")) return "bg-rose-950/80 text-rose-200 border-rose-500/35";
  if (value.includes("centro-direita")) return "bg-cyan-950/80 text-cyan-200 border-cyan-500/35";
  if (value.includes("centro-esquerda")) return "bg-orange-950/80 text-orange-200 border-orange-500/35";
  if (value.includes("direita liberal")) return "bg-sky-950/80 text-sky-200 border-sky-500/35";
  if (value.includes("conservadora")) return "bg-indigo-950/80 text-indigo-200 border-indigo-500/35";
  if (value.includes("direita")) return "bg-blue-950/80 text-blue-200 border-blue-500/35";
  if (value.includes("esquerda")) return "bg-red-950/80 text-red-200 border-red-500/35";
  if (value.includes("centro")) return "bg-teal-950/80 text-teal-200 border-teal-500/35";
  return "bg-slate-800/80 text-slate-200 border-slate-600/50";
}

function CandidateAvatar({
  candidate,
  size = "h-16 w-16",
}: {
  candidate: Pick<Candidate, "name" | "number" | "color" | "photo">;
  size?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fallback = getInitials(candidate.name) || candidate.number;

  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 text-sm font-black text-white shadow-lg`}
      style={{ borderColor: candidate.color, backgroundColor: `${candidate.color}33` }}
    >
      {candidate.photo && !failed ? (
        <img
          src={candidate.photo}
          alt={candidate.name}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        fallback
      )}
    </div>
  );
}

function CandidateField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-black uppercase tracking-[0.14em] text-slate-300">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-700 bg-[#080d18] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-400"
      />
    </label>
  );
}

function FileUploadField({
  label,
  currentFile,
  onUpload,
  onRemove,
  rounded = "rounded-2xl",
}: {
  label: string;
  currentFile?: string;
  onUpload: (file: string) => void;
  onRemove: () => void;
  rounded?: string;
}) {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    readFileAsBase64(file, onUpload);
  };

  return (
    <div>
      <div className="mb-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-slate-300">
        {label}
      </div>
      {currentFile ? (
        <div className={`group relative h-24 overflow-hidden ${rounded} border border-slate-700 bg-[#080d18]`}>
          <img src={currentFile} alt={label} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={onRemove}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-xs font-black text-white shadow-lg transition hover:bg-red-500"
            aria-label={`Remover ${label}`}
          >
            ×
          </button>
        </div>
      ) : (
        <label
          className={`flex h-24 cursor-pointer flex-col items-center justify-center gap-1.5 ${rounded} border border-dashed border-slate-600 bg-[#080d18] text-xs font-bold text-slate-300 transition hover:border-emerald-400/70 hover:bg-slate-900`}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path d="M4 7h3l2-3h6l2 3h3v13H4z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
          Enviar
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </div>
  );
}

export function CandidateSetupScreen({
  round,
  initialCandidates,
  onComplete,
  onBack,
}: {
  round: ElectionRound;
  initialCandidates: Candidate[];
  onComplete: (candidates: Candidate[]) => void;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<SetupTab>(
    initialCandidates.length > 0 ? "candidatos" : "presets",
  );
  const [presetFilter, setPresetFilter] = useState<PresetFilter>("todos");
  const [presetSearch, setPresetSearch] = useState("");
  const [selectedPresets, setSelectedPresets] = useState<number[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    if (initialCandidates.length > 0) return initialCandidates;
    if (round === "segundo") {
      return [
        { id: 1, name: "Candidato 1", vice: "Vice 1", party: "Partido 1", number: "13", color: DEFAULT_COLORS[0] },
        { id: 2, name: "Candidato 2", vice: "Vice 2", party: "Partido 2", number: "22", color: DEFAULT_COLORS[1] },
      ];
    }
    return [
      { id: 1, name: "Candidato 1", vice: "Vice 1", party: "Partido 1", number: "13", color: DEFAULT_COLORS[0] },
      { id: 2, name: "Candidato 2", vice: "Vice 2", party: "Partido 2", number: "22", color: DEFAULT_COLORS[1] },
      { id: 3, name: "Candidato 3", vice: "Vice 3", party: "Partido 3", number: "55", color: DEFAULT_COLORS[2] },
    ];
  });

  const indexedPresets = useMemo(
    () => PRESET_CANDIDATES.map((candidate, index) => ({ candidate, index })),
    [],
  );

  const filteredPresets = useMemo(() => {
    const query = presetSearch.trim().toLocaleLowerCase("pt-BR");
    return indexedPresets.filter(({ candidate }) => {
      const groupMatch =
        presetFilter === "todos" || candidate.presetGroup === presetFilter;
      const queryMatch =
        query.length === 0 ||
        candidate.name.toLocaleLowerCase("pt-BR").includes(query) ||
        candidate.party.toLocaleLowerCase("pt-BR").includes(query) ||
        candidate.number.includes(query);
      return groupMatch && queryMatch;
    });
  }, [indexedPresets, presetFilter, presetSearch]);

  const addCandidate = () => {
    const newId = Math.max(...candidates.map((candidate) => candidate.id), 0) + 1;
    setCandidates([
      ...candidates,
      {
        id: newId,
        name: `Candidato ${newId}`,
        vice: `Vice ${newId}`,
        party: `Partido ${newId}`,
        number: String(newId),
        color: DEFAULT_COLORS[(newId - 1) % DEFAULT_COLORS.length],
      },
    ]);
  };

  const removeCandidate = (id: CandidateId) => {
    if (candidates.length <= 2) return;
    setCandidates(candidates.filter((candidate) => candidate.id !== id));
  };

  const updateCandidate = (id: CandidateId, updates: Partial<Candidate>) => {
    setCandidates(
      candidates.map((candidate) =>
        candidate.id === id ? { ...candidate, ...updates } : candidate,
      ),
    );
  };

  const togglePreset = (index: number) => {
    setSelectedPresets((current) => {
      if (current.includes(index)) return current.filter((item) => item !== index);
      if (round === "segundo" && current.length >= 2) return current;
      return [...current, index];
    });
  };

  const applySelectedPresets = () => {
    if (selectedPresets.length === 0) return;
    const shouldReplace =
      candidates.length === 0 ||
      window.confirm("Isso substituirá os candidatos atuais. Deseja continuar?");
    if (!shouldReplace) return;

    const nextCandidates: Candidate[] = selectedPresets.map((presetIndex, index) => ({
      ...PRESET_CANDIDATES[presetIndex],
      id: index + 1,
      locked: true,
    }));

    setCandidates(nextCandidates);
    setActiveTab("candidatos");
  };

  const canApplyPresets =
    round === "segundo" ? selectedPresets.length === 2 : selectedPresets.length >= 2;
  const canProceed =
    candidates.length >= 2 &&
    candidates.every((candidate) => candidate.name.trim() && candidate.party.trim());

  const tabs: { id: SetupTab; label: string; count?: number }[] = [
    { id: "presets", label: "Presets 2030 & Históricos", count: PRESET_CANDIDATES.length },
    { id: "candidatos", label: "Chapas Configuradas", count: candidates.length },
    { id: "ideologia", label: "Ideologia" },
    { id: "coligacoes", label: "Coligações" },
  ];

  return (
    <div className="electoral-grid-bg min-h-screen w-full overflow-x-clip px-4 py-6 sm:px-6 lg:py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-1 text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
              {round === "primeiro" ? "Primeiro Turno" : "Segundo Turno"} · Registro de Chapas
            </div>
            <h1 className="text-2xl font-black text-white sm:text-4xl">
              Configurar Candidatos
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Escolha presets prontos de simulação para 2030 ou edite nomes, partidos, cores e fotos manualmente.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="w-fit rounded-xl border border-slate-700 bg-[#0d1424] px-5 py-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            ← Voltar
          </button>
        </div>

        {/* Navegação de abas */}
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Etapas de configuração">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                activeTab === tab.id
                  ? "border-emerald-400/70 bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/40"
                  : "border-slate-700/70 bg-[#0d1424] text-slate-200 hover:border-slate-500 hover:bg-[#131d31]"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-black tabular-nums ${
                    activeTab === tab.id
                      ? "bg-slate-950/20 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "presets" && (
          <div className="mb-8 space-y-5">
            <div className="rounded-2xl border border-slate-700/70 bg-[#0d1424] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 text-[11px] font-black uppercase tracking-[0.14em] text-amber-200">
                    Presets de simulação 2030
                  </div>
                  <h2 className="text-xl font-black text-white">
                    Selecione nomes prontos para simular
                  </h2>
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Os presets de 2030 reúnem nomes plausíveis com partido atual e foto verificada apenas para simulação — não afirmam candidaturas oficiais.
                  </p>
                  {round === "segundo" && (
                    <div className="mt-2.5 inline-block rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200">
                      No 2º turno, selecione exatamente 2 candidatos.
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={applySelectedPresets}
                  disabled={!canApplyPresets}
                  className="shrink-0 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Aplicar selecionados ({selectedPresets.length})
                </button>
              </div>

              {/* Filtros e busca */}
              <div className="mt-4 flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "todos", label: "Todos" },
                      { id: "simulacao_2030", label: "Simulação 2030" },
                      { id: "historico", label: "Históricos" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPresetFilter(item.id)}
                      aria-pressed={presetFilter === item.id}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-black transition ${
                        presetFilter === item.id
                          ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                          : "border-slate-700 bg-[#080d18] text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={presetSearch}
                  onChange={(e) => setPresetSearch(e.target.value)}
                  placeholder="Buscar por nome, partido ou número..."
                  aria-label="Buscar presets de candidatos"
                  className="w-full rounded-xl border border-slate-700 bg-[#080d18] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 sm:w-72"
                />
              </div>
            </div>

            {filteredPresets.length === 0 ? (
              <div className="rounded-2xl border border-slate-700/70 bg-[#0d1424] p-8 text-center text-sm text-slate-300">
                Nenhum preset encontrado para &ldquo;{presetSearch}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredPresets.map(({ candidate, index }) => {
                  const selected = selectedPresets.includes(index);
                  const disabled = round === "segundo" && selectedPresets.length >= 2 && !selected;
                  return (
                    <button
                      key={`${candidate.name}-${candidate.party}-${index}`}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => !disabled && togglePreset(index)}
                      className={`relative rounded-2xl border bg-[#0d1424] p-5 text-left shadow-lg transition ${
                        selected
                          ? "border-white/50 bg-[#131d31]"
                          : "border-slate-700/70 hover:border-slate-500 hover:bg-[#111b30]"
                      } disabled:cursor-not-allowed disabled:opacity-45`}
                      style={
                        selected
                          ? { boxShadow: `0 0 0 2px ${candidate.color}, 0 16px 36px rgba(0,0,0,0.45)` }
                          : undefined
                      }
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                            candidate.presetGroup === "simulacao_2030"
                              ? "border-amber-400/40 bg-amber-500/15 text-amber-200"
                              : "border-slate-600 bg-slate-800 text-slate-300"
                          }`}
                        >
                          {candidate.presetGroup === "simulacao_2030" ? "Simulação 2030" : "Histórico"}
                        </span>
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-black"
                          style={{
                            borderColor: selected ? candidate.color : "rgba(148,163,184,0.35)",
                            backgroundColor: selected ? candidate.color : "#080d18",
                            color: selected ? "#020617" : "#94a3b8",
                          }}
                        >
                          {selected ? "✓" : ""}
                        </span>
                      </div>

                      <div className="mb-3 flex justify-center">
                        <CandidateAvatar candidate={candidate} size="h-20 w-20" />
                      </div>

                      <div className="text-center">
                        <div className="text-base font-black text-white">{candidate.name}</div>
                        <div className="mt-1 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-300 tabular-nums">
                          {candidate.partyLogo && (
                            <img
                              src={candidate.partyLogo}
                              alt=""
                              className="h-4 w-4 rounded bg-white p-0.5 object-contain"
                              loading="lazy"
                            />
                          )}
                          <span>
                            {candidate.party} · {candidate.number}
                          </span>
                        </div>
                        {candidate.ideology && (
                          <div
                            className={`mt-2.5 inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getIdeologyColor(candidate.ideology)}`}
                          >
                            {candidate.ideology}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "candidatos" && (
          <>
            <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-slate-700/70 bg-[#0d1424] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xl font-black text-white tabular-nums">
                  {candidates.length} candidatos configurados
                </div>
                <p className="text-xs text-slate-300">
                  Edite nome, vice, partido, número, cor, fotos e logotipo antes de iniciar.
                </p>
              </div>
              <span className="w-fit rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-black text-emerald-200">
                {round === "primeiro" ? "1º Turno" : "2º Turno"}
              </span>
            </div>

            <div className="mb-6 grid gap-4">
              {candidates.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.2) }}
                  className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#0d1424] p-5 shadow-xl"
                  style={{ borderLeft: `5px solid ${candidate.color}` }}
                >
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <CandidateAvatar candidate={candidate} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-xl font-black text-white">
                            {candidate.name || `Candidato ${candidate.id}`}
                          </h3>
                          {candidate.presetGroup === "simulacao_2030" && (
                            <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
                              Simulação 2030
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-slate-300 tabular-nums">
                          {candidate.party} · {candidate.number}
                        </div>
                      </div>
                    </div>
                    {candidates.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeCandidate(candidate.id)}
                        className="w-fit rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/25"
                      >
                        Remover
                      </button>
                    )}
                  </div>

                  <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <CandidateField
                      label="Nome"
                      value={candidate.name}
                      onChange={(value) => updateCandidate(candidate.id, { name: value })}
                      placeholder="Nome na urna"
                    />
                    <CandidateField
                      label="Vice"
                      value={candidate.vice}
                      onChange={(value) => updateCandidate(candidate.id, { vice: value })}
                      placeholder="Nome do vice"
                    />
                    <CandidateField
                      label="Partido"
                      value={candidate.party}
                      onChange={(value) => updateCandidate(candidate.id, { party: value })}
                      placeholder="Sigla do partido"
                    />
                    <CandidateField
                      label="Número"
                      value={candidate.number}
                      onChange={(value) => updateCandidate(candidate.id, { number: value })}
                      placeholder="Número na urna"
                    />
                  </div>

                  <label className="mb-4 block">
                    <span className="mb-1.5 block text-[11px] font-black uppercase tracking-[0.14em] text-slate-300">
                      Coligação
                    </span>
                    <textarea
                      value={candidate.coalition || ""}
                      onChange={(event) => updateCandidate(candidate.id, { coalition: event.target.value })}
                      placeholder="Ex.: PT, PSB, PV..."
                      rows={2}
                      className="w-full resize-none rounded-xl border border-slate-700 bg-[#080d18] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-[120px_1fr_1fr_1fr]">
                    <label>
                      <span className="mb-1.5 block text-[11px] font-black uppercase tracking-[0.14em] text-slate-300">
                        Cor
                      </span>
                      <input
                        type="color"
                        value={candidate.color}
                        onChange={(event) => updateCandidate(candidate.id, { color: event.target.value })}
                        className="h-24 w-full cursor-pointer rounded-2xl border border-slate-700 bg-[#080d18]"
                      />
                    </label>
                    <FileUploadField
                      label="Foto"
                      currentFile={candidate.photo}
                      onUpload={(photo) => updateCandidate(candidate.id, { photo })}
                      onRemove={() => updateCandidate(candidate.id, { photo: undefined })}
                      rounded="rounded-full"
                    />
                    <FileUploadField
                      label="Foto Vice"
                      currentFile={candidate.vicePhoto}
                      onUpload={(vicePhoto) => updateCandidate(candidate.id, { vicePhoto })}
                      onRemove={() => updateCandidate(candidate.id, { vicePhoto: undefined })}
                      rounded="rounded-full"
                    />
                    <FileUploadField
                      label="Logo Partido"
                      currentFile={candidate.partyLogo}
                      onUpload={(partyLogo) => updateCandidate(candidate.id, { partyLogo })}
                      onRemove={() => updateCandidate(candidate.id, { partyLogo: undefined })}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {round === "primeiro" && (
              <button
                type="button"
                onClick={addCandidate}
                className="mb-6 flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-slate-600 bg-[#0d1424]/70 py-5 text-sm font-black text-slate-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/10 hover:text-emerald-200"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-500 text-lg">
                  +
                </span>
                Adicionar candidato
              </button>
            )}
          </>
        )}

        {activeTab === "ideologia" && (
          <div className="mb-6 grid gap-3">
            {candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-700/70 bg-[#0d1424] p-4 md:flex-row md:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <CandidateAvatar candidate={candidate} size="h-11 w-11" />
                  <div className="min-w-0">
                    <div className="truncate font-black text-white">{candidate.name}</div>
                    <div className="text-xs text-slate-300">{candidate.party}</div>
                  </div>
                </div>
                <input
                  type="text"
                  value={candidate.ideology || ""}
                  onChange={(event) => updateCandidate(candidate.id, { ideology: event.target.value })}
                  placeholder="Ex.: Centro-esquerda, Direita liberal..."
                  className="w-full rounded-xl border border-slate-700 bg-[#080d18] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 md:max-w-xl"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === "coligacoes" && (
          <div className="mb-6 grid gap-3">
            {candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="rounded-2xl border border-slate-700/70 bg-[#0d1424] p-4"
              >
                <div className="mb-3 flex items-center gap-3">
                  <CandidateAvatar candidate={candidate} size="h-11 w-11" />
                  <div>
                    <div className="font-black text-white">{candidate.name}</div>
                    <div className="text-xs text-slate-300">{candidate.party}</div>
                  </div>
                </div>
                <textarea
                  value={candidate.coalition || ""}
                  onChange={(event) => updateCandidate(candidate.id, { coalition: event.target.value })}
                  placeholder="Ex.: PT, PSB, REDE..."
                  rows={2}
                  className="w-full resize-none rounded-xl border border-slate-700 bg-[#080d18] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </div>
            ))}
          </div>
        )}

        {!canProceed && (
          <p className="mb-3 text-center text-xs font-bold text-amber-300">
            Preencha nome e partido de todos os candidatos (mínimo 2) para iniciar.
          </p>
        )}

        <button
          type="button"
          onClick={() => onComplete(candidates)}
          disabled={!canProceed}
          className="w-full rounded-2xl bg-emerald-500 px-8 py-4 text-lg font-black text-slate-950 shadow-2xl shadow-emerald-950/50 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Iniciar Simulação →
        </button>
      </div>
    </div>
  );
}

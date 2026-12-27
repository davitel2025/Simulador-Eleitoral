import type { Candidate } from "../types";

export type PresetCandidate = Omit<Candidate, "id">;

/**
 * Catálogo verificado de fotos de candidatos (TSE via Wikimedia Commons / retratos oficiais Wikimedia).
 * - Eleições 2018: fotos oficiais TSE 2018 quando hospedadas no Commons; demais usam retrato público de 2018 (ou mais próximo).
 * - Eleições 2022: 100% retratos eleitorais oficiais do TSE 2022 via Wikimedia Commons.
 * - Eleições 2026: retratos eleitorais oficiais do TSE 2026 via Wikimedia Commons (Lula e Alckmin usam retratos oficiais mais recentes).
 * - Presets 2030: retratos oficiais mais recentes verificados.
 */
export const CANDIDATE_IMAGES = {
  // === 2018 (período 2018) ===
  jairBolsonaro2018:
    "https://upload.wikimedia.org/wikipedia/commons/d/df/Jair_Bolsonaro_em_2018.jpg",
  hamiltonMourao2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Hamilton_Mour%C3%A3o_%2849691934901%29_%28cropped%29.jpg/500px-Hamilton_Mour%C3%A3o_%2849691934901%29_%28cropped%29.jpg",
  fernandoHaddad2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Fernando_Haddad_em_13_de_setembro_de_2018_%28cropped%29.jpg/500px-Fernando_Haddad_em_13_de_setembro_de_2018_%28cropped%29.jpg",
  manuelaDavila2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Manuela_d%27%C3%81vila_Rebele-se_%282%29_%28cropped%29.jpg/500px-Manuela_d%27%C3%81vila_Rebele-se_%282%29_%28cropped%29.jpg",
  ciroGomes2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Ciro_Gomes_em_Caxias_%28MA%29_em_2018_%28cropped%29.jpg/500px-Ciro_Gomes_em_Caxias_%28MA%29_em_2018_%28cropped%29.jpg",
  katiaAbreu2018:
    "https://upload.wikimedia.org/wikipedia/commons/6/62/Senadora_K%C3%A1tia_Abreu_Oficial.jpg",
  geraldoAlckmin2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Geraldo_Alckmin_em_abril_de_2018.jpg/500px-Geraldo_Alckmin_em_abril_de_2018.jpg",
  anaAmelia2018:
    "https://upload.wikimedia.org/wikipedia/commons/4/44/Foto_oficial_de_Ana_Am%C3%A9lia_Lemos.jpg",
  joaoAmoedo2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Jo%C3%A3o_Amo%C3%AAdo_em_abril_de_2019_%28cropped%29.jpg/500px-Jo%C3%A3o_Amo%C3%AAdo_em_abril_de_2019_%28cropped%29.jpg",
  caboDaciolo2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Cabo_Daciolo_em_maio_de_2017_%28cropped%29.jpg/500px-Cabo_Daciolo_em_maio_de_2017_%28cropped%29.jpg",
  henriqueMeirelles2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Foto_oficial_de_Henrique_Meirelles%2C_secret%C3%A1rio_de_Fazenda%2C_Planejamento_e_Gest%C3%A3o_do_estado_de_S%C3%A3o_Paulo.jpg/500px-Foto_oficial_de_Henrique_Meirelles%2C_secret%C3%A1rio_de_Fazenda%2C_Planejamento_e_Gest%C3%A3o_do_estado_de_S%C3%A3o_Paulo.jpg",
  germanoRigotto2018:
    "https://upload.wikimedia.org/wikipedia/commons/0/02/Germano_Rigotto_em_2015_%28cropped%29.jpg",
  marinaSilva2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Marina_Silva_na_Rede-DF_2018_%28cropped%29.jpg/500px-Marina_Silva_na_Rede-DF_2018_%28cropped%29.jpg",
  eduardoJorge2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Eduardo_Jorge_em_22_de_agosto_de_2018_%28cropped%29.jpg/500px-Eduardo_Jorge_em_22_de_agosto_de_2018_%28cropped%29.jpg",
  alvaroDias2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Senadores_da_56%C2%AA_Legislatura_%2846341288774%29.jpg/500px-Senadores_da_56%C2%AA_Legislatura_%2846341288774%29.jpg",
  pauloRabello2018:
    "https://upload.wikimedia.org/wikipedia/commons/4/40/Paulo_Rabello_de_Castro.png",
  guilhermeBoulos2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Guilherme_Boulos_em_S%C3%A3o_Paulo_%28cropped%29.jpg/500px-Guilherme_Boulos_em_S%C3%A3o_Paulo_%28cropped%29.jpg",
  soniaGuajajara2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/11.01.2023_-_Cerim%C3%B4nias_de_assun%C3%A7%C3%A3o_nos_cargos_das_ministras_da_Igualdade_Racial%2C_Anielle_Franco%2C_e_dos_Povos_Ind%C3%ADgenas%2C_S%C3%B4nia_Guajajara_%2852650320567%29_%28cropped%29.jpg/500px-thumbnail.jpg",
  veraLucia2018:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Vera_L%C3%BAcia_no_Dia_Internacional_da_Mulher_Trabalhadora_2018_-_PSTU_%28cropped_3x4%29.jpg/500px-Vera_L%C3%BAcia_no_Dia_Internacional_da_Mulher_Trabalhadora_2018_-_PSTU_%28cropped_3x4%29.jpg",
  eymael2018:
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/Sess%C3%A3o_Ordin%C3%A1ria_-_Jos%C3%A9_Maria_Eymael_-_18.06.2018_%2828015948837%29_%28cropped%29.jpg",
  joaoGoulartFilho2018:
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/2018_JOAO_GOULART_FILHO_CANDIDATO_PRESIDENTE_TSE_%28280000624082%29.jpg",
  leoAlves2018:
    "https://upload.wikimedia.org/wikipedia/commons/b/be/2018_LEO_DA_SILVA_ALVES_CANDIDATO_VICE-PRESIDENTE_TSE_%28280000624083%29.jpg",

  // === 2022 (100% fotos eleitorais oficiais TSE 2022) ===
  lula2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/3/36/2022_LULA_CANDIDATO_PRESIDENTE_TSE_%28280001607829%29.jpg",
  geraldoAlckmin2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/2/21/2022_GERALDO_ALCKMIN_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001607830%29.jpg",
  jairBolsonaro2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/1/1c/2022_JAIR_BOLSONARO_CANDIDATO_PRESIDENTE_TSE_%28280001618036%29.jpg",
  bragaNetto2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/a/a5/2022_BRAGA_NETTO_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001618037%29.jpg",
  simoneTebet2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/2/27/2022_SIMONE_TEBET_CANDIDATO_PRESIDENTE_TSE_%28280001607833%29.jpg",
  maraGabrilli2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/7/78/2022_MARA_GABRILLI_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001607834%29.jpg",
  ciroGomes2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/d/df/2022_CIRO_GOMES_CANDIDATO_PRESIDENTE_TSE_%28280001612393%29.jpg",
  anaPaulaMatos2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/1/1c/2022_ANA_PAULA_MATOS_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001612392%29.jpg",
  sorayaThronicke2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/2022_SORAYA_THRONICKE_CANDIDATO_PRESIDENTE_TSE_%28280001644128%29.jpg",
  marcosCintra2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/8/88/2022_MARCOS_CINTRA_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001644129%29.jpg",
  felipeDavila2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/6/60/2022_FELIPE_D%27AVILA_CANDIDATO_PRESIDENTE_TSE_%28280001603612%29.jpg",
  tiagoMitraud2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/2/2e/2022_TIAGO_MITRAUD_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001603611%29.jpg",
  padreKelmon2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/3/37/2022_PADRE_KELMON_CANDIDATO_PRESIDENTE_TSE_%28280001734029%29.jpg",
  pastorGamonal2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/2022_PASTOR_GAMONAL_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001735149%29.jpg",
  leoPericles2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/5/53/2022_LEO_PERICLES_CANDIDATO_PRESIDENTE_TSE_%28280001602702%29.jpg",
  samaraMartins2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/0/08/2022_SAMARA_MARTINS_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001602703%29.jpg",
  sofiaManzano2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/8/85/2022_SOFIA_MANZANO_CANDIDATO_PRESIDENTE_TSE_%28280001600167%29.jpg",
  antonioAlves2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/d/d9/2022_ANTONIO_ALVES_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001600166%29.jpg",
  veraLucia2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/8/85/2022_VERA_CANDIDATO_PRESIDENTE_TSE_%28280001607831%29.jpg",
  raquelTremembe2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/3/3d/2022_RAQUEL_TREMEMBE_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001607832%29.jpg",
  constituinteEymael2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/9/9e/2022_CONSTITUINTE_EYMAEL_CANDIDATO_PRESIDENTE_TSE_%28280001677435%29.jpg",
  professorBravo2022Tse:
    "https://upload.wikimedia.org/wikipedia/commons/4/45/2022_PROFESSOR_BRAVO_CANDIDATO_VICE-PRESIDENTE_TSE_%28280001677436%29.jpg",

  // === 2026 (oficiais TSE 2026 / retratos oficiais 2026) ===
  lula:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Foto_oficial_de_Luiz_In%C3%A1cio_Lula_da_Silva_%28ombros%29_denoise.jpg/500px-Foto_oficial_de_Luiz_In%C3%A1cio_Lula_da_Silva_%28ombros%29_denoise.jpg",
  geraldoAlckmin:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/08.08.2026_-_FOTOS_OFICIAIS_-_55450293534.jpg/500px-08.08.2026_-_FOTOS_OFICIAIS_-_55450293534.jpg",
  flavioBolsonaro:
    "https://upload.wikimedia.org/wikipedia/commons/0/00/2026_FLAVIO_BOLSONARO_CANDIDATO_PRESIDENTE_TSE_%28280002551544%29_%28cropped%29.jpg",
  alfredoGaspar2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/2026_ALFREDO_GASPAR_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002551543%29.jpg",
  augustoCury2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/d/de/2026_ESCRITOR_AUGUSTO_CURY_CANDIDATO_PRESIDENTE_TSE_%28280002551547%29_%28cropped%29.jpg",
  julioDelgado2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/4/4f/2026_J%C3%9ALIO_DELGADO_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002551546%29.jpg",
  renanSantos2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/2026_RENAN_SANTOS_CANDIDATO_PRESIDENTE_TSE_%28280002540694%29_%28cropped%29.jpg",
  renanSantos:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Renan_Santos.jpg/500px-Renan_Santos.jpg",
  coronelMedina2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/2026_CORONEL_MEDINA_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002540693%29.jpg",
  ronaldoCaiado:
    "https://upload.wikimedia.org/wikipedia/commons/7/78/2026_RONALDO_CAIADO_CANDIDATO_PRESIDENTE_TSE_%28280002551932%29_%28cropped%29.jpg",
  gilbertoKassab2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/4/42/2026_GILBERTO_KASSAB_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002551933%29.jpg",
  romeuZema:
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/2026_ZEMA_CANDIDATO_PRESIDENTE_TSE_%28280002539826%29_%28cropped%29.jpg",
  eduardoGirao2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/2026_EDUARDO_GIR%C3%83O_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002539825%29.jpg",
  samaraMartins2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/3/3b/2026_SAMARA_CANDIDATA_PRESIDENTE_TSE_%28280002538811%29.JPG",
  raquelBricio2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/6/60/2026_RAQUEL_BR%C3%8DCIO_CANDIDATA_VICE-PRESIDENTE_TSE_%28280002538812%29.jpg",
  hertzDias2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/4/47/2026_HERTZ_DIAS_CANDIDATO_PRESIDENTE_TSE_%28280002541457%29.jpg",
  clarianaBarao2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/1/13/2026_CLARIANA_BARAO_CANDIDATA_PRESIDENTE_TSE_%28280002552484%29.jpg",
  edmilsonCosta2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/6/64/2026_EDMILSON_COSTA_CANDIDATO_PRESIDENTE_TSE_%28280002551975%29.jpg",
  wilsonGrassi2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/c/cc/2026_VETERIN%C3%81RIO_WILSON_GRASSI_CANDIDATO_PRESIDENTE_TSE_%28280002548139%29.jpg",
  suedHaidar2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/6/65/2026_SU%C3%8AD_HAIDAR_CANDIDATA_VICE-PRESIDENTE_TSE_%28280002548140%29.jpg",
  ruiCostaPimenta2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/2026_RUI_COSTA_PIMENTA_CANDIDATO_PRESIDENTE_TSE_%28280002552487%29.jpg",
  antonioCarlos2026Tse:
    "https://upload.wikimedia.org/wikipedia/commons/a/ab/2026_ANT%C3%94NIO_CARLOS_CANDIDATO_VICE-PRESIDENTE_TSE_%28280002552486%29.jpg",

  // === Presets mais recentes (2026/2030) ===
  tarcisioDeFreitas:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Governador_do_Estado_de_S%C3%A3o_Paulo%2C_Tarc%C3%ADsio_de_Freitas_-_Foto_Oficial_%28cropped%29.jpg/500px-Governador_do_Estado_de_S%C3%A3o_Paulo%2C_Tarc%C3%ADsio_de_Freitas_-_Foto_Oficial_%28cropped%29.jpg",
  ratinhoJr:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Ratinho_J%C3%BAnior_as_governor_of_Paran%C3%A1%2C_January_2023_%28cropped%29.jpg/500px-Ratinho_J%C3%BAnior_as_governor_of_Paran%C3%A1%2C_January_2023_%28cropped%29.jpg",
  eduardoLeite:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/09.02.2026_%E2%80%93_Eduardo_Leite_in_February_2026_-_55087496770_%283x4%29.jpg/500px-09.02.2026_%E2%80%93_Eduardo_Leite_in_February_2026_-_55087496770_%283x4%29.jpg",
  kimKataguiri:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Kimkataguiriperfil.jpg/500px-Kimkataguiriperfil.jpg",
  guilhermeBoulos:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/29.10.2025_%E2%80%93_Cerim%C3%B4nia_de_posse_de_Guilherme_Boulos_no_cargo_de_Ministro_da_Secretaria-Geral_da_Presid%C3%AAncia_da_Rep%C3%BAblica_%2854889289345%29_%28cropped%29.jpg/500px-29.10.2025_%E2%80%93_Cerim%C3%B4nia_de_posse_de_Guilherme_Boulos_no_cargo_de_Ministro_da_Secretaria-Geral_da_Presid%C3%AAncia_da_Rep%C3%BAblica_%2854889289345%29_%28cropped%29.jpg",
  simoneTebet:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/2024-08-28_Audi%C3%AAncia_entre_as_Ministras_Simone_Tebet_e_Luciana_Santos%2C_10_%28cropped%29.jpg/500px-2024-08-28_Audi%C3%AAncia_entre_as_Ministras_Simone_Tebet_e_Luciana_Santos%2C_10_%28cropped%29.jpg",
  ciroGomes:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/CTFC_-_Comiss%C3%A3o_de_Transpar%C3%AAncia%2C_Governan%C3%A7a%2C_Fiscaliza%C3%A7%C3%A3o_e_Controle_e_Defesa_do_Consumidor_%28cropped%29_%28cropped2%29.jpg/500px-CTFC_-_Comiss%C3%A3o_de_Transpar%C3%AAncia%2C_Governan%C3%A7a%2C_Fiscaliza%C3%A7%C3%A3o_e_Controle_e_Defesa_do_Consumidor_%28cropped%29_%28cropped2%29.jpg",
  marinaSilva:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Marina_Silva_crop.jpg/500px-Marina_Silva_crop.jpg",
  jairBolsonaro:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Jair_Bolsonaro_2019_Portrait_%283x4_cropped_center%29.jpg/500px-Jair_Bolsonaro_2019_Portrait_%283x4_cropped_center%29.jpg",
  fernandoHaddad:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Fernando_Haddad_posse_min._da_Fazenda.jpg/500px-Fernando_Haddad_posse_min._da_Fazenda.jpg",
  sorayaThronicke:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Foto_oficial_de_Soraya_Thronicke_%28recorte%29.jpg/500px-Foto_oficial_de_Soraya_Thronicke_%28recorte%29.jpg",
  felipeDavila:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Luiz-felipe-davila_retrato.jpg/500px-Luiz-felipe-davila_retrato.jpg",
  samaraMartins:
    "https://upload.wikimedia.org/wikipedia/commons/e/e0/Samara_Paran%C3%A1_%28cropped%29.png",
} as const;

export const PARTY_LOGOS = {
  pt: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/PT_%28Brazil%29_logo.svg/500px-PT_%28Brazil%29_logo.svg.png",
  psl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Partido_Social_Liberal_logo.svg/500px-Partido_Social_Liberal_logo.svg.png",
  pl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Partido_Liberal_%28Brazil%29_logo.svg/500px-Partido_Liberal_%28Brazil%29_logo.svg.png",
  mdb: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Movimento_Democr%C3%A1tico_Brasileiro_%282017%29.svg/500px-Movimento_Democr%C3%A1tico_Brasileiro_%282017%29.svg.png",
  pdt: "https://upload.wikimedia.org/wikipedia/pt/thumb/9/91/LOGO_PDT_NACIONAL_2026.svg/500px-LOGO_PDT_NACIONAL_2026.svg.png",
  uniao: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Uni%C3%A3o_Brasil_logo.svg/500px-Uni%C3%A3o_Brasil_logo.svg.png",
  novo: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Partido_Novo_logo_%282023%29.svg/500px-Partido_Novo_logo_%282023%29.svg.png",
  ptb: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Partido_Trabalhista_Brasileiro_logo_%282019%E2%80%932023%29.png/500px-Partido_Trabalhista_Brasileiro_logo_%282019%E2%80%932023%29.png",
  pcb: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/PCB_logo.svg/500px-PCB_logo.svg.png",
  psdb: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Logomarca_do_Partido_da_Social_Democracia_Brasileira.png/500px-Logomarca_do_Partido_da_Social_Democracia_Brasileira.png",
  psb: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Partido_Socialista_Brasileiro_logo.png/500px-Partido_Socialista_Brasileiro_logo.png",
  republicanos: "https://upload.wikimedia.org/wikipedia/pt/thumb/0/0d/Republicanos_logo.png/500px-Republicanos_logo.png",
  up: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Unidade_Popular_Logo.svg/500px-Unidade_Popular_Logo.svg.png",
  pstu: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_PSTU.png/500px-Logo_PSTU.png",
  rede: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Rede_Sustentabilidade_logo_%28cropped%29.svg/500px-Rede_Sustentabilidade_logo_%28cropped%29.svg.png",
  pode: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Podemos_%28Brasil%29_logo.svg/500px-Podemos_%28Brasil%29_logo.svg.png",
  dc: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Logomarca_Democracia_Crist%C3%A3.png/500px-Logomarca_Democracia_Crist%C3%A3.png",
  psol: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Logomarca_PSOL.png/500px-Logomarca_PSOL.png",
  patri: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Logomarca_do_Partido_Patriota.png/500px-Logomarca_do_Partido_Patriota.png",
  ppl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Logomarca_do_Partido_P%C3%A1tria_Livre%2C_do_Brasil.png/500px-Logomarca_do_Partido_P%C3%A1tria_Livre%2C_do_Brasil.png",
  missao: "https://upload.wikimedia.org/wikipedia/pt/thumb/4/47/MISS%C3%83O_logo.png/500px-MISS%C3%83O_logo.png",
  psd: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/PSD_Brazil_logo.svg/500px-PSD_Brazil_logo.svg.png",
  avante: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Bandeira-partido-avante.png/500px-Bandeira-partido-avante.png",
  pco: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Logo_PCO_Institucional.svg/500px-Logo_PCO_Institucional.svg.png",
} as const;

/**
 * Presets de simulação para 2030 (nomes plausíveis — NÃO são candidaturas oficiais)
 * seguidos de referências históricas recentes.
 */
export const PRESET_CANDIDATES: PresetCandidate[] = [
  // === Presets de simulação 2030 ===
  {
    name: "Tarcísio de Freitas",
    vice: "Vice a definir",
    party: "Republicanos",
    number: "10",
    color: "#2563eb",
    photo: CANDIDATE_IMAGES.tarcisioDeFreitas,
    partyLogo: PARTY_LOGOS.republicanos,
    ideology: "Direita / centro-direita",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Flávio Bolsonaro",
    vice: "Vice a definir",
    party: "PL",
    number: "22",
    color: "#1d4ed8",
    photo: CANDIDATE_IMAGES.flavioBolsonaro,
    partyLogo: PARTY_LOGOS.pl,
    ideology: "Direita conservadora",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Lula",
    vice: "Vice a definir",
    party: "PT",
    number: "13",
    color: "#dc2626",
    photo: CANDIDATE_IMAGES.lula,
    vicePhoto: CANDIDATE_IMAGES.geraldoAlckmin,
    partyLogo: PARTY_LOGOS.pt,
    ideology: "Centro-esquerda / esquerda",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Ratinho Jr.",
    vice: "Vice a definir",
    party: "PSD",
    number: "55",
    color: "#0284c7",
    photo: CANDIDATE_IMAGES.ratinhoJr,
    partyLogo: PARTY_LOGOS.psd,
    ideology: "Centro-direita",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Eduardo Leite",
    vice: "Vice a definir",
    party: "PSD",
    number: "55",
    color: "#0ea5e9",
    photo: CANDIDATE_IMAGES.eduardoLeite,
    partyLogo: PARTY_LOGOS.psd,
    ideology: "Centro / centro-direita",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Ronaldo Caiado",
    vice: "Vice a definir",
    party: "PSD",
    number: "55",
    color: "#ea580c",
    photo: CANDIDATE_IMAGES.ronaldoCaiado,
    partyLogo: PARTY_LOGOS.psd,
    ideology: "Centro-direita / direita",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Romeu Zema",
    vice: "Vice a definir",
    party: "NOVO",
    number: "30",
    color: "#f59e0b",
    photo: CANDIDATE_IMAGES.romeuZema,
    partyLogo: PARTY_LOGOS.novo,
    ideology: "Direita liberal",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Renan Santos",
    vice: "Vice a definir",
    party: "MISSÃO",
    number: "14",
    color: "#eab308",
    photo: CANDIDATE_IMAGES.renanSantos,
    partyLogo: PARTY_LOGOS.missao,
    ideology: "Direita liberal",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Kim Kataguiri",
    vice: "Vice a definir",
    party: "MISSÃO",
    number: "14",
    color: "#ca8a04",
    photo: CANDIDATE_IMAGES.kimKataguiri,
    partyLogo: PARTY_LOGOS.missao,
    ideology: "Direita liberal",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Guilherme Boulos",
    vice: "Vice a definir",
    party: "PT",
    number: "13",
    color: "#b91c1c",
    photo: CANDIDATE_IMAGES.guilhermeBoulos,
    partyLogo: PARTY_LOGOS.pt,
    ideology: "Esquerda",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Simone Tebet",
    vice: "Vice a definir",
    party: "PSB",
    number: "40",
    color: "#16a34a",
    photo: CANDIDATE_IMAGES.simoneTebet,
    partyLogo: PARTY_LOGOS.psb,
    ideology: "Centro / centro-esquerda",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Ciro Gomes",
    vice: "Vice a definir",
    party: "PSDB",
    number: "45",
    color: "#f97316",
    photo: CANDIDATE_IMAGES.ciroGomes,
    partyLogo: PARTY_LOGOS.psdb,
    ideology: "Centro / trabalhismo",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },
  {
    name: "Marina Silva",
    vice: "Vice a definir",
    party: "REDE",
    number: "18",
    color: "#0f766e",
    photo: CANDIDATE_IMAGES.marinaSilva,
    partyLogo: PARTY_LOGOS.rede,
    ideology: "Centro-esquerda / ambientalista",
    coalition: "Simulação 2030 · A definir",
    presetGroup: "simulacao_2030",
    presetNote: "Preset de simulação 2030 (não é candidatura confirmada)",
  },

  // === Presets históricos / ciclos recentes ===
  {
    name: "Fernando Haddad",
    vice: "Vice a definir",
    party: "PT",
    number: "13",
    color: "#ef4444",
    photo: CANDIDATE_IMAGES.fernandoHaddad,
    partyLogo: PARTY_LOGOS.pt,
    ideology: "Centro-esquerda / esquerda",
    coalition: "Referência histórica",
    presetGroup: "historico",
  },
  {
    name: "Jair Bolsonaro",
    vice: "Braga Netto",
    party: "PL",
    number: "22",
    color: "#1e3a8a",
    photo: CANDIDATE_IMAGES.jairBolsonaro2022Tse,
    vicePhoto: CANDIDATE_IMAGES.bragaNetto2022Tse,
    partyLogo: PARTY_LOGOS.pl,
    ideology: "Direita conservadora",
    coalition: "Pelo Bem do Brasil (2022)",
    presetGroup: "historico",
  },
  {
    name: "Augusto Cury",
    vice: "Júlio Delgado",
    party: "AVANTE",
    number: "70",
    color: "#d97706",
    photo: CANDIDATE_IMAGES.augustoCury2026Tse,
    vicePhoto: CANDIDATE_IMAGES.julioDelgado2026Tse,
    partyLogo: PARTY_LOGOS.avante,
    ideology: "Centro",
    coalition: "Brasil dos Nossos Sonhos (2026)",
    presetGroup: "historico",
  },
  {
    name: "Soraya Thronicke",
    vice: "Marcos Cintra",
    party: "União Brasil",
    number: "44",
    color: "#0891b2",
    photo: CANDIDATE_IMAGES.sorayaThronicke,
    vicePhoto: CANDIDATE_IMAGES.marcosCintra2022Tse,
    partyLogo: PARTY_LOGOS.uniao,
    ideology: "Centro-direita",
    coalition: "Referência 2022",
    presetGroup: "historico",
  },
  {
    name: "Felipe d'Avila",
    vice: "Tiago Mitraud",
    party: "NOVO",
    number: "30",
    color: "#fb923c",
    photo: CANDIDATE_IMAGES.felipeDavila,
    vicePhoto: CANDIDATE_IMAGES.tiagoMitraud2022Tse,
    partyLogo: PARTY_LOGOS.novo,
    ideology: "Direita liberal",
    coalition: "Referência 2022",
    presetGroup: "historico",
  },
  {
    name: "Samara Martins",
    vice: "Raquel Brício",
    party: "UP",
    number: "80",
    color: "#334155",
    photo: CANDIDATE_IMAGES.samaraMartins,
    vicePhoto: CANDIDATE_IMAGES.raquelBricio2026Tse,
    partyLogo: PARTY_LOGOS.up,
    ideology: "Esquerda socialista",
    coalition: "Partido isolado (2026)",
    presetGroup: "historico",
  },
];

// Regras de conformidade da LGPD (Lei 13.709/2018) aplicadas a uma operação de tratamento.
// Puras: sem tela e sem armazenamento. Testadas em tests/.

export const BASES_COMUNS = [
  { id: "consentimento", nome: "Consentimento", art: "art. 7º, I" },
  { id: "obrigacao-legal", nome: "Cumprimento de obrigação legal ou regulatória", art: "art. 7º, II" },
  { id: "politicas-publicas", nome: "Execução de políticas públicas", art: "art. 7º, III" },
  { id: "pesquisa", nome: "Estudos por órgão de pesquisa", art: "art. 7º, IV" },
  { id: "contrato", nome: "Execução de contrato ou procedimentos preliminares", art: "art. 7º, V" },
  { id: "exercicio-direitos", nome: "Exercício regular de direitos em processo", art: "art. 7º, VI" },
  { id: "protecao-vida", nome: "Proteção da vida ou da incolumidade física", art: "art. 7º, VII" },
  { id: "tutela-saude", nome: "Tutela da saúde", art: "art. 7º, VIII" },
  { id: "legitimo-interesse", nome: "Legítimo interesse", art: "art. 7º, IX" },
  { id: "credito", nome: "Proteção do crédito", art: "art. 7º, X" },
];

export const BASES_SENSIVEIS = [
  { id: "s-consentimento", nome: "Consentimento específico e destacado", art: "art. 11, I" },
  { id: "s-obrigacao-legal", nome: "Cumprimento de obrigação legal ou regulatória", art: "art. 11, II, a" },
  { id: "s-politicas-publicas", nome: "Execução de políticas públicas", art: "art. 11, II, b" },
  { id: "s-pesquisa", nome: "Estudos por órgão de pesquisa", art: "art. 11, II, c" },
  { id: "s-exercicio-direitos", nome: "Exercício regular de direitos, inclusive em contrato", art: "art. 11, II, d" },
  { id: "s-protecao-vida", nome: "Proteção da vida ou da incolumidade física", art: "art. 11, II, e" },
  { id: "s-tutela-saude", nome: "Tutela da saúde", art: "art. 11, II, f" },
  { id: "s-fraude", nome: "Prevenção à fraude e segurança do titular em sistemas eletrônicos", art: "art. 11, II, g" },
];

export const CATEGORIAS_DADOS = [
  { id: "identificacao", nome: "Identificação (nome, CPF, RG)" },
  { id: "contato", nome: "Contato (e-mail, telefone, endereço)" },
  { id: "financeiro", nome: "Financeiros e de pagamento" },
  { id: "profissional", nome: "Profissionais e trabalhistas" },
  { id: "localizacao", nome: "Localização" },
  { id: "imagem", nome: "Imagem e vídeo" },
  { id: "navegacao", nome: "Navegação e cookies" },
  // sensíveis (art. 5º, II)
  { id: "saude", nome: "Saúde", sensivel: true },
  { id: "biometria", nome: "Biometria", sensivel: true },
  { id: "genetico", nome: "Genéticos", sensivel: true },
  { id: "origem", nome: "Origem racial ou étnica", sensivel: true },
  { id: "religiao", nome: "Convicção religiosa", sensivel: true },
  { id: "politica", nome: "Opinião política ou filiação sindical", sensivel: true },
  { id: "sexual", nome: "Vida sexual", sensivel: true },
];

export const TITULARES = [
  { id: "clientes", nome: "Clientes" },
  { id: "colaboradores", nome: "Colaboradores" },
  { id: "candidatos", nome: "Candidatos" },
  { id: "fornecedores", nome: "Representantes de fornecedores" },
  { id: "visitantes", nome: "Visitantes" },
  { id: "criancas", nome: "Crianças e adolescentes", vulneravel: true },
  { id: "idosos", nome: "Idosos", vulneravel: true },
];

const BASES = [...BASES_COMUNS, ...BASES_SENSIVEIS];
export const base = (id) => BASES.find((b) => b.id === id);
const cat = (id) => CATEGORIAS_DADOS.find((c) => c.id === id);
const tit = (id) => TITULARES.find((t) => t.id === id);

export function temSensivel(op) {
  return (op.dados || []).some((d) => cat(d)?.sensivel);
}

/**
 * Confere uma operação de tratamento e devolve os achados.
 * nivel: "erro" (base legal incompatível), "atencao" (falta algo que a lei pede), "info" (boa prática).
 */
export function confere(op) {
  const achados = [];
  const add = (nivel, texto, ref) => achados.push({ nivel, texto, ref });
  const sensivel = temSensivel(op);
  const b = base(op.base);
  const titulares = op.titulares || [];

  if (!op.finalidade?.trim()) add("erro", "Descreva a finalidade: o tratamento precisa de propósito legítimo, específico e explícito.", "art. 6º, I");
  if (!b) add("erro", "Escolha a base legal do tratamento.", "art. 7º");

  if (b && sensivel && !b.id.startsWith("s-")) {
    const dica = { contrato: "exercício regular de direitos, inclusive em contrato (art. 11, II, d)", consentimento: "consentimento específico e destacado (art. 11, I)" }[b.id];
    add("erro", `Há dado sensível: a base deve vir do art. 11. "${b.nome}" (${b.art}) não serve aqui.${dica ? ` Avalie ${dica}.` : ""}`, "art. 11");
  }
  if (b && !sensivel && b.id.startsWith("s-")) {
    add("atencao", "A base escolhida é do art. 11, mas nenhum dado sensível foi marcado. Confira as categorias de dados ou use a base equivalente do art. 7º.", "arts. 7º e 11");
  }

  if (titulares.includes("criancas")) {
    add("atencao", "Dados de crianças e adolescentes: o tratamento deve atender ao melhor interesse deles. Pode usar as bases dos arts. 7º e 11, desde que prevaleça esse interesse.", "art. 14 · Enunciado CD/ANPD nº 1/2023");
  }

  if (b?.id === "legitimo-interesse") {
    add("atencao", "Registre o teste de balanceamento: interesse legítimo, necessidade e expectativa do titular. Use só os dados estritamente necessários.", "art. 10");
  }
  if (b && /consentimento/.test(b.id)) {
    if (!op.comoRevogar?.trim()) add("atencao", "Informe como o titular revoga o consentimento, de forma gratuita e facilitada.", "art. 8º, § 5º");
  }
  if (!op.retencao?.trim()) {
    add("atencao", "Defina por quanto tempo os dados ficam guardados e o que acontece depois (eliminação ou anonimização).", "arts. 15 e 16");
  }
  if (op.compartilhamento?.trim() && !op.base) {
    add("erro", "Há compartilhamento sem base legal definida.", "art. 7º");
  }
  if (op.internacional) {
    add("atencao", "Transferência internacional: indique o mecanismo que a autoriza (por exemplo, cláusulas-padrão contratuais).", "art. 33 · Res. CD/ANPD nº 19/2024");
  }
  if (op.automatizada) {
    add("atencao", "Decisão automatizada: o titular pode pedir a revisão e tem direito a informações claras sobre os critérios usados.", "art. 20");
  }
  if (!(op.seguranca || []).length) {
    add("atencao", "Registre as medidas de segurança adotadas.", "art. 46");
  }

  const risco = avaliaRisco(op);
  if (risco.alto) {
    add("atencao", `Alto risco: ${risco.motivo}. Recomenda-se o relatório de impacto (RIPD).`, "art. 38 · Res. CD/ANPD nº 2/2022, art. 4º");
  }
  return achados;
}

/**
 * Alto risco pela Resolução CD/ANPD nº 2/2022, art. 4º:
 * pelo menos um critério geral E pelo menos um critério específico.
 */
export function avaliaRisco(op) {
  const titulares = op.titulares || [];
  const gerais = [];
  if (op.larga_escala) gerais.push("larga escala");
  if (op.afeta_direitos) gerais.push("pode afetar significativamente interesses e direitos");
  const especificos = [];
  if (op.tecnologia_emergente) especificos.push("tecnologia emergente ou inovadora");
  if (op.vigilancia) especificos.push("vigilância ou controle de zonas acessíveis ao público");
  if (op.automatizada) especificos.push("decisão automatizada");
  if (temSensivel(op)) especificos.push("dados sensíveis");
  if (titulares.some((t) => tit(t)?.vulneravel)) especificos.push("dados de crianças, adolescentes ou idosos");
  const alto = gerais.length > 0 && especificos.length > 0;
  return { alto, gerais, especificos, motivo: alto ? `${gerais.join(" e ")} + ${especificos.join(", ")}` : "" };
}

/** Situação geral do inventário. */
export function painel(ops) {
  const todos = ops.map((op) => ({ op, achados: confere(op) }));
  return {
    operacoes: ops.length,
    comErro: todos.filter((x) => x.achados.some((a) => a.nivel === "erro")).length,
    altoRisco: ops.filter((op) => avaliaRisco(op).alto).length,
    sensiveis: ops.filter(temSensivel).length,
    pendencias: todos.reduce((s, x) => s + x.achados.filter((a) => a.nivel !== "info").length, 0),
  };
}

/** CSV do registro das operações de tratamento (art. 37). */
export function paraCsv(ops) {
  const cab = ["operacao", "finalidade", "base_legal", "artigo", "titulares", "dados", "sensivel", "compartilhamento", "internacional", "retencao", "seguranca", "alto_risco", "pendencias"];
  const linhas = ops.map((op) => [
    op.nome, op.finalidade, base(op.base)?.nome || "", base(op.base)?.art || "",
    (op.titulares || []).map((t) => tit(t)?.nome || t).join(", "),
    (op.dados || []).map((d) => cat(d)?.nome || d).join(", "),
    temSensivel(op) ? "sim" : "não", op.compartilhamento || "", op.internacional ? "sim" : "não",
    op.retencao || "", (op.seguranca || []).join(", "), avaliaRisco(op).alto ? "sim" : "não",
    confere(op).map((a) => `[${a.nivel}] ${a.texto}`).join(" | "),
  ]);
  return [cab, ...linhas].map((l) => l.map(celula).join(";")).join("\n");
}

function celula(v) {
  const s = String(v ?? "");
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

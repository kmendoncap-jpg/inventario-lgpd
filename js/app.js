import { BASES_COMUNS, BASES_SENSIVEIS, CATEGORIAS_DADOS, TITULARES, base, confere, avaliaRisco, painel, paraCsv, temSensivel } from "./regras.js";
import { EXEMPLO } from "./exemplo.js";
import { GUIA } from "./guia.js";

const CHAVE = "inventario-lgpd.v1";
const SEGURANCA = ["Controle de acesso", "Senhas fortes e 2 fatores", "Criptografia", "Backup", "Registro de acessos (logs)", "Treinamento da equipe", "Contrato com operador"];
const PASSOS = ["Finalidade", "Titulares e dados", "Base legal", "Guarda e segurança", "Riscos"];
const ALTURA_LINHA = 58;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

let ops = carrega();
let pagina = 1, porPagina = 8, filtro = "todas", busca = "";
let atual = -1, passo = 0;

function carrega() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; }
}
const salva = () => localStorage.setItem(CHAVE, JSON.stringify(ops));

function situacao(o) {
  const a = confere(o);
  return a.some((x) => x.nivel === "erro") ? "erro" : a.length ? "atencao" : "ok";
}
const rotulo = (o) => {
  const s = situacao(o), n = confere(o).length;
  return { erro: "erro", atencao: `${n} pendência${n > 1 ? "s" : ""}`, ok: "completa" }[s];
};
// Em qual etapa do formulário cada achado se resolve.
function passoDo(ref) {
  if (/6º/.test(ref)) return 0;
  if (/15 e 16|46/.test(ref)) return 3;
  if (/33|20|38/.test(ref)) return 4;
  return 2;
}
const nomes = (lista, ids) => (ids || []).map((id) => lista.find((x) => x.id === id)?.nome || id);

// ---------- formulário (montado uma vez) ----------
const chips = (grupo, itens) => {
  $(`[data-grupo=${grupo}]`).innerHTML = itens.map((i) =>
    `<label class="chip${i.sensivel || i.vulneravel ? " sens" : ""}"><input type="checkbox" value="${esc(i.id)}"><span>${esc(i.nome)}</span></label>`).join("");
};
chips("titulares", TITULARES);
chips("dados", CATEGORIAS_DADOS);
chips("seguranca", SEGURANCA.map((s) => ({ id: s, nome: s })));
const opcao = (b) => `<option value="${b.id}">${esc(b.nome)} (${b.art})</option>`;
$("[name=base]").innerHTML = `<option value="">Escolha…</option>` +
  `<optgroup label="Art. 7º · dados pessoais">${BASES_COMUNS.map(opcao).join("")}</optgroup>` +
  `<optgroup label="Art. 11 · dados sensíveis">${BASES_SENSIVEIS.map(opcao).join("")}</optgroup>`;

// ---------- tabela paginada ----------
function visiveis() {
  const q = norm(busca);
  return ops.map((o, i) => ({ o, i })).filter(({ o }) => {
    if (q && !norm(`${o.nome} ${o.finalidade}`).includes(q)) return false;
    if (filtro === "risco") return avaliaRisco(o).alto;
    return filtro === "todas" || situacao(o) === filtro;
  });
}

function calculaPorPagina() {
  if (matchMedia("(max-width: 760px)").matches) return 8;
  const wrap = $("#tabela-wrap");
  const cab = $(".tabela thead").offsetHeight || 40;
  return Math.max(3, Math.floor((wrap.clientHeight - cab - 2) / ALTURA_LINHA));
}

function desenhaPainel() {
  const p = painel(ops);
  $("#painel").innerHTML = [
    [p.operacoes, "operações"], [p.comErro, "com erro", p.comErro && "erro"],
    [p.pendencias, "pendências", p.pendencias && "atencao"], [p.altoRisco, "alto risco", p.altoRisco && "atencao"],
  ].map(([n, t, c]) => `<div class="num ${c || ""}"><b>${n}</b><span>${t}</span></div>`).join("");
}

function desenhaTabela() {
  porPagina = calculaPorPagina();
  const lista = visiveis();
  const total = Math.max(1, Math.ceil(lista.length / porPagina));
  pagina = Math.min(Math.max(1, pagina), total);
  const ini = (pagina - 1) * porPagina;
  const fatia = lista.slice(ini, ini + porPagina);

  $("#linhas").innerHTML = fatia.map(({ o, i }) => {
    const s = situacao(o), r = avaliaRisco(o).alto;
    const tit = nomes(TITULARES, o.titulares);
    return `<tr data-i="${i}" tabindex="0" class="${i === atual ? "sel" : ""}">
      <td><b>${esc(o.nome || "Sem nome")}</b><small>${esc(o.finalidade || "sem finalidade")}</small></td>
      <td>${base(o.base) ? `<span class="art">${esc(base(o.base).art)}</span><small>${esc(base(o.base).nome)}</small>` : `<span class="falta">sem base</span>`}</td>
      <td class="c-tit"><small class="lin">${esc(tit.slice(0, 2).join(", ") || "—")}${tit.length > 2 ? ` +${tit.length - 2}` : ""}</small></td>
      <td class="c-dad">${temSensivel(o) ? `<span class="mini sens">sensível</span>` : ""}${r ? `<span class="mini risco">alto risco</span>` : ""}${!temSensivel(o) && !r ? `<small class="lin">${(o.dados || []).length} categoria(s)</small>` : ""}</td>
      <td><span class="tag ${s}">${rotulo(o)}</span></td></tr>`;
  }).join("");

  const vazio = $("#vazio");
  vazio.hidden = lista.length > 0;
  vazio.innerHTML = ops.length
    ? "Nenhuma operação com esse filtro."
    : `Nenhuma operação ainda.<br><button class="bt bt-cheio" data-acao="nova">+ Nova operação</button> <button class="bt" data-acao="exemplo">Carregar exemplo</button>`;

  $("#contagem").textContent = lista.length ? `${ini + 1}–${ini + fatia.length} de ${lista.length}` : "";
  const nums = Array.from({ length: total }, (_, k) => k + 1);
  $("#pags").innerHTML = total > 1
    ? `<button data-p="${pagina - 1}" ${pagina === 1 ? "disabled" : ""} aria-label="Página anterior">‹</button>` +
      nums.map((n) => `<button data-p="${n}" class="${n === pagina ? "on" : ""}">${n}</button>`).join("") +
      `<button data-p="${pagina + 1}" ${pagina === total ? "disabled" : ""} aria-label="Próxima página">›</button>`
    : "";
}

function desenha() { desenhaPainel(); desenhaTabela(); if (atual >= 0) desenhaGaveta(); }

// ---------- gaveta de edição em etapas ----------
function abre(i, etapa = 0) {
  atual = i;
  $("#gaveta").hidden = false;
  $("#veu").hidden = false;
  preencheForm();
  vaiPara(etapa);
  desenhaTabela();
}
function fecha() {
  atual = -1;
  $("#gaveta").hidden = true;
  $("#veu").hidden = true;
  $("#bt-excluir").textContent = "Excluir";
  desenhaTabela();
}
function vaiPara(p) {
  passo = Math.min(Math.max(0, p), PASSOS.length - 1);
  $$(".passo").forEach((s) => (s.hidden = +s.dataset.p !== passo));
  desenhaGaveta();
}

function desenhaGaveta() {
  const o = ops[atual];
  const a = confere(o);
  const s = situacao(o);
  $("#g-titulo").textContent = o.nome || "Sem nome";
  $("#g-tag").className = `tag ${s}`;
  $("#g-tag").textContent = rotulo(o);
  const porPasso = PASSOS.map((_, k) => a.filter((x) => passoDo(x.ref) === k).length);
  $("#passos").innerHTML = PASSOS.map((n, k) =>
    `<button data-passo="${k}" class="${k === passo ? "on" : ""}"><span class="n">${k + 1}</span>${n}${porPasso[k] ? `<span class="cont">${porPasso[k]}</span>` : ""}</button>`).join("");

  $("#campo-revogar").hidden = !/consentimento/.test(o.base || "");
  $("#dica-base").textContent = temSensivel(o)
    ? "Esta operação tem dado sensível: escolha uma base do grupo Art. 11."
    : "Sem dado sensível marcado: use uma base do grupo Art. 7º.";

  $("#explica-base").innerHTML = o.base ? cartaoBase(o.base, true) : `<p class="vazio-base">Escolha uma base para ver o que ela significa, quando se aplica e os cuidados.</p>`;

  const ordem = (x) => (passoDo(x.ref) === passo ? 0 : 1);
  $("#achados").innerHTML = a.length
    ? [...a].sort((x, y) => ordem(x) - ordem(y)).map((x) => {
        const p = passoDo(x.ref);
        return `<li class="${x.nivel}${p === passo ? "" : " fora"}"><span class="nv">${x.nivel === "erro" ? "Erro" : "Atenção"}${p === passo ? "" : ` · etapa ${p + 1}`}</span>
          <p>${esc(x.texto)}</p><code>${esc(x.ref)}</code>${p === passo ? "" : `<button class="ir" data-passo="${p}">Ir para ${esc(PASSOS[p])} ›</button>`}</li>`;
      }).join("")
    : `<li class="ok"><span class="nv">Completa</span><p>Nenhuma pendência nesta operação.</p></li>`;

  $("#bt-ant").disabled = passo === 0;
  $("#bt-prox").textContent = passo === PASSOS.length - 1 ? "Concluir" : "Próximo ›";
}

function preencheForm() {
  const o = ops[atual];
  for (const el of $("#form").elements) {
    if (!el.name) continue;
    if (el.type === "checkbox") el.checked = !!o[el.name]; else el.value = o[el.name] || "";
  }
  for (const g of ["titulares", "dados", "seguranca"]) {
    $$(`[data-grupo=${g}] input`).forEach((c) => (c.checked = (o[g] || []).includes(c.value)));
  }
}

// ---------- guia das bases legais ----------
function cartaoBase(id, compacto = false) {
  const b = base(id), g = GUIA[id];
  if (!b || !g) return "";
  const max = compacto ? 3 : 99;
  const lista = (itens) => `<ul>${itens.slice(0, max).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${itens.length > max ? `<button type="button" class="link mais" data-guia="${id}">+ ${itens.length - max} no guia</button>` : ""}`;
  return `${compacto ? "" : `<span class="art">${esc(b.art)}</span><h3>${esc(b.nome)}</h3>`}
    <p class="resumo">${esc(g.resumo)}</p>
    <div class="cols"><div><h4>Quando se aplica</h4>${lista(g.aplica)}</div><div><h4>Cuidados</h4>${lista(g.cuidados)}</div></div>`;
}
let guiaSel = "consentimento";
function abreGuia(id) {
  guiaSel = id || ops[atual]?.base || guiaSel;
  $("#guia").hidden = false;
  $("#veu-guia").hidden = false;
  desenhaGuia();
}
function fechaGuia() { $("#guia").hidden = true; $("#veu-guia").hidden = true; }
function desenhaGuia() {
  const item = (b) => `<button title="${esc(b.nome)}" data-base="${b.id}" class="${b.id === guiaSel ? "on" : ""}"><span class="art">${esc(b.art.replace("art. ", ""))}</span><span class="nm">${esc(b.nome)}</span></button>`;
  $("#guia-lista").innerHTML =
    `<p class="rot">Art. 7º · dados pessoais</p>${BASES_COMUNS.map(item).join("")}` +
    `<p class="rot">Art. 11 · dados sensíveis</p>${BASES_SENSIVEIS.map(item).join("")}`;
  const usando = atual >= 0;
  const ehSens = guiaSel.startsWith("s-");
  $("#guia-det").innerHTML = cartaoBase(guiaSel) +
    `<p class="nota">${ehSens ? "Bases do art. 11 valem para dados sensíveis (saúde, biometria, origem racial, religião, opinião política, vida sexual, dados genéticos). O art. 11 não tem legítimo interesse nem proteção do crédito." : "Bases do art. 7º valem para dados pessoais comuns. Se a operação tiver dado sensível, a base precisa vir do art. 11."}</p>` +
    (usando ? `<button class="bt bt-cheio" id="bt-usar">Usar nesta operação</button>` : "");
}
$("#guia-lista").addEventListener("click", (e) => { const b = e.target.closest("[data-base]"); if (b) { guiaSel = b.dataset.base; desenhaGuia(); } });
$("#guia-det").addEventListener("click", (e) => {
  if (e.target.id !== "bt-usar") return;
  ops[atual].base = guiaSel;
  $("[name=base]").value = guiaSel;
  salva();
  fechaGuia();
  desenha();
});
$("#bt-guia").onclick = () => abreGuia();
$("#bt-comparar").onclick = () => abreGuia();
$("#explica-base").addEventListener("click", (e) => { const b = e.target.closest("[data-guia]"); if (b) abreGuia(b.dataset.guia); });
$("#bt-fechar-guia").onclick = fechaGuia;
$("#veu-guia").onclick = fechaGuia;

// ---------- eventos ----------
function aoEditar(e) {
  const o = ops[atual];
  const el = e.target;
  const grupo = el.closest("[data-grupo]")?.dataset.grupo;
  if (grupo) o[grupo] = $$(`[data-grupo=${grupo}] input:checked`).map((c) => c.value);
  else if (el.type === "checkbox") o[el.name] = el.checked;
  else if (el.name) o[el.name] = el.value;
  salva();
  desenha();
}
$("#form").addEventListener("input", aoEditar);
$("#form").addEventListener("change", (e) => { if (e.target.tagName === "SELECT") aoEditar(e); });
$("#form").addEventListener("submit", (e) => e.preventDefault());

$("#linhas").addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) abre(+tr.dataset.i); });
$("#linhas").addEventListener("keydown", (e) => { const tr = e.target.closest("tr"); if (tr && e.key === "Enter") abre(+tr.dataset.i); });
$("#pags").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) { pagina = +b.dataset.p; desenhaTabela(); } });
$("#filtros").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  filtro = b.dataset.f; pagina = 1;
  $$("#filtros button").forEach((x) => x.classList.toggle("on", x === b));
  desenhaTabela();
});
$("#busca").addEventListener("input", (e) => { busca = e.target.value; pagina = 1; desenhaTabela(); });
$("#vazio").addEventListener("click", (e) => {
  const a = e.target.closest("[data-acao]")?.dataset.acao;
  if (a === "nova") nova(); else if (a === "exemplo") exemplo();
});

$("#passos").addEventListener("click", (e) => { const b = e.target.closest("[data-passo]"); if (b) vaiPara(+b.dataset.passo); });
$("#achados").addEventListener("click", (e) => { const b = e.target.closest("[data-passo]"); if (b) vaiPara(+b.dataset.passo); });
$("#bt-ant").onclick = () => vaiPara(passo - 1);
$("#bt-prox").onclick = () => (passo === PASSOS.length - 1 ? fecha() : vaiPara(passo + 1));
$("#bt-fechar").onclick = fecha;
$("#veu").onclick = fecha;
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#guia").hidden) fechaGuia(); else if (atual >= 0) fecha();
});

$("#bt-excluir").onclick = (e) => {
  const b = e.currentTarget;
  if (b.textContent !== "Confirmar exclusão") { b.textContent = "Confirmar exclusão"; return; }
  ops.splice(atual, 1);
  salva();
  fecha();
  desenhaPainel();
};

function nova() {
  ops.unshift({ nome: "", finalidade: "", base: "", titulares: [], dados: [], seguranca: [] });
  salva();
  filtro = "todas"; busca = ""; pagina = 1;
  $("#busca").value = "";
  $$("#filtros button").forEach((x) => x.classList.toggle("on", x.dataset.f === "todas"));
  desenhaPainel();
  abre(0);
  $("[name=nome]").focus();
}
function exemplo() {
  ops = [...ops, ...structuredClone(EXEMPLO)];
  salva();
  pagina = 1;
  desenha();
}
$("#bt-nova").onclick = nova;
$("#bt-exemplo").onclick = exemplo;

$("#bt-csv").onclick = () => {
  const blob = new Blob(["\ufeff" + paraCsv(ops)], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "registro-operacoes-tratamento.csv" });
  a.click();
  URL.revokeObjectURL(a.href);
};
$("#bt-imprimir").onclick = () => {
  const lista = (l, ids) => nomes(l, ids).join(", ") || "—";
  $("#impressao").innerHTML = `<h1>Registro das operações de tratamento <small>LGPD, art. 37 · ${new Date().toLocaleDateString("pt-BR")}</small></h1>` +
    ops.map((o) => `<article><h2>${esc(o.nome || "Sem nome")}</h2><dl>
      <dt>Finalidade</dt><dd>${esc(o.finalidade || "—")}</dd>
      <dt>Base legal</dt><dd>${esc(base(o.base) ? `${base(o.base).nome} (${base(o.base).art})` : "—")}</dd>
      <dt>Titulares</dt><dd>${esc(lista(TITULARES, o.titulares))}</dd>
      <dt>Dados</dt><dd>${esc(lista(CATEGORIAS_DADOS, o.dados))}</dd>
      <dt>Compartilhamento</dt><dd>${esc(o.compartilhamento || "—")}${o.internacional ? " · com transferência internacional" : ""}</dd>
      <dt>Retenção</dt><dd>${esc(o.retencao || "—")}</dd>
      <dt>Segurança</dt><dd>${esc((o.seguranca || []).join(", ") || "—")}</dd>
      <dt>Pendências</dt><dd>${confere(o).map((a) => esc(`${a.texto} (${a.ref})`)).join("<br>") || "nenhuma"}</dd></dl></article>`).join("");
  window.print();
};

let espera;
new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(desenhaTabela, 80); }).observe($("#tabela-wrap"));
desenha();

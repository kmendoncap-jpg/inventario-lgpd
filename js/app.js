import { BASES_COMUNS, BASES_SENSIVEIS, CATEGORIAS_DADOS, TITULARES, base, confere, avaliaRisco, painel, paraCsv, temSensivel } from "./regras.js";
import { EXEMPLO } from "./exemplo.js";

const CHAVE = "inventario-lgpd.v1";
const SEGURANCA = ["Controle de acesso", "Senhas fortes e 2 fatores", "Criptografia", "Backup", "Registro de acessos (logs)", "Treinamento da equipe", "Contrato com operador"];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

let ops = carrega();
let atual = ops.length ? 0 : -1;

function carrega() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; }
}
const salva = () => localStorage.setItem(CHAVE, JSON.stringify(ops));

// ---------- montagem do formulário (uma vez) ----------
const chips = (grupo, itens) => {
  $(`[data-grupo=${grupo}]`).innerHTML = itens.map((i) =>
    `<label class="chip${i.sensivel || i.vulneravel ? " sens" : ""}"><input type="checkbox" value="${esc(i.id)}"><span>${esc(i.nome)}</span></label>`).join("");
};
chips("titulares", TITULARES);
chips("dados", CATEGORIAS_DADOS);
chips("seguranca", SEGURANCA.map((s) => ({ id: s, nome: s })));
$("[name=base]").innerHTML = `<option value="">Escolha…</option>` +
  `<optgroup label="Art. 7º · dados pessoais">${BASES_COMUNS.map(op).join("")}</optgroup>` +
  `<optgroup label="Art. 11 · dados sensíveis">${BASES_SENSIVEIS.map(op).join("")}</optgroup>`;
function op(b) { return `<option value="${b.id}">${esc(b.nome)} (${b.art})</option>`; }

// ---------- desenho ----------
function desenha() {
  const p = painel(ops);
  $("#painel").innerHTML = [
    [p.operacoes, "operações"], [p.comErro, "com erro de base legal", p.comErro && "erro"],
    [p.pendencias, "pendências", p.pendencias && "atencao"], [p.sensiveis, "com dado sensível"], [p.altoRisco, "de alto risco · RIPD", p.altoRisco && "atencao"],
  ].map(([n, t, c]) => `<div class="num ${c || ""}"><b>${n}</b><span>${t}</span></div>`).join("");

  $("#ops").innerHTML = ops.map((o, i) => {
    const a = confere(o);
    const nivel = a.some((x) => x.nivel === "erro") ? "erro" : a.length ? "atencao" : "ok";
    const rot = { erro: "erro", atencao: `${a.length} pendência${a.length > 1 ? "s" : ""}`, ok: "completa" }[nivel];
    return `<li><button class="op ${i === atual ? "sel" : ""}" data-i="${i}">
      <span class="pt ${nivel}"></span><span class="op-txt"><b>${esc(o.nome || "Sem nome")}</b>
      <small>${esc(base(o.base)?.art || "sem base legal")}${temSensivel(o) ? " · sensível" : ""}${avaliaRisco(o).alto ? " · alto risco" : ""}</small></span>
      <span class="tag ${nivel}">${rot}</span></button></li>`;
  }).join("");
  $("#vazio").hidden = ops.length > 0;
  $("#editor").hidden = atual < 0;
  if (atual >= 0) desenhaAchados();
}

function desenhaAchados() {
  const o = ops[atual];
  const a = confere(o);
  $("#campo-revogar").hidden = !/consentimento/.test(o.base || "");
  $("#achados").innerHTML = a.length
    ? a.map((x) => `<li class="${x.nivel}"><span class="nv">${x.nivel === "erro" ? "Erro" : "Atenção"}</span><p>${esc(x.texto)}</p><code>${esc(x.ref)}</code></li>`).join("")
    : `<li class="ok"><span class="nv">Completa</span><p>Nenhuma pendência para esta operação.</p></li>`;
}

function preencheForm() {
  const o = ops[atual];
  const f = $("#form");
  for (const el of f.elements) {
    if (!el.name) continue;
    if (el.type === "checkbox") el.checked = !!o[el.name]; else el.value = o[el.name] || "";
  }
  for (const g of ["titulares", "dados", "seguranca"]) {
    document.querySelectorAll(`[data-grupo=${g}] input`).forEach((c) => (c.checked = (o[g] || []).includes(c.value)));
  }
}

function seleciona(i) {
  atual = i;
  desenha();
  if (i >= 0) preencheForm();
}

// ---------- eventos ----------
$("#form").addEventListener("input", (e) => {
  const o = ops[atual];
  const el = e.target;
  const grupo = el.closest("[data-grupo]")?.dataset.grupo;
  if (grupo) o[grupo] = [...document.querySelectorAll(`[data-grupo=${grupo}] input:checked`)].map((c) => c.value);
  else if (el.type === "checkbox") o[el.name] = el.checked;
  else o[el.name] = el.value;
  salva();
  desenha();
});
$("#form").addEventListener("change", (e) => { if (e.target.tagName === "SELECT") $("#form").dispatchEvent(new Event("input")); });

$("#ops").addEventListener("click", (e) => {
  const b = e.target.closest(".op");
  if (b) seleciona(+b.dataset.i);
});
$("#bt-nova").onclick = () => {
  ops.push({ nome: "", finalidade: "", base: "", titulares: [], dados: [], seguranca: [] });
  salva();
  seleciona(ops.length - 1);
  $("[name=nome]").focus();
};
$("#bt-excluir").onclick = () => {
  ops.splice(atual, 1);
  salva();
  seleciona(ops.length ? Math.min(atual, ops.length - 1) : -1);
};
$("#bt-exemplo").onclick = () => {
  ops = [...ops, ...structuredClone(EXEMPLO)];
  salva();
  seleciona(ops.length - EXEMPLO.length);
};
$("#bt-csv").onclick = () => {
  const blob = new Blob(["\ufeff" + paraCsv(ops)], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "registro-operacoes-tratamento.csv" });
  a.click();
  URL.revokeObjectURL(a.href);
};
$("#bt-imprimir").onclick = () => {
  const nomes = (lista, ids) => (ids || []).map((id) => lista.find((x) => x.id === id)?.nome || id).join(", ") || "—";
  $("#impressao").innerHTML = `<h1>Registro das operações de tratamento <small>LGPD, art. 37 · ${new Date().toLocaleDateString("pt-BR")}</small></h1>` +
    ops.map((o) => `<article><h2>${esc(o.nome || "Sem nome")}</h2><dl>
      <dt>Finalidade</dt><dd>${esc(o.finalidade || "—")}</dd>
      <dt>Base legal</dt><dd>${esc(base(o.base) ? `${base(o.base).nome} (${base(o.base).art})` : "—")}</dd>
      <dt>Titulares</dt><dd>${esc(nomes(TITULARES, o.titulares))}</dd>
      <dt>Dados</dt><dd>${esc(nomes(CATEGORIAS_DADOS, o.dados))}</dd>
      <dt>Compartilhamento</dt><dd>${esc(o.compartilhamento || "—")}${o.internacional ? " · com transferência internacional" : ""}</dd>
      <dt>Retenção</dt><dd>${esc(o.retencao || "—")}</dd>
      <dt>Segurança</dt><dd>${esc((o.seguranca || []).join(", ") || "—")}</dd>
      <dt>Pendências</dt><dd>${confere(o).map((a) => esc(`${a.texto} (${a.ref})`)).join("<br>") || "nenhuma"}</dd></dl></article>`).join("");
  window.print();
};

seleciona(atual);

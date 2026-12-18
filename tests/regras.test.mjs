import { test } from "node:test";
import assert from "node:assert/strict";
import { confere, avaliaRisco, painel, paraCsv, temSensivel, BASES_COMUNS, BASES_SENSIVEIS } from "../js/regras.js";
import { EXEMPLO } from "../js/exemplo.js";
import { GUIA } from "../js/guia.js";

const ok = {
  nome: "Folha de pagamento",
  finalidade: "Pagar salários e recolher encargos.",
  base: "obrigacao-legal",
  titulares: ["colaboradores"],
  dados: ["identificacao", "financeiro", "profissional"],
  retencao: "Prazo da legislação trabalhista e previdenciária.",
  seguranca: ["Controle de acesso"],
};
const niveis = (op) => confere(op).map((a) => a.nivel);
const tem = (op, trecho) => confere(op).some((a) => a.texto.includes(trecho) || a.ref.includes(trecho));

test("operação completa e coerente não gera pendência", () => {
  assert.deepEqual(confere(ok), []);
});

test("dado sensível com base do art. 7º é erro e sugere a base do art. 11", () => {
  const op = { ...ok, dados: ["identificacao", "saude"] };
  assert.ok(temSensivel(op));
  assert.ok(niveis(op).includes("erro"));
  assert.ok(tem(op, "art. 11"));
  const c = confere({ ...op, base: "contrato" }).find((a) => a.nivel === "erro");
  assert.match(c.texto, /art\. 11, II, d/);
});

test("dado sensível com base do art. 11 passa", () => {
  assert.deepEqual(confere({ ...ok, dados: ["saude"], base: "s-obrigacao-legal" }), []);
});

test("base do art. 11 sem dado sensível pede conferência", () => {
  assert.deepEqual(niveis({ ...ok, base: "s-obrigacao-legal" }), ["atencao"]);
});

test("sem finalidade ou sem base é erro", () => {
  assert.ok(niveis({ ...ok, finalidade: " " }).includes("erro"));
  assert.ok(niveis({ ...ok, base: "" }).includes("erro"));
});

test("consentimento pede forma de revogar; legítimo interesse pede balanceamento", () => {
  assert.ok(tem({ ...ok, base: "consentimento" }, "art. 8º, § 5º"));
  assert.ok(!tem({ ...ok, base: "consentimento", comoRevogar: "Link no rodapé do e-mail" }, "art. 8º"));
  assert.ok(tem({ ...ok, base: "legitimo-interesse" }, "art. 10"));
});

test("retenção, segurança, transferência internacional e decisão automatizada", () => {
  assert.ok(tem({ ...ok, retencao: "" }, "arts. 15 e 16"));
  assert.ok(tem({ ...ok, seguranca: [] }, "art. 46"));
  assert.ok(tem({ ...ok, internacional: true }, "art. 33"));
  assert.ok(tem({ ...ok, automatizada: true }, "art. 20"));
});

test("crianças e adolescentes: alerta do melhor interesse", () => {
  assert.ok(tem({ ...ok, titulares: ["criancas"] }, "art. 14"));
});

test("alto risco exige um critério geral E um específico (Res. CD/ANPD nº 2/2022)", () => {
  assert.equal(avaliaRisco({ ...ok, larga_escala: true }).alto, false);
  assert.equal(avaliaRisco({ ...ok, dados: ["biometria"] }).alto, false);
  const r = avaliaRisco({ ...ok, larga_escala: true, dados: ["biometria"] });
  assert.equal(r.alto, true);
  assert.match(r.motivo, /larga escala \+ dados sensíveis/);
  assert.ok(tem({ ...ok, larga_escala: true, titulares: ["idosos"] }, "art. 38"));
});

test("o exemplo fictício mostra erros e alto risco", () => {
  const p = painel(EXEMPLO);
  assert.equal(p.operacoes, 12);
  assert.equal(p.comErro, 1);   // atestados com base do art. 7º
  assert.equal(p.altoRisco, 1); // câmeras: larga escala + vigilância
  assert.equal(p.sensiveis, 2);   // atestados e ponto biométrico
});

test("CSV do registro (art. 37) escapa ponto e vírgula e traz a base", () => {
  const csv = paraCsv([{ ...ok, finalidade: "Pagar; recolher" }]).split("\n");
  assert.equal(csv.length, 2);
  assert.match(csv[1], /"Pagar; recolher";Cumprimento de obrigação legal ou regulatória;art\. 7º, II/);
});

test("bases: dez do art. 7º e oito do art. 11", () => {
  assert.equal(BASES_COMUNS.length, 10);
  assert.equal(BASES_SENSIVEIS.length, 8);
});

test("toda base legal tem explicação, aplicações e cuidados no guia", () => {
  for (const b of [...BASES_COMUNS, ...BASES_SENSIVEIS]) {
    const g = GUIA[b.id];
    assert.ok(g && g.resumo && g.aplica.length && g.cuidados.length, b.id);
  }
  assert.equal(Object.keys(GUIA).length, 18);
});

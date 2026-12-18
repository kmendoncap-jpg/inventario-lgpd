# Inventário LGPD

**[Abrir a demo](https://inventario-lgpd.vercel.app)**

Ferramenta para montar o **registro das operações de tratamento de dados pessoais** (art. 37 da LGPD, Lei 13.709/2018) e ver na hora o que ainda falta em cada operação, com o artigo da lei.

> Projeto pessoal. O exemplo é de uma escola de idiomas **fictícia**. A ferramenta organiza o inventário e aponta lacunas; não substitui a análise jurídica do caso concreto.

## O que ela confere

| Situação | Base |
|---|---|
| Finalidade não descrita | art. 6º, I |
| Sem base legal | art. 7º |
| Dado sensível com base do art. 7º (sugere a base equivalente do art. 11) | art. 11 |
| Base do art. 11 sem dado sensível marcado | arts. 7º e 11 |
| Consentimento sem forma de revogação | art. 8º, § 5º |
| Legítimo interesse sem teste de balanceamento | art. 10 |
| Dados de crianças e adolescentes: melhor interesse | art. 14 · Enunciado CD/ANPD nº 1/2023 |
| Sem prazo de retenção e destino dos dados | arts. 15 e 16 |
| Transferência internacional sem mecanismo | art. 33 · Res. CD/ANPD nº 19/2024 |
| Decisão automatizada: direito à revisão | art. 20 |
| Sem medidas de segurança registradas | art. 46 |
| **Alto risco**: recomenda o relatório de impacto (RIPD) | art. 38 · Res. CD/ANPD nº 2/2022, art. 4º |

O alto risco segue o critério da ANPD: **pelo menos um critério geral** (larga escala, ou afetar significativamente direitos dos titulares) **e pelo menos um específico** (tecnologia emergente, vigilância de área pública, decisão automatizada, dado sensível, ou dados de crianças, adolescentes e idosos).

Na etapa **Base legal**, a base escolhida vem explicada: o que é, quando se aplica e os cuidados. O botão **Guia das bases legais** reúne as 18 bases (10 do art. 7º e 8 do art. 11) para comparar.

Cada achado tem um nível: **erro** (a base legal não serve) ou **atenção** (falta algo que a lei pede).

## Como usar

1. Clique em **+ Nova operação** e preencha as 5 etapas: finalidade, titulares e dados, base legal, guarda e segurança, riscos.
2. A coluna **Conferência** mostra as pendências enquanto você preenche, e cada etapa indica quantas faltam nela.
3. A lista é paginada e cabe na tela; busque pelo nome ou filtre por situação.
4. Exporte o registro em **CSV** ou **imprima** em formato de relatório.

Os dados ficam só no `localStorage` do seu navegador. Nada é enviado a servidor.

## Como rodar

```bash
npx serve .          # qualquer servidor estático
node --test tests/   # testes das regras (Node 20+)
```

## Organização

```
js/regras.js    regras de conformidade (puras, testadas): bases legais, conferência, alto risco, CSV
js/exemplo.js   inventário de exemplo de uma escola fictícia
js/app.js       interface
tests/          testes das regras
```

As regras ficam separadas da tela para poderem ser lidas e conferidas por quem conhece a lei, sem precisar entender a interface.

---

Feito por [Kelly Pereira](https://kellypereira.vercel.app) · LGPD, processos e automação.

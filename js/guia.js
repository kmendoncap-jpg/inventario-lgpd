// Explicação de cada base legal da LGPD (Lei 13.709/2018), com aplicações e cuidados.
// Texto de apoio ao estudo e à organização; não substitui a análise do caso concreto.

export const GUIA = {
  // ---------- Art. 7º: dados pessoais ----------
  consentimento: {
    resumo: "O titular concorda, de forma livre, informada e inequívoca, com o tratamento para uma finalidade determinada (art. 5º, XII).",
    aplica: ["Envio de newsletter e ofertas por e-mail", "Cookies que não são necessários ao funcionamento do site", "Uso da imagem do aluno em publicidade"],
    cuidados: [
      "Deve ser por escrito ou por outro meio que demonstre a vontade do titular (art. 8º).",
      "Cabe ao controlador provar que obteve o consentimento (art. 8º, § 2º).",
      "Autorizações genéricas são nulas (art. 8º, § 4º).",
      "Pode ser revogado a qualquer tempo, por procedimento gratuito e facilitado (art. 8º, § 5º).",
      "Evite quando a recusa traria prejuízo ao titular, como na relação de emprego: aí o consentimento dificilmente é livre.",
    ],
  },
  "obrigacao-legal": {
    resumo: "Uma lei ou norma obriga o controlador a tratar o dado. Não depende da vontade do titular.",
    aplica: ["Folha de pagamento e envio ao eSocial", "Emissão de nota fiscal", "Guarda de registros de acesso a aplicações por 6 meses (Marco Civil da Internet, art. 15)"],
    cuidados: [
      "Identifique a norma que cria a obrigação e registre-a no inventário.",
      "Trate só os dados que a norma exige, pelo prazo que ela exige.",
    ],
  },
  "politicas-publicas": {
    resumo: "Uso pela administração pública para executar políticas públicas previstas em leis, regulamentos, contratos ou convênios.",
    aplica: ["Cadastro de beneficiários de um programa social", "Matrícula na rede pública de ensino"],
    cuidados: [
      "É base típica do poder público, que segue também as regras dos arts. 23 a 30.",
      "O órgão deve dar publicidade aos tratamentos que realiza (art. 23, I).",
    ],
  },
  pesquisa: {
    resumo: "Estudos feitos por órgão de pesquisa, com anonimização dos dados sempre que possível.",
    aplica: ["Pesquisa epidemiológica de uma universidade pública", "Estudo estatístico de um instituto de pesquisa sem fins lucrativos"],
    cuidados: [
      "Órgão de pesquisa é entidade pública ou pessoa jurídica sem fins lucrativos com missão de pesquisa (art. 5º, XVIII). Empresa comum não se enquadra.",
      "Anonimize ou pseudonimize sempre que possível.",
    ],
  },
  contrato: {
    resumo: "Necessário para executar um contrato de que o titular é parte, ou para procedimentos preliminares pedidos por ele.",
    aplica: ["Matrícula e contrato do aluno", "Entrega de uma compra", "Orçamento solicitado pelo cliente", "Processo seletivo de candidato (procedimento preliminar)"],
    cuidados: [
      "O titular precisa ser parte do contrato, ou ter pedido o procedimento preliminar.",
      "Vale só para os dados necessários ao contrato. Marketing, por exemplo, não entra aqui.",
    ],
  },
  "exercicio-direitos": {
    resumo: "Guardar e usar dados para exercer direitos em processo judicial, administrativo ou arbitral.",
    aplica: ["Guardar documentos para a defesa em reclamação trabalhista", "Cobrança judicial de mensalidades"],
    cuidados: [
      "Justifica a guarda pelo prazo prescricional do direito que se quer proteger.",
      "Não serve para usar os dados com outra finalidade nesse período.",
    ],
  },
  "protecao-vida": {
    resumo: "Proteger a vida ou a integridade física do titular ou de outra pessoa.",
    aplica: ["Repassar dados de um aluno ao SAMU numa emergência", "Contato de emergência de colaboradores"],
    cuidados: ["É para situações excepcionais e urgentes, não para tratamentos de rotina."],
  },
  "tutela-saude": {
    resumo: "Tutela da saúde, exclusivamente em procedimento feito por profissionais de saúde, serviços de saúde ou autoridade sanitária.",
    aplica: ["Prontuário de paciente numa clínica", "Notificação de doença à vigilância sanitária"],
    cuidados: ["Não serve para quem não é da área da saúde, como o RH de uma escola."],
  },
  "legitimo-interesse": {
    resumo: "Interesse legítimo do controlador ou de terceiro, desde que não prevaleçam os direitos e liberdades fundamentais do titular.",
    aplica: ["Câmeras de segurança", "Prevenção a fraudes", "Ofertas de produtos semelhantes a quem já é cliente", "Melhoria de serviços que beneficiam o titular (art. 10, II)"],
    cuidados: [
      "Faça e registre o teste de balanceamento: finalidade legítima, necessidade e expectativa do titular (art. 10; Guia orientativo da ANPD sobre legítimo interesse, 2024).",
      "Use só os dados estritamente necessários (art. 10, § 1º) e dê transparência (art. 10, § 2º).",
      "A ANPD pode pedir o relatório de impacto (art. 10, § 3º).",
      "Não vale para dado sensível.",
    ],
  },
  credito: {
    resumo: "Proteção do crédito, inclusive nos termos da legislação própria.",
    aplica: ["Consulta a birôs de crédito antes de vender a prazo", "Cadastro positivo (Lei 12.414/2011)"],
    cuidados: ["Não vale para dado sensível.", "Siga também as regras específicas do Código de Defesa do Consumidor e da lei do cadastro positivo."],
  },

  // ---------- Art. 11: dados sensíveis ----------
  "s-consentimento": {
    resumo: "Consentimento dado de forma específica e destacada, para finalidades específicas.",
    aplica: ["Pesquisa voluntária de diversidade (origem racial ou étnica)", "Biometria opcional para entrar na academia"],
    cuidados: [
      "Mais exigente que o do art. 7º: o pedido deve estar destacado e ser específico para cada finalidade.",
      "Também pode ser revogado a qualquer tempo.",
    ],
  },
  "s-obrigacao-legal": {
    resumo: "Uma lei ou norma obriga o controlador a tratar o dado sensível.",
    aplica: ["Exames médicos ocupacionais (NR-7, PCMSO)", "Atestados médicos para justificar faltas"],
    cuidados: ["Indique a norma e trate só o que ela exige, com acesso restrito."],
  },
  "s-politicas-publicas": {
    resumo: "Tratamento compartilhado de dados necessários à execução, pela administração pública, de políticas públicas previstas em leis ou regulamentos.",
    aplica: ["Dados de saúde num programa público de vacinação"],
    cuidados: ["Exclusiva da administração pública."],
  },
  "s-pesquisa": {
    resumo: "Estudos por órgão de pesquisa, com anonimização sempre que possível.",
    aplica: ["Estudo clínico de uma universidade pública"],
    cuidados: ["Mesmo conceito de órgão de pesquisa do art. 5º, XVIII."],
  },
  "s-exercicio-direitos": {
    resumo: "Exercício regular de direitos, inclusive em contrato e em processo judicial, administrativo ou arbitral.",
    aplica: ["Dados de saúde necessários para cumprir um contrato de seguro", "Laudos guardados para a defesa num processo trabalhista"],
    cuidados: ["É o caminho para dado sensível ligado a contrato: o art. 11 não tem uma base de \"execução de contrato\" como a do art. 7º, V."],
  },
  "s-protecao-vida": {
    resumo: "Proteger a vida ou a integridade física do titular ou de outra pessoa.",
    aplica: ["Informar alergia de um aluno ao socorro médico"],
    cuidados: ["Situações excepcionais e urgentes."],
  },
  "s-tutela-saude": {
    resumo: "Tutela da saúde, exclusivamente em procedimento feito por profissionais de saúde, serviços de saúde ou autoridade sanitária.",
    aplica: ["Prontuário e exames numa clínica"],
    cuidados: ["Não serve para quem não é da área da saúde."],
  },
  "s-fraude": {
    resumo: "Prevenção à fraude e segurança do titular na identificação e autenticação de cadastro em sistemas eletrônicos.",
    aplica: ["Biometria facial para entrar num aplicativo bancário", "Ponto eletrônico com biometria, para evitar marcação por outra pessoa"],
    cuidados: [
      "Respeite os direitos de informação do art. 9º.",
      "Não se aplica quando prevalecerem os direitos e liberdades fundamentais do titular.",
    ],
  },
};

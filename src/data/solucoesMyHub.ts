/**
 * Catálogo de soluções do portfólio MyHub.Solutions comercializadas pela IntelliX.AI
 * como consultoria credenciada. Fonte única para: páginas do site, diagnóstico e scoring.
 *
 * Regras de comunicação herdadas da MyHub (não quebrar):
 *  - Não prometer percentual de resultado, prazo de entrega nem "conta sem bloqueio".
 *  - Falar do que MEDIMOS a partir da linha de base do cliente.
 *  - Preço não aparece no site: é "valor de partida" apresentado após o diagnóstico.
 *  - Não citar canais/plataformas ainda não lançados ou não testados.
 */

export type SolucaoSlug =
  | "copiloto-vendas"
  | "atendimento-whatsapp"
  | "agendamento"
  | "follow-up"
  | "carrinho-abandonado"
  | "instagram-youtube"
  | "sob-medida";

export interface Solucao {
  slug: SolucaoSlug;
  nome: string;
  categoria: string;
  headline: string;
  dor: string;
  comoFunciona: string;
  beneficios: string[];
  medimos: string[];
  paraQuem: string[];
  naoServe: string[];
  integracoes?: string[];
  /** Conta de valor que o consultor faz com os números do cliente */
  contaDeValor: string;
  cor: string; // hex para acentos
}

export const SOLUCOES: Solucao[] = [
  {
    slug: "copiloto-vendas",
    nome: "Copiloto de Vendas",
    categoria: "Performance comercial",
    headline:
      "O melhor do seu processo comercial ao lado de cada vendedor, em cada reunião.",
    dor: "Vendedor novo demora meses para render, cada um vende de um jeito e a venda se perde quando o cliente faz a pergunta difícil. O conhecimento está na cabeça do dono ou do melhor vendedor.",
    comoFunciona:
      "Acompanha a reunião online, entende o que o cliente diz e sugere ao vendedor, na hora, o argumento, a pergunta e a resposta à objeção que a sua própria empresa recomenda. O vendedor continua no comando.",
    beneficios: [
      "Vendedor novo rende desde as primeiras reuniões",
      "Todo o time vende do mesmo jeito, com o mesmo playbook",
      "O conhecimento de vendas passa a ser patrimônio da empresa",
      "O gestor gasta menos tempo corrigindo e mais tempo gerindo",
    ],
    medimos: [
      "Tempo até o vendedor novo render",
      "Horas do gestor corrigindo o time",
      "Conversão e indicadores que você já acompanha",
    ],
    paraQuem: [
      "Empresas com time de vendas e processo comercial (mesmo informal)",
      "Negociações feitas em reuniões online",
    ],
    naoServe: [
      "Dono que vende sozinho",
      "Venda só por telefone ou WhatsApp",
      "Produto de ticket baixo",
    ],
    integracoes: ["Zoom", "Microsoft Teams", "Google Meet"],
    contaDeValor:
      "+1 ponto de conversão × faturamento anual = quanto o padrão de vendas vale para você.",
    cor: "#22d3ee",
  },
  {
    slug: "atendimento-whatsapp",
    nome: "Agente de Atendimento por WhatsApp",
    categoria: "Atendimento",
    headline:
      "Cada cliente respondido na hora, a qualquer hora, no WhatsApp da sua empresa.",
    dor: "A resposta chega uma hora depois ou no dia seguinte, ninguém atende à noite nem no fim de semana e a equipe responde as mesmas perguntas o dia inteiro. Resposta tardia encontra um cliente que já foi ao concorrente.",
    comoFunciona:
      "Responde por texto ou áudio em tempo real, conhece o seu negócio, conduz a conversa até a venda ou o agendamento e passa para a equipe as conversas que pedem uma pessoa, com nome, motivo e resumo.",
    beneficios: [
      "Resposta imediata, inclusive às 23h e no domingo",
      "Fim das perguntas repetidas, no tom de voz da sua marca",
      "Passagem para humano por gatilhos que você define",
      "Todo atendimento registrado, pronto para o CRM",
    ],
    medimos: [
      "Tempo até a primeira resposta",
      "Conversas atendidas fora do expediente",
      "Horas da equipe no atendimento",
    ],
    paraQuem: ["Empresas com CNPJ e volume relevante de conversas no WhatsApp"],
    naoServe: [
      "Quem não tem CNPJ ou conta Meta verificável",
      "Quem atende só por ligação",
      "Volume muito baixo de mensagens",
    ],
    integracoes: ["API oficial do WhatsApp (Meta)", "CRM / ERP com API"],
    contaDeValor:
      "Conversas/mês × minutos por conversa × parte assumida pelo agente = horas liberadas da equipe.",
    cor: "#25D366",
  },
  {
    slug: "agendamento",
    nome: "Agente de Agendamento",
    categoria: "Orquestração da agenda",
    headline:
      "Reuniões e consultas marcadas na própria conversa, a qualquer hora, com quem faz sentido para o seu negócio.",
    dor: "Combinar horário leva dias, o interesse esfria, a recepção passa o dia respondendo pedido de horário e as faltas sem aviso deixam a agenda vazia.",
    comoFunciona:
      "Conversa com o lead ou paciente, aplica as suas regras de qualificação, resolve conflitos de horário e marca direto na sua agenda, com lembretes e confirmações.",
    beneficios: [
      "Só lead com perfil chega à agenda do time",
      "Reunião marcada enquanto o interesse está quente",
      "Recepção livre e agenda preenchida fora do expediente",
      "Menos faltas com lembretes de confirmação",
    ],
    medimos: [
      "Tempo até a primeira resposta",
      "Compromissos marcados por mês",
      "Faltas e horários vagos",
    ],
    paraQuem: [
      "Times comerciais que vendem por reunião",
      "Clínicas, consultórios e serviços por agendamento",
    ],
    naoServe: ["Negócios sem agenda ou sem regra clara de atendimento"],
    integracoes: ["Google Calendar", "Outlook", "Calendly", "Cal.com"],
    contaDeValor:
      "Faltas/mês × valor da consulta ou reunião = receita que a agenda deixa na mesa.",
    cor: "#a78bfa",
  },
  {
    slug: "follow-up",
    nome: "Agente de Follow-Up",
    categoria: "Oportunidades comerciais",
    headline:
      "Cada lead e cada proposta acompanhados até a decisão, sem depender da memória do seu time.",
    dor: "O lead pede orçamento, assiste à apresentação, diz que vai pensar e some. E o time nunca volta a procurá-lo.",
    comoFunciona:
      "Lê o estágio de cada lead no CRM, retoma o contato na cadência que você define, personaliza a mensagem e, quando o lead responde, agenda com o vendedor ou devolve o link da proposta. Para no primeiro “não”.",
    beneficios: [
      "Nenhuma proposta esquecida no pipeline",
      "Cadência com limite de tentativas e horário da marca",
      "Cada tentativa e resposta registrada no CRM",
      "O vendedor só entra quando o lead volta a andar",
    ],
    medimos: [
      "Leads acompanhados",
      "Leads que voltaram a responder",
      "Propostas que voltaram a andar",
    ],
    paraQuem: [
      "Empresas com muitas propostas, ticket relevante e CRM ou planilha minimamente organizados",
    ],
    naoServe: [
      "Quem envia poucas propostas",
      "Base sem autorização de contato",
      "Quem quer disparo em massa",
    ],
    integracoes: ["CRM ou planilha", "WhatsApp"],
    contaDeValor:
      "Propostas sem resposta por mês × ticket médio = vendas esperando retomada.",
    cor: "#f59e0b",
  },
  {
    slug: "carrinho-abandonado",
    nome: "Agente de Carrinho Abandonado",
    categoria: "Recuperação de vendas",
    headline:
      "As vendas que quase aconteceram, trazidas de volta ao checkout por uma conversa.",
    dor: "Uma dúvida sobre frete, prazo ou pagamento trava a compra e ninguém volta a falar com o cliente. Cada carrinho abandonado é dinheiro de mídia que não voltou.",
    comoFunciona:
      "Identifica o abandono (carrinho, Pix gerado e não pago, cartão recusado), conversa com o cliente, resolve a dúvida e devolve o link do checkout. Soma ao e-mail que a sua plataforma já envia.",
    beneficios: [
      "Contato em todo abandono, todos os dias",
      "Dúvida de frete, prazo, pagamento ou estoque resolvida na hora",
      "Mensagem personalizada com nome e itens do carrinho",
      "Mais vendas do tráfego que você já pagou",
    ],
    medimos: [
      "Carrinhos abordados",
      "Carrinhos recuperados em até 7 dias",
      "Receita recuperada × mensalidade",
    ],
    paraQuem: [
      "E-commerce e infoprodutos com volume de abandono e clientes que autorizaram contato",
    ],
    naoServe: ["Base comprada ou sem opt-in", "Volume de vendas muito baixo"],
    integracoes: ["Plataformas de e-commerce com API", "WhatsApp", "E-mail"],
    contaDeValor:
      "Carrinhos abandonados por mês × ticket médio = receita parada no checkout.",
    cor: "#ef4444",
  },
  {
    slug: "instagram-youtube",
    nome: "Agente de Instagram e YouTube",
    categoria: "Conteúdo e demanda",
    headline:
      "Suas redes respondendo, conversando e gerando oportunidades de venda todos os dias, sem ampliar o time.",
    dor: "Publicar com regularidade, responder cada comentário, conversar nas DMs e levar o interessado ao comercial não cabe na rotina do time.",
    comoFunciona:
      "Responde comentários, conduz conversas nas DMs do Instagram com quem comentou e entrega ao comercial os contatos prontos para conversar. Automatiza a estratégia que você já tem, com aprovação humana nos primeiros 30 dias.",
    beneficios: [
      "Nenhum comentário ou DM sem resposta",
      "Social selling na DM com link de agendamento ou pagamento",
      "Conversa contextual, não blocos de texto prontos",
      "Complementa a sua agência, não a substitui",
    ],
    medimos: [
      "Contatos que chegam pelas redes",
      "Contatos sem resposta",
      "Valor de um cliente novo",
    ],
    paraQuem: ["Marcas com estratégia de conteúdo ativa e volume de interação"],
    naoServe: [
      "Quem ainda não tem estratégia de marketing",
      "Quem quer disparo em massa para seguidores",
    ],
    integracoes: ["APIs oficiais Meta e Google"],
    contaDeValor:
      "Contatos sem resposta por mês × valor de um cliente novo = demanda que as redes já geram e se perde.",
    cor: "#ec4899",
  },
  {
    slug: "sob-medida",
    nome: "Projeto sob medida (FORJA.AI)",
    categoria: "Produtos e sistemas digitais",
    headline:
      "Quando o problema é único, a solução é construída do zero, integrada ao que você já usa.",
    dor: "O gargalo está num processo interno específico que nenhuma solução de prateleira resolve: retrabalho, dupla digitação, decisão que depende de juntar dados de vários lugares.",
    comoFunciona:
      "Desenhamos e construímos agentes, sistemas e dashboards conversacionais sob medida, com integração aos seus sistemas e código de propriedade da sua empresa.",
    beneficios: [
      "Escopo desenhado a partir do processo real",
      "Integração com o que você já usa",
      "Propriedade intelectual 100% sua",
    ],
    medimos: [
      "Horas de retrabalho eliminadas",
      "Tempo para obter o número que embasa a decisão",
    ],
    paraQuem: ["Empresas com processo crítico específico e sistemas com API"],
    naoServe: [
      "Quem quer “automatizar a empresa inteira” sem um caso de uso definido",
    ],
    contaDeValor:
      "Casos/semana × pessoas × horas × custo-hora = custo do processo manual por mês.",
    cor: "#facc15",
  },
];

export const SOLUCAO_POR_SLUG: Record<SolucaoSlug, Solucao> =
  Object.fromEntries(SOLUCOES.map((s) => [s.slug, s])) as Record<
    SolucaoSlug,
    Solucao
  >;

/** Soluções de prateleira do portfólio MyHub (exclui o sob medida). */
export const AGENTES_MYHUB = SOLUCOES.filter((s) => s.slug !== "sob-medida");

import { z } from "zod";

/**
 * Assessment v2 — alinhado à Parte 1 (Qualificação) do roteiro MyHub:
 * contato → empresa → onde dói → qualificação (decisor, orçamento, prazo),
 * + perguntas de operação que roteiam para as soluções do portfólio.
 * Opções são fechadas (enums) para o score ser determinístico no servidor.
 */
export const ASSESSMENT_VERSION = "v2-myhub-2026-12";
export const CONSENT_VERSION = "lgpd-diagnostico-2026-12";

export const OPCOES = {
  segmento: [
    "Serviços profissionais (consultoria, advocacia, contabilidade)",
    "Saúde (clínicas, consultórios, laboratórios)",
    "Imobiliário (incorporadoras, imobiliárias, coliving)",
    "Varejo e e-commerce",
    "Infoprodutos e educação",
    "Indústria e distribuição",
    "Tecnologia e SaaS",
    "Financeiro e seguros",
    "Turismo e hospitalidade",
    "Logística e transporte",
    "Outro",
  ],
  tamanho: [
    "Só eu",
    "2 a 10",
    "11 a 50",
    "51 a 200",
    "201 a 500",
    "Mais de 500",
  ],
  faturamento: [
    "Até R$ 360 mil",
    "R$ 360 mil a R$ 1 milhão",
    "R$ 1 a 5 milhões",
    "R$ 5 a 20 milhões",
    "R$ 20 a 100 milhões",
    "Acima de R$ 100 milhões",
    "Prefiro não informar",
  ],
  operacao: [
    "B2B (vendo para empresas)",
    "B2C (vendo para consumidor final)",
    "B2B e B2C",
  ],
  timeVendas: [
    "Não tenho, eu mesmo vendo",
    "1 a 3 vendedores",
    "4 a 10 vendedores",
    "Mais de 10 vendedores",
  ],
  canais: [
    "Reuniões online (Meet, Zoom, Teams)",
    "WhatsApp",
    "Loja virtual / checkout online",
    "Instagram / redes sociais",
    "Presencial",
    "Telefone",
  ],
  volumeConversas: [
    "Menos de 20 por dia",
    "20 a 100 por dia",
    "100 a 500 por dia",
    "Mais de 500 por dia",
  ],
  propostasMes: [
    "Até 5",
    "6 a 20",
    "21 a 50",
    "Mais de 50",
    "Não trabalho com propostas",
  ],
  ticket: [
    "Até R$ 500",
    "R$ 500 a R$ 5 mil",
    "R$ 5 mil a R$ 50 mil",
    "Acima de R$ 50 mil",
  ],
  sistemas: [
    "CRM",
    "ERP",
    "WhatsApp Business",
    "Planilhas",
    "Agenda online (Google, Outlook, Calendly)",
    "Plataforma de e-commerce",
    "Nenhum desses",
  ],
  dores: [
    {
      value: "resposta_lenta",
      label:
        "Clientes esperam resposta ou ficam sem atendimento fora do horário",
    },
    {
      value: "perguntas_repetidas",
      label: "A equipe responde as mesmas perguntas o dia inteiro",
    },
    {
      value: "agenda_manual",
      label: "Marcar reunião ou consulta toma tempo e há muitas faltas",
    },
    {
      value: "propostas_paradas",
      label: "Propostas e leads esfriam sem retorno",
    },
    {
      value: "carrinho_abandonado",
      label: "Carrinhos, Pix e boletos abandonados no checkout",
    },
    {
      value: "vendas_inconsistentes",
      label: "Cada vendedor vende de um jeito / vendedor novo demora a render",
    },
    {
      value: "redes_sem_resposta",
      label: "Comentários e DMs ficam sem resposta, conteúdo irregular",
    },
    {
      value: "processo_interno",
      label: "Processo interno manual, retrabalho ou dupla digitação",
    },
    {
      value: "dados_decisao",
      label: "Demoro para ter o número que preciso para decidir",
    },
    {
      value: "nao_sei",
      label: "Sei que preciso de IA, mas não sei por onde começar",
    },
  ],
  jaTentou: ["Não", "Sim, sem sucesso", "Sim, resolveu em parte"],
  custoDor: [
    "Até R$ 5 mil por mês",
    "R$ 5 a 20 mil por mês",
    "R$ 20 a 50 mil por mês",
    "Acima de R$ 50 mil por mês",
    "Não sei estimar",
  ],
  decisor: [
    "Eu decido",
    "Decido junto com sócio(s)",
    "Preciso levar a outra pessoa",
  ],
  orcamento: [
    "Já tenho verba reservada",
    "Tenho verba se o retorno for claro",
    "Ainda não tenho verba",
  ],
  prazo: [
    "Imediatamente",
    "Nos próximos 30 dias",
    "Em 1 a 3 meses",
    "Sem prazo definido",
  ],
  comoConheceu: [
    "Indicação",
    "Instagram",
    "LinkedIn",
    "Google",
    "Evento ou palestra",
    "Outro",
  ],
} as const;

const oneOf = <T extends readonly string[]>(arr: T) =>
  z.enum(arr as unknown as [string, ...string[]]);
const DOR_VALUES = OPCOES.dores.map((d) => d.value) as [string, ...string[]];

const trimmed = (min: number, max: number) =>
  z.string().trim().min(min).max(max);

export const assessmentSchema = z.object({
  // Contato
  nome: trimmed(2, 120),
  empresa: trimmed(1, 160),
  cargo: trimmed(2, 80),
  email: z.string().trim().toLowerCase().email().max(254),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .transform((v) => (v.length === 10 || v.length === 11 ? `55${v}` : v))
    .pipe(z.string().regex(/^\d{12,15}$/, "WhatsApp inválido")),

  // Empresa
  segmento: oneOf(OPCOES.segmento),
  tamanho: oneOf(OPCOES.tamanho),
  faturamento: oneOf(OPCOES.faturamento),
  operacao: oneOf(OPCOES.operacao),

  // Operação comercial (roteia para as soluções)
  timeVendas: oneOf(OPCOES.timeVendas),
  canais: z.array(oneOf(OPCOES.canais)).min(1).max(OPCOES.canais.length),
  volumeConversas: oneOf(OPCOES.volumeConversas),
  propostasMes: oneOf(OPCOES.propostasMes),
  ticket: oneOf(OPCOES.ticket),
  sistemas: z.array(oneOf(OPCOES.sistemas)).min(1).max(OPCOES.sistemas.length),

  // Onde dói
  dores: z.array(z.enum(DOR_VALUES)).min(1).max(3),
  gargalo: trimmed(10, 1500),
  jaTentou: oneOf(OPCOES.jaTentou),
  custoDor: oneOf(OPCOES.custoDor),

  // Qualificação (BANT)
  decisor: oneOf(OPCOES.decisor),
  orcamento: oneOf(OPCOES.orcamento),
  prazo: oneOf(OPCOES.prazo),
  comoConheceu: oneOf(OPCOES.comoConheceu).optional(),

  // LGPD
  consentLgpd: z.literal(true, {
    errorMap: () => ({ message: "Consentimento obrigatório" }),
  }),
  optInWhatsapp: z.boolean(),

  // Rastreamento
  origem: z.string().trim().max(120).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),

  // Anti-bot: campo invisível que humanos não preenchem
  website: z.string().max(0).optional(),
});

export type AssessmentInput = z.input<typeof assessmentSchema>;
export type AssessmentData = z.output<typeof assessmentSchema>;

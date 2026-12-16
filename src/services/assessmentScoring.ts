import type { AssessmentData } from "@/validations/assessment";
import type { SolucaoSlug } from "@/data/solucoesMyHub";

/**
 * Motor de qualificação do diagnóstico (roda no SERVIDOR — o cliente nunca envia score).
 *
 * Score 0–100 = Perfil (35) + BANT (45) + Dor (20).
 * Os critérios seguem o portal MyHub (porte, faturamento, decisor, orçamento, prazo);
 * a MyHub não publica pesos, então estes são da IntelliX e devem ser recalibrados
 * com os primeiros 30–50 leads reais (comparar score × ganho/perda no CRM).
 */

type Pesos = Record<string, number>;

const PESOS = {
  tamanho: {
    "Só eu": 2,
    "2 a 10": 6,
    "11 a 50": 10,
    "51 a 200": 12,
    "201 a 500": 12,
    "Mais de 500": 10,
  } as Pesos,
  faturamento: {
    "Até R$ 360 mil": 2,
    "R$ 360 mil a R$ 1 milhão": 6,
    "R$ 1 a 5 milhões": 10,
    "R$ 5 a 20 milhões": 13,
    "R$ 20 a 100 milhões": 15,
    "Acima de R$ 100 milhões": 15,
    "Prefiro não informar": 6,
  } as Pesos,
  ticket: {
    "Até R$ 500": 3,
    "R$ 500 a R$ 5 mil": 6,
    "R$ 5 mil a R$ 50 mil": 8,
    "Acima de R$ 50 mil": 8,
  } as Pesos,
  decisor: {
    "Eu decido": 15,
    "Decido junto com sócio(s)": 11,
    "Preciso levar a outra pessoa": 4,
  } as Pesos,
  orcamento: {
    "Já tenho verba reservada": 15,
    "Tenho verba se o retorno for claro": 10,
    "Ainda não tenho verba": 2,
  } as Pesos,
  prazo: {
    Imediatamente: 15,
    "Nos próximos 30 dias": 12,
    "Em 1 a 3 meses": 7,
    "Sem prazo definido": 2,
  } as Pesos,
  custoDor: {
    "Até R$ 5 mil por mês": 4,
    "R$ 5 a 20 mil por mês": 8,
    "R$ 20 a 50 mil por mês": 11,
    "Acima de R$ 50 mil por mês": 12,
    "Não sei estimar": 5,
  } as Pesos,
  jaTentou: {
    Não: 2,
    "Sim, sem sucesso": 4,
    "Sim, resolveu em parte": 3,
  } as Pesos,
};

export type Temperatura = "quente" | "morno" | "frio";
export type Trilha = "completo" | "segmentado" | "simplificado";
/** Leitura MyHub das "5 evidências de oportunidade real" */
export type Classificacao = "forte" | "em_desenvolvimento" | "nao_pronta";

export interface Recomendacao {
  slug: SolucaoSlug;
  fit: number; // 0–100
  motivos: string[];
}

export interface ResultadoAssessment {
  score: number;
  detalhe: { perfil: number; bant: number; dor: number };
  temperatura: Temperatura;
  classificacao: Classificacao;
  trilha: Trilha;
  recomendacoes: Recomendacao[];
  proximaAcao: string;
  /** horas até o primeiro contato (SLA interno IntelliX) */
  slaHoras: number;
}

const p = (tabela: Pesos, chave: string) => tabela[chave] ?? 0;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function calcularFit(d: AssessmentData): Recomendacao[] {
  const dores = new Set(d.dores);
  const canais = new Set(d.canais);
  const sistemas = new Set(d.sistemas);
  const tamanhoGrande = [
    "11 a 50",
    "51 a 200",
    "201 a 500",
    "Mais de 500",
  ].includes(d.tamanho);
  const ticketAlto = ["R$ 5 mil a R$ 50 mil", "Acima de R$ 50 mil"].includes(
    d.ticket,
  );
  const recs: Recomendacao[] = [];

  // Copiloto de Vendas — exige time de vendas e reunião online
  {
    const motivos: string[] = [];
    let fit = 0;
    if (d.timeVendas !== "Não tenho, eu mesmo vendo") {
      fit = canais.has("Reuniões online (Meet, Zoom, Teams)") ? 40 : 15;
      if (dores.has("vendas_inconsistentes")) {
        fit += 35;
        motivos.push("Vendas dependem de quem conduz a reunião");
      }
      if (
        ["4 a 10 vendedores", "Mais de 10 vendedores"].includes(d.timeVendas)
      ) {
        fit += 15;
        motivos.push(`Time com ${d.timeVendas.toLowerCase()}`);
      }
      if (ticketAlto) {
        fit += 10;
        motivos.push("Ticket alto: cada ponto de conversão pesa");
      }
      if (!canais.has("Reuniões online (Meet, Zoom, Teams)"))
        motivos.push("Atenção: o Copiloto atua em reuniões online");
    }
    recs.push({ slug: "copiloto-vendas", fit, motivos });
  }

  // Atendimento por WhatsApp
  {
    const motivos: string[] = [];
    let fit = 0;
    if (canais.has("WhatsApp")) {
      fit = 30;
      if (dores.has("resposta_lenta")) {
        fit += 30;
        motivos.push("Clientes esperando resposta");
      }
      if (dores.has("perguntas_repetidas")) {
        fit += 25;
        motivos.push("Equipe presa em perguntas repetidas");
      }
      if (
        ["100 a 500 por dia", "Mais de 500 por dia"].includes(d.volumeConversas)
      ) {
        fit += 15;
        motivos.push(`Volume de ${d.volumeConversas.toLowerCase()}`);
      }
      if (d.volumeConversas === "Menos de 20 por dia") {
        fit = Math.min(fit, 35);
        motivos.push("Volume baixo de conversas reduz o retorno");
      }
    }
    recs.push({ slug: "atendimento-whatsapp", fit, motivos });
  }

  // Agendamento
  {
    const motivos: string[] = [];
    let fit = 0;
    if (dores.has("agenda_manual")) {
      fit += 50;
      motivos.push("Agenda manual e faltas");
    }
    if (d.segmento.startsWith("Saúde")) {
      fit += 20;
      motivos.push("Operação baseada em consultas");
    }
    if (sistemas.has("Agenda online (Google, Outlook, Calendly)")) {
      fit += 10;
      motivos.push("Já usa agenda online integrável");
    }
    if (canais.has("WhatsApp")) fit += 10;
    if (dores.has("resposta_lenta") && fit > 0) fit += 10;
    recs.push({ slug: "agendamento", fit, motivos });
  }

  // Follow-up
  {
    const motivos: string[] = [];
    let fit = 0;
    if (d.propostasMes !== "Não trabalho com propostas") {
      if (dores.has("propostas_paradas")) {
        fit += 50;
        motivos.push("Propostas esfriando sem retorno");
      }
      if (d.propostasMes === "6 a 20") fit += 15;
      if (["21 a 50", "Mais de 50"].includes(d.propostasMes)) {
        fit += 25;
        motivos.push(`${d.propostasMes} propostas por mês`);
      }
      if (sistemas.has("CRM") || sistemas.has("Planilhas")) fit += 10;
      if (ticketAlto) {
        fit += 10;
        motivos.push("Ticket alto: cada proposta retomada paga a operação");
      }
    }
    recs.push({ slug: "follow-up", fit, motivos });
  }

  // Carrinho abandonado — exige venda online
  {
    const motivos: string[] = [];
    let fit = 0;
    if (
      canais.has("Loja virtual / checkout online") ||
      sistemas.has("Plataforma de e-commerce")
    ) {
      fit = 30;
      if (dores.has("carrinho_abandonado")) {
        fit += 50;
        motivos.push("Abandono de carrinho / Pix não pago");
      }
      if (d.operacao !== "B2B (vendo para empresas)") fit += 10;
      if (
        ["100 a 500 por dia", "Mais de 500 por dia"].includes(d.volumeConversas)
      )
        fit += 10;
    }
    recs.push({ slug: "carrinho-abandonado", fit, motivos });
  }

  // Instagram e YouTube
  {
    const motivos: string[] = [];
    let fit = 0;
    if (canais.has("Instagram / redes sociais")) {
      fit = 30;
      if (dores.has("redes_sem_resposta")) {
        fit += 50;
        motivos.push("Comentários e DMs sem resposta");
      }
      if (d.operacao !== "B2B (vendo para empresas)") fit += 10;
    }
    recs.push({ slug: "instagram-youtube", fit, motivos });
  }

  // Sob medida (FORJA.AI)
  {
    const motivos: string[] = [];
    let fit = 0;
    if (dores.has("processo_interno")) {
      fit += 45;
      motivos.push("Processo interno manual / retrabalho");
    }
    if (dores.has("dados_decisao")) {
      fit += 35;
      motivos.push("Decisão depende de juntar dados");
    }
    if (fit > 0 && sistemas.has("ERP")) fit += 10;
    if (fit > 0 && tamanhoGrande) fit += 10;
    recs.push({ slug: "sob-medida", fit, motivos });
  }

  return recs
    .map((r) => ({ ...r, fit: clamp(r.fit) }))
    .sort((a, b) => b.fit - a.fit);
}

export function avaliarAssessment(d: AssessmentData): ResultadoAssessment {
  const perfil =
    p(PESOS.tamanho, d.tamanho) +
    p(PESOS.faturamento, d.faturamento) +
    p(PESOS.ticket, d.ticket);
  const bant =
    p(PESOS.decisor, d.decisor) +
    p(PESOS.orcamento, d.orcamento) +
    p(PESOS.prazo, d.prazo);
  const clareza =
    !d.dores.includes("nao_sei") && d.gargalo.trim().length >= 60 ? 4 : 0;
  const dor =
    p(PESOS.custoDor, d.custoDor) + p(PESOS.jaTentou, d.jaTentou) + clareza;

  const score = clamp(perfil + bant + dor);
  const temperatura: Temperatura =
    score >= 70 ? "quente" : score >= 45 ? "morno" : "frio";

  const semDecisorNemVerba =
    d.decisor === "Preciso levar a outra pessoa" &&
    d.orcamento === "Ainda não tenho verba";
  const semTimingNemVerba =
    d.prazo === "Sem prazo definido" && d.orcamento === "Ainda não tenho verba";
  const microSemVerba =
    d.tamanho === "Só eu" &&
    d.faturamento === "Até R$ 360 mil" &&
    d.orcamento !== "Já tenho verba reservada";
  const classificacao: Classificacao =
    semDecisorNemVerba || semTimingNemVerba || microSemVerba
      ? "nao_pronta"
      : temperatura === "quente" && d.decisor !== "Preciso levar a outra pessoa"
        ? "forte"
        : "em_desenvolvimento";

  const recomendacoes = calcularFit(d)
    .filter((r) => r.fit >= 50)
    .slice(0, 3);

  const trilha: Trilha =
    d.dores.includes("nao_sei") ||
    recomendacoes.length === 0 ||
    recomendacoes.length >= 3 ||
    ["51 a 200", "201 a 500", "Mais de 500"].includes(d.tamanho)
      ? "completo"
      : recomendacoes.length === 1 && ["Só eu", "2 a 10"].includes(d.tamanho)
        ? "simplificado"
        : "segmentado";

  const { proximaAcao, slaHoras } =
    classificacao === "nao_pronta"
      ? {
          proximaAcao:
            "Nutrição: conteúdo + convite para a Virada Inteligente / TRILHA.AI",
          slaHoras: 72,
        }
      : temperatura === "quente"
        ? {
            proximaAcao:
              "Contato em até 1h útil oferecendo 2 horários para o diagnóstico de 45 min",
            slaHoras: 1,
          }
        : temperatura === "morno"
          ? {
              proximaAcao:
                "Contato no mesmo dia: confirmar BANT e agendar diagnóstico",
              slaHoras: 8,
            }
          : {
              proximaAcao:
                "Contato em até 48h para entender o momento; se não houver timing, nutrição",
              slaHoras: 48,
            };

  return {
    score,
    detalhe: { perfil, bant, dor },
    temperatura,
    classificacao,
    trilha,
    recomendacoes,
    proximaAcao,
    slaHoras,
  };
}

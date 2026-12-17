// SERVER ONLY — nunca importar em componente. Usa service role (bypassa RLS).
import { crmAdmin as supabaseAdmin } from "@/integrations/crm/client.server";
import type { Json } from "@/integrations/crm/types";
import {
  ASSESSMENT_VERSION,
  CONSENT_VERSION,
  type AssessmentData,
} from "@/validations/assessment";
import type { ContatoData } from "@/validations/contato";
import {
  avaliarAssessment,
  type ResultadoAssessment,
} from "@/services/assessmentScoring";

const STATUS_POS_ASSESSMENT = new Set([
  "contato_iniciado",
  "reuniao_agendada",
  "requisitos_mapeados",
  "proposta_enviada",
  "negociacao",
  "ganho",
]);

/**
 * Deduplicação: primeiro por e-mail; se não achar, pelo WhatsApp de um cadastro
 * sem e-mail (contato rápido que depois fez o diagnóstico vira o mesmo lead).
 */
async function buscarLeadExistente(
  email: string | undefined,
  whatsapp: string,
) {
  if (email) {
    const { data, error } = await supabaseAdmin
      .from("leads")
      .select("id, status")
      .eq("email", email)
      .maybeSingle();
    if (error) throw new Error("Falha ao consultar lead");
    if (data) return data;
  }
  const { data, error } = await supabaseAdmin
    .from("leads")
    .select("id, status")
    .eq("whatsapp", whatsapp)
    .is("anonimizado_em", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Falha ao consultar lead");
  return data;
}

async function excedeuLimite(leadId: string, tipo: string) {
  const desde = new Date(Date.now() - 10 * 60_000).toISOString();
  const { count } = await supabaseAdmin
    .from("lead_events")
    .select("id", { count: "exact", head: true })
    .eq("lead_id", leadId)
    .eq("tipo", tipo)
    .gte("created_at", desde);
  return (count ?? 0) >= 3;
}

export interface RegistroLead {
  leadId: string;
  resultado: ResultadoAssessment;
  novo: boolean;
}

export async function registrarAssessment(
  d: AssessmentData,
): Promise<RegistroLead> {
  const resultado = avaliarAssessment(d);
  const agora = new Date();
  const proximaAcaoEm = new Date(
    agora.getTime() + resultado.slaHoras * 3600_000,
  ).toISOString();

  const existente = await buscarLeadExistente(d.email, d.whatsapp);

  // Rate limit simples: no máximo 3 envios do mesmo lead em 10 minutos
  if (existente && (await excedeuLimite(existente.id, "assessment_recebido")))
    throw new Error("RATE_LIMIT");

  const statusFinal =
    resultado.classificacao === "nao_pronta"
      ? "nutricao"
      : "assessment_concluido";

  const campos = {
    formulario: "diagnostico",
    nome: d.nome,
    email: d.email,
    whatsapp: d.whatsapp,
    cargo: d.cargo,
    empresa: d.empresa,
    segmento: d.segmento,
    tamanho_empresa: d.tamanho,
    faturamento_faixa: d.faturamento,
    tipo_operacao: d.operacao,
    temperatura: resultado.temperatura,
    score: resultado.score,
    trilha: resultado.trilha,
    solucoes_recomendadas: resultado.recomendacoes.map((r) => r.slug),
    proxima_acao: resultado.proximaAcao,
    proxima_acao_em: proximaAcaoEm,
    origem: d.origem ?? d.comoConheceu ?? "site",
    utm_source: d.utmSource ?? null,
    utm_medium: d.utmMedium ?? null,
    utm_campaign: d.utmCampaign ?? null,
    consent_lgpd: true,
    consent_at: agora.toISOString(),
    consent_versao: CONSENT_VERSION,
    opt_in_whatsapp: d.optInWhatsapp,
  };

  let leadId: string;
  let novo = false;
  if (existente) {
    // Reenvio: atualiza dados, mas não rebaixa um lead que já está avançado no funil
    const status = STATUS_POS_ASSESSMENT.has(existente.status)
      ? existente.status
      : statusFinal;
    const { error } = await supabaseAdmin
      .from("leads")
      .update({ ...campos, status })
      .eq("id", existente.id);
    if (error) throw new Error("Falha ao atualizar lead");
    leadId = existente.id;
  } else {
    const { data, error } = await supabaseAdmin
      .from("leads")
      .insert({ ...campos, status: statusFinal })
      .select("id")
      .single();
    if (error || !data) throw new Error("Falha ao criar lead");
    leadId = data.id;
    novo = true;
  }

  // Respostas sem PII de contato (já estão na tabela leads)
  const {
    nome: _n,
    email: _e,
    whatsapp: _w,
    website: _h,
    consentLgpd: _c,
    ...respostas
  } = d;

  const { error: assErr } = await supabaseAdmin.from("assessments").insert({
    lead_id: leadId,
    versao: ASSESSMENT_VERSION,
    respostas: respostas as unknown as Json,
    score: resultado.score,
    score_detalhe: {
      ...resultado.detalhe,
      classificacao: resultado.classificacao,
      temperatura: resultado.temperatura,
    },
    recomendacoes: resultado.recomendacoes as unknown as Json,
    trilha: resultado.trilha,
  });
  if (assErr) throw new Error("Falha ao salvar assessment");

  await supabaseAdmin.from("lead_events").insert({
    lead_id: leadId,
    tipo: "assessment_recebido",
    canal: "site",
    ator: "sistema",
    payload: {
      score: resultado.score,
      temperatura: resultado.temperatura,
      classificacao: resultado.classificacao,
      novo,
    },
  });

  return { leadId, resultado, novo };
}

/**
 * Dispara a automação (n8n) com assinatura HMAC-SHA256 no header X-IntelliX-Signature.
 * Falha aqui NÃO derruba o envio do lead: o lead já está salvo e o painel mostra o SLA.
 */
async function enviarWebhook(leadId: string, payload: Record<string, unknown>) {
  const url = process.env["N8N_LEAD_WEBHOOK_URL"];
  const secret = process.env["N8N_WEBHOOK_SECRET"];
  if (!url || !secret) return;

  const body = JSON.stringify(payload);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(body),
  );
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  let ok = false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-intellix-signature": `sha256=${hex}`,
      },
      body,
      signal: AbortSignal.timeout(4000),
    });
    ok = res.ok;
  } catch {
    ok = false;
  }

  await supabaseAdmin.from("lead_events").insert({
    lead_id: leadId,
    tipo: ok ? "automacao_disparada" : "automacao_falhou",
    canal: "n8n",
    ator: "sistema",
    payload: {},
  });
}

export async function notificarAutomacao(
  reg: RegistroLead,
  d: AssessmentData,
  bookingUrl: string | null,
) {
  await enviarWebhook(reg.leadId, {
    evento: "assessment_recebido",
    lead_id: reg.leadId,
    novo: reg.novo,
    nome: d.nome,
    primeiro_nome: d.nome.split(" ")[0],
    empresa: d.empresa,
    whatsapp: d.whatsapp,
    email: d.email,
    opt_in_whatsapp: d.optInWhatsapp,
    score: reg.resultado.score,
    temperatura: reg.resultado.temperatura,
    classificacao: reg.resultado.classificacao,
    trilha: reg.resultado.trilha,
    recomendacoes: reg.resultado.recomendacoes.map((r) => r.slug),
    dores: d.dores,
    gargalo: d.gargalo,
    sla_horas: reg.resultado.slaHoras,
    booking_url: bookingUrl,
  });
}

// ─── Contato rápido (home / página de contato) ───────────────────────────────

export interface RegistroContato {
  leadId: string;
  novo: boolean;
}

export async function registrarContatoRapido(
  d: ContatoData,
): Promise<RegistroContato> {
  const existente = await buscarLeadExistente(d.email, d.whatsapp);
  const agora = new Date();

  if (existente) {
    if (await excedeuLimite(existente.id, "contato_site"))
      throw new Error("RATE_LIMIT");
    // Lead já conhecido: não sobrescreve dados do diagnóstico, só registra o novo contato
    await supabaseAdmin.from("lead_events").insert({
      lead_id: existente.id,
      tipo: "contato_site",
      canal: "site",
      ator: "sistema",
      payload: {
        pagina: d.pagina,
        ...(d.interesse ? { interesse: d.interesse } : {}),
      },
    });
    return { leadId: existente.id, novo: false };
  }

  const { data, error } = await supabaseAdmin
    .from("leads")
    .insert({
      formulario: "contato_rapido",
      pagina_origem: d.pagina,
      nome: d.nome,
      whatsapp: d.whatsapp,
      email: d.email ?? null,
      empresa: d.empresa ?? null,
      status: "novo",
      proxima_acao: d.interesse
        ? `Lista de espera: ${d.interesse.replace("virada-", "Virada ").replace("nivel-", "nível ")}`
        : "Responder no WhatsApp e convidar para o diagnóstico",
      proxima_acao_em: new Date(agora.getTime() + 3600_000).toISOString(),
      origem: d.pagina,
      utm_source: d.utmSource ?? null,
      utm_medium: d.utmMedium ?? null,
      utm_campaign: d.utmCampaign ?? null,
      consent_lgpd: true,
      consent_at: agora.toISOString(),
      consent_versao: CONSENT_VERSION,
      opt_in_whatsapp: true, // a própria pessoa inicia a conversa no WhatsApp
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("Falha ao criar lead");

  await supabaseAdmin.from("lead_events").insert({
    lead_id: data.id,
    tipo: "contato_site",
    canal: "site",
    ator: "sistema",
    payload: {
      pagina: d.pagina,
      ...(d.interesse ? { interesse: d.interesse } : {}),
    },
  });
  return { leadId: data.id, novo: true };
}

/** Só alerta o consultor (sem cadência automática: a pessoa já abriu o WhatsApp). */
export async function alertarContato(reg: RegistroContato, d: ContatoData) {
  if (!reg.novo) return;
  await enviarWebhook(reg.leadId, {
    evento: "contato_rapido",
    lead_id: reg.leadId,
    novo: true,
    nome: d.nome,
    primeiro_nome: d.nome.split(" ")[0],
    empresa: d.empresa ?? "—",
    whatsapp: d.whatsapp,
    email: d.email ?? null,
    opt_in_whatsapp: false, // impede a cadência D0/D3/D7 no n8n
    score: "—",
    temperatura: "contato",
    classificacao: "contato_rapido",
    trilha: "—",
    recomendacoes: [],
    dores: [],
    gargalo: `Contato rápido pelo site (${d.pagina}). Sem diagnóstico ainda.`,
    sla_horas: 1,
    booking_url: null,
  });
}

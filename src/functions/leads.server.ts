// SERVER ONLY — nunca importar em componente. Usa service role (bypassa RLS).
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import {
  ASSESSMENT_VERSION,
  CONSENT_VERSION,
  type AssessmentData,
} from "@/validations/assessment";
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

  const { data: existente, error: selErr } = await supabaseAdmin
    .from("leads")
    .select("id, status")
    .eq("email", d.email)
    .maybeSingle();
  if (selErr) throw new Error("Falha ao consultar lead");

  // Rate limit simples: no máximo 3 envios do mesmo e-mail em 10 minutos
  if (existente) {
    const desde = new Date(agora.getTime() - 10 * 60_000).toISOString();
    const { count } = await supabaseAdmin
      .from("lead_events")
      .select("id", { count: "exact", head: true })
      .eq("lead_id", existente.id)
      .eq("tipo", "assessment_recebido")
      .gte("created_at", desde);
    if ((count ?? 0) >= 3) throw new Error("RATE_LIMIT");
  }

  const statusFinal =
    resultado.classificacao === "nao_pronta"
      ? "nutricao"
      : "assessment_concluido";

  const campos = {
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
export async function notificarAutomacao(
  reg: RegistroLead,
  d: AssessmentData,
  bookingUrl: string | null,
) {
  const url = process.env["N8N_LEAD_WEBHOOK_URL"];
  const secret = process.env["N8N_WEBHOOK_SECRET"];
  if (!url || !secret) return;

  const body = JSON.stringify({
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
    lead_id: reg.leadId,
    tipo: ok ? "automacao_disparada" : "automacao_falhou",
    canal: "n8n",
    ator: "sistema",
    payload: {},
  });
}

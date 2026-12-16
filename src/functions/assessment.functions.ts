import { createServerFn } from "@tanstack/react-start";
import { assessmentSchema } from "@/validations/assessment";
import type { Recomendacao, Trilha } from "@/services/assessmentScoring";

export interface RespostaAssessment {
  ok: true;
  recomendacoes: Recomendacao[];
  trilha: Trilha;
  prontoParaReuniao: boolean;
  bookingUrl: string | null;
}

/**
 * Recebe o diagnóstico do site. Validação Zod + score no servidor.
 * O cliente nunca envia score/temperatura; recebe só as recomendações para exibir.
 */
export const enviarAssessment = createServerFn({ method: "POST" })
  .validator(assessmentSchema)
  .handler(async ({ data }): Promise<RespostaAssessment> => {
    const bookingUrl = process.env["BOOKING_URL"] ?? null;

    // Honeypot preenchido: finge sucesso e descarta
    if (data.website) {
      return {
        ok: true,
        recomendacoes: [],
        trilha: "completo",
        prontoParaReuniao: false,
        bookingUrl: null,
      };
    }

    const { registrarAssessment, notificarAutomacao } =
      await import("./leads.server");

    let reg;
    try {
      reg = await registrarAssessment(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "erro";
      // Log sem PII
      console.error("[assessment] falha ao registrar:", msg);
      throw new Error(
        msg === "RATE_LIMIT"
          ? "Muitos envios seguidos. Tente novamente em alguns minutos."
          : "Não foi possível salvar seu diagnóstico agora.",
      );
    }

    await notificarAutomacao(reg, data, bookingUrl);

    return {
      ok: true,
      recomendacoes: reg.resultado.recomendacoes,
      trilha: reg.resultado.trilha,
      prontoParaReuniao: reg.resultado.classificacao !== "nao_pronta",
      bookingUrl,
    };
  });

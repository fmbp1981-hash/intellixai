import { createServerFn } from "@tanstack/react-start";
import { contatoSchema } from "@/validations/contato";

/** Contato rápido do site: grava o lead e alerta o consultor. Nunca devolve dados do banco. */
export const enviarContato = createServerFn({ method: "POST" })
  .validator(contatoSchema)
  .handler(async ({ data }): Promise<{ ok: true }> => {
    if (data.website) return { ok: true }; // honeypot

    const { registrarContatoRapido, alertarContato } =
      await import("./leads.server");
    try {
      const reg = await registrarContatoRapido(data);
      await alertarContato(reg, data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "erro";
      console.error("[contato] falha ao registrar:", msg); // sem PII
      throw new Error(
        msg === "RATE_LIMIT"
          ? "Muitos envios seguidos."
          : "Falha ao salvar contato.",
      );
    }
    return { ok: true };
  });

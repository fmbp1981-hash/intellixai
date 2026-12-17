import { z } from "zod";

/** Contato rápido do site (home e página de contato): só o essencial para retornar. */
export const contatoSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .transform((v) => (v.length === 10 || v.length === 11 ? `55${v}` : v))
    .pipe(z.string().regex(/^\d{12,15}$/, "WhatsApp inválido")),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(254)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  empresa: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  pagina: z.enum(["home", "contato", "agentes-ia", "virada", "outra"]),
  /** Interesse específico (ex.: lista de espera da Virada nível 2/3). Lista fechada para não aceitar texto livre. */
  interesse: z
    .enum(["virada-nivel-1", "virada-nivel-2", "virada-nivel-3"])
    .optional(),
  consentLgpd: z.literal(true, {
    errorMap: () => ({ message: "Consentimento obrigatório" }),
  }),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export type ContatoInput = z.input<typeof contatoSchema>;
export type ContatoData = z.output<typeof contatoSchema>;

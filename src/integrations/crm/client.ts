// Cliente do navegador para o painel do CRM (chave pública; acesso controlado por RLS + crm_admins).
// storageKey próprio para não colidir com a sessão do cliente do Lovable Cloud.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const URL = import.meta.env["VITE_CRM_SUPABASE_URL"] as string | undefined;
const KEY = import.meta.env["VITE_CRM_SUPABASE_PUBLISHABLE_KEY"] as
  string | undefined;

export const crmConfigurado = Boolean(URL && KEY);

export const crm: SupabaseClient<Database> = createClient<Database>(
  URL ?? "https://crm-nao-configurado.invalid",
  KEY ?? "crm-nao-configurado",
  {
    auth: {
      storageKey: "intellix-crm-auth",
      persistSession: true,
      autoRefreshToken: true,
    },
  },
);

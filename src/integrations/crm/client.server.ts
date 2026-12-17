// SERVER ONLY — cliente do Supabase do CRM com service role (bypassa RLS).
// Importar apenas via import() dinâmico dentro de handlers de server functions.
// Banco próprio da IntelliX (fora do Lovable Cloud): variáveis CRM_* sem prefixo VITE_.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { CRM_PUBLIC_URL } from "./config";

let _client: SupabaseClient<Database> | undefined;

function criar(): SupabaseClient<Database> {
  const url = process.env["CRM_SUPABASE_URL"] || CRM_PUBLIC_URL;
  const key = process.env["CRM_SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) {
    const faltando = [
      !url && "CRM_SUPABASE_URL",
      !key && "CRM_SUPABASE_SERVICE_ROLE_KEY",
    ]
      .filter(Boolean)
      .join(", ");
    console.error(`[CRM] variáveis ausentes no servidor: ${faltando}`);
    throw new Error("CRM não configurado");
  }
  return createClient<Database>(url, key, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export const crmAdmin = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    if (!_client) _client = criar();
    return Reflect.get(_client, prop, receiver);
  },
});

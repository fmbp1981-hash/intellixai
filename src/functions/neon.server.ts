// SERVER ONLY — nunca importar em componente/hook. A URL contém usuário e senha do banco.
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | undefined;

export function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const url = process.env["NEON_DATABASE_URL"];
    if (!url) throw new Error("NEON_DATABASE_URL não configurada no servidor");
    _sql = neon(url);
  }
  return _sql;
}

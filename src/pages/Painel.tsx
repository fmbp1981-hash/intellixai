import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "@/lib/helmet-compat";
import { crm as supabase, crmConfigurado } from "@/integrations/crm/client";
import type { Database, Tables } from "@/integrations/crm/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SOLUCAO_POR_SLUG, type SolucaoSlug } from "@/data/solucoesMyHub";
import {
  Loader2,
  LogOut,
  MessageCircle,
  RefreshCw,
  X,
  CalendarPlus,
} from "lucide-react";

/**
 * Back-office local (substitui o CRM MyHub enquanto não há acesso).
 * Segurança: a autorização é do BANCO (RLS + crm_admins). Este front só exibe.
 * Usuário logado que não está em crm_admins recebe listas vazias.
 */

type Lead = Tables<"leads">;
type Evento = Tables<"lead_events">;
type Assessment = Tables<"assessments">;
type Status = Database["public"]["Enums"]["lead_status"];

const STATUS: { v: Status; l: string; cor: string }[] = [
  { v: "novo", l: "Novo", cor: "bg-slate-500" },
  { v: "assessment_concluido", l: "Assessment concluído", cor: "bg-sky-500" },
  { v: "contato_iniciado", l: "Contato iniciado", cor: "bg-cyan-500" },
  { v: "reuniao_agendada", l: "Reunião agendada", cor: "bg-violet-500" },
  { v: "requisitos_mapeados", l: "Requisitos mapeados", cor: "bg-indigo-500" },
  { v: "proposta_enviada", l: "Proposta enviada", cor: "bg-amber-500" },
  { v: "negociacao", l: "Negociação", cor: "bg-orange-500" },
  { v: "ganho", l: "Cliente (ganho)", cor: "bg-emerald-500" },
  { v: "perdido", l: "Perdido", cor: "bg-red-500" },
  { v: "desqualificado", l: "Desqualificado", cor: "bg-zinc-600" },
  { v: "nutricao", l: "Nutrição", cor: "bg-teal-700" },
];
const STATUS_LABEL = Object.fromEntries(STATUS.map((s) => [s.v, s])) as Record<
  Status,
  (typeof STATUS)[number]
>;
const TEMP_COR: Record<string, string> = {
  quente: "text-red-400",
  morno: "text-amber-400",
  frio: "text-sky-400",
};

const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
const inputCls = "bg-white/6 border-white/12 text-white";

function Login({ onOk }: { onOk: () => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4">
      <form
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/4 p-8 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setErro(null);
          const { error } = await supabase.auth.signInWithPassword({
            email,
            password: senha,
          });
          setLoading(false);
          if (error) setErro("Credenciais inválidas.");
          else onOk();
        }}
      >
        <h1 className="text-xl font-bold text-white">Painel IntelliX · CRM</h1>
        <Input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
        <Input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className={inputCls}
        />
        {erro && <p className="text-sm text-red-400">{erro}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
        </Button>
      </form>
    </div>
  );
}

function Detalhe({
  lead,
  onClose,
  onChanged,
}: {
  lead: Lead;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [nota, setNota] = useState("");
  const [reuniao, setReuniao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const [ev, as] = await Promise.all([
      supabase
        .from("lead_events")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("assessments")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    setEventos(ev.data ?? []);
    setAssessment(as.data ?? null);
  }, [lead.id]);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  const registrar = async (
    tipo: string,
    payload: Record<string, string> = {},
  ) => {
    await supabase.from("lead_events").insert({
      lead_id: lead.id,
      tipo,
      canal: "painel",
      ator: "consultor",
      payload,
    });
  };

  const mudarStatus = async (status: Status) => {
    setSalvando(true);
    await supabase.from("leads").update({ status }).eq("id", lead.id);
    await registrar("status_alterado", { de: lead.status, para: status });
    setSalvando(false);
    onChanged();
  };

  const agendar = async () => {
    if (!reuniao) return;
    setSalvando(true);
    const inicio = new Date(reuniao).toISOString();
    await supabase
      .from("meetings")
      .insert({ lead_id: lead.id, inicio, tipo: "discovery", duracao_min: 45 });
    await supabase
      .from("leads")
      .update({
        status: "reuniao_agendada",
        proxima_acao: "Diagnóstico de 45 min",
        proxima_acao_em: inicio,
      })
      .eq("id", lead.id);
    await registrar("reuniao_agendada", { inicio });
    setReuniao("");
    setSalvando(false);
    onChanged();
  };

  const primeiroNome = lead.nome.split(" ")[0];
  const recs = (lead.solucoes_recomendadas as SolucaoSlug[])
    .map((s) => SOLUCAO_POR_SLUG[s]?.nome)
    .filter(Boolean);
  const msg =
    lead.formulario === "contato_rapido"
      ? `Oi, ${primeiroNome}! Aqui é o Felipe, da IntelliX.AI, consultoria de IA credenciada pela MyHub.Solutions, do Grupo Primo. Recebi seu contato pelo site. Para eu já chegar na conversa com hipóteses para o seu negócio, você consegue responder este diagnóstico de 5 minutos? https://intellixai.com.br/diagnostico?origem=whatsapp`
      : `Oi, ${primeiroNome}! Aqui é o Felipe, da IntelliX.AI, consultoria de IA credenciada pela MyHub.Solutions, do Grupo Primo. Recebi seu diagnóstico${lead.empresa ? ` da ${lead.empresa}` : ""} e já vi alguns pontos onde a IA pode ajudar. Podemos marcar a conversa de 45 minutos? Tenho horário amanhã às 10h ou às 15h.`;
  const respostas = (assessment?.respostas ?? {}) as Record<string, unknown>;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-2xl h-full overflow-y-auto bg-[#0A1525] border-l border-white/10 p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">{lead.nome}</h2>
            <p className="text-white/50">
              {[lead.cargo, lead.empresa].filter(Boolean).join(" · ") ||
                "Contato rápido pelo site"}
            </p>
            <p className="text-sm text-white/40 mt-1">
              {lead.email ?? "sem e-mail"} · +{lead.whatsapp}
            </p>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white">
            <X />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-white/40">Score</p>
            <p className="text-2xl font-black text-white">
              {lead.score ?? "—"}
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-white/40">Temperatura</p>
            <p
              className={`text-lg font-bold capitalize ${TEMP_COR[lead.temperatura ?? ""] ?? "text-white"}`}
            >
              {lead.temperatura ?? "—"}
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-white/40">Trilha discovery</p>
            <p className="text-lg font-bold text-white capitalize">
              {lead.trilha ?? "—"}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 p-4 space-y-2 text-sm">
          <p className="text-white/40 text-xs uppercase tracking-wider">
            Próxima ação
          </p>
          <p className="text-white">
            {lead.proxima_acao ?? "—"}{" "}
            <span className="text-white/40">
              até {fmt(lead.proxima_acao_em)}
            </span>
          </p>
          <p className="text-white/40 text-xs uppercase tracking-wider pt-2">
            Soluções indicadas
          </p>
          <p className="text-white/80">
            {recs.length
              ? recs.join(" · ")
              : "Nenhuma clara: discovery completo"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void registrar("whatsapp_manual")}
          >
            <Button className="bg-[#25D366] hover:bg-[#20BD5A] text-white">
              <MessageCircle className="w-4 h-4 mr-2" />
              WhatsApp com roteiro
            </Button>
          </a>
          <Select
            value={lead.status}
            onValueChange={(v) => void mudarStatus(v as Status)}
            disabled={salvando}
          >
            <SelectTrigger className={`${inputCls} w-56`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#0D1830] border-white/15">
              {STATUS.map((s) => (
                <SelectItem key={s.v} value={s.v} className="text-white">
                  {s.l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <p className="text-xs text-white/40 mb-1">
              Registrar diagnóstico de 45 min
            </p>
            <Input
              type="datetime-local"
              value={reuniao}
              onChange={(e) => setReuniao(e.target.value)}
              className={inputCls}
            />
          </div>
          <Button
            onClick={() => void agendar()}
            disabled={!reuniao || salvando}
          >
            <CalendarPlus className="w-4 h-4 mr-2" />
            Agendar
          </Button>
        </div>

        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Respostas do assessment ({assessment?.versao ?? "—"})
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {Object.entries(respostas).map(([k, v]) => (
              <div key={k} className={k === "gargalo" ? "sm:col-span-2" : ""}>
                <dt className="text-white/35 text-xs">{k}</dt>
                <dd className="text-white/80 whitespace-pre-wrap">
                  {Array.isArray(v) ? v.join(", ") : String(v ?? "—")}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Anotação
          </p>
          <Textarea
            rows={3}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className={inputCls}
            placeholder="O que já sei / o que preciso descobrir / divergências com o assessment"
          />
          <Button
            size="sm"
            className="mt-2"
            disabled={!nota.trim()}
            onClick={async () => {
              await registrar("nota", { texto: nota.trim() });
              setNota("");
              void carregar();
            }}
          >
            Salvar nota
          </Button>
        </div>

        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Linha do tempo
          </p>
          <ul className="space-y-2">
            {eventos.map((e) => (
              <li
                key={e.id}
                className="text-sm border-l-2 border-white/10 pl-3"
              >
                <span className="text-white/80">{e.tipo}</span>{" "}
                <span className="text-white/35">
                  · {e.canal} · {fmt(e.created_at)}
                </span>
                {e.tipo === "nota" && (
                  <p className="text-white/60">
                    {String(
                      (e.payload as Record<string, unknown>)?.["texto"] ?? "",
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

export default function Painel() {
  const [sessao, setSessao] = useState<boolean | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filtro, setFiltro] = useState<Status | "todos">("todos");
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void supabase.auth
      .getSession()
      .then(({ data }) => setSessao(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setSessao(!!s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const carregar = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("leads")
      .select("*")
      .is("anonimizado_em", null)
      .order("created_at", { ascending: false })
      .limit(500);
    setLeads(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => {
    if (sessao) void carregar();
  }, [sessao, carregar]);

  const contagem = useMemo(() => {
    const c: Partial<Record<Status, number>> = {};
    leads.forEach((l) => {
      c[l.status] = (c[l.status] ?? 0) + 1;
    });
    return c;
  }, [leads]);

  const visiveis = leads.filter(
    (l) =>
      (filtro === "todos" || l.status === filtro) &&
      (!busca ||
        `${l.nome} ${l.empresa ?? ""} ${l.email ?? ""} ${l.whatsapp}`
          .toLowerCase()
          .includes(busca.toLowerCase())),
  );

  const atrasado = (l: Lead) =>
    l.proxima_acao_em &&
    new Date(l.proxima_acao_em) < new Date() &&
    !["ganho", "perdido", "desqualificado", "nutricao"].includes(l.status);

  if (!crmConfigurado)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4 text-center">
        <p className="text-white/60 max-w-md">
          CRM não configurado: defina VITE_CRM_SUPABASE_URL e
          VITE_CRM_SUPABASE_PUBLISHABLE_KEY no ambiente do site.
        </p>
      </div>
    );
  if (sessao === null) return <div className="min-h-screen bg-[#060D1A]" />;
  if (!sessao) return <Login onOk={() => setSessao(true)} />;

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      <Helmet>
        <title>Painel CRM | IntelliX.AI</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold">IntelliX.AI · CRM de diagnósticos</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void carregar()}
            className="border-white/15 text-white/70"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void supabase.auth.signOut()}
            className="border-white/15 text-white/70"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFiltro("todos")}
            className={`px-3 py-1.5 rounded-lg text-sm border ${filtro === "todos" ? "border-white/40 bg-white/10" : "border-white/10"}`}
          >
            Todos ({leads.length})
          </button>
          {STATUS.map((s) => (
            <button
              key={s.v}
              onClick={() => setFiltro(s.v)}
              className={`px-3 py-1.5 rounded-lg text-sm border flex items-center gap-2 ${filtro === s.v ? "border-white/40 bg-white/10" : "border-white/10"}`}
            >
              <span className={`w-2 h-2 rounded-full ${s.cor}`} />
              {s.l} ({contagem[s.v] ?? 0})
            </button>
          ))}
        </div>

        <Input
          placeholder="Buscar por nome, empresa ou e-mail"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className={`${inputCls} max-w-md`}
        />

        {leads.length === 0 && !loading && (
          <p className="text-white/40 text-sm">
            Nenhum lead visível. Se você acabou de criar o usuário, confirme que
            ele está na tabela crm_admins.
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-left">
              <tr>
                <th className="p-3">Lead</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3">Soluções</th>
                <th className="p-3">Próxima ação</th>
                <th className="p-3">Entrada</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => setAberto(l)}
                  className="border-t border-white/5 hover:bg-white/5 cursor-pointer"
                >
                  <td className="p-3">
                    <p className="font-semibold">{l.nome}</p>
                    <p className="text-white/40 text-xs">
                      {l.empresa ?? "—"} ·{" "}
                      {l.formulario === "contato_rapido"
                        ? `contato (${l.pagina_origem ?? "site"})`
                        : "diagnóstico"}
                      {l.cliente_desde
                        ? ` · cliente desde ${new Date(l.cliente_desde).toLocaleDateString("pt-BR")}`
                        : ""}
                    </p>
                  </td>
                  <td className="p-3">
                    <span className="font-bold">{l.score ?? "—"}</span>{" "}
                    <span
                      className={`text-xs capitalize ${TEMP_COR[l.temperatura ?? ""] ?? ""}`}
                    >
                      {l.temperatura}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${STATUS_LABEL[l.status].cor}`}
                      />
                      {STATUS_LABEL[l.status].l}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-white/60">
                    {(l.solucoes_recomendadas as SolucaoSlug[])
                      .map((s) =>
                        SOLUCAO_POR_SLUG[s]?.nome.replace("Agente de ", ""),
                      )
                      .join(", ") || "—"}
                  </td>
                  <td
                    className={`p-3 text-xs ${atrasado(l) ? "text-red-400 font-semibold" : "text-white/60"}`}
                  >
                    {fmt(l.proxima_acao_em)}
                    {atrasado(l) ? " · atrasado" : ""}
                  </td>
                  <td className="p-3 text-xs text-white/40">
                    {fmt(l.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {aberto && (
        <Detalhe
          lead={aberto}
          onClose={() => setAberto(null)}
          onChanged={() => {
            void carregar();
            setAberto(null);
          }}
        />
      )}
    </div>
  );
}

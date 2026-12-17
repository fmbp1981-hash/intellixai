import { Helmet } from "@/lib/helmet-compat";
import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  MessageCircle,
  CalendarCheck,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { OPCOES, type AssessmentInput } from "@/validations/assessment";
import {
  enviarAssessment,
  type RespostaAssessment,
} from "@/functions/assessment.functions";
import { SOLUCAO_POR_SLUG } from "@/data/solucoesMyHub";

const WHATSAPP_NUMBER = "5581988514775";
const STEPS = ["Contato", "Empresa", "Operação", "Prioridades"] as const;

type Form = Omit<
  AssessmentInput,
  "consentLgpd" | "canais" | "sistemas" | "dores"
> & {
  canais: string[];
  sistemas: string[];
  dores: string[];
  consentLgpd: boolean;
};

const VAZIO: Form = {
  nome: "",
  empresa: "",
  cargo: "",
  email: "",
  whatsapp: "",
  segmento: "",
  tamanho: "",
  faturamento: "",
  operacao: "",
  timeVendas: "",
  canais: [],
  volumeConversas: "",
  propostasMes: "",
  ticket: "",
  sistemas: [],
  dores: [],
  gargalo: "",
  jaTentou: "",
  custoDor: "",
  decisor: "",
  orcamento: "",
  prazo: "",
  comoConheceu: undefined,
  consentLgpd: false,
  optInWhatsapp: true,
  website: "",
};

// ─── UI helpers ──────────────────────────────────────────────────────────────

const inputClass =
  "bg-white/6 border-white/12 text-white placeholder:text-white/30 focus:border-accent/60 focus:bg-white/8 transition-[border-color,background-color] duration-200 h-11";
const labelClass = "text-sm font-medium text-white/70 mb-1.5 block";

function Campo({
  label,
  value,
  onChange,
  opcoes,
  placeholder = "Selecione",
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  opcoes: readonly string[];
  placeholder?: string;
}) {
  return (
    <div>
      <Label className={labelClass}>{label}</Label>
      <Select {...(value ? { value } : {})} onValueChange={onChange}>
        <SelectTrigger className={inputClass}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-[#0D1830] border-white/15">
          {opcoes.map((o) => (
            <SelectItem
              key={o}
              value={o}
              className="text-white focus:bg-white/10"
            >
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Chips({
  label,
  hint,
  opcoes,
  selecionados,
  onToggle,
  max,
}: {
  label: string;
  hint?: string;
  opcoes: readonly { value: string; label: string }[];
  selecionados: string[];
  onToggle: (v: string) => void;
  max?: number;
}) {
  return (
    <div>
      <Label className={labelClass}>
        {label}{" "}
        {hint && <span className="text-white/35 font-normal">{hint}</span>}
      </Label>
      <div className="grid sm:grid-cols-2 gap-2.5 mt-2">
        {opcoes.map((o) => {
          const ativo = selecionados.includes(o.value);
          const bloqueado =
            !ativo && max !== undefined && selecionados.length >= max;
          return (
            <button
              key={o.value}
              type="button"
              disabled={bloqueado}
              onClick={() => onToggle(o.value)}
              className={`text-left px-4 py-3 rounded-xl border text-sm transition-[border-color,background-color] duration-200 flex items-start gap-2 ${
                ativo
                  ? "border-accent bg-accent/12 text-white"
                  : "border-white/10 bg-white/4 text-white/60 hover:border-white/25"
              } ${bloqueado ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <CheckCircle2
                className={`w-4 h-4 mt-0.5 flex-shrink-0 ${ativo ? "text-accent" : "text-white/20"}`}
              />
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const asChips = (arr: readonly string[]) =>
  arr.map((v) => ({ value: v, label: v }));

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="mb-10">
      <div className="flex items-center mb-3">
        {STEPS.map((_, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 border-2 transition-colors ${
                i + 1 < current
                  ? "bg-accent border-accent text-accent-foreground"
                  : i + 1 === current
                    ? "bg-accent/15 border-accent text-accent"
                    : "bg-white/4 border-white/15 text-white/35"
              }`}
            >
              {i + 1 < current ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 rounded-full ${i + 1 < current ? "bg-accent" : "bg-white/10"}`}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        {STEPS.map((l, i) => (
          <p
            key={l}
            className={`text-xs font-medium flex-1 ${i === 0 ? "text-left" : i === STEPS.length - 1 ? "text-right" : "text-center"} ${
              i + 1 === current
                ? "text-accent"
                : i + 1 < current
                  ? "text-white/50"
                  : "text-white/25"
            }`}
          >
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

// ─── Página ──────────────────────────────────────────────────────────────────

export default function Diagnostico() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [f, setF] = useState<Form>(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<RespostaAssessment | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) =>
    setF((p) => ({ ...p, [k]: v }));
  const toggle = (
    k: "canais" | "sistemas" | "dores",
    v: string,
    max?: number,
  ) =>
    setF((p) => {
      const atual = p[k];
      if (atual.includes(v)) return { ...p, [k]: atual.filter((x) => x !== v) };
      if (max && atual.length >= max) return p;
      // "Nenhum desses" é exclusivo
      if (k === "sistemas")
        return {
          ...p,
          sistemas:
            v === "Nenhum desses"
              ? [v]
              : [...atual.filter((x) => x !== "Nenhum desses"), v],
        };
      return { ...p, [k]: [...atual, v] };
    });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email);
  const foneOk = f.whatsapp.replace(/\D/g, "").length >= 10;
  const validos = [
    f.nome.trim().length >= 2 &&
      f.empresa.trim() &&
      f.cargo.trim().length >= 2 &&
      emailOk &&
      foneOk,
    f.segmento && f.tamanho && f.faturamento && f.operacao,
    f.timeVendas &&
      f.canais.length > 0 &&
      f.volumeConversas &&
      f.propostasMes &&
      f.ticket &&
      f.sistemas.length > 0,
    f.dores.length > 0 &&
      f.gargalo.trim().length >= 10 &&
      f.jaTentou &&
      f.custoDor &&
      f.decisor &&
      f.orcamento &&
      f.prazo &&
      f.consentLgpd,
  ].map(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validos[3] || enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      const res = await enviarAssessment({
        data: {
          ...f,
          consentLgpd: true,
          origem: searchParams.get("origem") ?? undefined,
          utmSource: searchParams.get("utm_source") ?? undefined,
          utmMedium: searchParams.get("utm_medium") ?? undefined,
          utmCampaign: searchParams.get("utm_campaign") ?? undefined,
        } as AssessmentInput,
      });
      setResultado(res);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar agora. Tente novamente.",
      );
    } finally {
      setEnviando(false);
    }
  };

  // ── Resultado ─────────────────────────────────────────────────────────────
  if (resultado) {
    const primeiroNome = f.nome.split(" ")[0];
    const msg = `Olá! Sou ${f.nome}, da ${f.empresa}. Acabei de fazer o diagnóstico no site da IntelliX.AI e quero agendar a conversa de 45 minutos.`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    const bookingUrl = resultado.bookingUrl
      ? `${resultado.bookingUrl}${resultado.bookingUrl.includes("?") ? "&" : "?"}name=${encodeURIComponent(f.nome)}&email=${encodeURIComponent(f.email)}`
      : null;

    return (
      <Layout>
        <Helmet>
          <title>Diagnóstico recebido | IntelliX.AI</title>
        </Helmet>
        <section className="min-h-[85vh] pt-16 pb-24 bg-[#060D1A] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/6 via-transparent to-primary/6 pointer-events-none" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-10">
                <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-8 h-8 text-accent" />
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-white mb-3">
                  Obrigado,{" "}
                  <span className="gradient-text-gold">{primeiroNome}</span>.
                </h1>
                <p className="text-white/60 text-lg leading-relaxed">
                  Seu diagnóstico foi salvo. Na conversa de 45 minutos a gente
                  transforma essas respostas em números: quanto o problema custa
                  hoje e onde a IA devolve tempo e venda.
                </p>
              </div>

              {resultado.recomendacoes.length > 0 && (
                <div className="mb-10">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent mb-4">
                    Onde vemos mais potencial para você
                  </p>
                  <div className="space-y-3">
                    {resultado.recomendacoes.map((r) => {
                      const s = SOLUCAO_POR_SLUG[r.slug];
                      return (
                        <div
                          key={r.slug}
                          className="rounded-2xl border border-white/10 bg-white/4 p-5"
                          style={{ borderLeft: `3px solid ${s.cor}` }}
                        >
                          <p className="text-white font-bold">{s.nome}</p>
                          <p className="text-white/55 text-sm mt-1">
                            {s.headline}
                          </p>
                          {r.motivos.length > 0 && (
                            <ul className="mt-3 space-y-1">
                              {r.motivos.map((m) => (
                                <li key={m} className="text-xs text-white/45">
                                  • {m}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-white/30 mt-3">
                    Indicação preliminar com base nas suas respostas. O escopo
                    final sai do mapeamento de requisitos.
                  </p>
                </div>
              )}

              {resultado.prontoParaReuniao ? (
                <div className="rounded-2xl border border-accent/25 bg-accent/5 p-6 text-center">
                  <p className="text-white font-bold text-lg mb-1">
                    Próximo passo: diagnóstico gratuito de 45 minutos
                  </p>
                  <p className="text-white/50 text-sm mb-6">
                    Se houver sócio ou outra pessoa na decisão, traga para a
                    conversa.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {bookingUrl && (
                      <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          size="lg"
                          className="w-full bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-7"
                        >
                          <CalendarCheck className="w-5 h-5 mr-2" /> Escolher
                          horário agora
                        </Button>
                      </a>
                    )}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        size="lg"
                        variant={bookingUrl ? "outline" : "default"}
                        className={
                          bookingUrl
                            ? "w-full border-[#25D366]/50 text-[#25D366] hover:bg-[#25D366]/10"
                            : "w-full bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold px-7"
                        }
                      >
                        <MessageCircle className="w-5 h-5 mr-2" /> Falar no
                        WhatsApp
                      </Button>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/4 p-6 text-center">
                  <p className="text-white font-bold text-lg mb-1">
                    Vamos manter contato
                  </p>
                  <p className="text-white/50 text-sm mb-6">
                    Pelo seu momento, o melhor primeiro passo é dominar a IA no
                    dia a dia antes de um projeto. Vamos te enviar conteúdos e
                    as próximas turmas da Virada Inteligente.
                  </p>
                  <Link to="/virada-inteligente">
                    <Button
                      variant="outline"
                      className="border-white/20 text-white/80"
                    >
                      Conhecer a Virada Inteligente
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  // ── Formulário ────────────────────────────────────────────────────────────
  return (
    <Layout>
      <Helmet>
        <title>
          Diagnóstico Gratuito de IA | IntelliX.AI · Consultoria credenciada
          MyHub.Solutions
        </title>
        <meta
          name="description"
          content="Responda em 5 minutos e descubra onde a IA tira trabalho manual e destrava vendas na sua empresa. Diagnóstico gratuito com consultor de IA credenciado pela MyHub.Solutions, do Grupo Primo."
        />
        <meta
          property="og:title"
          content="Diagnóstico Gratuito de IA | IntelliX.AI"
        />
        <meta
          property="og:url"
          content="https://intellixai.com.br/diagnostico"
        />
        <link rel="canonical" href="https://intellixai.com.br/diagnostico" />
      </Helmet>

      <section className="pt-20 pb-10 bg-[#060D1A] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/25 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs font-bold uppercase tracking-widest text-accent">
                Gratuito · 5 minutos
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white mb-4">
              Diagnóstico de <span className="gradient-text-gold">IA</span> para
              a sua empresa
            </h1>
            <p className="text-white/55 text-lg leading-relaxed">
              Problema antes de produto. Responda 4 etapas rápidas: mapeamos
              onde a IA gera resultado na sua operação e você sai com um horário
              para o diagnóstico de 45 minutos com um consultor credenciado
              MyHub.Solutions.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-24 bg-[#060D1A]">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <StepIndicator current={step} />

            <form onSubmit={handleSubmit} noValidate>
              {/* honeypot anti-bot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                value={f.website}
                onChange={(e) => set("website", e.target.value)}
              />

              <div className="rounded-2xl border border-white/8 bg-white/4 p-7 md:p-10">
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-white">
                        Seu contato
                      </h2>
                      <p className="text-sm text-white/40 mt-1">
                        Para o consultor falar com você.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="nome" className={labelClass}>
                          Nome completo *
                        </Label>
                        <Input
                          id="nome"
                          value={f.nome}
                          onChange={(e) => set("nome", e.target.value)}
                          placeholder="Seu nome"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <Label htmlFor="empresa" className={labelClass}>
                          Empresa *
                        </Label>
                        <Input
                          id="empresa"
                          value={f.empresa}
                          onChange={(e) => set("empresa", e.target.value)}
                          placeholder="Nome da empresa"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="cargo" className={labelClass}>
                        Cargo ou função *
                      </Label>
                      <Input
                        id="cargo"
                        value={f.cargo}
                        onChange={(e) => set("cargo", e.target.value)}
                        placeholder="Ex.: Sócio, Diretor comercial"
                        className={inputClass}
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="email" className={labelClass}>
                          E-mail profissional *
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={f.email}
                          onChange={(e) => set("email", e.target.value)}
                          placeholder="voce@empresa.com.br"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <Label htmlFor="whatsapp" className={labelClass}>
                          WhatsApp com DDD *
                        </Label>
                        <Input
                          id="whatsapp"
                          inputMode="tel"
                          value={f.whatsapp}
                          onChange={(e) => set("whatsapp", e.target.value)}
                          placeholder="(81) 99999-9999"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-white">
                        Sua empresa
                      </h2>
                      <p className="text-sm text-white/40 mt-1">
                        Contexto de porte e mercado.
                      </p>
                    </div>
                    <Campo
                      label="Setor *"
                      value={f.segmento}
                      onChange={(v) => set("segmento", v)}
                      opcoes={OPCOES.segmento}
                    />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Campo
                        label="Número de pessoas *"
                        value={f.tamanho}
                        onChange={(v) => set("tamanho", v)}
                        opcoes={OPCOES.tamanho}
                      />
                      <Campo
                        label="Faturamento anual *"
                        value={f.faturamento}
                        onChange={(v) => set("faturamento", v)}
                        opcoes={OPCOES.faturamento}
                      />
                    </div>
                    <Campo
                      label="Para quem você vende? *"
                      value={f.operacao}
                      onChange={(v) => set("operacao", v)}
                      opcoes={OPCOES.operacao}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="mb-2">
                      <h2 className="text-xl font-bold text-white">
                        Sua operação comercial
                      </h2>
                      <p className="text-sm text-white/40 mt-1">
                        Isso nos diz qual solução cabe no seu processo — e qual
                        não cabe.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Campo
                        label="Time de vendas *"
                        value={f.timeVendas}
                        onChange={(v) => set("timeVendas", v)}
                        opcoes={OPCOES.timeVendas}
                      />
                      <Campo
                        label="Ticket médio *"
                        value={f.ticket}
                        onChange={(v) => set("ticket", v)}
                        opcoes={OPCOES.ticket}
                      />
                    </div>
                    <Chips
                      label="Por onde você vende e atende? *"
                      hint="(marque todos)"
                      opcoes={asChips(OPCOES.canais)}
                      selecionados={f.canais}
                      onToggle={(v) => toggle("canais", v)}
                    />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Campo
                        label="Conversas com clientes por dia *"
                        value={f.volumeConversas}
                        onChange={(v) => set("volumeConversas", v)}
                        opcoes={OPCOES.volumeConversas}
                      />
                      <Campo
                        label="Propostas enviadas por mês *"
                        value={f.propostasMes}
                        onChange={(v) => set("propostasMes", v)}
                        opcoes={OPCOES.propostasMes}
                      />
                    </div>
                    <Chips
                      label="Sistemas que você usa *"
                      hint="(marque todos)"
                      opcoes={asChips(OPCOES.sistemas)}
                      selecionados={f.sistemas}
                      onToggle={(v) => toggle("sistemas", v)}
                    />
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div className="mb-2">
                      <h2 className="text-xl font-bold text-white">
                        Onde dói e o seu momento
                      </h2>
                      <p className="text-sm text-white/40 mt-1">
                        Dor sem número não vira projeto. Seja direto.
                      </p>
                    </div>
                    <Chips
                      label="Maiores desafios hoje *"
                      hint="(até 3)"
                      opcoes={OPCOES.dores}
                      max={3}
                      selecionados={f.dores}
                      onToggle={(v) => toggle("dores", v, 3)}
                    />
                    <div>
                      <Label htmlFor="gargalo" className={labelClass}>
                        Qual é o maior gargalo? Conte o último caso real. *
                      </Label>
                      <Textarea
                        id="gargalo"
                        rows={4}
                        value={f.gargalo}
                        onChange={(e) => set("gargalo", e.target.value)}
                        placeholder="Ex.: Recebemos uns 60 pedidos de orçamento por semana no WhatsApp, metade fica sem resposta até o dia seguinte e perdemos para o concorrente..."
                        className={`${inputClass} h-auto resize-none`}
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Campo
                        label="Quanto esse problema custa por mês? *"
                        value={f.custoDor}
                        onChange={(v) => set("custoDor", v)}
                        opcoes={OPCOES.custoDor}
                      />
                      <Campo
                        label="Já tentou resolver? *"
                        value={f.jaTentou}
                        onChange={(v) => set("jaTentou", v)}
                        opcoes={OPCOES.jaTentou}
                      />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-5">
                      <Campo
                        label="Quem decide? *"
                        value={f.decisor}
                        onChange={(v) => set("decisor", v)}
                        opcoes={OPCOES.decisor}
                      />
                      <Campo
                        label="Orçamento *"
                        value={f.orcamento}
                        onChange={(v) => set("orcamento", v)}
                        opcoes={OPCOES.orcamento}
                      />
                      <Campo
                        label="Quando começar? *"
                        value={f.prazo}
                        onChange={(v) => set("prazo", v)}
                        opcoes={OPCOES.prazo}
                      />
                    </div>
                    <Campo
                      label="Como conheceu a IntelliX.AI?"
                      value={f.comoConheceu}
                      onChange={(v) => set("comoConheceu", v)}
                      opcoes={OPCOES.comoConheceu}
                      placeholder="Opcional"
                    />

                    <div className="space-y-3 pt-2 border-t border-white/8">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <Checkbox
                          checked={f.consentLgpd}
                          onCheckedChange={(v) =>
                            set("consentLgpd", v === true)
                          }
                          className="mt-0.5 border-white/30"
                        />
                        <span className="text-xs text-white/55 leading-relaxed">
                          Autorizo a IntelliX.AI a usar estes dados para
                          analisar meu diagnóstico e entrar em contato sobre
                          ele, conforme a{" "}
                          <Link
                            to="/privacidade"
                            className="text-accent underline"
                          >
                            Política de Privacidade
                          </Link>
                          . *
                        </span>
                      </label>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <Checkbox
                          checked={f.optInWhatsapp}
                          onCheckedChange={(v) =>
                            set("optInWhatsapp", v === true)
                          }
                          className="mt-0.5 border-white/30"
                        />
                        <span className="text-xs text-white/55 leading-relaxed">
                          Aceito receber o contato e lembretes da reunião pelo
                          WhatsApp.
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {erro && (
                  <p className="mt-6 text-sm text-red-400" role="alert">
                    {erro}
                  </p>
                )}

                <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/8">
                  {step > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setStep((s) => s - 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="border-white/15 text-white/60 hover:border-white/30 hover:text-white hover:bg-white/5"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
                    </Button>
                  ) : (
                    <div />
                  )}

                  {step < STEPS.length ? (
                    <Button
                      type="button"
                      onClick={() => {
                        setStep((s) => s + 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      disabled={!validos[step - 1]}
                      className="bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-6 disabled:opacity-40 group"
                    >
                      Próximo{" "}
                      <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={!validos[3] || enviando}
                      className="bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-6 disabled:opacity-40"
                    >
                      {enviando ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CalendarCheck className="w-4 h-4 mr-2" />
                      )}
                      {enviando ? "Enviando..." : "Ver resultado e agendar"}
                    </Button>
                  )}
                </div>
              </div>
            </form>

            <p className="text-xs text-white/30 text-center mt-5 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Dados tratados conforme a
              LGPD. Sem spam e sem venda de lista.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}

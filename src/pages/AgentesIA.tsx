import { useMemo, useState } from "react";
import { Helmet } from "@/lib/helmet-compat";
import { Layout } from "@/components/layout/Layout";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowRight,
  BarChart3,
  Check,
  X,
  Plug,
  Calculator,
} from "lucide-react";
import { SOLUCOES } from "@/data/solucoesMyHub";
import { MyHubSection } from "@/components/home/MyHubSection";

const etapas = [
  {
    n: "01",
    t: "Diagnóstico online",
    d: "Você responde o assessment em 5 minutos. Ele já chega ao consultor com o seu contexto.",
  },
  {
    n: "02",
    t: "Conversa de 45 minutos",
    d: "Entendemos o processo, colocamos número na dor e definimos o caso de uso. Traga quem decide.",
  },
  {
    n: "03",
    t: "Mapeamento de requisitos",
    d: "Levantamos sistemas, integrações, dados e quem será o responsável interno pela solução.",
  },
  {
    n: "04",
    t: "Proposta",
    d: "Escopo, investimento de implantação e manutenção, com a linha de base que vamos medir.",
  },
  {
    n: "05",
    t: "Aceite formal",
    d: "Aceite e pagamento pela plataforma MyHub, com nota fiscal e termos claros.",
  },
  {
    n: "06",
    t: "Implantação",
    d: "Regras do negócio, conexão com seus sistemas, testes com casos reais e ajuste nas primeiras semanas.",
  },
  {
    n: "07",
    t: "Acompanhamento",
    d: "Manutenção mensal, evolução da solução e resultado medido contra o ponto de partida.",
  },
];

const brl = (n: number) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });

function ContaDeValor() {
  const [propostas, setPropostas] = useState("20");
  const [ticket, setTicket] = useState("8000");
  const [conversas, setConversas] = useState("800");
  const [minutos, setMinutos] = useState("3");

  const parados = useMemo(
    () => (Number(propostas) || 0) * (Number(ticket) || 0),
    [propostas, ticket],
  );
  const horas = useMemo(
    () => ((Number(conversas) || 0) * (Number(minutos) || 0)) / 60 / 2,
    [conversas, minutos],
  );

  const field = "bg-white/6 border-white/12 text-white h-11";
  return (
    <section className="py-20 bg-[#071122]">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/25 mb-5">
              <Calculator className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold text-accent">
                Conta de valor
              </span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">
              Dor sem número não vira projeto
            </h2>
            <p className="text-white/50">
              Simule com os seus números. No diagnóstico refinamos essa conta
              com você.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/8 bg-white/4 p-7">
              <p className="text-white font-bold mb-1">
                Propostas esperando retomada
              </p>
              <p className="text-xs text-white/40 mb-5">Agente de Follow-Up</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <Label className="text-xs text-white/60">
                    Propostas sem resposta/mês
                  </Label>
                  <Input
                    inputMode="numeric"
                    value={propostas}
                    onChange={(e) => setPropostas(e.target.value)}
                    className={field}
                  />
                </div>
                <div>
                  <Label className="text-xs text-white/60">
                    Ticket médio (R$)
                  </Label>
                  <Input
                    inputMode="numeric"
                    value={ticket}
                    onChange={(e) => setTicket(e.target.value)}
                    className={field}
                  />
                </div>
              </div>
              <p className="text-sm text-white/50">
                Vendas paradas no pipeline todo mês
              </p>
              <p className="text-3xl font-black gradient-text-gold">
                {brl(parados)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/4 p-7">
              <p className="text-white font-bold mb-1">
                Capacidade liberada da equipe
              </p>
              <p className="text-xs text-white/40 mb-5">
                Agente de Atendimento · considerando metade das conversas
                assumidas
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <Label className="text-xs text-white/60">
                    Conversas por mês
                  </Label>
                  <Input
                    inputMode="numeric"
                    value={conversas}
                    onChange={(e) => setConversas(e.target.value)}
                    className={field}
                  />
                </div>
                <div>
                  <Label className="text-xs text-white/60">
                    Minutos por conversa
                  </Label>
                  <Input
                    inputMode="numeric"
                    value={minutos}
                    onChange={(e) => setMinutos(e.target.value)}
                    className={field}
                  />
                </div>
              </div>
              <p className="text-sm text-white/50">
                Horas devolvidas ao time por mês
              </p>
              <p className="text-3xl font-black gradient-text">
                {Math.round(horas)}h
              </p>
            </div>
          </div>
          <p className="text-xs text-white/30 text-center mt-5">
            Estimativas ilustrativas, não são promessa de resultado. Horas só
            viram economia se evitarem contratação, hora extra ou terceiro.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function AgentesIA() {
  return (
    <Layout>
      <Helmet>
        <title>
          Agentes de IA para vendas e atendimento | IntelliX.AI ·
          MyHub.Solutions
        </title>
        <meta
          name="description"
          content="Copiloto de Vendas, agentes de atendimento no WhatsApp, agendamento, follow-up, carrinho abandonado e redes sociais. Implantação com método MyHub.Solutions, a consultoria de IA do Grupo Primo."
        />
        <link rel="canonical" href="https://intellixai.com.br/agentes-ia" />
      </Helmet>

      <section className="pt-24 pb-16 bg-[#060D1A] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/8 to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-accent mb-5">
              Portfólio MyHub.Solutions · implantado pela IntelliX.AI
            </p>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
              Agentes de IA que trabalham{" "}
              <span className="gradient-text-gold">
                onde a sua venda se perde
              </span>
            </h1>
            <p className="text-white/55 text-lg mb-8">
              Do primeiro contato no WhatsApp ao fechamento na reunião: cada
              agente resolve um gargalo específico, integrado ao que você já usa
              e com o seu time no comando.
            </p>
            <Link to="/diagnostico?origem=agentes-hero">
              <Button
                size="lg"
                className="bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-8 py-6 rounded-xl"
              >
                Descobrir qual agente faz sentido{" "}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="pb-20 bg-[#060D1A]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-8">
            {SOLUCOES.map((s) => (
              <article
                key={s.slug}
                id={s.slug}
                className="scroll-mt-32 rounded-3xl border border-white/8 bg-white/4 p-7 md:p-10 relative overflow-hidden"
              >
                <div
                  className="absolute left-0 inset-y-0 w-1"
                  style={{ background: s.cor }}
                />
                <p
                  className="text-[11px] font-bold uppercase tracking-widest mb-2"
                  style={{ color: s.cor }}
                >
                  {s.categoria}
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                  {s.nome}
                </h2>
                <p className="text-lg text-white/75 mb-6">{s.headline}</p>

                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-white/35 mb-2">
                        A dor
                      </p>
                      <p className="text-sm text-white/60 leading-relaxed">
                        {s.dor}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-white/35 mb-2">
                        Como funciona
                      </p>
                      <p className="text-sm text-white/60 leading-relaxed">
                        {s.comoFunciona}
                      </p>
                    </div>
                    <ul className="space-y-2">
                      {s.beneficios.map((b) => (
                        <li
                          key={b}
                          className="flex gap-2 text-sm text-white/75"
                        >
                          <Check
                            className="w-4 h-4 mt-0.5 flex-shrink-0"
                            style={{ color: s.cor }}
                          />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-white/4 border border-white/8 p-5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/40 mb-3">
                        <BarChart3 className="w-3.5 h-3.5" /> O que medimos
                      </p>
                      <ul className="space-y-1.5">
                        {s.medimos.map((m) => (
                          <li key={m} className="text-sm text-white/65">
                            • {m}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-white/40 mt-4 italic">
                        {s.contaDeValor}
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/80 mb-2">
                          Para quem
                        </p>
                        <ul className="space-y-1.5">
                          {s.paraQuem.map((m) => (
                            <li
                              key={m}
                              className="flex gap-1.5 text-xs text-white/55"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-red-400/80 mb-2">
                          Não serve
                        </p>
                        <ul className="space-y-1.5">
                          {s.naoServe.map((m) => (
                            <li
                              key={m}
                              className="flex gap-1.5 text-xs text-white/55"
                            >
                              <X className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    {s.integracoes && (
                      <p className="flex flex-wrap items-center gap-2 text-xs text-white/45">
                        <Plug className="w-3.5 h-3.5" />
                        {s.integracoes.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContaDeValor />

      <section className="py-20 bg-[#060D1A]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-3">
              Do diagnóstico ao resultado em 7 passos
            </h2>
            <p className="text-white/50 text-center mb-12">
              O sistema cuida do papel. O consultor cuida da conversa.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {etapas.map((e) => (
                <div
                  key={e.n}
                  className="rounded-2xl border border-white/8 bg-white/4 p-5"
                >
                  <p className="text-2xl font-black gradient-text-gold mb-2">
                    {e.n}
                  </p>
                  <p className="text-white font-bold mb-1.5">{e.t}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{e.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MyHubSection compact />
    </Layout>
  );
}

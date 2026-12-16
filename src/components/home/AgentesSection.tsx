import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, BarChart3 } from "lucide-react";
import { AnimatedSection } from "@/hooks/useScrollAnimation";
import { AGENTES_MYHUB } from "@/data/solucoesMyHub";

export function AgentesSection() {
  return (
    <section className="py-24 bg-[#060D1A] relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/25 mb-6">
                <Bot className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-primary">
                  Agentes de IA para vendas e atendimento
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">
                Cada agente ataca um ponto do funil{" "}
                <span className="gradient-text-gold">
                  onde a venda se perde
                </span>
              </h2>
              <p className="text-white/55 text-lg">
                Não prometemos percentual mágico. Registramos o seu ponto de
                partida antes da implantação e medimos a evolução com os seus
                números.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {AGENTES_MYHUB.map((a, i) => (
              <AnimatedSection key={a.slug} animation="fade-up" delay={i * 60}>
                <Link to={`/agentes-ia#${a.slug}`} className="block h-full">
                  <div className="h-full rounded-2xl border border-white/8 bg-white/4 p-6 hover:-translate-y-1 hover:border-white/20 transition-[transform,border-color] duration-300 relative overflow-hidden">
                    <div
                      className="absolute top-0 inset-x-0 h-0.5"
                      style={{ background: a.cor }}
                    />
                    <p
                      className="text-[11px] font-bold uppercase tracking-widest mb-2"
                      style={{ color: a.cor }}
                    >
                      {a.categoria}
                    </p>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {a.nome}
                    </h3>
                    <p className="text-sm text-white/55 leading-relaxed mb-5">
                      {a.headline}
                    </p>
                    <div className="pt-4 border-t border-white/8">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/35 mb-2">
                        <BarChart3 className="w-3.5 h-3.5" /> O que medimos
                      </p>
                      <ul className="space-y-1">
                        {a.medimos.map((m) => (
                          <li key={m} className="text-xs text-white/50">
                            • {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Link>
              </AnimatedSection>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/diagnostico?origem=secao-agentes">
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-8 py-6 rounded-xl group"
              >
                Descobrir qual agente faz sentido para mim
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link to="/agentes-ia">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/15 text-white/70 hover:bg-white/5 px-8 py-6 rounded-xl"
              >
                Ver detalhes de cada agente
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

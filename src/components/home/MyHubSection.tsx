import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  Layers,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";
import { AnimatedSection } from "@/hooks/useScrollAnimation";
import { MyHubLogo, MyHubParceiros } from "@/components/myhub/MyHubBrand";

const pilares = [
  {
    icon: ClipboardCheck,
    titulo: "Método",
    texto:
      "Diagnóstico, estratégia de implementação e aceite formal. Você sabe o que acontece em cada etapa antes de investir.",
  },
  {
    icon: Layers,
    titulo: "Portfólio com playbook",
    texto:
      "Cada solução tem processo de implantação testado. Nada de inventar produto em campo ou improvisar escopo.",
  },
  {
    icon: RefreshCcw,
    titulo: "Recorrência",
    texto:
      "A solução segue atualizada depois da entrega e o acompanhamento continua enquanto o resultado aparece em número.",
  },
  {
    icon: BadgeCheck,
    titulo: "Consultor certificado",
    texto:
      "Formação e certificação junto ao ecossistema tecnológico da MyHub, com uso apenas de APIs oficiais.",
  },
];

/**
 * Seção institucional: quem é a MyHub.Solutions e o que significa a IntelliX.AI ser credenciada.
 * Linguagem alinhada ao material oficial: "consultor de IA credenciado pela MyHub.Solutions,
 * a consultoria de IA do Grupo Primo" — a IntelliX é parceira independente, não representante.
 */
export function MyHubSection({
  compact = false,
  asPageHeading = false,
}: {
  compact?: boolean;
  asPageHeading?: boolean;
}) {
  const Heading = asPageHeading ? "h1" : "h2";
  return (
    <section
      id="myhub"
      className="py-24 bg-[#071122] relative overflow-hidden scroll-mt-40"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-transparent to-accent/6 pointer-events-none" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/25 mb-8">
                <ShieldCheck className="w-4 h-4 text-cyan-300" />
                <span className="text-sm font-semibold text-cyan-200">
                  Consultoria de IA credenciada
                </span>
              </div>
              <div className="flex justify-center mb-8">
                <MyHubLogo className="h-10 md:h-14" />
              </div>
              <Heading className="text-3xl md:text-4xl font-bold text-white mb-5">
                A <span className="gradient-text-gold">IntelliX</span>
                <span className="gradient-text">.AI</span> é consultoria de IA
                credenciada pela{" "}
                <span className="text-white">MyHub.Solutions</span>
              </Heading>
              <p className="text-white/55 text-lg leading-relaxed">
                A MyHub.Solutions é a consultoria de inteligência artificial do{" "}
                <strong className="text-white/80">Grupo Primo</strong>: o braço
                que leva agentes de IA e soluções sob medida para empresas, com
                portfólio fechado, método de implantação e back-office próprio.
                Como consultoria credenciada, a IntelliX.AI conduz o seu
                diagnóstico, desenha a solução e acompanha o resultado, com o
                respaldo da estrutura, dos playbooks e do ecossistema
                tecnológico da MyHub.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {pilares.map((p, i) => (
              <AnimatedSection
                key={p.titulo}
                animation="fade-up"
                delay={i * 80}
              >
                <div className="h-full rounded-2xl border border-white/8 bg-white/4 p-6 hover:border-accent/25 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 flex items-center justify-center mb-4">
                    <p.icon className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="text-white font-bold mb-2">{p.titulo}</h3>
                  <p className="text-sm text-white/50 leading-relaxed">
                    {p.texto}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>

          {!compact && (
            <AnimatedSection animation="fade-up">
              <div className="grid lg:grid-cols-2 gap-6 mb-12">
                <div className="rounded-2xl border border-white/8 bg-white/4 p-7">
                  <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4">
                    O que isso muda para você
                  </p>
                  <ul className="space-y-3 text-sm text-white/65">
                    <li>
                      • Soluções já desenhadas e testadas, em vez de um projeto
                      experimental do zero
                    </li>
                    <li>
                      • Proposta, aceite e pagamento formalizados pela
                      plataforma, com nota e suporte centralizados
                    </li>
                    <li>
                      • Manutenção mensal com chamado e SLA, e consumo de IA
                      visível para você
                    </li>
                    <li>
                      • Tratamento de dados em conformidade com a LGPD, com
                      direito de eliminação garantido
                    </li>
                    <li>
                      • Um consultor local que conhece a sua operação, com
                      escala de uma estrutura do Grupo Primo
                    </li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/8 bg-white/4 p-7">
                  <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4">
                    Ecossistema tecnológico MyHub
                  </p>
                  <MyHubParceiros className="mb-5 [&>p]:hidden" />
                  <p className="text-sm text-white/45 leading-relaxed">
                    A infraestrutura roda no ambiente da sua empresa ou
                    provisionada pela MyHub, sempre com as APIs oficiais de cada
                    plataforma.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {compact && (
              <Link to="/myhub">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-cyan-400/30 text-cyan-200 hover:bg-cyan-400/10 px-8 py-6 rounded-xl"
                >
                  Entenda a parceria com a MyHub
                </Button>
              </Link>
            )}
            <Link to="/diagnostico?origem=secao-myhub">
              <Button
                size="lg"
                className="bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-8 py-6 rounded-xl group"
              >
                Fazer o diagnóstico gratuito
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Helmet } from "@/lib/helmet-compat";
import { Layout } from "@/components/layout/Layout";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BadgeCheck,
  Hammer,
  Search,
  GraduationCap,
} from "lucide-react";
import { MyHubSection } from "@/components/home/MyHubSection";
import { MyHubLogo } from "@/components/myhub/MyHubBrand";

const encaixe = [
  {
    icon: Search,
    nome: "RADAR.AI",
    cor: "#22d3ee",
    titulo: "Diagnóstico + discovery",
    texto:
      "Começa no diagnóstico gratuito e segue para o discovery no método MyHub: entendemos o processo, colocamos número na dor e mapeamos os requisitos antes de qualquer proposta.",
    href: "/radar-ai",
  },
  {
    icon: Hammer,
    nome: "FORJA.AI",
    cor: "#facc15",
    titulo: "Soluções MyHub personalizadas + tailor-made",
    texto:
      "Os agentes do portfólio MyHub (Copiloto de Vendas, Atendimento, Agendamento, Follow-Up, Carrinho Abandonado e Redes Sociais) implantados e ajustados para a sua operação, e projetos sob medida quando o problema é único.",
    href: "/forja-ai",
  },
  {
    icon: GraduationCap,
    nome: "Capacitação IntelliX",
    cor: "#34d399",
    titulo: "TRILHA.AI e Virada Inteligente",
    texto:
      "Mentoria individual e imersões em níveis para o seu time usar IA no dia a dia. Programas próprios da IntelliX.AI.",
    href: "/virada-inteligente",
  },
];

export default function MyHub() {
  return (
    <Layout>
      <Helmet>
        <title>Consultoria credenciada MyHub.Solutions | IntelliX.AI</title>
        <meta
          name="description"
          content="A IntelliX.AI é consultoria de IA credenciada pela MyHub.Solutions, a consultoria de IA do Grupo Primo. Entenda o que isso significa para a sua empresa."
        />
        <link rel="canonical" href="https://intellixai.com.br/myhub" />
      </Helmet>

      <MyHubSection asPageHeading />

      <section className="py-20 bg-[#060D1A]">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Como a MyHub entra nas soluções da IntelliX.AI
              </h2>
              <p className="text-white/55 text-lg">
                O método e o portfólio MyHub estão dentro das nossas frentes.
                Você fala com um consultor só, do diagnóstico ao acompanhamento.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {encaixe.map((e) => (
                <Link key={e.nome} to={e.href} className="group block h-full">
                  <div className="h-full rounded-2xl border border-white/8 bg-white/4 p-7 hover:border-white/20 hover:-translate-y-1 transition-[transform,border-color] duration-300 relative overflow-hidden">
                    <div
                      className="absolute top-0 inset-x-0 h-0.5"
                      style={{ background: e.cor }}
                    />
                    <e.icon className="w-6 h-6 mb-4" style={{ color: e.cor }} />
                    <p
                      className="text-xs font-bold uppercase tracking-widest mb-1"
                      style={{ color: e.cor }}
                    >
                      {e.nome}
                    </p>
                    <h3 className="text-lg font-bold text-white mb-3">
                      {e.titulo}
                    </h3>
                    <p className="text-sm text-white/55 leading-relaxed mb-5">
                      {e.texto}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 group-hover:text-white">
                      Ver detalhes{" "}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#071122]">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto rounded-3xl border border-cyan-400/20 bg-cyan-400/[0.04] p-8 md:p-12 grid md:grid-cols-[auto_1fr] gap-8 items-center">
            <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center">
              <BadgeCheck className="w-8 h-8 text-cyan-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-3">
                O que significa ser credenciada
              </h2>
              <p className="text-white/60 leading-relaxed mb-4">
                Felipe Maranhão, fundador da IntelliX.AI, é certificado pela
                Formação Consultor de IA da MyHub, e a IntelliX atua como
                consultoria independente credenciada. Conduzimos o diagnóstico,
                desenhamos e implantamos a solução e acompanhamos o resultado. A
                MyHub entrega o portfólio com playbooks, a plataforma de
                proposta, aceite e pagamento, a nota fiscal e o suporte técnico.
              </p>
              <div className="flex items-center gap-3 text-sm text-white/40">
                <MyHubLogo className="h-4" />
                <span>· a consultoria de IA do Grupo Primo</span>
              </div>
            </div>
          </div>
          <div className="text-center mt-12">
            <Link to="/diagnostico?origem=pagina-myhub">
              <Button
                size="lg"
                className="bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold px-8 py-6 rounded-xl"
              >
                Começar pelo diagnóstico gratuito{" "}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

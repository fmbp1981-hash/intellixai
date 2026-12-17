import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Plug,
  Rocket,
  Loader2,
} from "lucide-react";
import { AnimatedSection } from "@/hooks/useScrollAnimation";
import { enviarContato } from "@/functions/contato.functions";

type NivelId = "virada-nivel-1" | "virada-nivel-2" | "virada-nivel-3";

const niveis: {
  id: NivelId;
  nivel: string;
  titulo: string;
  status: "aberto" | "breve";
  icon: typeof Rocket;
  cor: string;
  resumo: string;
  aprende: string[];
  preRequisito?: string;
}[] = [
  {
    id: "virada-nivel-1",
    nivel: "Nível 1",
    titulo: "IA no trabalho do dia a dia",
    status: "aberto",
    icon: Rocket,
    cor: "#facc15",
    resumo:
      "A imersão de 4 horas que já roda hoje: a equipe sai do zero usando as principais ferramentas de IA em tarefas reais.",
    aprende: [
      "Texto, pesquisa, reuniões, apresentações e análise de dados com IA",
      "Cada participante resolve uma tarefa real da própria rotina",
      "In-company ou turma aberta, com 30 dias de suporte",
    ],
  },
  {
    id: "virada-nivel-2",
    nivel: "Nível 2",
    titulo: "Skills, conectores e automações",
    status: "breve",
    icon: Plug,
    cor: "#22d3ee",
    resumo:
      "Do uso pontual ao trabalho conectado: a IA passa a operar dentro das ferramentas que a empresa já usa.",
    aprende: [
      "Criar skills: instruções reutilizáveis que padronizam como a IA trabalha",
      "Conectar e-mail, agenda, drive, planilhas e CRM por meio de conectores",
      "Automatizar integrações entre sistemas sem depender de programação",
    ],
    preRequisito: "Recomendado ter feito o Nível 1",
  },
  {
    id: "virada-nivel-3",
    nivel: "Nível 3",
    titulo: "Agentes de IA corporativos",
    status: "breve",
    icon: Bot,
    cor: "#a78bfa",
    resumo:
      "Desenhar, criar e implantar agentes e times de agentes que executam processos da empresa com supervisão humana.",
    aprende: [
      "Metodologia para desenhar times de agentes a partir de um processo real",
      "Criar e configurar agentes em plataformas de agentes do mercado",
      "Implantar com governança: permissões, aprovação humana e monitoramento",
    ],
    preRequisito: "Recomendado ter feito o Nível 2",
  },
];

function FormInteresse({
  nivel,
  onDone,
}: {
  nivel: NivelId;
  onDone: () => void;
}) {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const valido =
    nome.trim().length >= 2 &&
    whatsapp.replace(/\D/g, "").length >= 10 &&
    consent;

  return (
    <form
      className="mt-5 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valido || enviando) return;
        setEnviando(true);
        setErro(null);
        try {
          await enviarContato({
            data: {
              nome: nome.trim(),
              whatsapp,
              pagina: "virada",
              interesse: nivel,
              consentLgpd: true,
              website,
            },
          });
          onDone();
        } catch {
          setErro(
            "Não foi possível registrar agora. Tente de novo em instantes.",
          );
        } finally {
          setEnviando(false);
        }
      }}
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />
      <Input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Seu nome"
        className="bg-white/6 border-white/12 text-white h-10"
      />
      <Input
        value={whatsapp}
        onChange={(e) => setWhatsapp(e.target.value)}
        inputMode="tel"
        placeholder="WhatsApp com DDD"
        className="bg-white/6 border-white/12 text-white h-10"
      />
      <label className="flex items-start gap-2.5 cursor-pointer">
        <Checkbox
          checked={consent}
          onCheckedChange={(v) => setConsent(v === true)}
          className="mt-0.5 border-white/30"
        />
        <span className="text-[11px] text-white/45 leading-relaxed">
          Autorizo o contato sobre a primeira turma, conforme a{" "}
          <Link to="/privacidade" className="underline">
            Política de Privacidade
          </Link>
          .
        </span>
      </label>
      {erro && <p className="text-xs text-red-400">{erro}</p>}
      <Button
        type="submit"
        disabled={!valido || enviando}
        className="w-full font-bold"
      >
        {enviando ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          "Quero ser avisado da primeira turma"
        )}
      </Button>
    </form>
  );
}

export function ViradaNiveis() {
  const [aberto, setAberto] = useState<NivelId | null>(null);
  const [inscritos, setInscritos] = useState<NivelId[]>([]);

  return (
    <section id="niveis" className="py-24 bg-[#071122] scroll-mt-40">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-accent mb-4">
              Trilha em 3 níveis
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Do primeiro uso de IA aos{" "}
              <span className="gradient-text">agentes corporativos</span>
            </h2>
            <p className="text-white/55 text-lg">
              Cada nível leva a equipe um degrau acima: usar IA no dia a dia,
              conectar a IA às ferramentas da empresa e colocar agentes para
              executar processos.
            </p>
          </AnimatedSection>

          <div className="grid lg:grid-cols-3 gap-5">
            {niveis.map((n, i) => {
              const inscrito = inscritos.includes(n.id);
              return (
                <AnimatedSection key={n.id} animation="fade-up" delay={i * 90}>
                  <div className="relative h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7 flex flex-col overflow-hidden">
                    <div
                      className="absolute top-0 inset-x-0 h-1"
                      style={{ background: n.cor }}
                    />
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border"
                        style={{
                          background: `${n.cor}1a`,
                          borderColor: `${n.cor}55`,
                        }}
                      >
                        <n.icon className="w-5 h-5" style={{ color: n.cor }} />
                      </div>
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                          n.status === "aberto"
                            ? "text-emerald-300 border-emerald-400/40 bg-emerald-400/10"
                            : "text-white/55 border-white/15 bg-white/5"
                        }`}
                      >
                        {n.status === "aberto" ? "Turmas abertas" : "Em breve"}
                      </span>
                    </div>
                    <p
                      className="text-xs font-bold uppercase tracking-widest mb-1"
                      style={{ color: n.cor }}
                    >
                      {n.nivel}
                    </p>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {n.titulo}
                    </h3>
                    <p className="text-sm text-white/55 leading-relaxed mb-5">
                      {n.resumo}
                    </p>
                    <ul className="space-y-2 mb-6">
                      {n.aprende.map((a) => (
                        <li
                          key={a}
                          className="flex gap-2 text-sm text-white/70"
                        >
                          <CheckCircle2
                            className="w-4 h-4 mt-0.5 flex-shrink-0"
                            style={{ color: n.cor }}
                          />
                          {a}
                        </li>
                      ))}
                    </ul>
                    {n.preRequisito && (
                      <p className="text-xs text-white/35 mb-4">
                        {n.preRequisito}
                      </p>
                    )}

                    <div className="mt-auto">
                      {n.status === "aberto" ? (
                        <a href="#turmas">
                          <Button className="w-full bg-gradient-to-r from-accent to-yellow-400 text-accent-foreground font-bold">
                            Ver turmas e formatos{" "}
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </a>
                      ) : inscrito ? (
                        <p className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 py-3 text-sm text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" /> Você está na
                          lista de espera
                        </p>
                      ) : aberto === n.id ? (
                        <FormInteresse
                          nivel={n.id}
                          onDone={() => {
                            setInscritos((p) => [...p, n.id]);
                            setAberto(null);
                          }}
                        />
                      ) : (
                        <Button
                          variant="outline"
                          onClick={() => setAberto(n.id)}
                          className="w-full border-white/20 text-white/80 hover:bg-white/5"
                        >
                          Entrar na lista de espera
                        </Button>
                      )}
                    </div>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

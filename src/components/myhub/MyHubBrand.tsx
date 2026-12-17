import { Link } from "@/lib/router-compat";
import { ArrowRight, ShieldCheck } from "lucide-react";

/**
 * Identidade MyHub.Solutions usada no site da IntelliX.AI.
 * Linguagem obrigatória (material oficial MyHub): "consultoria de IA credenciada pela MyHub.Solutions,
 * a consultoria de IA do Grupo Primo". Os parceiros (Microsoft, OpenAI, Meta, AWS, Google Cloud)
 * são do ECOSSISTEMA MyHub — nunca apresentar como parceria direta da IntelliX.
 */

export const MYHUB_LOGO = "/myhub/myhub-logo.png";
export const MYHUB_PARCEIROS = "/myhub/parceiros-myhub.png";

export function MyHubLogo({ className = "h-6" }: { className?: string }) {
  return (
    <img
      src={MYHUB_LOGO}
      alt="MyHub.Solutions"
      className={`w-auto ${className}`}
      loading="lazy"
    />
  );
}

/** Selo compacto: "Consultoria de IA credenciada · [logo] · Grupo Primo" */
export function MyHubSeal({
  className = "",
  link = true,
}: {
  className?: string;
  link?: boolean;
}) {
  const conteudo = (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-4 py-2 backdrop-blur-md ${className}`}
    >
      <ShieldCheck className="w-4 h-4 text-cyan-300 flex-shrink-0" />
      <span className="text-xs sm:text-sm font-semibold text-white/80 whitespace-nowrap">
        Consultoria credenciada
      </span>
      <MyHubLogo className="h-3.5 sm:h-4" />
      <span className="hidden sm:inline text-xs text-white/45 whitespace-nowrap">
        · Grupo Primo
      </span>
    </span>
  );
  return link ? (
    <Link
      to="/myhub"
      className="inline-block hover:opacity-90 transition-opacity"
      aria-label="Saiba mais sobre a parceria MyHub.Solutions"
    >
      {conteudo}
    </Link>
  ) : (
    conteudo
  );
}

/** Faixa de parceiros tecnológicos do ecossistema MyHub (imagem com fundo claro, por isso o cartão branco). */
export function MyHubParceiros({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-white/35 mb-3">
        Ecossistema de parceiros tecnológicos da MyHub.Solutions
      </p>
      <div className="rounded-xl bg-white px-5 py-3.5 inline-flex max-w-full">
        <img
          src={MYHUB_PARCEIROS}
          alt="Microsoft, OpenAI, Meta, AWS e Google Cloud"
          className="h-7 sm:h-8 w-auto max-w-full object-contain"
          loading="lazy"
        />
      </div>
    </div>
  );
}

/** Faixa fina no topo do site (dentro do header fixo). */
export function MyHubTopBar() {
  return (
    <Link
      to="/myhub"
      className="group flex h-9 items-center justify-center gap-2 border-b border-cyan-400/15 bg-gradient-to-r from-[#04101F] via-[#06192B] to-[#04101F] px-4 text-[11px] sm:text-xs text-white/70 hover:text-white transition-colors"
    >
      <ShieldCheck className="w-3.5 h-3.5 text-cyan-300 flex-shrink-0" />
      <span className="whitespace-nowrap">
        Consultoria <span className="hidden sm:inline">de IA </span>credenciada
      </span>
      <MyHubLogo className="h-3 sm:h-3.5" />
      <span className="hidden md:inline whitespace-nowrap text-white/45">
        · a consultoria de IA do Grupo Primo
      </span>
      <ArrowRight className="w-3.5 h-3.5 text-cyan-300/70 group-hover:translate-x-0.5 transition-transform" />
    </Link>
  );
}

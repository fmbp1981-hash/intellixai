import { Helmet } from "@/lib/helmet-compat";
import { Layout } from "@/components/layout/Layout";

const WHATSAPP = "+55 81 98851-4775";

export default function Privacidade() {
  return (
    <Layout>
      <Helmet>
        <title>Política de Privacidade | IntelliX.AI</title>
        <meta name="robots" content="index,follow" />
      </Helmet>
      <section className="pt-24 pb-24 bg-[#060D1A]">
        <div className="container mx-auto px-4">
          <article className="max-w-3xl mx-auto text-white/70 space-y-6 leading-relaxed [&_h2]:text-white [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-10">
            <h1 className="text-3xl md:text-4xl font-black text-white">
              Política de Privacidade
            </h1>
            <p className="text-sm text-white/40">
              Versão lgpd-diagnostico-2026-12 · Revise este texto com seu
              jurídico antes de publicar.
            </p>

            <h2>Quem trata os seus dados</h2>
            <p>
              A IntelliX.AI é a controladora dos dados informados neste site.
              Atuamos como consultoria de IA credenciada pela MyHub.Solutions;
              quando você avança para proposta e contratação, os dados
              necessários são compartilhados com a MyHub.Solutions para emissão
              de proposta, aceite, pagamento e suporte.
            </p>

            <h2>Quais dados coletamos e para quê</h2>
            <p>
              No diagnóstico coletamos nome, cargo, e-mail, WhatsApp, empresa e
              respostas sobre a operação do seu negócio. Usamos esses dados para
              analisar o diagnóstico, recomendar soluções, entrar em contato
              sobre ele e agendar a reunião. A base legal é o seu consentimento
              (art. 7º, I, da LGPD), registrado com data e versão deste texto.
              Não coletamos CPF, endereço nem dados sensíveis.
            </p>

            <h2>Contato pelo WhatsApp</h2>
            <p>
              Só enviamos mensagens e lembretes pelo WhatsApp se você marcar
              essa opção. Você pode pedir para parar a qualquer momento
              respondendo “parar”. Não fazemos disparo em massa e não compramos
              nem vendemos listas.
            </p>

            <h2>Com quem compartilhamos</h2>
            <p>
              Com operadores que viabilizam o serviço: provedor de banco de
              dados e hospedagem, ferramenta de automação de mensagens, agenda
              online e, na contratação, a MyHub.Solutions. Todos tratam os dados
              apenas para essas finalidades.
            </p>

            <h2>Por quanto tempo</h2>
            <p>
              Enquanto houver relacionamento comercial ativo. Leads sem
              interação por 24 meses são anonimizados.
            </p>

            <h2>Seus direitos</h2>
            <p>
              Você pode pedir acesso, correção, portabilidade, revogação do
              consentimento ou eliminação dos seus dados a qualquer momento pelo
              WhatsApp {WHATSAPP}. Atendemos a solicitação anonimizando os seus
              dados pessoais em nossa base.
            </p>
          </article>
        </div>
      </section>
    </Layout>
  );
}

import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { LogoWall } from "@/components/home/LogoWall";
import { ROISection } from "@/components/home/ROISection";
import { SolutionsPreview } from "@/components/home/SolutionsPreview";
import { AgentesSection } from "@/components/home/AgentesSection";
import { MyHubSection } from "@/components/home/MyHubSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { PortfolioPreview } from "@/components/home/PortfolioPreview";
import { LeadCaptureForm } from "@/components/home/LeadCaptureForm";
import { CTASection } from "@/components/home/CTASection";
import { Helmet } from "@/lib/helmet-compat";

const Index = () => {
  return (
    <Layout>
      <Helmet>
        <title>
          IntelliX.AI | Consultoria de IA credenciada MyHub.Solutions
        </title>
        <meta
          name="description"
          content="Agentes de IA para vendas e atendimento, Copiloto de Vendas e projetos sob medida. Consultoria de IA credenciada pela MyHub.Solutions, do Grupo Primo."
        />
        <meta
          property="og:title"
          content="IntelliX.AI | Consultoria de IA credenciada MyHub.Solutions"
        />
        <meta
          property="og:description"
          content="Agentes de IA para vendas e atendimento, Copiloto de Vendas e projetos sob medida. Consultoria de IA credenciada pela MyHub.Solutions, do Grupo Primo."
        />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://intellixai.lovable.app/" />
      </Helmet>
      <Hero />
      <LogoWall />
      <SolutionsPreview />
      <AgentesSection />
      <MyHubSection compact />
      <ROISection />
      <TestimonialsSection />
      <PortfolioPreview />
      <LeadCaptureForm />
      <CTASection />
    </Layout>
  );
};

export default Index;

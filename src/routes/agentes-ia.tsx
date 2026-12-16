import { createFileRoute } from "@tanstack/react-router";
import AgentesIA from "@/pages/AgentesIA";

export const Route = createFileRoute("/agentes-ia")({
  component: AgentesIA,
});

import { createFileRoute } from "@tanstack/react-router";
import Privacidade from "@/pages/Privacidade";

export const Route = createFileRoute("/privacidade")({
  component: Privacidade,
});

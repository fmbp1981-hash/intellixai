import { createFileRoute } from "@tanstack/react-router";
import MyHub from "@/pages/MyHub";

export const Route = createFileRoute("/myhub")({
  component: MyHub,
});

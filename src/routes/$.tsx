import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/site/NotFound";

export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: "Page not found — ENICE Group" },
      {
        name: "description",
        content: "The page you requested doesn't exist on the ENICE Group site.",
      },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: NotFound,
});

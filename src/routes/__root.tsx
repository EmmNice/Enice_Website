import {
  HeadContent,
  Outlet,
  createRootRoute,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { RefreshCw, ArrowLeft } from "lucide-react";
import { NotFound } from "@/components/site/NotFound";
import { CORPORATE_EMAIL } from "@/lib/seo";

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error("[RouteErrorBoundary]", error);
  const router = useRouter();

  return (
    <main
      id="main"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5"
      style={{ background: "#05070d", color: "#f7f8fa" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60rem 30rem at 50% -10%, rgb(0 72 237 / 0.14), transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center text-center">
        <div className="mb-10 flex items-center gap-3">
          <span className="flex items-baseline text-xl tracking-tight">
            <span
              className="font-extrabold"
              style={{
                backgroundImage:
                  "linear-gradient(108deg,#f7f8fa 0%,#6b98ff 42%,#0048ed 74%,#001f6b)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              E
            </span>
            <span className="-ml-px font-light tracking-[0.28em]">NICE</span>
          </span>
          <span className="h-5 w-px" style={{ background: "rgb(247 248 250 / 0.16)" }} />
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: "#888f9c" }}
          >
            Group
          </span>
        </div>

        <div
          className="mb-8 inline-flex items-center gap-2 rounded-full px-4 py-1.5"
          style={{
            border: "1px solid rgb(107 152 255 / 0.25)",
            background: "rgb(107 152 255 / 0.08)",
          }}
        >
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full"
            style={{ background: "#6b98ff" }}
          />
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "#6b98ff" }}
          >
            System notice
          </span>
        </div>

        <h1 className="mb-5 text-3xl font-semibold leading-[1.15] tracking-[-0.03em] sm:text-4xl">
          Something went wrong on our end.
        </h1>

        <p className="mb-10 max-w-sm text-[15px] leading-relaxed" style={{ color: "#a0a6b2" }}>
          We are fixing it right now. Please refresh the page or try again shortly.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-md px-6 text-sm font-semibold"
            style={{ background: "#0048ed", color: "#ffffff" }}
          >
            <RefreshCw
              aria-hidden
              className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180"
            />
            Refresh page
          </button>
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md px-6 text-sm font-medium"
            style={{
              border: "1px solid rgb(247 248 250 / 0.16)",
              background: "rgb(247 248 250 / 0.04)",
              color: "#f7f8fa",
            }}
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Try again
          </button>
        </div>

        <p className="mt-12 text-[12px]" style={{ color: "#888f9c" }}>
          If this keeps happening, contact us at{" "}
          <a href={`mailto:${CORPORATE_EMAIL}`} className="underline underline-offset-2">
            {CORPORATE_EMAIL}
          </a>
        </p>
      </div>
    </main>
  );
}

function RootComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdmin = pathname.startsWith("/office-dc5zk6");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("site", !isAdmin);
    if (isAdmin) {
      root.classList.remove("theme-light");
      root.style.colorScheme = "light";
      return;
    }
    let theme = "light";
    try {
      const saved = window.localStorage.getItem("enice-site-theme");
      if (saved === "dark" || saved === "light") theme = saved;
    } catch {}
    root.classList.toggle("theme-light", theme === "light");
    root.style.colorScheme = theme;
  }, [isAdmin]);

  return (
    <>
      <HeadContent />
      <Outlet />
    </>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorComponent,
});

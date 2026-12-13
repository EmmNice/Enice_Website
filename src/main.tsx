import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import "./styles.css";
import "./styles/animations.css";
import { getRouter } from "./router";

function dropPrerenderedHead() {
  for (const el of document.querySelectorAll("[data-prerendered]")) el.remove();
}
import { GlobalErrorBoundary } from "./components/GlobalErrorBoundary";

let router: ReturnType<typeof getRouter>;
try {
  router = getRouter();
} catch (err) {
  console.error("[bootstrap] Router failed to initialise:", err);
  const rootElement = document.getElementById("root")!;
  rootElement.innerHTML = `
    <div style="background:#05070d;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem;font-family:system-ui,sans-serif;">
      <div style="text-align:center;max-width:28rem;">
        <div style="display:flex;align-items:center;justify-content:center;gap:0.75rem;margin-bottom:2rem;">
          <span style="font-family:monospace;font-size:1.25rem;font-weight:900;letter-spacing:0.12em;color:#fff;">
            <span style="color:#6b98ff;">E</span>NICE
          </span>
          <span style="width:1px;height:1.25rem;background:rgba(255,255,255,0.2);display:inline-block;"></span>
          <span style="font-size:0.6875rem;font-weight:600;text-transform:uppercase;letter-spacing:0.28em;color:rgba(255,255,255,0.4);">Group</span>
        </div>
        <h1 style="font-size:1.75rem;font-weight:700;color:#fff;margin-bottom:1rem;line-height:1.2;">
          Something went wrong on our end.
        </h1>
        <p style="color:rgba(255,255,255,0.45);margin-bottom:2rem;line-height:1.7;">
          We are fixing it right now — please refresh the page or try again shortly.
        </p>
        <button onclick="location.reload()"
          style="background:#0048ed;color:#fff;border:none;border-radius:0.5rem;padding:0.75rem 1.5rem;font-size:0.875rem;font-weight:600;cursor:pointer;">
          Refresh page
        </button>
      </div>
    </div>`;
  throw err;
}

dropPrerenderedHead();

const rootElement = document.getElementById("root")!;
if (rootElement.querySelector("[data-prerendered-home-hero]")) {
  document.documentElement.dataset.prerenderedHomeHero = "true";
}
createRoot(rootElement).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <RouterProvider router={router} />
    </GlobalErrorBoundary>
  </StrictMode>,
);

/**
 * The Website Manager's application shell: sidebar, top bar, global search and the account menu.
 *
 * Also the authorisation gate. A screen wraps itself in `<AdminShell>` and is therefore guaranteed
 * to render only for a fully authenticated administrator, and only one holding the permission the
 * screen declares. That keeps the check adjacent to the screen it protects instead of in a routing
 * table someone has to remember to update.
 *
 * ## Responsive behaviour
 *
 * Above `lg` the sidebar is a fixed rail. Below it, the same markup becomes an overlay drawer, so
 * there is one navigation implementation rather than a desktop one and a mobile one that drift.
 * The drawer closes on navigation, because leaving it open over the page someone just chose is a
 * classic mobile-admin annoyance.
 */

import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ChevronRight, ExternalLink, Menu, Search, ShieldAlert, X } from "lucide-react";
import { CmsError } from "@/lib/cms/admin-client";
import type { Permission } from "@/lib/cms/permissions";
import { useAdmin } from "./AdminContext";
import { activeEntry, groupFor } from "./navigation";
import { Button, EmptyState } from "./primitives";
import { AdminAuthScreen } from "./AdminAuthScreen";
import { AccountMenu, Brand, CommandPalette, SidebarNav } from "./AdminNavigation";

// ─── Shell ───────────────────────────────────────────────────────────────────

export interface AdminShellProps {
  children: ReactNode;
  /** Screens declare what they require; the shell refuses to render without it. */
  requiredPermission?: Permission;
}

export function AdminShell({ children, requiredPermission }: AdminShellProps) {
  const { phase, can } = useAdmin();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // ⌘K / Ctrl+K anywhere in the panel.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // The drawer must not survive a navigation on small screens.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Anything other than a full session is handled by the auth screen, including the "not
  // configured" case, which is a deployment problem rather than a credentials one.
  if (phase !== "authenticated") return <AdminAuthScreen />;

  const current = activeEntry(pathname);
  const group = groupFor(current);

  if (requiredPermission && !can(requiredPermission)) {
    return (
      <ShellFrame
        pathname={pathname}
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        setPaletteOpen={setPaletteOpen}
        breadcrumb={null}
      >
        <EmptyState
          icon={ShieldAlert}
          title="You do not have access to this area"
          description="Your role does not include this permission. Roles are set in the database — ask whoever administers this deployment."
          action={
            <Button variant="outline" onClick={() => window.history.back()}>
              Go back
            </Button>
          }
        />
      </ShellFrame>
    );
  }

  return (
    <>
      <ShellFrame
        pathname={pathname}
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        setPaletteOpen={setPaletteOpen}
        breadcrumb={
          current && group ? (
            <nav
              aria-label="Breadcrumb"
              className="text-muted-foreground flex items-center gap-1.5 text-[12px]"
            >
              <span>{group}</span>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
              <span className="text-foreground font-medium">{current.label}</span>
            </nav>
          ) : null
        }
      >
        {children}
      </ShellFrame>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}

function ShellFrame({
  children,
  pathname,
  drawerOpen,
  setDrawerOpen,
  setPaletteOpen,
  breadcrumb,
}: {
  children: ReactNode;
  pathname: string;
  drawerOpen: boolean;
  setDrawerOpen: (next: boolean) => void;
  setPaletteOpen: (next: boolean) => void;
  breadcrumb: ReactNode;
}) {
  return (
    <div className="bg-background min-h-dvh">
      {/* Desktop rail */}
      <aside className="border-border bg-sidebar fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r lg:flex">
        <Brand />
        <SidebarNav pathname={pathname} />
        <div className="border-border border-t px-4 py-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-[12px] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            enicehq.com
          </a>
        </div>
      </aside>

      {/* Mobile drawer — same nav component, different container. */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="border-border bg-sidebar absolute inset-y-0 left-0 flex w-64 flex-col border-r"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
          >
            <div className="flex items-center justify-between pr-2">
              <Brand />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="text-muted-foreground hover:text-foreground rounded-md p-2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <SidebarNav pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="border-border bg-background/85 sticky top-0 z-30 border-b backdrop-blur-xl">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="text-muted-foreground hover:text-foreground -ml-1 rounded-md p-2 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <div className="hidden min-w-0 flex-1 lg:block">{breadcrumb}</div>

            {/* Presented as a button rather than an input: it opens the palette, and a fake input
                that does not accept typing in place is worse than an honest control. */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="border-border bg-secondary/60 text-muted-foreground hover:bg-secondary ml-auto flex h-8 items-center gap-2 rounded-md border px-2.5 text-[12px] transition-colors"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="border-border bg-card ml-1 hidden rounded border px-1 py-0.5 text-[10px] font-sans sm:inline">
                ⌘K
              </kbd>
            </button>

            <AccountMenu />
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

/**
 * Turns an API failure into a message worth showing.
 *
 * Centralised so every screen phrases the same failure the same way, and so the two cases that need
 * different handling, an expired session and a missing permission, are never mistaken for a
 * generic error.
 */
export function describeError(error: unknown): string {
  if (error instanceof CmsError) {
    if (error.isUnauthenticated) return "Your session expired. Reload the page and sign in again.";
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

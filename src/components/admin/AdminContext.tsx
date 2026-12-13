import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { auth, CmsError, type AdminProfile, type ConfigFlags } from "@/lib/cms/admin-client";
import { can as roleCan, type Permission } from "@/lib/cms/permissions";

export type AuthPhase = "loading" | "anonymous" | "second-factor" | "authenticated" | "unavailable";

interface AdminContextValue {
  phase: AuthPhase;
  identity: AdminProfile | null;
  permissions: Permission[];
  config: ConfigFlags;
  unavailableReason: string | null;

  can: (permission: Permission) => boolean;
  canAny: (permissions: Permission[]) => boolean;

  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  onAuthenticated: (identity: AdminProfile, permissions: Permission[]) => void;
  onSecondFactorRequired: () => void;
}

const FALLBACK_CONFIG: ConfigFlags = {
  databaseConfigured: false,
  secretConfigured: false,
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used inside <AdminProvider>. Wrap the route in it.");
  }
  return context;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<AuthPhase>("loading");
  const [identity, setIdentity] = useState<AdminProfile | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [config, setConfig] = useState<ConfigFlags>(FALLBACK_CONFIG);
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const session = await auth.session();
      setConfig(session.config ?? FALLBACK_CONFIG);
      setUnavailableReason(null);

      if (session.authenticated && session.identity) {
        setIdentity(session.identity);
        setPermissions(session.permissions ?? []);
        setPhase("authenticated");
        return;
      }

      setIdentity(null);
      setPermissions([]);
      setPhase(session.mfaRequired ? "second-factor" : "anonymous");
    } catch (error) {
      setIdentity(null);
      setPermissions([]);

      if (error instanceof CmsError && error.isNotConfigured) {
        setUnavailableReason(error.message);
        setPhase("unavailable");
        return;
      }
      if (error instanceof CmsError && error.code === "network_error") {
        setUnavailableReason(error.message);
        setPhase("unavailable");
        return;
      }

      setPhase("anonymous");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const signOut = useCallback(async () => {
    try {
      await auth.logout();
    } catch {}
    setIdentity(null);
    setPermissions([]);
    setPhase("anonymous");
  }, []);

  const value = useMemo<AdminContextValue>(() => {
    const check = (permission: Permission) =>
      permissions.length > 0
        ? permissions.includes(permission)
        : roleCan(identity?.role ?? null, permission);

    return {
      phase,
      identity,
      permissions,
      config,
      unavailableReason,
      can: check,
      canAny: (list) => list.some(check),
      refresh: load,
      signOut,
      onAuthenticated: (nextIdentity, nextPermissions) => {
        setIdentity(nextIdentity);
        setPermissions(nextPermissions);
        setPhase("authenticated");
        void load();
      },
      onSecondFactorRequired: () => setPhase("second-factor"),
    };
  }, [phase, identity, permissions, config, unavailableReason, load, signOut]);

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function IfPermitted({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can } = useAdmin();
  return <>{can(permission) ? children : fallback}</>;
}

import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminProvider } from "@/components/admin/AdminContext";
import { ToastProvider } from "@/components/admin/Toaster";

export const Route = createFileRoute("/office-dc5zk6")({
  head: () => ({
    meta: [
      { title: "ENICE Website Manager" },
      { name: "robots", content: "noindex, nofollow, noarchive, nosnippet" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),

  component: function AdminLayout() {
    return (
      <AdminProvider>
        <ToastProvider>
          <Outlet />
        </ToastProvider>
      </AdminProvider>
    );
  },
});

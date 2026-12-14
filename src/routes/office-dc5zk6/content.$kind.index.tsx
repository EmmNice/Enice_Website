import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { kindFromSegment } from "@/lib/cms/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentList } from "@/components/admin/content/ContentList";

function ContentListRoute() {
  const { kind: segment } = Route.useParams();
  const navigate = useNavigate();
  const kind = kindFromSegment(segment);

  useEffect(() => {
    if (!kind) void navigate({ to: "/office-dc5zk6/content/blog", replace: true });
  }, [kind, navigate]);

  if (!kind) return null;

  return (
    <AdminShell requiredPermission="content.read">
      <ContentList kind={kind} />
    </AdminShell>
  );
}

export const Route = createFileRoute("/office-dc5zk6/content/$kind/")({
  component: ContentListRoute,
});

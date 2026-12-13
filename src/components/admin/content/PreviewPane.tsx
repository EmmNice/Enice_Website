import { Monitor, Smartphone } from "lucide-react";
import type { ContentAuthor } from "@/lib/cms/types";
import { ArticleView } from "@/components/site/ArticleView";
import { SegmentedControl } from "../primitives";

export type PreviewDevice = "desktop" | "mobile";

export function PreviewPane({
  device,
  onDeviceChange,
  article,
}: {
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  article: {
    title: string;
    excerpt: string;
    category: string | null;
    tags: string[];
    coverImageUrl: string | null;
    author: ContentAuthor | null;
    publishedAt: string | null;
    body: unknown;
  };
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-muted-foreground text-[12px] font-semibold">
          Preview — how this appears on enicehq.com
        </p>
        <SegmentedControl
          value={device}
          onChange={onDeviceChange}
          size="sm"
          options={[
            { value: "desktop", label: "Desktop", icon: Monitor },
            { value: "mobile", label: "Mobile", icon: Smartphone },
          ]}
        />
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl bg-[#05070d] p-4 sm:p-8">
        <div
          className="mx-auto transition-[max-width] duration-300"
          style={{ maxWidth: device === "mobile" ? 390 : 680 }}
        >
          {device === "mobile" && (
            <div className="mb-3 flex justify-center">
              <span className="h-1 w-16 rounded-full bg-white/20" aria-hidden="true" />
            </div>
          )}
          <ArticleView article={article} theme="dark" backLink={null} showTableOfContents={false} />
        </div>
      </div>
    </div>
  );
}

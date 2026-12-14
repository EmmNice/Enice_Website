import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Bold, Code, Italic, Link2, Strikethrough } from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeUrl } from "@/lib/cms/sanitize";

export interface InlineEditableProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  multiline?: boolean;
  onEnter?: () => void;
  onEmptyBackspace?: () => void;
  className?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  toolbar?: boolean;
}

function exec(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function InlineEditable({
  value,
  onChange,
  placeholder,
  multiline = false,
  onEnter,
  onEmptyBackspace,
  className,
  ariaLabel,
  autoFocus,
  toolbar = true,
}: InlineEditableProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastEmitted = useRef(value);
  const [toolbarState, setToolbarState] = useState<{ top: number; left: number } | null>(null);
  const [linkPrompt, setLinkPrompt] = useState<{ open: boolean; url: string }>({
    open: false,
    url: "",
  });
  const fieldId = useId();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (value !== lastEmitted.current && value !== node.innerHTML) {
      node.innerHTML = value;
      lastEmitted.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const emit = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const html = node.innerHTML;
    lastEmitted.current = html;
    onChange(html);
  }, [onChange]);

  const updateToolbar = useCallback(() => {
    if (!toolbar) return;
    const selection = window.getSelection();
    const node = ref.current;
    if (!selection || selection.isCollapsed || !node || !node.contains(selection.anchorNode)) {
      setToolbarState(null);
      return;
    }
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const hostRect = node.getBoundingClientRect();
    setToolbarState({
      top: rect.top - hostRect.top - 42,
      left: Math.max(0, rect.left - hostRect.left + rect.width / 2 - 90),
    });
  }, [toolbar]);

  useEffect(() => {
    if (!toolbar) return;
    document.addEventListener("selectionchange", updateToolbar);
    return () => document.removeEventListener("selectionchange", updateToolbar);
  }, [toolbar, updateToolbar]);

  const applyLink = () => {
    const safe = sanitizeUrl(linkPrompt.url);
    if (safe) {
      ref.current?.focus();
      exec("createLink", safe);
      emit();
    }
    setLinkPrompt({ open: false, url: "" });
    setToolbarState(null);
  };

  return (
    <div className="relative">
      {toolbar && toolbarState && !linkPrompt.open && (
        <div
          className="border-border bg-popover absolute z-20 flex items-center gap-0.5 rounded-lg border p-0.5 shadow-[0_8px_24px_-8px_rgba(17,24,39,0.28)]"
          style={{ top: toolbarState.top, left: toolbarState.left }}
          onMouseDown={(event) => event.preventDefault()}
        >
          {[
            { icon: Bold, command: "bold", label: "Bold" },
            { icon: Italic, command: "italic", label: "Italic" },
            { icon: Strikethrough, command: "strikeThrough", label: "Strikethrough" },
          ].map(({ icon: Icon, command, label }) => (
            <button
              key={command}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => {
                exec(command);
                emit();
              }}
              className="text-popover-foreground hover:bg-secondary flex h-7 w-7 items-center justify-center rounded-md transition-colors"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <span className="bg-border mx-0.5 h-4 w-px" aria-hidden="true" />
          <button
            type="button"
            aria-label="Inline code"
            title="Inline code"
            onClick={() => {
              const selection = window.getSelection();
              if (selection && !selection.isCollapsed) {
                const text = selection.toString();
                exec("insertHTML", `<code>${text.replace(/</g, "&lt;")}</code>`);
                emit();
              }
            }}
            className="text-popover-foreground hover:bg-secondary flex h-7 w-7 items-center justify-center rounded-md transition-colors"
          >
            <Code className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Add link"
            title="Add link"
            onClick={() => {
              const selection = window.getSelection();
              const existing = selection?.anchorNode?.parentElement
                ?.closest("a")
                ?.getAttribute("href");
              setLinkPrompt({ open: true, url: existing ?? "" });
            }}
            className="text-popover-foreground hover:bg-secondary flex h-7 w-7 items-center justify-center rounded-md transition-colors"
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {linkPrompt.open && (
        <div
          className="border-border bg-popover absolute z-30 flex items-center gap-1.5 rounded-lg border p-1.5 shadow-lg"
          style={{ top: toolbarState?.top ?? -42, left: toolbarState?.left ?? 0 }}
          onMouseDown={(event) => event.preventDefault()}
        >
          <input
            type="url"
            autoFocus
            value={linkPrompt.url}
            onChange={(event) =>
              setLinkPrompt((current) => ({ ...current, url: event.target.value }))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              } else if (event.key === "Escape") {
                setLinkPrompt({ open: false, url: "" });
              }
            }}
            placeholder="https://…"
            className="border-border bg-background h-7 w-56 rounded-md border px-2 text-[12px] outline-none"
          />
          <button
            type="button"
            onClick={applyLink}
            className="bg-primary text-primary-foreground h-7 rounded-md px-2.5 text-[11.5px] font-semibold"
          >
            Link
          </button>
        </div>
      )}

      <div
        ref={ref}
        id={fieldId}
        role="textbox"
        aria-label={ariaLabel}
        aria-multiline={multiline}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !multiline && !event.shiftKey) {
            event.preventDefault();
            onEnter?.();
          }
          if (
            event.key === "Backspace" &&
            onEmptyBackspace &&
            ref.current &&
            ref.current.innerText.trim() === ""
          ) {
            event.preventDefault();
            onEmptyBackspace();
          }
        }}
        onPaste={(event) => {
          event.preventDefault();
          const text = event.clipboardData.getData("text/plain");
          exec("insertText", text);
        }}
        className={cn(
          "focus:ring-primary/15 focus:border-primary min-h-[1.5em] rounded-md outline-none focus:ring-2",
          "data-[placeholder]:empty:before:text-muted-foreground/50 data-[placeholder]:empty:before:content-[attr(data-placeholder)]",
          className,
        )}
      />
    </div>
  );
}

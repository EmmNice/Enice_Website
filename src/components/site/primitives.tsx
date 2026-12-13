import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { StyledText } from "./StyledText";

type ContainerWidth = "page" | "narrow" | "prose";

const CONTAINER_CLASS: Record<ContainerWidth, string> = {
  page: "page-shell",
  narrow: "page-shell-narrow",
  prose: "page-shell-prose",
};

export function Container({
  width = "page",
  className,
  children,
}: {
  width?: ContainerWidth;
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn(CONTAINER_CLASS[width], className)}>{children}</div>;
}

type SectionSpacing = "default" | "tight" | "loose" | "none";
type SectionTone = "canvas" | "recessed";

const SPACING_CLASS: Record<SectionSpacing, string> = {
  default: "section",
  tight: "section-tight",
  loose: "section-loose",
  none: "",
};

export interface SectionProps {
  id?: string;
  spacing?: SectionSpacing;
  tone?: SectionTone;
  divider?: boolean;
  glow?: "none" | "center" | "spread";
  grid?: boolean;
  container?: ContainerWidth | null;
  className?: string;
  containerClassName?: string;
  "aria-labelledby"?: string;
  children: ReactNode;
}

export function Section({
  id,
  spacing = "default",
  tone = "canvas",
  divider = false,
  glow = "none",
  grid = false,
  container = "page",
  className,
  containerClassName,
  children,
  ...rest
}: SectionProps) {
  const decorated = glow !== "none" || grid;

  return (
    <section
      id={id}
      className={cn(
        "relative",
        SPACING_CLASS[spacing],
        tone === "recessed" && "bg-surface-1",
        decorated && "overflow-hidden",
        className,
      )}
      {...rest}
    >
      {divider && <hr aria-hidden className="rule-fade absolute inset-x-0 top-0 border-0" />}
      {grid && <div aria-hidden className="tech-grid" />}
      {glow === "center" && <div aria-hidden className="mesh-glow-center" />}
      {glow === "spread" && <div aria-hidden className="mesh-glow" />}

      {container === null ? (
        children
      ) : (
        <Container width={container} className={cn("relative", containerClassName)}>
          {children}
        </Container>
      )}
    </section>
  );
}

export function Eyebrow({
  children,
  muted = false,
  className,
  as: Tag = "p",
}: {
  children: ReactNode;
  muted?: boolean;
  className?: string;
  as?: ElementType;
}) {
  return (
    <Tag className={cn("eyebrow", muted && "eyebrow-muted", className)}>
      {typeof children === "string" ? <StyledText text={children} /> : children}
    </Tag>
  );
}

export function SectionIntro({
  eyebrow,
  heading,
  lead,
  level = 2,
  align = "start",
  id,
  className,
  leadClassName,
  children,
}: {
  eyebrow?: string;
  heading: string;
  lead?: string;
  level?: 1 | 2 | 3;
  align?: "start" | "center";
  id?: string;
  className?: string;
  leadClassName?: string;
  children?: ReactNode;
}) {
  const Heading = `h${level}` as ElementType;
  const centered = align === "center";

  return (
    <div
      className={cn(
        "max-w-3xl",
        centered && "mx-auto text-center",
        eyebrow || lead ? "" : "",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading
        id={id}
        className={cn(
          level === 1 ? "type-display" : "type-h2",
          "text-foreground",
          eyebrow && "mt-5",
        )}
      >
        <StyledText text={heading} accentClassName="text-electric" />
      </Heading>
      {lead && (
        <p className={cn("type-lead mt-5 max-w-2xl", centered && "mx-auto", leadClassName)}>
          <StyledText text={lead} accentClassName="text-electric" />
        </p>
      )}
      {children}
    </div>
  );
}

export function Panel({
  as: Tag = "div",
  tone = "default",
  interactive = false,
  raised = false,
  className,
  children,
  ...rest
}: {
  as?: ElementType;
  tone?: "default" | "quiet";
  interactive?: boolean;
  raised?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"div">, "className" | "children">) {
  return (
    <Tag
      className={cn(
        raised ? "panel-raised" : tone === "quiet" ? "panel-quiet" : "panel",
        interactive && "panel-interactive",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function HairlineGrid({
  columns = 3,
  className,
  children,
}: {
  columns?: 2 | 3 | 4;
  className?: string;
  children: ReactNode;
}) {
  const cols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return <div className={cn("grid-hairline", cols, className)}>{children}</div>;
}

export function CardIndex({ value }: { value: string | number }) {
  return (
    <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-bone-faint">
      /{typeof value === "number" ? String(value).padStart(2, "0") : value}
    </span>
  );
}

export function IconTile({
  icon: Icon,
  size = "md",
  className,
}: {
  icon: ElementType;
  size?: "sm" | "md";
  className?: string;
}) {
  const box = size === "sm" ? "h-10 w-10 rounded-lg" : "h-12 w-12 rounded-xl";
  const glyph = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center border border-electric/20 bg-electric/[0.07] text-electric",
        box,
        className,
      )}
    >
      <Icon className={glyph} strokeWidth={1.75} />
    </span>
  );
}

type CtaVariant = "primary" | "secondary" | "ghost";
type CtaSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<CtaSize, string> = { sm: "btn-sm", md: "", lg: "btn-lg" };

export function Cta({
  to,
  variant = "primary",
  size = "md",
  icon = "none",
  className,
  children,
  ...rest
}: {
  to: string;
  variant?: CtaVariant;
  size?: CtaSize;
  icon?: "none" | "arrow" | "external";
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children">) {
  const classes = cn("btn", `btn-${variant}`, SIZE_CLASS[size], "group", className);

  const glyph =
    icon === "arrow" ? (
      <ArrowRight
        aria-hidden
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
      />
    ) : icon === "external" ? (
      <ArrowUpRight
        aria-hidden
        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px"
      />
    ) : null;

  const body = (
    <>
      {children}
      {glyph}
    </>
  );

  const isInternal = to.startsWith("/") && !to.startsWith("//");

  if (isInternal) {
    return (
      <Link to={to as "/"} className={classes} {...rest}>
        {body}
      </Link>
    );
  }

  const external = /^https?:\/\//.test(to);

  return (
    <a
      href={to}
      className={classes}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      {...rest}
    >
      {body}
    </a>
  );
}

export function TextLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  const classes = cn(
    "group inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground",
    "transition-colors hover:text-electric",
    className,
  );
  const body = (
    <>
      {children}
      <ArrowRight
        aria-hidden
        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </>
  );

  if (to.startsWith("/") && !to.startsWith("//")) {
    return (
      <Link to={to as "/"} className={classes}>
        {body}
      </Link>
    );
  }
  return (
    <a href={to} className={classes} target="_blank" rel="noreferrer noopener">
      {body}
    </a>
  );
}

export function Metric({
  label,
  value,
  align = "start",
  className,
}: {
  label: string;
  value: string;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <div
        data-count-up
        className="tnum text-[1.0625rem] font-semibold tracking-tight text-foreground"
      >
        {value}
      </div>
      <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-faint">
        {label}
      </div>
    </div>
  );
}

export function Tag({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "positive";
  className?: string;
}) {
  const tones = {
    neutral: "border-border bg-surface-1 text-bone-strong",
    accent: "border-electric/25 bg-electric/[0.08] text-electric",
    positive: "border-positive/25 bg-positive/[0.08] text-positive",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1",
        "text-[10px] font-semibold uppercase tracking-[0.18em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

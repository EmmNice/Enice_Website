import { Fragment, type ReactNode } from "react";

function tokenize(text: string, accentClassName: string, boldClassName: string): ReactNode[] {
  const pattern = /\*\*([^*]+)\*\*|\[\[([^\]]+)\]\]|\*([^*]+)\*/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  const pushPlain = (value: string) => {
    if (!value) return;
    const lines = value.split("\n");
    lines.forEach((line, i) => {
      if (line) nodes.push(<Fragment key={key++}>{line}</Fragment>);
      if (i < lines.length - 1) nodes.push(<br key={key++} />);
    });
  };

  while ((match = pattern.exec(text)) !== null) {
    pushPlain(text.slice(last, match.index));
    if (match[1] !== undefined) {
      nodes.push(
        <strong key={key++} className={boldClassName}>
          {match[1]}
        </strong>,
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <span key={key++} className={accentClassName}>
          {match[2]}
        </span>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(<em key={key++}>{match[3]}</em>);
    }
    last = pattern.lastIndex;
  }
  pushPlain(text.slice(last));
  return nodes;
}

export function StyledText({
  text,
  accentClassName = "text-primary",
  boldClassName = "font-bold",
}: {
  text: string;
  accentClassName?: string;
  boldClassName?: string;
}) {
  return <>{tokenize(text, accentClassName, boldClassName)}</>;
}

export function plainText(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

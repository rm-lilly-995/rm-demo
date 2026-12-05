import { cn } from "@/lib/utils";

type RichTextContentProps = {
  html?: string | null;
  className?: string;
  fallback?: string;
};

export function RichTextContent({
  html,
  className,
  fallback,
}: RichTextContentProps) {
  const content = html?.trim();

  if (!content) {
    if (fallback) {
      return <p className={cn("text-muted-foreground", className)}>{fallback}</p>;
    }
    return null;
  }

  return (
    <div
      className={cn("rich-text-content text-zinc-600 leading-relaxed", className)}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

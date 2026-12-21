import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div className={cn("space-y-4 text-secondary leading-relaxed", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h3 className="font-display text-2xl font-semibold text-primary pt-2">
              {children}
            </h3>
          ),
          h2: ({ children }) => (
            <h3 className="font-display text-xl font-semibold text-primary pt-2">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="font-display text-lg font-semibold text-primary pt-1">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-base leading-relaxed text-secondary md:text-lg">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-primary">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-5 text-base text-secondary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-5 text-base text-secondary">
              {children}
            </ol>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-4 hover:text-[#e3ff73]"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-accent pl-4 italic text-primary/90">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded-[4px] border border-border-subtle bg-[#141414] px-1.5 py-0.5 font-mono text-xs text-accent">
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

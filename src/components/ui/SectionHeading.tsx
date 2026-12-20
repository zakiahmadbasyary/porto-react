import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  indexLabel?: string;
  title: string;
  description?: string;
  className?: string;
  rightSlot?: React.ReactNode;
}

export function SectionHeading({
  indexLabel,
  title,
  description,
  className,
  rightSlot,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="max-w-3xl space-y-3">
        {indexLabel ? (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
            {indexLabel}
          </p>
        ) : null}
        <h2 className="type-section font-semibold text-primary">{title}</h2>
        {description ? (
          <p className="max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
            {description}
          </p>
        ) : null}
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
}

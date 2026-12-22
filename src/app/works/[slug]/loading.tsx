import { Container } from "@/components/layout/Container";

export default function WorkDetailLoading() {
  return (
    <article
      role="status"
      aria-live="polite"
      aria-label="Loading project details"
      className="pb-24 pt-32 md:pb-32 md:pt-40"
    >
      <span className="visually-hidden">Loading project details...</span>

      <Container className="space-y-16 md:space-y-24">
        <header className="space-y-10">
          {/* Back to Works link placeholder */}
          <div className="flex h-10 items-center gap-2">
            <div className="h-3.5 w-32 rounded-[4px] bg-surface motion-safe:animate-pulse" />
          </div>

          <div className="grid grid-cols-1 gap-8 border-b border-border-subtle pb-10 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex items-center gap-4">
                <div className="h-5 w-8 rounded-[4px] bg-accent/25 motion-safe:animate-pulse" />
                <div className="h-3.5 w-36 rounded-[4px] bg-surface motion-safe:animate-pulse" />
              </div>

              <div className="space-y-3">
                <div className="h-11 w-4/5 rounded-[4px] bg-surface motion-safe:animate-pulse md:h-14" />
                <div className="h-11 w-3/5 rounded-[4px] bg-surface motion-safe:animate-pulse md:h-14" />
              </div>

              <div className="space-y-2 pt-1">
                <div className="h-4 w-full max-w-2xl rounded-[4px] bg-surface motion-safe:animate-pulse" />
                <div className="h-4 w-4/5 max-w-xl rounded-[4px] bg-surface motion-safe:animate-pulse" />
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-4 lg:items-end">
              <div className="space-y-3 lg:items-end">
                <div className="h-3 w-12 rounded-[4px] bg-surface motion-safe:animate-pulse lg:ml-auto" />
                <div className="h-4 w-40 rounded-[4px] bg-surface motion-safe:animate-pulse" />
                <div className="h-3 w-10 rounded-[4px] bg-surface motion-safe:animate-pulse lg:ml-auto" />
                <div className="h-4 w-16 rounded-[4px] bg-surface motion-safe:animate-pulse lg:ml-auto" />
              </div>

              <div className="flex flex-wrap gap-3 lg:justify-end">
                <div className="h-11 w-32 rounded-[4px] bg-surface motion-safe:animate-pulse" />
                <div className="h-11 w-32 rounded-[4px] bg-surface motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        </header>

        {/* Cover preview skeleton with subtle editorial progress hairline */}
        <div className="overflow-hidden rounded-[8px] border border-border-subtle bg-surface">
          <div className="h-[2px] w-full overflow-hidden bg-border-subtle/50">
            <div className="editorial-progress-bar h-full w-2/5 bg-accent" />
          </div>
          <div className="relative flex aspect-[16/9] w-full items-center justify-center bg-[#141414]">
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <span className="font-display text-xs font-medium uppercase tracking-[0.22em] text-accent">
                Loading Case Study
              </span>
              <span className="text-xs text-muted">
                Fetching project architecture &amp; media...
              </span>
            </div>
          </div>
          <div className="border-t border-border-subtle px-5 py-3">
            <div className="h-3 w-48 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
          </div>
        </div>

        {/* Overview & Technical Stack skeleton */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-6 lg:col-span-8">
            <div className="h-8 w-36 rounded-[4px] bg-surface motion-safe:animate-pulse" />
            <div className="space-y-3">
              <div className="h-4 w-full rounded-[4px] bg-surface motion-safe:animate-pulse" />
              <div className="h-4 w-11/12 rounded-[4px] bg-surface motion-safe:animate-pulse" />
              <div className="h-4 w-10/12 rounded-[4px] bg-surface motion-safe:animate-pulse" />
              <div className="h-4 w-9/12 rounded-[4px] bg-surface motion-safe:animate-pulse" />
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 rounded-[6px] border border-border-subtle bg-surface p-6 md:p-8">
              <div className="space-y-2 border-b border-border-subtle pb-4">
                <div className="h-3 w-28 rounded-[4px] bg-accent/25 motion-safe:animate-pulse" />
                <div className="h-6 w-44 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="h-8 w-20 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
                <div className="h-8 w-24 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
                <div className="h-8 w-16 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
                <div className="h-8 w-28 rounded-[4px] bg-[#141414] motion-safe:animate-pulse" />
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </article>
  );
}

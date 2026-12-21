"use client";

import Image from "next/image";
import { useState } from "react";
import type { PublicPortrait } from "@/lib/services/public-portfolio";
import { cn } from "@/lib/utils";

export function PortraitGallery({ portraits }: { portraits: PublicPortrait[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (portraits.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < portraits.length ? selectedIndex : 0;
  const activePortrait = portraits[safeIndex];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[8px] border border-border-subtle bg-surface">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#141414]">
          <Image
            src={activePortrait.url}
            alt={activePortrait.alt}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover object-center transition-transform duration-500 ease-out"
          />
        </div>
        <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3 text-xs uppercase tracking-[0.14em] text-muted">
          <span>{activePortrait.caption}</span>
          <span className="font-display font-semibold text-primary">
            0{safeIndex + 1} / 0{portraits.length}
          </span>
        </div>
      </div>

      {portraits.length > 1 ? (
        <div
          role="group"
          aria-label="Select portrait snapshot"
          className="grid grid-cols-4 gap-2.5"
        >
          {portraits.map((portrait, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={portrait.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-pressed={isSelected}
                aria-label={`View portrait ${index + 1}: ${portrait.caption || portrait.alt}`}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-[4px] border transition-colors",
                  isSelected
                    ? "border-accent"
                    : "border-border-subtle opacity-70 hover:border-primary/40 hover:opacity-100"
                )}
              >
                <Image
                  src={portrait.url}
                  alt=""
                  fill
                  loading="lazy"
                  sizes="100px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

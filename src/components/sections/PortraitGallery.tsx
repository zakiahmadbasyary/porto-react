"use client";

import Image from "next/image";
import { useState } from "react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

export function PortraitGallery() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activePortrait = profile.portraits[selectedIndex];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[8px] border border-border-subtle bg-surface">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#141414]">
          <Image
            src={activePortrait.src}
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
            0{selectedIndex + 1} / 0{profile.portraits.length}
          </span>
        </div>
      </div>

      {/* Compact editorial photo switcher */}
      <div
        role="group"
        aria-label="Select portrait snapshot"
        className="grid grid-cols-4 gap-2.5"
      >
        {profile.portraits.map((portrait, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={portrait.src}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-pressed={isSelected}
              aria-label={`View portrait ${index + 1}: ${portrait.caption}`}
              className={cn(
                "relative aspect-square overflow-hidden rounded-[4px] border transition-colors",
                isSelected
                  ? "border-accent"
                  : "border-border-subtle opacity-70 hover:border-primary/40 hover:opacity-100"
              )}
            >
              <Image
                src={portrait.src}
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
    </div>
  );
}

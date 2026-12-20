import { BrainCircuit, Code2, Database } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillGroups } from "@/data/skills";

const CATEGORY_ICONS = [Code2, Database, BrainCircuit] as const;

export function Expertise() {
  return (
    <section
      id="expertise"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel="03 / Expertise"
            title="What I work with."
            description="Technologies, languages, and analytical tools I use to take products from idea to working system."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {skillGroups.map((group, index) => {
            const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
            return (
              <Reveal
                key={group.category}
                delay={index * 0.08}
                className="flex flex-col border border-border-subtle bg-surface p-6 md:p-8 rounded-[6px]"
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-5">
                  <div className="flex items-center gap-3">
                    <Icon
                      className="h-5 w-5 text-accent"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-semibold text-primary">
                      {group.category}
                    </h3>
                  </div>
                  <span className="font-display text-sm font-semibold text-numeral">
                    0{index + 1}
                  </span>
                </div>

                <ul className="mt-6 divide-y divide-border-subtle/70">
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-center justify-between py-3 text-sm text-secondary transition-colors hover:text-primary md:text-base"
                    >
                      <span>{skill}</span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-border-subtle"
                      />
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

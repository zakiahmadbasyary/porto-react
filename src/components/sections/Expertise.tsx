import { BrainCircuit, Code2, Database } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface SkillCategoryItem {
  id: string;
  name: string;
  iconName: string | null;
  skills: Array<{ id: string; name: string }>;
}

interface ExpertiseProps {
  indexLabel: string;
  title: string;
  description: string;
  categories: SkillCategoryItem[];
}

function getCategoryIcon(iconName: string | null, index: number) {
  if (iconName === "Database") return Database;
  if (iconName === "BrainCircuit") return BrainCircuit;
  if (iconName === "Code2") return Code2;
  const fallbacks = [Code2, Database, BrainCircuit];
  return fallbacks[index % fallbacks.length];
}

export function Expertise({
  indexLabel,
  title,
  description,
  categories,
}: ExpertiseProps) {
  if (categories.length === 0) return null;

  return (
    <section
      id="expertise"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel={indexLabel}
            title={title}
            description={description}
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {categories.map((group, index) => {
            const Icon = getCategoryIcon(group.iconName, index);
            return (
              <Reveal
                key={group.id}
                delay={index * 0.08}
                className="flex flex-col rounded-[6px] border border-border-subtle bg-surface p-6 md:p-8"
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-5">
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                    <h3 className="font-display text-xl font-semibold text-primary">
                      {group.name}
                    </h3>
                  </div>
                  <span className="font-display text-sm font-semibold text-numeral">
                    0{index + 1}
                  </span>
                </div>

                <ul className="mt-6 divide-y divide-border-subtle/70">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.id}
                      className="flex items-center justify-between py-3 text-sm text-secondary transition-colors hover:text-primary md:text-base"
                    >
                      <span>{skill.name}</span>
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

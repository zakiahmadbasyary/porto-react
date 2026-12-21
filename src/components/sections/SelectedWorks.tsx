import { Container } from "@/components/layout/Container";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PublicProjectCardData } from "@/lib/services/public-portfolio";

const ASYMMETRIC_SLOTS = [
  {
    gridClass: "md:col-span-8 lg:col-span-7",
    aspectClass: "aspect-[16/10]",
  },
  {
    gridClass: "md:col-span-8 lg:col-span-5 lg:mt-14",
    aspectClass: "aspect-[4/3]",
  },
  {
    gridClass: "md:col-span-4 lg:col-span-5",
    aspectClass: "aspect-[4/3]",
  },
  {
    gridClass: "md:col-span-4 lg:col-span-7 lg:mt-10",
    aspectClass: "aspect-[16/10]",
  },
] as const;

interface SelectedWorksProps {
  indexLabel: string;
  title: string;
  description: string;
  projects: PublicProjectCardData[];
}

export function SelectedWorks({
  indexLabel,
  title,
  description,
  projects,
}: SelectedWorksProps) {
  if (projects.length === 0) return null;

  return (
    <section
      id="works"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel={indexLabel}
            title={title}
            description={description}
            rightSlot={
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                {String(projects.length).padStart(2, "0")} Featured Case Studies
              </p>
            }
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {projects.map((project, index) => {
            const slot = ASYMMETRIC_SLOTS[index % ASYMMETRIC_SLOTS.length];
            return (
              <Reveal
                key={project.slug}
                delay={index * 0.06}
                className={slot.gridClass}
              >
                <ProjectCard
                  project={project}
                  priority={index === 0}
                  aspectClass={slot.aspectClass}
                />
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

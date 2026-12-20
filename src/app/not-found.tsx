import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { EditorialLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] items-center py-32">
      <Container className="space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          404 / Not Found
        </p>
        <h1 className="type-section font-bold text-primary">
          This page doesn&apos;t exist.
        </h1>
        <p className="max-w-lg text-base text-secondary">
          The project or route you&apos;re looking for may have moved or is not
          available.
        </p>
        <div className="pt-2">
          <EditorialLink href="/" variant="primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </EditorialLink>
        </div>
      </Container>
    </section>
  );
}

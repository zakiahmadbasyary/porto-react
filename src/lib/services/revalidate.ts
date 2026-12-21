import "server-only";
import { revalidatePath } from "next/cache";

export function revalidatePortfolio(slug?: string): void {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  if (slug) {
    revalidatePath(`/works/${slug}`);
  }
}

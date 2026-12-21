import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { AuthorizedAdminActor } from "@/lib/storage";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedAdmin extends AuthorizedAdminActor {
  name: string | null;
}

export class AdminUnauthorizedError extends Error {
  constructor(message = "Unauthorized: active administrator session required.") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

/**
 * Verifies the Supabase Auth session on the server via getUser() and checks
 * that the authenticated UID exists in AdminUser with isActive = true.
 * Never trusts UID or email from client input.
 */
export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const adminUser = await prisma.adminUser.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
    },
  });

  if (!adminUser || !adminUser.isActive) {
    return null;
  }

  return {
    adminUserId: adminUser.id,
    email: adminUser.email,
    name: adminUser.name,
    isActive: true,
  };
}

/**
 * Enforces admin authentication & authorization inside Server Actions and
 * Route Handlers. Throws AdminUnauthorizedError if unauthenticated or inactive.
 */
export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new AdminUnauthorizedError();
  }
  return admin;
}

/**
 * Protects Server Component pages under /admin. Redirects to /admin-login
 * when unauthenticated or when the signed-in user is not an active AdminUser.
 */
export async function requireAdminOrRedirect(): Promise<AuthenticatedAdmin> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin-login");
  }

  const adminUser = await prisma.adminUser.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
    },
  });

  if (!adminUser || !adminUser.isActive) {
    redirect("/admin-login?error=unauthorized");
  }

  return {
    adminUserId: adminUser.id,
    email: adminUser.email,
    name: adminUser.name,
    isActive: true,
  };
}

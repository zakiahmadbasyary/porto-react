"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginActionState {
  error?: string;
  email?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required.", email };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: "Invalid email or password.", email };
  }

  const adminUser = await prisma.adminUser.findUnique({
    where: { id: data.user.id },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!adminUser || !adminUser.isActive) {
    await supabase.auth.signOut();
    return {
      error: "Access denied. This account does not have active admin privileges.",
      email,
    };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin-login");
}

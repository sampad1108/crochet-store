import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "customer";
}

export async function getCurrentAdminProfile(): Promise<AdminProfile | null> {
  if (!getSupabasePublicEnv()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    return null;
  }

  return profile as AdminProfile;
}

export async function requireAdmin(): Promise<AdminProfile> {
  const admin = await getCurrentAdminProfile();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

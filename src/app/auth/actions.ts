"use server";

import { redirect } from "next/navigation";
import { credentialsSchema } from "@/modules/campaigns/domain/access-policy";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function credentialValues(formData: FormData) {
  return credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
}

export async function signIn(formData: FormData) {
  const parsed = credentialValues(formData);
  if (!parsed.success) redirect("/entrar?erro=credenciais");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/entrar?erro=configuracao");
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect("/entrar?erro=autenticacao");
  redirect("/campanhas");
}

export async function signUp(formData: FormData) {
  const parsed = credentialValues(formData);
  if (!parsed.success) redirect("/entrar?erro=credenciais");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/entrar?erro=configuracao");
  const { error } = await supabase.auth.signUp(parsed.data);
  if (error) redirect("/entrar?erro=cadastro");
  redirect("/entrar?cadastro=verifique-email");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

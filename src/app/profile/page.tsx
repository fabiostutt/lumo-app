import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateProfile } from "@/lib/plan";
import ProfileScreen from "@/components/ProfileScreen";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getOrCreateProfile();

  // Coluna não faz parte do tipo Profile compartilhado (só calendar.ts a usa
  // hoje) — busca à parte, mesmo padrão que calendar.ts já usa pra esse campo.
  const { data: googleTokenRow } = await supabase
    .from("profiles")
    .select("google_refresh_token")
    .eq("id", user.id)
    .single();

  return (
    <ProfileScreen
      name={user.user_metadata?.full_name ?? "Usuário"}
      email={user.email ?? ""}
      avatarUrl={user.user_metadata?.avatar_url ?? null}
      whatsapp={profile.whatsapp}
      professionalName={profile.professional_name}
      specialty={profile.specialty}
      defaultDurationMinutes={profile.default_duration_minutes}
      defaultSessionType={profile.default_session_type}
      googleCalendarConnected={!!googleTokenRow?.google_refresh_token}
    />
  );
}

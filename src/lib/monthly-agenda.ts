import { createClient } from "@/lib/supabase/server";
import type { SessionStatus } from "@/components/MeetingDetailsSheet";
import { getVocabulary, type Vocabulary } from "@/lib/vocabulary";
import { getOrCreateProfile } from "@/lib/plan";
import { getNowInAppTimeZone } from "@/lib/dashboard";

const MONTH_LABELS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function toISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

type SessionRow = {
  id: string;
  date: string;
  time: string;
  duration_minutes: number | null;
  notifications_enabled: boolean | null;
  status: string | null;
  meeting_link: string | null;
  platform: string | null;
  clients: { name: string; whatsapp: string | null } | null;
};

function mapRow(s: SessionRow, vocab: Vocabulary) {
  return {
    id: s.id,
    time: s.time.slice(0, 5),
    date: s.date,
    durationMinutes: s.duration_minutes ?? 50,
    clientName: s.clients?.name ?? vocab.Person(1),
    clientWhatsapp: s.clients?.whatsapp ?? null,
    status: (s.status as SessionStatus) ?? "pendente",
    notificationsOn: s.notifications_enabled ?? false,
    meetingUrl: s.meeting_link ?? null,
    platform: (s.platform === "Google" ? "google" : "whatsapp") as "whatsapp" | "google",
  };
}

// Carga inicial (SSR) da tela /agenda — mês atual, dia selecionado = hoje.
// Trocas de mês/dia depois disso passam pelo mesmo /api/calendar-data que o
// Dashboard já usa (com o novo parâmetro ?month= pro mês inteiro).
export async function getMonthlyAgendaData() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuário não autenticado");

  const { dateStr: todayStr } = getNowInAppTimeZone();
  const today = new Date(`${todayStr}T00:00:00`);

  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const sessionSelect =
    "id, date, time, duration_minutes, notifications_enabled, status, meeting_link, platform, clients(name, whatsapp)";

  const [monthResult, todayResult, profile] = await Promise.all([
    supabase
      .from("sessions")
      .select("date")
      .eq("owner_id", user.id)
      .gte("date", toISO(firstDay))
      .lte("date", toISO(lastDay)),
    supabase
      .from("sessions")
      .select(sessionSelect)
      .eq("owner_id", user.id)
      .eq("date", todayStr)
      .order("time", { ascending: true }),
    getOrCreateProfile(),
  ]);

  if (monthResult.error) throw monthResult.error;
  if (todayResult.error) throw todayResult.error;

  const vocab = getVocabulary(profile.area);
  const eventDates = Array.from(new Set((monthResult.data ?? []).map((s) => s.date as string)));
  const meetings = (todayResult.data ?? []).map((s) => mapRow(s as unknown as SessionRow, vocab));

  return {
    month: MONTH_LABELS[today.getMonth()],
    year: today.getFullYear(),
    selectedDate: todayStr,
    initialEventDates: eventDates,
    meetings,
  };
}

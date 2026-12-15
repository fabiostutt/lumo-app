import MonthlyAgenda from "@/components/MonthlyAgenda";
import { getMonthlyAgendaData } from "@/lib/monthly-agenda";
import { redirect } from "next/navigation";

export default async function AgendaPage() {
  let data;
  try {
    data = await getMonthlyAgendaData();
  } catch {
    redirect("/login");
  }

  return <MonthlyAgenda {...data} />;
}

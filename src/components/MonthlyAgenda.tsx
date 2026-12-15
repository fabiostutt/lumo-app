"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import TitleAction from "@/components/TitleAction";
import CalendarDayCell, { type CalendarDay } from "@/components/CalendarDayCell";
import MonthSelectSheet from "@/components/MonthSelectSheet";
import MeetingDetailsSheet from "@/components/MeetingDetailsSheet";
import MeetingActionsMenu from "@/components/MeetingActionsMenu";
import {
  MONTH_LABELS,
  WEEKDAY_LABELS,
  SectionTitle,
  MeetingListItem,
  ScheduleMeetingEmpty,
  toISO,
  type Meeting,
} from "@/components/Dashboard";
import { useVocabulary } from "@/components/VocabularyProvider";

type MonthlyAgendaProps = {
  month: string;
  year: number;
  selectedDate: string;
  initialEventDates: string[];
  meetings: Meeting[];
};

function monthParam(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

function buildMonthGrid(year: number, monthIndex: number, selectedDateStr: string, eventDates: Set<string>) {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const firstWeekday = (firstOfMonth.getDay() + 6) % 7; // 0 = segunda
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - firstWeekday);

  const weeks: CalendarDay[][] = [];
  const cursor = new Date(gridStart);
  for (let w = 0; w < 6; w++) {
    const week: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const iso = toISO(cursor);
      week.push({
        iso,
        date: cursor.getDate(),
        selected: iso === selectedDateStr,
        hasEvent: eventDates.has(iso),
        dimmed: cursor.getMonth() !== monthIndex,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export default function MonthlyAgenda({
  month,
  year: initialYear,
  selectedDate: initialSelectedDate,
  initialEventDates,
  meetings: initialMeetings,
}: MonthlyAgendaProps) {
  const router = useRouter();
  const vocab = useVocabulary();

  const [monthIndex, setMonthIndex] = useState(() => MONTH_LABELS.indexOf(month));
  const [year, setYear] = useState(initialYear);
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);
  const [eventDates, setEventDates] = useState<Set<string>>(new Set(initialEventDates));
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [loading, setLoading] = useState(false);
  const [sheetMeeting, setSheetMeeting] = useState<Meeting | null>(null);
  const [monthSheetOpen, setMonthSheetOpen] = useState(false);
  const [actionsMenu, setActionsMenu] = useState<{ meeting: Meeting; anchor: DOMRect } | null>(null);

  const weeks = buildMonthGrid(year, monthIndex, selectedDate, eventDates);

  async function loadMonthAndDay(y: number, m: number, dateStr: string) {
    setLoading(true);
    try {
      const [monthRes, dayRes] = await Promise.all([
        fetch(`/api/calendar-data?month=${monthParam(y, m)}`),
        fetch(`/api/calendar-data?date=${dateStr}`),
      ]);
      if (monthRes.ok) {
        const data = await monthRes.json();
        setEventDates(new Set(data.eventDates as string[]));
      }
      if (dayRes.ok) {
        const data = await dayRes.json();
        setMeetings(data.meetings);
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadDay(dateStr: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/calendar-data?date=${dateStr}`);
      if (!res.ok) return;
      const data = await res.json();
      setMeetings(data.meetings);
    } finally {
      setLoading(false);
    }
  }

  function goToMonth(newYear: number, newMonthIndex: number) {
    setYear(newYear);
    setMonthIndex(newMonthIndex);
    const firstIso = toISO(new Date(newYear, newMonthIndex, 1));
    setSelectedDate(firstIso);
    loadMonthAndDay(newYear, newMonthIndex, firstIso);
  }

  function handlePrevMonth() {
    const newMonthIndex = monthIndex === 0 ? 11 : monthIndex - 1;
    const newYear = monthIndex === 0 ? year - 1 : year;
    goToMonth(newYear, newMonthIndex);
  }

  function handleNextMonth() {
    const newMonthIndex = monthIndex === 11 ? 0 : monthIndex + 1;
    const newYear = monthIndex === 11 ? year + 1 : year;
    goToMonth(newYear, newMonthIndex);
  }

  function handleSelectMonthFromSheet(newMonthIndex: number) {
    setMonthSheetOpen(false);
    goToMonth(year, newMonthIndex);
  }

  function handleSelectDay(iso: string) {
    setSelectedDate(iso);
    loadDay(iso);
  }

  function handleToggleNotifications(id: string, value: boolean) {
    setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, notificationsOn: value } : m)));
    setSheetMeeting((prev) => (prev && prev.id === id ? { ...prev, notificationsOn: value } : prev));
  }

  function handleStatusChange(id: string, status: Meeting["status"]) {
    setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    setSheetMeeting((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
  }

  function handleEdit(id: string) {
    setSheetMeeting(null);
    router.push(`/sessions/${id}/edit`);
  }

  function handleJoinCall(id: string) {
    const meeting = meetings.find((m) => m.id === id);
    if (meeting?.meetingUrl) window.open(meeting.meetingUrl, "_blank");
  }

  return (
    <>
      <div className="flex w-full flex-col bg-[var(--surface-base,white)]">
        <div className="flex w-full flex-col gap-[var(--slot-gap-base,24px)] px-[var(--spacing-md,16px)] pt-[var(--spacing-xl,24px)]">
          <TitleAction title="Agenda mensal" href="/dashboard" />

          <div className="flex w-full flex-col gap-[var(--section-gap,4px)]">
            <div className="flex w-full items-center gap-[var(--spacing-xs,8px)] pl-[var(--spacing-xxs,4px)]">
              <button
                type="button"
                onClick={() => setMonthSheetOpen(true)}
                className="flex flex-1 items-center gap-[8px] font-[family-name:var(--typography-label-small-font-family)] font-[var(--typography-label-small-font-weight,600)] text-[length:var(--typography-label-small-font-size,16px)] leading-[var(--typography-label-small-line-height,24px)] tracking-[var(--typography-label-small-letter-spacing,0px)]"
              >
                <span className="text-[color:var(--content-base,#212121)]">{MONTH_LABELS[monthIndex]}</span>
                <span className="text-[color:var(--content-strongest,#757575)]">{year}</span>
                <ChevronDown size={24} strokeWidth={1.75} className="text-[color:var(--content-base,#212121)]" />
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                className="flex size-[48px] items-center justify-center rounded-[var(--border-radius-lg,16px)] bg-[var(--surface-base,white)]"
                aria-label="Mês anterior"
              >
                <ChevronLeft size={24} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="flex size-[48px] items-center justify-center rounded-[var(--border-radius-lg,16px)] bg-[var(--surface-base,white)]"
                aria-label="Próximo mês"
              >
                <ChevronRight size={24} strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex w-full flex-col gap-[var(--spacing-xs,8px)]">
              <div className="flex w-full items-center justify-between">
                {WEEKDAY_LABELS.map((label) => (
                  <p
                    key={label}
                    className="w-[40px] text-center font-[family-name:var(--typography-body-small-font-family)] font-[var(--typography-body-small-font-weight,400)] text-[length:var(--typography-body-small-font-size,14px)] leading-[var(--typography-body-small-line-height,20px)] tracking-[var(--typography-body-small-letter-spacing,-0.2px)] text-[color:var(--content-strongest,#757575)]"
                  >
                    {label}
                  </p>
                ))}
              </div>
              {weeks.map((week, i) => (
                <div key={i} className="flex w-full items-center justify-between">
                  {week.map((day) => (
                    <CalendarDayCell key={day.iso} day={day} onSelect={handleSelectDay} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`flex w-full flex-col gap-[var(--slot-gap-base,24px)] px-[var(--spacing-md,16px)] pb-[var(--spacing-md,16px)] transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}>
          <div className="flex w-full flex-col gap-[var(--section-gap,4px)]">
            <SectionTitle text={`${vocab.Event(2)} do dia`} />
            <div className="flex w-full flex-col gap-[var(--section-gap,4px)]">
              {meetings.map((meeting) => (
                <MeetingListItem
                  key={meeting.id}
                  meeting={meeting}
                  onOptions={(anchor) =>
                    setActionsMenu((prev) => (prev?.meeting.id === meeting.id ? null : { meeting, anchor }))
                  }
                  isMenuOpen={actionsMenu?.meeting.id === meeting.id}
                />
              ))}
              {meetings.length === 0 && (
                <ScheduleMeetingEmpty onSchedule={() => router.push("/sessions/new")} />
              )}
            </div>
          </div>
        </div>
      </div>

      <MeetingDetailsSheet
        meeting={sheetMeeting}
        onClose={() => setSheetMeeting(null)}
        onToggleNotifications={handleToggleNotifications}
        onEdit={handleEdit}
        onJoinCall={handleJoinCall}
        onStatusChange={handleStatusChange}
      />

      <MonthSelectSheet
        open={monthSheetOpen}
        selectedMonthIndex={monthIndex}
        onClose={() => setMonthSheetOpen(false)}
        onSelect={handleSelectMonthFromSheet}
      />

      {actionsMenu && (
        <MeetingActionsMenu
          meeting={actionsMenu.meeting}
          anchor={actionsMenu.anchor}
          onClose={() => setActionsMenu(null)}
          onViewDetails={setSheetMeeting}
          onEdit={handleEdit}
        />
      )}
    </>
  );
}

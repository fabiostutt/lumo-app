"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Plus, GraduationCap, Calendar, Clock, Hourglass } from "lucide-react";
import TextField from "@/components/TextField";
import { AddUserIcon, WatchIcon, ScheduleIcon, PeopleIcon } from "@/components/icons";
import { completeOnboardingAction, type CompleteOnboardingState } from "@/lib/actions/complete-onboarding";
import { AREAS } from "@/lib/vocabulary";

const TOTAL_STEPS = 6;

// Mesma lista que alimenta o vocabulário adaptável (src/lib/vocabulary.ts) —
// os labels dos chips precisam bater exatamente com AREAS pra gente saber
// qual AreaId gravar em profiles.area a partir do que foi clicado aqui.
const SPECIALTY_OPTIONS = AREAS.map((a) => a.label);

// Passo 2 (como chamar a sessão) e passo 3 (como chamar quem é atendido) —
// nesta rodada só a tela/navegação local; ainda não substituem o vocabulário
// automático por área (ver src/lib/vocabulary.ts e o plano).
const EVENT_WORD_OPTIONS = ["Sessão", "Consulta", "Atendimento", "Aula", "Reunião"];
const PERSON_WORD_OPTIONS = ["Cliente", "Paciente", "Aluno", "Participante"];

const WEEKDAY_OPTIONS: { code: string; label: string }[] = [
  { code: "mon", label: "SEG" },
  { code: "tue", label: "TER" },
  { code: "wed", label: "QUA" },
  { code: "thu", label: "QUI" },
  { code: "fri", label: "SEX" },
  { code: "sat", label: "SAB" },
  { code: "sun", label: "DOM" },
];

const DURATION_OPTIONS = [15, 30, 50, 60, 90];

// Progresso salvo no navegador — sem isso, um reload no meio do wizard
// (antes do submit final, que é a única hora que a gente grava no banco)
// jogava o usuário de volta pro passo 1, perdendo tudo que já tinha
// preenchido.
const STORAGE_KEY = "lumo:onboarding-progress";

type SavedProgress = {
  step: number;
  specialty: string | null;
  customSpecialty: string;
  eventWord: string | null;
  customEventWord: string;
  personWord: string | null;
  customPersonWord: string;
  weekendExpanded: boolean;
  workDays: string[];
  hoursFrom: string;
  hoursTo: string;
  duration: number | null;
  customDuration: string;
};

function StepTrace({ step }: { step: number }) {
  return (
    <div className="flex w-full items-center gap-[var(--spacing-xs,8px)]">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={`h-[4px] flex-1 rounded-[var(--border-radius-xxxl,32px)] ${
            i < step ? "bg-[var(--surface-strongest,#212121)]" : "bg-[var(--surface-subtle,#fafafa)]"
          }`}
        />
      ))}
    </div>
  );
}

// Linha combinada trace + "Pular" (substitui a trace sozinha + botão
// secundário no rodapé) — nova etapa de área usa isso; as demais etapas
// ainda vão migrar pra esse padrão depois.
function StepperAndSkip({
  step,
  onSkip,
  disabled,
}: {
  step: number;
  onSkip: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex w-full items-center gap-[var(--spacing-sm,12px)]">
      <StepTrace step={step} />
      <button
        type="button"
        onClick={onSkip}
        disabled={disabled}
        className="flex h-[40px] shrink-0 items-center justify-center gap-[var(--button-gap,8px)] rounded-[var(--button-border-radius-small,8px)] bg-[var(--button-ghost-surface-enabled,transparent)] px-[var(--button-padding-small,12px)] disabled:opacity-60"
      >
        <span className="font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)] whitespace-nowrap text-[color:var(--button-ghost-content-enabled,#212121)]">
          Pular
        </span>
      </button>
    </div>
  );
}

function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex size-[48px] shrink-0 items-center justify-center rounded-[var(--border-radius-lg,16px)] border-[length:var(--border-width-xxs,1px)] border-solid border-[var(--border-subtlest,#eee)] bg-[var(--surface-subtle,#fafafa)]">
      {children}
    </div>
  );
}

function Pill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[50.75px] shrink-0 items-center justify-center gap-[var(--button-gap,8px)] rounded-[var(--button-border-radius-extra-large,120px)] border-[length:var(--border-width-xxxs,0.5px)] border-solid px-[var(--button-padding,16px)] ${
        selected
          ? "border-transparent bg-[var(--button-primary-surface-enabled,#212121)]"
          : "border-[var(--button-outline-border,#757575)] bg-[var(--button-outline-surface-enabled,#fafafa)]"
      }`}
    >
      <span
        className={`font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)] whitespace-nowrap ${
          selected
            ? "text-[color:var(--button-primary-content-enabled,#fafafa)]"
            : "text-[color:var(--button-outline-content-enabled,#212121)]"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function Title({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex w-full flex-col items-start gap-[var(--section-padding,16px)]">
      <p className="w-full font-[family-name:var(--typography-heading-h1-font-family)] font-[var(--typography-heading-h1-font-weight,600)] text-[length:var(--typography-heading-h1-font-size,28px)] leading-[var(--typography-heading-h1-line-height,36px)] tracking-[var(--typography-heading-h1-letter-spacing,-0.4px)] text-[color:var(--content-base,#212121)]">
        {title}
      </p>
      <p className="w-full font-[family-name:var(--typography-label-small-font-family)] font-[var(--typography-label-small-font-weight,600)] text-[length:var(--typography-label-small-font-size,16px)] leading-[var(--typography-label-small-line-height,24px)] tracking-[var(--typography-label-small-letter-spacing,0px)] text-[color:var(--content-strongest,#757575)]">
        {subtitle}
      </p>
    </div>
  );
}

function PrimaryButton({
  label,
  disabled,
  onClick,
  type = "button",
}: {
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-[56px] w-full items-center justify-center gap-[var(--button-gap,8px)] rounded-[var(--button-border-radius-large,16px)] px-[var(--button-padding,16px)] text-[20px] font-medium leading-[24px] tracking-[-0.4px] ${
        !disabled
          ? "bg-[var(--button-primary-surface-enabled,#212121)] text-[color:var(--button-primary-content-enabled,#fafafa)]"
          : "bg-[var(--button-primary-surface-disabled,#eee)] text-[color:var(--button-primary-content-disabled,#9e9e9e)]"
      }`}
    >
      {label}
    </button>
  );
}

function SecondaryButton({
  label,
  onClick,
  type = "button",
  disabled,
}: {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex h-[56px] w-full items-center justify-center gap-[var(--button-gap,8px)] rounded-[var(--button-border-radius-large,16px)] bg-[var(--button-secondary-surface-enabled,#fafafa)] px-[var(--button-padding,16px)] text-[20px] font-medium leading-[24px] tracking-[-0.4px] text-[color:var(--button-secondary-content-enabled,#212121)] disabled:opacity-60"
    >
      {label}
    </button>
  );
}

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);

  const [specialty, setSpecialty] = useState<string | null>(null);
  const [customSpecialty, setCustomSpecialty] = useState("");

  const [eventWord, setEventWord] = useState<string | null>(null);
  const [customEventWord, setCustomEventWord] = useState("");

  const [personWord, setPersonWord] = useState<string | null>(null);
  const [customPersonWord, setCustomPersonWord] = useState("");

  const [weekendExpanded, setWeekendExpanded] = useState(false);
  const [workDays, setWorkDays] = useState<string[]>([]);

  const [hoursFrom, setHoursFrom] = useState("");
  const [hoursTo, setHoursTo] = useState("");

  const [duration, setDuration] = useState<number | null>(null);
  const [customDuration, setCustomDuration] = useState("");

  const [state, formAction, pending] = useActionState<CompleteOnboardingState, FormData>(
    completeOnboardingAction,
    null
  );

  // Restaura progresso salvo uma vez, no mount. Roda só no cliente — por
  // isso via efeito, não no useState inicial (que também executa no
  // servidor durante o SSR, onde localStorage não existe).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<SavedProgress>;
      if (typeof saved.step === "number" && saved.step >= 1 && saved.step <= 7) setStep(saved.step);
      if (typeof saved.specialty === "string") setSpecialty(saved.specialty);
      if (typeof saved.customSpecialty === "string") setCustomSpecialty(saved.customSpecialty);
      if (typeof saved.eventWord === "string") setEventWord(saved.eventWord);
      if (typeof saved.customEventWord === "string") setCustomEventWord(saved.customEventWord);
      if (typeof saved.personWord === "string") setPersonWord(saved.personWord);
      if (typeof saved.customPersonWord === "string") setCustomPersonWord(saved.customPersonWord);
      if (typeof saved.weekendExpanded === "boolean") setWeekendExpanded(saved.weekendExpanded);
      if (Array.isArray(saved.workDays)) setWorkDays(saved.workDays);
      if (typeof saved.hoursFrom === "string") setHoursFrom(saved.hoursFrom);
      if (typeof saved.hoursTo === "string") setHoursTo(saved.hoursTo);
      if (typeof saved.duration === "number") setDuration(saved.duration);
      if (typeof saved.customDuration === "string") setCustomDuration(saved.customDuration);
    } catch {
      // localStorage indisponível (ex: modo privado) — segue do zero, sem travar
    }
  }, []);

  // Salva a cada mudança — cobre reload, fechar/reabrir aba, app em background.
  useEffect(() => {
    try {
      const data: SavedProgress = {
        step,
        specialty,
        customSpecialty,
        eventWord,
        customEventWord,
        personWord,
        customPersonWord,
        weekendExpanded,
        workDays,
        hoursFrom,
        hoursTo,
        duration,
        customDuration,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // localStorage indisponível — segue sem persistir, sem travar o fluxo
    }
  }, [
    step,
    specialty,
    customSpecialty,
    eventWord,
    customEventWord,
    personWord,
    customPersonWord,
    weekendExpanded,
    workDays,
    hoursFrom,
    hoursTo,
    duration,
    customDuration,
  ]);

  function clearSavedProgress() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
  }

  function toggleWorkDay(code: string) {
    setWorkDays((prev) => (prev.includes(code) ? prev.filter((d) => d !== code) : [...prev, code]));
  }

  function next() {
    setStep((s) => s + 1);
  }

  const finalSpecialty = specialty === "Outros" ? customSpecialty.trim() : specialty ?? "";
  const areaId = specialty ? AREAS.find((a) => a.label === specialty)?.id ?? "outros" : "";
  const finalDuration = duration === -1 ? Number(customDuration) : duration;

  const [finalSkipPending, startFinalSkip] = useTransition();

  // O "Pular" do header na tela final precisa fazer a mesma coisa que o
  // botão "Explorar o Lumo primeiro" (concluir com os dados já
  // preenchidos, sem cadastrar cliente) — mas ele não pode ficar dentro de
  // nenhum dos dois <form> (não dá pra aninhar form), então dispara a
  // server action diretamente, igual o DeleteClientButton já faz.
  function handleFinalSkip() {
    clearSavedProgress();
    startFinalSkip(async () => {
      try {
        const formData = new FormData();
        formData.set("specialty", finalSpecialty);
        formData.set("area", areaId);
        workDays.forEach((d) => formData.append("workDays", d));
        formData.set("workHoursFrom", hoursFrom);
        formData.set("workHoursTo", hoursTo);
        formData.set("defaultDurationMinutes", finalDuration ? String(finalDuration) : "");
        formData.set("nextPath", "/dashboard");
        await completeOnboardingAction(null, formData);
      } catch (err) {
        // redirect() na server action lança um erro especial que precisa
        // continuar subindo pro Next.js navegar — não é uma falha de verdade.
        if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_REDIRECT")) {
          throw err;
        }
      }
    });
  }

  const step1Valid = !!specialty && (specialty !== "Outros" || customSpecialty.trim().length > 0);
  const step2Valid = !!eventWord && (eventWord !== "Outros" || customEventWord.trim().length > 0);
  const step3Valid = !!personWord && (personWord !== "Outros" || customPersonWord.trim().length > 0);
  const step4Valid = workDays.length > 0;
  const step5Valid = !!hoursFrom && !!hoursTo;
  const step6Valid = !!finalDuration && Number.isFinite(finalDuration) && finalDuration > 0;

  const visibleWeekdays = weekendExpanded ? WEEKDAY_OPTIONS : WEEKDAY_OPTIONS.slice(0, 5);

  if (step === 7) {
    return (
      <div className="flex min-h-screen w-full flex-col justify-between gap-[var(--slot-gap-base,24px)] bg-[var(--surface-base,white)] px-[var(--screen-padding-base,16px)] py-[var(--screen-padding-large,24px)]">
        <StepperAndSkip step={TOTAL_STEPS} onSkip={handleFinalSkip} disabled={pending || finalSkipPending} />

        <div className="flex w-full flex-1 flex-col items-start gap-[var(--section-padding,16px)]">
          <IconBadge>
            <AddUserIcon size={24} className="text-[color:var(--content-base,#212121)]" />
          </IconBadge>
          <Title
            title="Agora, cadastre seu primeiro cliente."
            subtitle="Com um cliente cadastrado, você já pode agendar sua primeira sessão."
          />
        </div>

        {state?.error && (
          <p className="w-full text-[14px] text-[color:var(--feedback-danger-strongest,#610d0d)]">
            {state.error}
          </p>
        )}

        <form action={formAction} className="flex w-full flex-col gap-[var(--stacks-gap-vertical,8px)]">
          <input type="hidden" name="specialty" value={finalSpecialty} />
          <input type="hidden" name="area" value={areaId} />
          {workDays.map((d) => (
            <input key={d} type="hidden" name="workDays" value={d} />
          ))}
          <input type="hidden" name="workHoursFrom" value={hoursFrom} />
          <input type="hidden" name="workHoursTo" value={hoursTo} />
          <input type="hidden" name="defaultDurationMinutes" value={finalDuration ? String(finalDuration) : ""} />
          <input type="hidden" name="nextPath" value="/clients/new?returnTo=%2Fdashboard" />
          <PrimaryButton
            label={pending ? "Carregando..." : "Cadastrar agora"}
            disabled={pending}
            type="submit"
            onClick={clearSavedProgress}
          />
        </form>

        <form action={formAction} className="flex w-full">
          <input type="hidden" name="specialty" value={finalSpecialty} />
          <input type="hidden" name="area" value={areaId} />
          {workDays.map((d) => (
            <input key={d} type="hidden" name="workDays" value={d} />
          ))}
          <input type="hidden" name="workHoursFrom" value={hoursFrom} />
          <input type="hidden" name="workHoursTo" value={hoursTo} />
          <input type="hidden" name="defaultDurationMinutes" value={finalDuration ? String(finalDuration) : ""} />
          <input type="hidden" name="nextPath" value="/dashboard" />
          <SecondaryButton
            label="Explorar o Lumo primeiro"
            type="submit"
            disabled={pending}
            onClick={clearSavedProgress}
          />
        </form>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col justify-between gap-[var(--slot-gap-large,40px)] bg-[var(--surface-base,white)] px-[var(--screen-padding-base,16px)] py-[var(--screen-padding-large,24px)]">
      {step === 1 || step === 2 || step === 3 || step === 4 || step === 5 || step === 6 ? (
        <StepperAndSkip step={step} onSkip={next} />
      ) : (
        <StepTrace step={step} />
      )}

      <div className="flex w-full flex-1 flex-col gap-[40px]">
        {step === 1 && (
          <>
            <IconBadge>
              <GraduationCap size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Qual é a sua profissão?"
              subtitle="Assim deixamos o Lumo com a cara do seu atendimento."
            />
            <div className="flex w-full flex-wrap items-start gap-[var(--spacing-xs,8px)]">
              {SPECIALTY_OPTIONS.map((opt) => (
                <Pill key={opt} label={opt} selected={specialty === opt} onClick={() => setSpecialty(opt)} />
              ))}
            </div>
            {specialty === "Outros" && (
              <TextField
                label="Escreva aqui"
                name="customSpecialty"
                placeholder="Ex.: Fonoaudiologia"
                value={customSpecialty}
                onChange={setCustomSpecialty}
              />
            )}
          </>
        )}

        {step === 2 && (
          <>
            <IconBadge>
              <ScheduleIcon size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Como você quer chamar as sessões?"
              subtitle="Isso aparece em toda a sua agenda e nas mensagens pros seus clientes."
            />
            <div className="flex w-full flex-wrap items-start gap-[var(--spacing-xs,8px)]">
              {EVENT_WORD_OPTIONS.map((opt) => (
                <Pill key={opt} label={opt} selected={eventWord === opt} onClick={() => setEventWord(opt)} />
              ))}
              <Pill label="Outros" selected={eventWord === "Outros"} onClick={() => setEventWord("Outros")} />
            </div>
            {eventWord === "Outros" && (
              <TextField
                label="Escreva aqui"
                name="customEventWord"
                placeholder="Ex.: Terapia"
                value={customEventWord}
                onChange={setCustomEventWord}
              />
            )}
          </>
        )}

        {step === 3 && (
          <>
            <IconBadge>
              <PeopleIcon size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Como você quer chamar quem você atende?"
              subtitle="Usamos essa palavra em toda a agenda e nas mensagens que você manda."
            />
            <div className="flex w-full flex-wrap items-start gap-[var(--spacing-xs,8px)]">
              {PERSON_WORD_OPTIONS.map((opt) => (
                <Pill key={opt} label={opt} selected={personWord === opt} onClick={() => setPersonWord(opt)} />
              ))}
              <Pill label="Outros" selected={personWord === "Outros"} onClick={() => setPersonWord("Outros")} />
            </div>
            {personWord === "Outros" && (
              <TextField
                label="Escreva aqui"
                name="customPersonWord"
                placeholder="Ex.: Associado"
                value={customPersonWord}
                onChange={setCustomPersonWord}
              />
            )}
          </>
        )}

        {step === 4 && (
          <>
            <IconBadge>
              <Calendar size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Quando você atende?"
              subtitle="Vamos usar como padrão na hora de agendar. Você muda quando quiser em Ajustes."
            />
            <div className="flex w-full flex-col items-start gap-[var(--spacing-md,16px)]">
              <div className="flex w-full flex-wrap items-start justify-center gap-[var(--spacing-xs,8px)]">
                {visibleWeekdays.map((d) => (
                  <Pill
                    key={d.code}
                    label={d.label}
                    selected={workDays.includes(d.code)}
                    onClick={() => toggleWorkDay(d.code)}
                  />
                ))}
              </div>
              {!weekendExpanded && (
                <button
                  type="button"
                  onClick={() => setWeekendExpanded(true)}
                  className="flex h-[56px] w-full items-center justify-center gap-[var(--button-gap,8px)] rounded-[var(--button-border-radius-large,16px)] bg-[var(--button-tertiary-surface-enabled,#eee)] px-[var(--button-padding,16px)]"
                >
                  <Plus size={24} className="text-[color:var(--button-tertiary-content-enabled,#212121)]" />
                  <span className="font-[family-name:var(--typography-label-large-font-family)] font-[var(--typography-label-large-font-weight,500)] text-[length:var(--typography-label-large-font-size,20px)] leading-[var(--typography-label-large-line-height,24px)] tracking-[var(--typography-label-large-letter-spacing,-0.4px)] text-[color:var(--button-tertiary-content-enabled,#212121)]">
                    Incluir fim de semana
                  </span>
                </button>
              )}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <IconBadge>
              <Clock size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Quais horários você atende?"
              subtitle="Vamos usar como padrão aos exibir teus horários disponíveis."
            />
            <div className="flex w-full gap-[var(--button-stack-gap-horizontal,16px)]">
              <div className="min-w-0 flex-1">
                <TextField
                  label="De:"
                  name="hoursFrom"
                  type="time"
                  placeholder="HH:MM"
                  icon={<Clock size={24} />}
                  value={hoursFrom}
                  onChange={setHoursFrom}
                />
              </div>
              <div className="min-w-0 flex-1">
                <TextField
                  label="Até:"
                  name="hoursTo"
                  type="time"
                  placeholder="HH:MM"
                  icon={<WatchIcon size={24} />}
                  value={hoursTo}
                  onChange={setHoursTo}
                />
              </div>
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <IconBadge>
              <Hourglass size={24} className="text-[color:var(--content-base,#212121)]" />
            </IconBadge>
            <Title
              title="Quanto tempo dura uma sessão?"
              subtitle="Usamos como padrão ao agendar e para avisar quando duas sessões se sobrepõem. Você poderá ajustar em cada sessão, se precisar."
            />
            <div className="flex w-full flex-wrap items-start gap-[var(--spacing-xs,8px)]">
              {DURATION_OPTIONS.map((min) => (
                <Pill
                  key={min}
                  label={`${min} min`}
                  selected={duration === min}
                  onClick={() => setDuration(min)}
                />
              ))}
              <Pill label="Outro" selected={duration === -1} onClick={() => setDuration(-1)} />
            </div>
            {duration === -1 && (
              <TextField
                label="Qual é a duração da sessão?"
                name="customDuration"
                placeholder="Ex.: 120 min"
                value={customDuration}
                onChange={setCustomDuration}
              />
            )}
          </>
        )}
      </div>

      <div className="flex w-full flex-col gap-[var(--button-stack-gap-vertical,8px)]">
        <PrimaryButton
          label="Continuar"
          disabled={
            (step === 1 && !step1Valid) ||
            (step === 2 && !step2Valid) ||
            (step === 3 && !step3Valid) ||
            (step === 4 && !step4Valid) ||
            (step === 5 && !step5Valid) ||
            (step === 6 && !step6Valid)
          }
          onClick={next}
        />
      </div>
    </div>
  );
}

import { Eye, Pencil } from "lucide-react";
import { AppXIcon, WhatsAppIcon } from "@/components/icons";
import { buildWhatsAppReminderUrl } from "@/lib/whatsapp-links";
import type { Meeting } from "@/components/Dashboard";

// Altura/gap reais dos botões da stack do menu de ações (h-[40px] + gap de
// --components-button-stack-gap-vertical, 8px) — usados só pra estimar a
// altura total do menu e decidir se ele cabe abaixo do botão ⋮.
const ACTIONS_MENU_ITEM_HEIGHT = 40;
const ACTIONS_MENU_GAP = 8;
const ACTIONS_MENU_SCREEN_MARGIN = 16;

export function getActionsMenuStyle(anchor: DOMRect, clientWhatsapp?: string | null) {
  const itemCount = 3 + (clientWhatsapp ? 1 : 0);
  const menuHeight = itemCount * ACTIONS_MENU_ITEM_HEIGHT + (itemCount - 1) * ACTIONS_MENU_GAP;
  const right = window.innerWidth - anchor.left + 16;
  const fitsBelow = anchor.top + menuHeight + ACTIONS_MENU_SCREEN_MARGIN <= window.innerHeight;

  return fitsBelow
    ? { top: anchor.top, right }
    : { bottom: window.innerHeight - anchor.bottom, right };
}

// Menu flutuante do botão "⋮" de um item da lista de sessões — compartilhado
// entre o Dashboard e a Agenda mensal, ambos listando sessões do mesmo jeito.
export default function MeetingActionsMenu({
  meeting,
  anchor,
  onClose,
  onViewDetails,
  onEdit,
}: {
  meeting: Meeting;
  anchor: DOMRect;
  onClose: () => void;
  onViewDetails: (meeting: Meeting) => void;
  onEdit: (id: string) => void;
}) {
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[var(--overlay-base,#212121cc)] backdrop-blur-[4px]"
        onClick={onClose}
      />
      <div
        className="fixed z-50 flex flex-col items-end gap-[var(--components-button-stack-gap-vertical,8px)]"
        style={getActionsMenuStyle(anchor, meeting.clientWhatsapp)}
      >
        <button
          type="button"
          onClick={() => {
            onViewDetails(meeting);
            onClose();
          }}
          className="flex h-[40px] items-center justify-center gap-[var(--button-gap,8px)] whitespace-nowrap rounded-[var(--button-border-radius-small,8px)] bg-[var(--button-tertiary-surface-enabled,#eee)] px-[var(--button-padding-small,12px)] text-[color:var(--button-tertiary-content-enabled,#212121)]"
        >
          <Eye size={24} strokeWidth={1.75} />
          <span className="font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)]">
            Ver detalhes
          </span>
        </button>
        {meeting.clientWhatsapp && (
          <a
            href={buildWhatsAppReminderUrl(meeting.clientWhatsapp, meeting.clientName, meeting.time)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex h-[40px] items-center justify-center gap-[var(--button-gap,8px)] whitespace-nowrap rounded-[var(--button-border-radius-small,8px)] bg-[var(--button-tertiary-surface-enabled,#eee)] px-[var(--button-padding-small,12px)] text-[color:var(--button-tertiary-content-enabled,#212121)]"
          >
            <WhatsAppIcon size={24} />
            <span className="font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)]">
              Enviar notificação
            </span>
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            onClose();
            onEdit(meeting.id);
          }}
          className="flex h-[40px] items-center justify-center gap-[var(--button-gap,8px)] whitespace-nowrap rounded-[var(--button-border-radius-small,8px)] bg-[var(--button-secondary-surface-enabled,#fafafa)] px-[var(--button-padding-small,12px)] text-[color:var(--button-secondary-content-enabled,#212121)]"
        >
          <Pencil size={24} strokeWidth={1.75} />
          <span className="font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)]">
            Editar sessão
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex h-[40px] items-center justify-center gap-[var(--button-gap,8px)] whitespace-nowrap rounded-[var(--button-border-radius-small,8px)] bg-[var(--button-secondary-surface-enabled,#fafafa)] px-[var(--button-padding-small,12px)] text-[color:var(--button-secondary-content-enabled,#212121)]"
        >
          <AppXIcon size={24} />
          <span className="font-[family-name:var(--typography-label-medium-font-family)] font-[var(--typography-label-medium-font-weight,600)] text-[length:var(--typography-label-medium-font-size,18px)] leading-[var(--typography-label-medium-line-height,24px)] tracking-[var(--typography-label-medium-letter-spacing,0px)]">
            Fechar
          </span>
        </button>
      </div>
    </>
  );
}

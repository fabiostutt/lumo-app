function buildWhatsAppTo(whatsapp: string) {
  const digits = whatsapp.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

// eventLabel vem de vocab.event(1) (useVocabulary()) — "sessão" é só o
// fallback de quem chama sem vocabulário à mão.
const DEFAULT_EVENT_LABEL = "sessão";

// Usada quando o link em si é útil pro destinatário (ex.: compartilhar um
// link externo do Google Meet) — inclui a URL na mensagem.
export function buildWhatsAppShareUrl(
  whatsapp: string,
  clientName: string,
  meetingUrl: string,
  time: string,
  eventLabel: string = DEFAULT_EVENT_LABEL
) {
  const text = `Olá, ${clientName}! Aqui está o link da nossa ${eventLabel} de hoje às ${time}: ${meetingUrl}`;
  return `https://wa.me/${buildWhatsAppTo(whatsapp)}?text=${encodeURIComponent(text)}`;
}

// Usada quando a "sessão" já É a conversa no WhatsApp — sem link, porque
// mandar de volta o próprio wa.me do destinatário não faz sentido.
export function buildWhatsAppReminderUrl(
  whatsapp: string,
  clientName: string,
  time: string,
  eventLabel: string = DEFAULT_EVENT_LABEL
) {
  const text = `Olá, ${clientName}! Passando para lembrar da nossa ${eventLabel} hoje às ${time}. Até já!`;
  return `https://wa.me/${buildWhatsAppTo(whatsapp)}?text=${encodeURIComponent(text)}`;
}

// Usada quando o profissional cancela uma sessão e quer avisar o cliente —
// mesma mecânica dos outros dois, texto adaptado pro cancelamento.
export function buildWhatsAppCancelledUrl(
  whatsapp: string,
  clientName: string,
  date: string,
  time: string,
  eventLabel: string = DEFAULT_EVENT_LABEL
) {
  const text = `Olá, ${clientName}! Preciso cancelar nossa ${eventLabel} do dia ${date} às ${time}. Qualquer coisa, me avisa por aqui.`;
  return `https://wa.me/${buildWhatsAppTo(whatsapp)}?text=${encodeURIComponent(text)}`;
}

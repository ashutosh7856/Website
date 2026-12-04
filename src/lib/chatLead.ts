/**
 * Chatbot visitors (I1/I2): after 3 messages they leave name and mobile
 * instead of logging in, and the lead carries what they asked.
 */

export const CHAT_GUEST_LEAD_KEY = "pc_chat_guest_lead";

/** The lead remark for a chatbot visitor: what they asked, most recent last, kept short. */
export function chatLeadIntent(messages: { text: string; isUser: boolean }[], pending: string): string {
  const asked = [...messages.filter((m) => m.isUser).map((m) => m.text), pending]
    .map((t) => t.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(-5)
    .map((t) => (t.length > 140 ? `${t.slice(0, 137)}...` : t));
  return asked.length ? `Chatbot: asked ${asked.map((t) => `"${t}"`).join("; ")}` : "Chatbot conversation";
}

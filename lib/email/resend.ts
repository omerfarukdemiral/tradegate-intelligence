import { Resend } from "resend";

let _resend: Resend | null = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  const resend = getResend();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY tanımlı değil, email gönderilmedi:", subject);
    return { success: false, error: "API key not configured" };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "TradeGate <noreply@tradegate.io>";

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("[Email] Gönderim hatası:", error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error("[Email] Beklenmeyen hata:", err);
    return { success: false, error: "Unexpected error" };
  }
}

import "server-only";
import nodemailer from "nodemailer";

/**
 * Outgoing mail. Uses SMTP when SMTP_HOST is set (any provider: Gmail app
 * password, Yandex, Resend/Brevo SMTP...). Without it, mails are written to
 * the server log so the flows can be tested locally.
 */
export function mailConfigured() {
  return !!process.env.SMTP_HOST;
}

export async function sendMail(to: string, subject: string, text: string) {
  if (!mailConfigured()) {
    console.info(`\n[FABRO mail — SMTP yok, yalnızca kayıt]\nKime: ${to}\nKonu: ${subject}\n${text}\n`);
    return { delivered: false };
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({ from: process.env.MAIL_FROM ?? process.env.SMTP_USER, to, subject, text });
  return { delivered: true };
}

export const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

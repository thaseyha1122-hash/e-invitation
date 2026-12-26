import nodemailer from "nodemailer";
import env from "../config/env.js";

export function isSmtpConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

let cachedTransporter = null;

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (cachedTransporter) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return cachedTransporter;
}

/**
 * Sends a 6-digit email verification OTP.
 * In development without SMTP configured, logs the OTP cleanly to the server console.
 */
export async function sendVerificationOtpEmail({ to, fullName, code }) {
  const subject = `${code} is your Likhit Digital verification code`;
  const text = `Hi ${fullName || "there"},\n\nYour email verification code is: ${code}\n\nThis code expires in 10 minutes. If you did not create an account, you can ignore this email.\n\n— Likhit Digital (EVORA INVITE)`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:28px;border:1px solid #e5e7eb;border-radius:16px;background:#ffffff;color:#191919;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#E52D43;">Likhit Digital · Evora Invite</p>
      <h2 style="margin:0 0 12px;font-size:22px;color:#191919;">Verify your email address</h2>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#525866;">
        Hi ${fullName || "there"}, enter the 6-digit code below to finish creating your account.
      </p>
      <div style="text-align:center;margin:20px 0;padding:18px;border-radius:12px;background:#FFF5F6;border:1px solid #FAD2D7;">
        <span style="font-size:32px;font-weight:800;letter-spacing:0.28em;color:#C91F35;">${code}</span>
      </div>
      <p style="margin:18px 0 0;font-size:12px;color:#667085;">
        This code expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.
      </p>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.warn(
      `[mailer] SMTP not configured. Dev OTP for ${to}: ${code} (expires in 10m)`
    );
    return { delivered: false, devFallback: true };
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, devFallback: false };
}

// ==========================================
// 1. IMPORTS
// ==========================================
import env from "../config/env.js";
import { getTransporter, isMailerConfigured } from "../config/mailer.js";

// ==========================================
// 2. INTERNAL HELPERS
// ==========================================
async function sendMailSafely(mailOptions) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: "SMTP not configured" };
  }

  try {
    await transporter.sendMail({
      from: env.smtp.from,
      ...mailOptions,
    });
    return { sent: true };
  } catch (error) {
    console.error("Email delivery failed:", error.message);
    return { sent: false, reason: error.message };
  }
}

// ==========================================
// 3. SMTP VERIFICATION
// ==========================================
export async function verifySmtpConnection() {
  if (!isMailerConfigured()) {
    return {
      ok: false,
      configured: false,
      message: "SMTP credentials are not configured in server environment variables.",
    };
  }

  const transporter = getTransporter();
  try {
    await transporter.verify();
    return {
      ok: true,
      configured: true,
      message: "SMTP connection verified successfully.",
    };
  } catch (error) {
    return {
      ok: false,
      configured: true,
      message: `SMTP verification failed: ${error.message}`,
    };
  }
}

// ==========================================
// 4. TRANSACTIONAL EMAIL TEMPLATES
// ==========================================
export async function sendRequestStatusEmail({
  to,
  studentName,
  projectTitle,
  status,
  adminReason,
}) {
  const subject = `SafeDrive360: Your request for "${projectTitle}" was ${status}`;
  const nextStepsText =
    status === "Approved"
      ? "Next steps: Sign in to your SafeDrive360 Student Dashboard, open My Projects, and download the approved project package."
      : "Next steps: Review the administrator feedback above. You may submit an updated request from the project catalogue if needed.";

  const reasonLine =
    status === "Rejected" && adminReason
      ? `<p><strong>Administrator Reason:</strong> ${adminReason}</p>`
      : "";

  return sendMailSafely({
    to,
    subject,
    text: `Hello ${studentName},\n\nYour access request for "${projectTitle}" has been ${status}.${
      status === "Rejected" && adminReason ? `\nAdministrator Reason: ${adminReason}` : ""
    }\n\n${nextStepsText}\n\nRegards,\nSafeDrive360 Student Project Catalogue`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2933; line-height: 1.6;">
        <h2 style="color: #244b3d; margin-bottom: 12px;">SafeDrive360 Project Catalogue</h2>
        <p>Hello <strong>${studentName}</strong>,</p>
        <p>Your access request for <strong>${projectTitle}</strong> has been updated to: <strong>${status}</strong>.</p>
        ${reasonLine}
        <p>${nextStepsText}</p>
        <p style="margin-top: 20px; color: #4b5563;">Regards,<br/>SafeDrive360 Student Project Catalogue</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({ to, name, resetToken }) {
  const resetLink = `${env.clientUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  return sendMailSafely({
    to,
    subject: "SafeDrive360 Password Reset",
    text: `Hello ${name},\n\nUse the following token or link to reset your password:\nToken: ${resetToken}\nLink: ${resetLink}\n\nThis token expires in 30 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2933; line-height: 1.6;">
        <h2 style="color: #244b3d; margin-bottom: 12px;">SafeDrive360 Password Reset</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Click <a href="${resetLink}" style="color: #244b3d; font-weight: bold;">here</a> to reset your password, or enter this one-time token:</p>
        <p style="padding: 10px 14px; background: #f4f1ea; border-radius: 6px; font-family: monospace;">${resetToken}</p>
        <p>This token expires in 30 minutes. If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export async function sendContactInquiryEmail({ name, email, subject, message }) {
  const recipient = env.smtp.user || env.smtp.from;
  if (!recipient) {
    return { sent: false, reason: "No recipient configured" };
  }

  return sendMailSafely({
    to: recipient,
    replyTo: email,
    subject: `[SafeDrive360 Contact] ${subject}`,
    text: `From: ${name} (${email})\nSubject: ${subject}\n\n${message}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2933; line-height: 1.6;">
        <h3 style="color: #244b3d;">New SafeDrive360 Contact Inquiry</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-line;">${message}</p>
      </div>
    `,
  });
}

import nodemailer from "nodemailer";
import { logger } from "./logger";

const APP_URL = process.env["APP_URL"] ?? "https://csoc2026.replit.app";
const FROM = process.env["SMTP_FROM"] ?? '"CSoC 2026" <noreply@csoc2026.dev>';

function getTransporter() {
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    host: process.env["SMTP_HOST"] ?? "smtp.gmail.com",
    port: Number(process.env["SMTP_PORT"] ?? "587"),
    secure: process.env["SMTP_PORT"] === "465",
    auth: { user, pass },
  });
}

async function send(to: string, subject: string, html: string): Promise<void> {
  const transporter = getTransporter();
  if (!transporter) {
    logger.debug({ to, subject }, "Email skipped (SMTP not configured)");
    return;
  }
  try {
    await transporter.sendMail({ from: FROM, to, subject, html });
    logger.info({ to, subject }, "Email sent");
  } catch (err) {
    logger.error({ err, to, subject }, "Failed to send email");
  }
}

function baseTemplate(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>CSoC 2026</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#1a73e8 0%,#0d47a1 100%);padding:28px 36px;">
          <table width="100%" cellpadding="0" cellspacing="0"><tr>
            <td>
              <table cellpadding="0" cellspacing="0"><tr>
                <td style="background:rgba(255,255,255,0.18);border-radius:10px;padding:8px 12px;">
                  <span style="color:#fff;font-size:16px;font-weight:800;letter-spacing:-0.5px">&lt;/&gt;</span>
                </td>
                <td style="padding-left:12px;">
                  <span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.5px;">CSoC <span style="color:#fbbc05">2026</span></span>
                </td>
              </tr></table>
            </td>
            <td align="right">
              <span style="color:rgba(255,255,255,0.65);font-size:12px;">Campus Summer of Code</span>
            </td>
          </tr></table>
        </td></tr>

        <!-- Body -->
        <tr><td style="padding:36px;">
          ${body}
        </td></tr>

        <!-- Footer -->
        <tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 36px;text-align:center;">
          <p style="margin:0 0 8px;color:#94a3b8;font-size:12px;line-height:1.6;">
            Campus Summer of Code 2026 &bull; Organized by GDG On Campus<br/>
            Inspired by Google Summer of Code &bull; June 1 – September 30, 2026
          </p>
          <p style="margin:0;font-size:11px;">
            <a href="${APP_URL}" style="color:#1a73e8;text-decoration:none;">Visit CSoC 2026</a>
            &nbsp;&bull;&nbsp;
            <a href="${APP_URL}/code-of-conduct" style="color:#1a73e8;text-decoration:none;">Code of Conduct</a>
            &nbsp;&bull;&nbsp;
            <a href="${APP_URL}/privacy" style="color:#1a73e8;text-decoration:none;">Privacy Policy</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const steps = [
    { icon: "🔍", title: "Explore Projects", desc: "Browse open-source projects and find one that matches your skills." },
    { icon: "📝", title: "Apply", desc: "Submit your application before May 25, 2026." },
    { icon: "💻", title: "Contribute PRs", desc: "Merge pull requests to earn points and climb the leaderboard." },
    { icon: "🏆", title: "Win Recognition", desc: "Top contributors earn certificates from GDG On Campus." },
  ];

  const stepsHtml = steps.map((s) => `
    <tr><td style="padding:8px 0;">
      <table cellpadding="0" cellspacing="0"><tr>
        <td style="font-size:24px;width:40px;vertical-align:top;padding-top:2px;">${s.icon}</td>
        <td style="padding-left:12px;">
          <strong style="color:#0f172a;font-size:14px;">${s.title}</strong>
          <p style="margin:2px 0 0;color:#64748b;font-size:13px;line-height:1.5;">${s.desc}</p>
        </td>
      </tr></table>
    </td></tr>
  `).join("");

  const body = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="font-size:52px;margin-bottom:12px;">👋</div>
      <h1 style="margin:0;font-size:26px;font-weight:700;color:#0f172a;">Welcome to CSoC 2026!</h1>
      <p style="margin:8px 0 0;color:#64748b;font-size:15px;">Your open-source journey starts here</p>
    </div>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 8px;">Hi <strong>${name}</strong>,</p>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 24px;">
      We're thrilled to have you in <strong>Campus Summer of Code 2026</strong>! This is your chance to contribute to real open-source projects, earn points, and build a developer portfolio with GDG On Campus.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">${stepsHtml}</table>
    <div style="text-align:center;margin-bottom:24px;">
      <a href="${APP_URL}/projects" style="display:inline-block;background:#1a73e8;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 32px;border-radius:10px;letter-spacing:0.1px;">
        Browse Projects →
      </a>
    </div>
    <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">
      Applications open until <strong>May 25, 2026</strong> · Coding period: <strong>June 1 – September 30, 2026</strong>
    </p>
  `;

  await send(to, "👋 Welcome to Campus Summer of Code 2026!", baseTemplate(body));
}

export async function sendApplicationStatusEmail(
  to: string,
  name: string,
  projectTitle: string,
  status: string,
  note?: string | null,
): Promise<void> {
  type Cfg = { color: string; bg: string; emoji: string; headline: string; bodyText: string };
  const cfgMap: Record<string, Cfg> = {
    accepted: {
      color: "#16a34a", bg: "#f0fdf4",
      emoji: "🎉", headline: "Your application was accepted!",
      bodyText: `Congratulations! Your application to <strong>${projectTitle}</strong> has been <strong style="color:#16a34a">accepted</strong>. You can now start contributing to the project. Head to your dashboard to get started.`,
    },
    rejected: {
      color: "#dc2626", bg: "#fef2f2",
      emoji: "📋", headline: "Application update",
      bodyText: `Thank you for applying to <strong>${projectTitle}</strong>. After careful review, your application was not selected this time. Don't be discouraged — browse other projects and keep contributing!`,
    },
    "under-review": {
      color: "#d97706", bg: "#fffbeb",
      emoji: "🔍", headline: "Your application is under review",
      bodyText: `Your application to <strong>${projectTitle}</strong> is being reviewed by the mentors. We'll email you as soon as a decision is made — usually within a few days.`,
    },
    withdrawn: {
      color: "#64748b", bg: "#f8fafc",
      emoji: "↩️", headline: "Application withdrawn",
      bodyText: `Your application to <strong>${projectTitle}</strong> has been withdrawn. You can always apply to other open projects on CSoC 2026.`,
    },
  };
  const cfg = cfgMap[status] ?? cfgMap["under-review"]!;

  const body = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="font-size:52px;margin-bottom:12px;">${cfg.emoji}</div>
      <h1 style="margin:0;font-size:24px;font-weight:700;color:#0f172a;">${cfg.headline}</h1>
    </div>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 12px;">Hi <strong>${name}</strong>,</p>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">${cfg.bodyText}</p>
    ${note ? `
    <div style="background:${cfg.bg};border-left:4px solid ${cfg.color};border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0;color:#334155;font-size:14px;line-height:1.6;"><strong>Mentor's note:</strong> ${note}</p>
    </div>` : ""}
    <div style="text-align:center;margin-top:28px;">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#1a73e8;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 32px;border-radius:10px;">
        View Dashboard →
      </a>
    </div>
  `;

  await send(to, `${cfg.emoji} CSoC 2026: ${cfg.headline}`, baseTemplate(body));
}

export async function sendAdminBroadcastEmail(
  to: string,
  subject: string,
  bodyHtml: string,
): Promise<void> {
  const body = `
    <div style="margin-bottom:8px;">
      ${bodyHtml}
    </div>
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid #e2e8f0;text-align:center;">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#1a73e8;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 32px;border-radius:10px;">
        View Dashboard →
      </a>
    </div>
  `;
  await send(to, subject, baseTemplate(body));
}

export async function sendContributionReviewEmail(
  to: string,
  name: string,
  contributionTitle: string,
  projectTitle: string,
  status: string,
  pointsAwarded?: number | null,
  reviewNote?: string | null,
): Promise<void> {
  const approved = status === "approved";
  const emoji = approved ? "⭐" : "📝";
  const headline = approved
    ? `You earned ${pointsAwarded ?? 0} points!`
    : "Contribution feedback";
  const bodyText = approved
    ? `Your contribution <strong>${contributionTitle}</strong> on <strong>${projectTitle}</strong> was approved! You've earned <strong style="color:#1a73e8">${pointsAwarded ?? 0} points</strong> — keep up the momentum!`
    : `Your contribution <strong>${contributionTitle}</strong> on <strong>${projectTitle}</strong> has been reviewed. Check the mentor feedback below and feel free to revise and resubmit.`;

  const body = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="font-size:52px;margin-bottom:12px;">${emoji}</div>
      <h1 style="margin:0;font-size:24px;font-weight:700;color:#0f172a;">${headline}</h1>
    </div>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 12px;">Hi <strong>${name}</strong>,</p>
    <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 20px;">${bodyText}</p>
    ${approved && pointsAwarded ? `
    <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:16px;padding:28px;margin-bottom:24px;text-align:center;">
      <div style="font-size:48px;font-weight:800;color:#1a73e8;line-height:1;">+${pointsAwarded}</div>
      <div style="color:#1e40af;font-size:15px;font-weight:600;margin-top:6px;">Points Earned 🎯</div>
    </div>` : ""}
    ${reviewNote ? `
    <div style="background:#f8fafc;border-left:4px solid #64748b;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0;color:#334155;font-size:14px;line-height:1.6;"><strong>Mentor's feedback:</strong> ${reviewNote}</p>
    </div>` : ""}
    <div style="text-align:center;margin-top:28px;">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#1a73e8;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 32px;border-radius:10px;">
        View Dashboard →
      </a>
    </div>
  `;

  await send(to, `${emoji} CSoC 2026: ${headline}`, baseTemplate(body));
}

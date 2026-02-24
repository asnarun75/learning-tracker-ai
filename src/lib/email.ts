import nodemailer from "nodemailer";
import { deriveTodaysData } from "./taskDeriver";
import { getDailyQuote } from "./quotes";
import type { LearningTask } from "./sheets";

const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER!,
      pass: process.env.GMAIL_APP_PASSWORD!,
    },
  });

function buildTaskRows(tasks: LearningTask[]): string {
  return tasks
    .map(
      (t) => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #FDE047;
                   font-weight:600;color:#713F12;font-size:15px;">
          ${t.resource}
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #FDE047;
                   color:#92400E;white-space:nowrap;font-size:14px;">
          ${t.timeHours}h
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #FDE047;">
          <span style="background:#FDE047;color:#713F12;padding:2px 10px;
                       border-radius:20px;font-size:12px;font-weight:700;">
            P${t.priority}
          </span>
        </td>
      </tr>`
    )
    .join("");
}

function buildEmailHTML(params: {
  tasks: LearningTask[];
  weekNumber: number;
  completedThisWeek: number;
  totalThisWeek: number;
  quote: string;
  dateStr: string;
}): string {
  const { tasks, weekNumber, completedThisWeek, totalThisWeek, quote, dateStr } =
    params;

  const progressPct =
    totalThisWeek > 0
      ? Math.round((completedThisWeek / totalThisWeek) * 100)
      : 0;

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FEFCE8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:32px auto;padding:0 16px;">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#CA8A04,#D97706);border-radius:16px 16px 0 0;
                padding:28px 32px;text-align:center;">
      <div style="font-size:28px;margin-bottom:8px;">📚</div>
      <h1 style="color:white;margin:0;font-size:20px;font-weight:800;letter-spacing:-0.3px;">
        Your Learning Tasks
      </h1>
      <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;">${dateStr}</p>
    </div>

    <!-- Body -->
    <div style="background:#FEF9C3;border:2px solid #FDE047;border-top:none;
                border-radius:0 0 16px 16px;padding:28px 32px;">

      <!-- Week progress bar -->
      <div style="margin-bottom:24px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:12px;font-weight:700;color:#713F12;text-transform:uppercase;
                       letter-spacing:0.5px;">Week ${weekNumber} Progress</span>
          <span style="font-size:12px;font-weight:700;color:#CA8A04;">
            ${completedThisWeek}/${totalThisWeek} tasks done
          </span>
        </div>
        <div style="background:#FDE047;border-radius:8px;height:8px;overflow:hidden;">
          <div style="background:#CA8A04;height:100%;width:${progressPct}%;
                      border-radius:8px;transition:width 0.3s;"></div>
        </div>
      </div>

      <!-- Task table -->
      <table style="width:100%;border-collapse:collapse;border:1px solid #FDE047;
                    border-radius:10px;overflow:hidden;margin-bottom:24px;">
        <thead>
          <tr style="background:#FDE047;">
            <th style="padding:10px 16px;text-align:left;color:#713F12;
                       font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Task</th>
            <th style="padding:10px 16px;text-align:left;color:#713F12;
                       font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Time</th>
            <th style="padding:10px 16px;text-align:left;color:#713F12;
                       font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Priority</th>
          </tr>
        </thead>
        <tbody>${buildTaskRows(tasks)}</tbody>
      </table>

      ${
        tasks.length === 0
          ? `<p style="text-align:center;color:#92400E;font-style:italic;">
               No tasks scheduled today — enjoy a rest day! 🌟</p>`
          : ""
      }

      <!-- Quote -->
      <blockquote style="border-left:4px solid #CA8A04;margin:0 0 24px 0;
                         padding:12px 16px;color:#92400E;font-style:italic;
                         font-size:14px;line-height:1.6;">
        "${quote}"
      </blockquote>

      <!-- CTA -->
      <div style="text-align:center;">
        <a href="http://localhost:3000"
           style="display:inline-block;background:#CA8A04;color:white;
                  padding:14px 36px;border-radius:10px;text-decoration:none;
                  font-weight:700;font-size:16px;letter-spacing:-0.2px;">
          Open Tracker &rarr;
        </a>
      </div>
    </div>

    <p style="text-align:center;color:#A16207;font-size:12px;margin-top:16px;">
      Week ${weekNumber} of your CTO learning journey &bull;
      <a href="http://localhost:3000" style="color:#CA8A04;">localhost:3000</a>
    </p>
  </div>
</body>
</html>`;
}

/** Send the daily digest email */
export async function sendDailyEmail(): Promise<void> {
  const transporter = createTransporter();

  const derived = await deriveTodaysData();
  const quote = getDailyQuote();
  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const html = buildEmailHTML({
    tasks: derived.todaysTasks,
    weekNumber: derived.weekNumber,
    completedThisWeek: derived.completedThisWeek,
    totalThisWeek: derived.totalThisWeek,
    quote,
    dateStr,
  });

  await transporter.sendMail({
    from: `"Learning Tracker 📚" <${process.env.GMAIL_USER}>`,
    to: process.env.GMAIL_USER,
    subject: `📚 ${derived.todaysTasks.length} tasks today — ${dateStr}`,
    html,
  });
}

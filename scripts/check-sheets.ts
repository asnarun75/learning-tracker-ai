/**
 * Diagnostic script — tests the real Google Sheets connection and
 * today's task derivation without starting the web server.
 *
 * Run with:  npm run check-sheets
 */

// @next/env is bundled with next — loads .env.local into process.env
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

// Dynamic imports AFTER env is loaded (sheets.ts reads env lazily anyway,
// but this ordering is explicit for clarity)
import { getAllTasks, getWeeklySchedule } from "../src/lib/sheets";
import { deriveTodaysData } from "../src/lib/taskDeriver";
import { getDailyQuote } from "../src/lib/quotes";

const ok = (msg: string) => console.log(`  ✅  ${msg}`);
const fail = (msg: string, e: unknown) =>
  console.error(`  ❌  ${msg}: ${(e as Error).message ?? e}`);

async function main() {
  console.log("\n══════════════════════════════════════════");
  console.log("   Learning Tracker — Connection Diagnostics");
  console.log("══════════════════════════════════════════\n");

  // ── 0. Env vars ─────────────────────────────────────────────────────────
  console.log("0) Environment variables:");
  const envChecks: [string, string | undefined][] = [
    ["GOOGLE_SHEET_ID",            process.env.GOOGLE_SHEET_ID],
    ["GOOGLE_SERVICE_ACCOUNT_EMAIL", process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL],
    ["GOOGLE_PRIVATE_KEY",         process.env.GOOGLE_PRIVATE_KEY],
    ["GMAIL_USER",                 process.env.GMAIL_USER],
    ["GMAIL_APP_PASSWORD",         process.env.GMAIL_APP_PASSWORD],
    ["LEARNING_START_DATE",        process.env.LEARNING_START_DATE],
  ];
  let envOk = true;
  for (const [key, val] of envChecks) {
    if (val) {
      console.log(`   ✅  ${key}: set`);
    } else {
      console.log(`   ❌  ${key}: MISSING`);
      envOk = false;
    }
  }
  if (!envOk) {
    console.log("\n⚠️  Fix missing env vars in .env.local then re-run.\n");
    process.exit(1);
  }

  // ── 1. Learning Roadmap ──────────────────────────────────────────────────
  console.log("\n1) Learning Roadmap sheet:");
  try {
    const tasks = await getAllTasks();
    ok(`${tasks.length} tasks loaded`);
    const byStatus = tasks.reduce<Record<string, number>>((acc, t) => {
      acc[t.status] = (acc[t.status] ?? 0) + 1;
      return acc;
    }, {});
    Object.entries(byStatus).forEach(([s, n]) =>
      console.log(`     ${s}: ${n}`)
    );
  } catch (e) {
    fail("Learning Roadmap", e);
  }

  // ── 2. Weekly Schedule ───────────────────────────────────────────────────
  console.log("\n2) Weekly Schedule sheet:");
  try {
    const schedule = await getWeeklySchedule();
    ok(`${schedule.length} schedule rows loaded`);
    schedule.slice(0, 5).forEach((s) =>
      console.log(`     Week ${s.week} ${s.day}: "${s.tasks}"`)
    );
  } catch (e) {
    fail("Weekly Schedule", e);
  }

  // ── 3. Today's tasks ─────────────────────────────────────────────────────
  console.log("\n3) Today's derived tasks:");
  try {
    const data = await deriveTodaysData();
    ok(`Week ${data.weekNumber}, ${data.dayName}`);
    if (data.todaysTasks.length === 0) {
      console.log("     (no tasks scheduled for today)");
      console.log(
        "     → check that the Weekly Schedule sheet has an entry for",
        `Week ${data.weekNumber} / ${data.dayName}`
      );
    } else {
      data.todaysTasks.forEach((t) =>
        console.log(`     [${t.status}] ${t.resource} (${t.timeHours}h)`)
      );
    }
    console.log(
      `     Week progress: ${data.completedThisWeek}/${data.totalThisWeek} done`
    );
  } catch (e) {
    fail("Task derivation", e);
  }

  // ── 4. Quote rotation ────────────────────────────────────────────────────
  console.log("\n4) Daily quote:");
  const quote = getDailyQuote();
  ok(`"${quote}"`);

  console.log("\n══════════════════════════════════════════\n");
}

main().catch((e) => {
  console.error("\nFatal:", e);
  process.exit(1);
});

import cron from "node-cron";
import { sendDailyEmail } from "./email";

export function startCronJobs(): void {
  // Fires at 08:00 every morning (server local timezone = your Mac's timezone)
  // To test immediately, temporarily change to "* * * * *" (every minute)
  cron.schedule("0 8 * * *", async () => {
    const ts = new Date().toISOString();
    console.log(`[CRON ${ts}] Sending daily learning email...`);
    try {
      await sendDailyEmail();
      console.log(`[CRON ${ts}] Email sent successfully.`);
    } catch (err) {
      console.error(`[CRON ${ts}] Email failed:`, err);
    }
  });
}

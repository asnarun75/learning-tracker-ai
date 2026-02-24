/**
 * Next.js instrumentation hook — runs once when the server starts.
 * Used to initialise the daily-email cron job without a custom server.
 */
export async function register() {
  // Only run in the Node.js runtime, not in Edge or during build
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Defer past the synchronous startup path so the server prints "Ready"
    // before we load googleapis (which is large and slow on first require).
    setTimeout(() => {
      import("./lib/cron").then(({ startCronJobs }) => {
        startCronJobs();
        console.log("⏰  Daily email cron scheduled for 8:00 AM");
      });
    }, 100);
  }
}

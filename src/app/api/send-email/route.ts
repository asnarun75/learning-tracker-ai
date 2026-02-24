import { NextResponse } from "next/server";
import { sendDailyEmail } from "@/lib/email";

/** Manual trigger — useful for testing without waiting for 8 AM cron */
export async function POST() {
  try {
    await sendDailyEmail();
    return NextResponse.json({ success: true, message: "Daily email sent!" });
  } catch (err) {
    console.error("[/api/send-email]", err);
    return NextResponse.json(
      {
        error: "Email failed",
        detail: String(err),
        hint: "Check GMAIL_USER and GMAIL_APP_PASSWORD in .env.local",
      },
      { status: 500 }
    );
  }
}

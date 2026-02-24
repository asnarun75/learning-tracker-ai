import { NextResponse } from "next/server";
import { deriveTodaysData } from "@/lib/taskDeriver";
import { getAllTasks } from "@/lib/sheets";
import { getDailyQuote } from "@/lib/quotes";

export async function GET() {
  try {
    const [derived, allTasks] = await Promise.all([
      deriveTodaysData(),
      getAllTasks(),
    ]);

    const statusCounts = {
      notStarted: allTasks.filter((t) => t.status === "Not Started").length,
      inProgress: allTasks.filter((t) => t.status === "In Progress").length,
      completed: allTasks.filter((t) => t.status === "Completed").length,
      total: allTasks.length,
    };

    const dateStr = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return NextResponse.json({
      todaysTasks: derived.todaysTasks,
      weekNumber: derived.weekNumber,
      dayName: derived.dayName,
      completedThisWeek: derived.completedThisWeek,
      totalThisWeek: derived.totalThisWeek,
      statusCounts,
      quote: getDailyQuote(),
      dateStr,
    });
  } catch (err) {
    console.error("[/api/tasks]", err);
    return NextResponse.json(
      {
        error: "Failed to load tasks",
        detail: String(err),
        hint: "Check .env.local — GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY must be set. Also ensure the Sheet is shared with the service account email.",
      },
      { status: 500 }
    );
  }
}

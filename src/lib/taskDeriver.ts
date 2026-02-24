import { getAllTasks, getWeeklySchedule, LearningTask } from "./sheets";

export interface TodaysDerivedData {
  todaysTasks: LearningTask[];
  weekNumber: number;
  dayName: string;
  tasksThisWeek: LearningTask[];
  completedThisWeek: number;
  totalThisWeek: number;
}

/** Calculate which week number we're in relative to LEARNING_START_DATE */
function getCurrentWeekNumber(startDateStr: string): number {
  const start = new Date(startDateStr);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.floor(
    (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  // Week 1 = days 0-6, Week 2 = days 7-13, etc.
  return Math.max(1, Math.floor(diffDays / 7) + 1);
}

/** Returns "Monday", "Tuesday", etc. in local timezone */
function getTodayDayName(): string {
  return new Date().toLocaleDateString("en-US", { weekday: "long" });
}

/**
 * Cross-reference task names from the Weekly Schedule against the Learning Roadmap.
 * Uses flexible substring matching (case-insensitive) so minor naming differences
 * between the two sheets still produce matches.
 */
function matchTasksByName(
  taskNames: string[],
  allTasks: LearningTask[]
): LearningTask[] {
  return taskNames
    .map((name) => {
      const nameLower = name.toLowerCase();
      return allTasks.find(
        (t) =>
          t.resource.toLowerCase().includes(nameLower) ||
          nameLower.includes(t.resource.toLowerCase())
      );
    })
    .filter((t): t is LearningTask => t !== undefined);
}

/** Main function: derive today's tasks and week progress from Google Sheets */
export async function deriveTodaysData(): Promise<TodaysDerivedData> {
  const startDate =
    process.env.LEARNING_START_DATE ||
    new Date().toISOString().split("T")[0]; // fallback: today = Week 1 Day 1

  const weekNumber = getCurrentWeekNumber(startDate);
  const dayName = getTodayDayName();

  const [allTasks, weeklySchedule] = await Promise.all([
    getAllTasks(),
    getWeeklySchedule(),
  ]);

  // Find today's schedule row
  const todayEntry = weeklySchedule.find(
    (entry) =>
      entry.week === weekNumber &&
      entry.day.toLowerCase() === dayName.toLowerCase()
  );

  // Parse comma-separated task names from the schedule row
  const todayTaskNames = todayEntry
    ? todayEntry.tasks
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  // Get full task objects, capped at 3
  const todaysTasks = matchTasksByName(todayTaskNames, allTasks).slice(0, 3);

  // All task names scheduled for this week (any day)
  const thisWeekEntries = weeklySchedule.filter(
    (entry) => entry.week === weekNumber
  );
  const thisWeekTaskNames = thisWeekEntries.flatMap((entry) =>
    entry.tasks
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
  );
  // Deduplicate by rowIndex
  const seenRows = new Set<number>();
  const tasksThisWeek = matchTasksByName(thisWeekTaskNames, allTasks).filter(
    (t) => {
      if (seenRows.has(t.rowIndex)) return false;
      seenRows.add(t.rowIndex);
      return true;
    }
  );

  const completedThisWeek = tasksThisWeek.filter(
    (t) => t.status === "Completed"
  ).length;

  return {
    todaysTasks,
    weekNumber,
    dayName,
    tasksThisWeek,
    completedThisWeek,
    totalThisWeek: tasksThisWeek.length,
  };
}

import { deriveTodaysData } from "../taskDeriver";
import { getAllTasks, getWeeklySchedule } from "../sheets";
import type { LearningTask, WeeklyEntry } from "../sheets";

jest.mock("../sheets");

const mockGetAllTasks = getAllTasks as jest.MockedFunction<typeof getAllTasks>;
const mockGetWeeklySchedule = getWeeklySchedule as jest.MockedFunction<
  typeof getWeeklySchedule
>;

const SAMPLE_TASKS: LearningTask[] = [
  { rowIndex: 2, priority: 1, resource: "Strategic Communication Foundations", timeHours: 1.0, status: "Not Started", link: "", notes: "" },
  { rowIndex: 3, priority: 2, resource: "Executive Presence Workshop",          timeHours: 1.5, status: "Completed",   link: "", notes: "" },
  { rowIndex: 4, priority: 3, resource: "Stakeholder Management Basics",        timeHours: 1.0, status: "In Progress", link: "", notes: "" },
  { rowIndex: 5, priority: 4, resource: "Decision Frameworks for Leaders",      timeHours: 1.0, status: "Not Started", link: "", notes: "" },
];

const TODAY = new Date().toLocaleDateString("en-US", { weekday: "long" });

function makeSchedule(tasks: string): WeeklyEntry[] {
  return [{ week: 1, day: TODAY, tasks, timeCommitment: 1 }];
}

describe("deriveTodaysData", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns the correct shape", async () => {
    mockGetAllTasks.mockResolvedValue(SAMPLE_TASKS);
    mockGetWeeklySchedule.mockResolvedValue(makeSchedule("Strategic Communication"));

    const result = await deriveTodaysData();

    expect(result).toHaveProperty("todaysTasks");
    expect(result).toHaveProperty("weekNumber");
    expect(result).toHaveProperty("dayName");
    expect(result).toHaveProperty("completedThisWeek");
    expect(result).toHaveProperty("totalThisWeek");
    expect(result.dayName).toBe(TODAY);
  });

  it("matches tasks by case-insensitive substring", async () => {
    mockGetAllTasks.mockResolvedValue(SAMPLE_TASKS);
    // Schedule uses short names; roadmap has longer names — should still match
    mockGetWeeklySchedule.mockResolvedValue(
      makeSchedule("Strategic Communication, Executive Presence")
    );

    const result = await deriveTodaysData();

    expect(result.todaysTasks).toHaveLength(2);
    expect(result.todaysTasks[0].resource).toContain("Strategic Communication");
    expect(result.todaysTasks[1].resource).toContain("Executive Presence");
  });

  it("returns empty todaysTasks when no schedule entry matches today", async () => {
    mockGetAllTasks.mockResolvedValue(SAMPLE_TASKS);
    mockGetWeeklySchedule.mockResolvedValue([
      { week: 999, day: "Nonexistentday", tasks: "Whatever", timeCommitment: 0 },
    ]);

    const result = await deriveTodaysData();
    expect(result.todaysTasks).toHaveLength(0);
  });

  it("caps today's tasks at 3 even when more are scheduled", async () => {
    mockGetAllTasks.mockResolvedValue(SAMPLE_TASKS);
    mockGetWeeklySchedule.mockResolvedValue(
      makeSchedule(
        "Strategic Communication, Executive Presence, Stakeholder Management, Decision Frameworks"
      )
    );

    const result = await deriveTodaysData();
    expect(result.todaysTasks.length).toBeLessThanOrEqual(3);
  });

  it("counts completedThisWeek correctly", async () => {
    mockGetAllTasks.mockResolvedValue(SAMPLE_TASKS);
    // Executive Presence is "Completed" in SAMPLE_TASKS
    mockGetWeeklySchedule.mockResolvedValue(
      makeSchedule("Strategic Communication, Executive Presence")
    );

    const result = await deriveTodaysData();
    expect(result.completedThisWeek).toBe(1);
    expect(result.totalThisWeek).toBe(2);
  });

  it("week 1 when start date is today (2026-02-22)", async () => {
    // setup.ts sets LEARNING_START_DATE = 2026-02-22 (same as today in tests)
    mockGetAllTasks.mockResolvedValue([]);
    mockGetWeeklySchedule.mockResolvedValue([]);

    const result = await deriveTodaysData();
    expect(result.weekNumber).toBe(1);
  });
});

import { GET } from "../app/api/tasks/route";
import type { LearningTask } from "../lib/sheets";

// ── Mocks ───────────────────────────────────────────────────────────────────
// NOTE: jest.mock factories are hoisted before any const declarations, so
// all mock data must be defined *inside* the factory (no outer references).

jest.mock("../lib/taskDeriver", () => ({
  deriveTodaysData: jest.fn().mockResolvedValue({
    todaysTasks: [
      { rowIndex: 2, priority: 1, resource: "Strategic Communication", timeHours: 1, status: "Not Started", link: "", notes: "" },
    ],
    weekNumber: 1,
    dayName: "Sunday",
    tasksThisWeek: [
      { rowIndex: 2, priority: 1, resource: "Strategic Communication", timeHours: 1, status: "Not Started", link: "", notes: "" },
      { rowIndex: 3, priority: 2, resource: "Executive Presence",      timeHours: 1, status: "Completed",   link: "", notes: "" },
      { rowIndex: 4, priority: 3, resource: "Stakeholder Management",  timeHours: 1, status: "In Progress", link: "", notes: "" },
    ],
    completedThisWeek: 1,
    totalThisWeek: 3,
  }),
}));

jest.mock("../lib/sheets", () => ({
  getAllTasks: jest.fn().mockResolvedValue([
    { rowIndex: 2, priority: 1, resource: "Strategic Communication", timeHours: 1, status: "Not Started", link: "", notes: "" },
    { rowIndex: 3, priority: 2, resource: "Executive Presence",      timeHours: 1, status: "Completed",   link: "", notes: "" },
    { rowIndex: 4, priority: 3, resource: "Stakeholder Management",  timeHours: 1, status: "In Progress", link: "", notes: "" },
  ]),
}));

jest.mock("../lib/quotes", () => ({
  getDailyQuote: jest.fn().mockReturnValue("Test motivational quote"),
}));

// Keep a typed reference for overriding in individual tests
const MOCK_TASKS: LearningTask[] = [
  { rowIndex: 2, priority: 1, resource: "Strategic Communication", timeHours: 1, status: "Not Started", link: "", notes: "" },
  { rowIndex: 3, priority: 2, resource: "Executive Presence",      timeHours: 1, status: "Completed",   link: "", notes: "" },
  { rowIndex: 4, priority: 3, resource: "Stakeholder Management",  timeHours: 1, status: "In Progress", link: "", notes: "" },
];

// ── Tests ────────────────────────────────────────────────────────────────────

describe("GET /api/tasks", () => {
  it("returns HTTP 200", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
  });

  it("response body has all required dashboard fields", async () => {
    const response = await GET();
    const body = await response.json();

    expect(body).toHaveProperty("todaysTasks");
    expect(body).toHaveProperty("weekNumber");
    expect(body).toHaveProperty("dayName");
    expect(body).toHaveProperty("completedThisWeek");
    expect(body).toHaveProperty("totalThisWeek");
    expect(body).toHaveProperty("statusCounts");
    expect(body).toHaveProperty("quote");
    expect(body).toHaveProperty("dateStr");
  });

  it("todaysTasks is an array of task objects", async () => {
    const response = await GET();
    const body = await response.json();

    expect(Array.isArray(body.todaysTasks)).toBe(true);
    const task = body.todaysTasks[0];
    expect(task).toHaveProperty("rowIndex");
    expect(task).toHaveProperty("resource");
    expect(task).toHaveProperty("status");
  });

  it("statusCounts totals match the mocked task list", async () => {
    const response = await GET();
    const body = await response.json();

    expect(body.statusCounts.total).toBe(3);
    expect(body.statusCounts.notStarted).toBe(1);
    expect(body.statusCounts.completed).toBe(1);
    expect(body.statusCounts.inProgress).toBe(1);
  });

  it("returns 500 with hint when taskDeriver throws", async () => {
    const { deriveTodaysData } = require("../lib/taskDeriver");
    (deriveTodaysData as jest.Mock).mockRejectedValueOnce(
      new Error("Sheets API error")
    );

    const response = await GET();
    expect(response.status).toBe(500);

    const body = await response.json();
    expect(body).toHaveProperty("error");
    expect(body).toHaveProperty("hint");
    expect(body.detail).toContain("Sheets API error");
  });
});

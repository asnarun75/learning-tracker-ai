import { google } from "googleapis";

// ── Auth ──────────────────────────────────────────────────────────────────────

const getAuthClient = () =>
  new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
      // .env.local stores literal \n — convert to real newlines
      private_key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

const getSheets = async () => {
  const auth = getAuthClient();
  return google.sheets({ version: "v4", auth });
};

// Accepts either the full Google Sheets URL or just the spreadsheet ID
const SHEET_ID = () => {
  const raw = process.env.GOOGLE_SHEET_ID!;
  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : raw;
};

// IMPORTANT: these tab names must match your Google Sheet exactly (case + spaces)
const TABS = {
  ROADMAP: "Learning Roadmap",
  WEEKLY: "Weekly Schedule",
  PROGRESS: "Progress Tracker",
} as const;

// ── Types ─────────────────────────────────────────────────────────────────────

export type TaskStatus = "Not Started" | "In Progress" | "Completed";

export interface LearningTask {
  rowIndex: number; // 1-based row in the sheet (used for writes)
  priority: number;
  resource: string;
  timeHours: number;
  status: TaskStatus;
  link: string;
  notes: string;
}

export interface WeeklyEntry {
  week: number;
  day: string; // "Monday", "Tuesday", etc.
  tasks: string; // comma-separated task names
  timeCommitment: number;
}

export interface ProgressEntry {
  week: number;
  hoursLearned: number;
  videosCompleted: number;
  exercisesDone: number;
}

// ── Reads ─────────────────────────────────────────────────────────────────────

/** All tasks from the Learning Roadmap sheet */
export async function getAllTasks(): Promise<LearningTask[]> {
  const sheets = await getSheets();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    // A=Priority B=Category C=Resource Name D=Type E=Time Needed
    // F=Link/Search Term G=Key Topics H=Status I=Date Started J=Date Completed K=Notes
    range: `${TABS.ROADMAP}!A2:K100`,
  });

  const rows = response.data.values || [];
  return rows
    .filter((row) => row[0] && row[2])  // require Priority (A) and Resource Name (C)
    .map((row, index) => ({
      rowIndex: index + 2, // +2: 1-based + skip header
      priority: parseInt(row[0]) || 9,
      resource: String(row[2] || "").trim(),   // C: Resource Name
      timeHours: parseFloat(row[4]) || 0,      // E: Time Needed
      status: (String(row[7] || "Not Started").trim()) as TaskStatus,  // H: Status
      link: String(row[5] || "").trim(),        // F: Link/Search Term
      notes: String(row[10] || "").trim(),      // K: Notes
    }));
}

/** All entries from the Weekly Schedule sheet */
export async function getWeeklySchedule(): Promise<WeeklyEntry[]> {
  const sheets = await getSheets();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    range: `${TABS.WEEKLY}!A2:D100`,
  });

  const rows = response.data.values || [];
  return rows
    .filter((row) => row[0] && row[1])
    .map((row) => ({
      week: parseInt(row[0]) || 1,
      day: String(row[1] || "").trim(),
      tasks: String(row[2] || "").trim(),
      timeCommitment: parseFloat(row[3]) || 0,
    }));
}

/** Progress entries from the Progress Tracker sheet */
export async function getProgressEntries(): Promise<ProgressEntry[]> {
  const sheets = await getSheets();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    range: `${TABS.PROGRESS}!A2:D52`,
  });

  const rows = response.data.values || [];
  return rows
    .filter((row) => row[0])
    .map((row) => ({
      week: parseInt(row[0]) || 1,
      hoursLearned: parseFloat(row[1]) || 0,
      videosCompleted: parseInt(row[2]) || 0,
      exercisesDone: parseInt(row[3]) || 0,
    }));
}

// ── Writes ────────────────────────────────────────────────────────────────────

/** Mark a task row as "Completed" in the Status column (H) */
export async function markTaskCompleted(rowIndex: number): Promise<void> {
  const sheets = await getSheets();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID(),
    range: `${TABS.ROADMAP}!H${rowIndex}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [["Completed"]] },
  });
}

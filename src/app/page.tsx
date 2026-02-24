"use client";
import { useCallback, useEffect, useState } from "react";
import { TaskCard } from "@/components/TaskCard";
import { StreakBadge } from "@/components/StreakBadge";
import { ProgressRing } from "@/components/ProgressRing";
import { CelebrationBanner } from "@/components/CelebrationBanner";
import { StatusSummary } from "@/components/StatusSummary";
import type { LearningTask } from "@/lib/sheets";

interface DashboardData {
  todaysTasks: LearningTask[];
  weekNumber: number;
  dayName: string;
  completedThisWeek: number;
  totalThisWeek: number;
  statusCounts: {
    notStarted: number;
    inProgress: number;
    completed: number;
    total: number;
  };
  quote: string;
  dateStr: string;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks");
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.hint || body.detail || res.statusText);
      }
      const json: DashboardData = await res.json();
      setData(json);
      setError(null);

      // Show celebration if all today's tasks are done
      const allDone =
        json.todaysTasks.length > 0 &&
        json.todaysTasks.every((t) => t.status === "Completed");
      if (allDone) setShowCelebration(true);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleComplete = async (rowIndex: number) => {
    const res = await fetch("/api/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rowIndex }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.error("Mark done failed:", body);
      return;
    }
    await fetchData();
  };

  const handleSendEmail = async () => {
    setEmailStatus("sending");
    try {
      const res = await fetch("/api/send-email", { method: "POST" });
      setEmailStatus(res.ok ? "sent" : "error");
    } catch {
      setEmailStatus("error");
    }
    setTimeout(() => setEmailStatus("idle"), 3000);
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="text-4xl animate-spin-slow">📚</div>
        <p className="text-brand-cta font-bold text-lg animate-pulse">
          Loading your day...
        </p>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 max-w-md w-full">
          <div className="text-2xl mb-2">⚠️</div>
          <h2 className="font-bold text-red-800 mb-2">Connection Error</h2>
          <p className="text-red-700 text-sm mb-3">{error}</p>
          <p className="text-red-600 text-xs">
            Make sure <code className="bg-red-100 px-1 rounded">.env.local</code> is
            configured and your Google Sheet is shared with the service account email.
          </p>
          <button
            onClick={() => { setLoading(true); setError(null); fetchData(); }}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const allTodayDone =
    data.todaysTasks.length > 0 &&
    data.todaysTasks.every((t) => t.status === "Completed");

  // ── Dashboard ──────────────────────────────────────────────────────────────
  return (
    <>
      <CelebrationBanner show={showCelebration || allTodayDone} />

      <main className="max-w-lg mx-auto px-4 py-8 space-y-6 pb-16">

        {/* ── Top bar ─────────────────────────────────────────────────────── */}
        <div className="text-center space-y-1">
          <p className="text-xs font-bold text-brand-muted uppercase tracking-widest">
            Week {data.weekNumber} &bull; Learning Tracker
          </p>
          <h1 className="text-4xl font-black text-brand-text tracking-tight">
            {data.dayName}
          </h1>
          <p className="text-sm text-brand-muted">{data.dateStr}</p>
        </div>

        {/* ── Quote ───────────────────────────────────────────────────────── */}
        <blockquote className="text-center italic text-brand-cta text-sm px-4 py-3
                               bg-brand-card border border-brand-border rounded-xl
                               leading-relaxed">
          &ldquo;{data.quote}&rdquo;
        </blockquote>

        {/* ── Stats row ───────────────────────────────────────────────────── */}
        <div className="flex justify-around items-center py-2
                        bg-brand-card border border-brand-border rounded-2xl px-4">
          <StreakBadge
            streak={data.completedThisWeek}
            label="completed this week"
          />
          <div className="w-px h-16 bg-brand-border" />
          <ProgressRing
            completed={data.completedThisWeek}
            total={data.totalThisWeek}
          />
        </div>

        {/* ── Today's Tasks ────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-black text-brand-text text-lg">
              Today&rsquo;s Tasks
            </h2>
            <span className="text-xs text-brand-muted font-medium">
              {data.todaysTasks.filter((t) => t.status === "Completed").length}
              /{data.todaysTasks.length} done
            </span>
          </div>

          {data.todaysTasks.length === 0 ? (
            <div className="text-center py-10 bg-brand-card border-2 border-dashed
                            border-brand-border rounded-2xl">
              <div className="text-4xl mb-2">🗓️</div>
              <p className="text-brand-muted font-medium">No tasks scheduled today</p>
              <p className="text-xs text-brand-muted mt-1">
                Check your Weekly Schedule sheet for Week {data.weekNumber} &bull; {data.dayName}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.todaysTasks.map((task) => (
                <TaskCard
                  key={task.rowIndex}
                  task={task}
                  onComplete={handleComplete}
                />
              ))}
            </div>
          )}

          {allTodayDone && (
            <div className="mt-3 text-center text-green-700 font-bold text-sm
                            bg-green-50 border border-green-300 rounded-xl py-2.5">
              🎉 All done for today! Keep the streak going tomorrow.
            </div>
          )}
        </section>

        {/* ── Overall Progress ─────────────────────────────────────────────── */}
        <section>
          <h2 className="font-bold text-brand-text text-xs uppercase tracking-widest mb-2">
            Overall Progress
          </h2>
          <StatusSummary
            notStarted={data.statusCounts.notStarted}
            inProgress={data.statusCounts.inProgress}
            completed={data.statusCounts.completed}
            total={data.statusCounts.total}
          />
        </section>

        {/* ── Footer actions ────────────────────────────────────────────────── */}
        <div className="flex items-center justify-center gap-4 pt-2 border-t border-brand-border">
          <button
            onClick={handleSendEmail}
            disabled={emailStatus === "sending"}
            className={`text-xs underline transition-colors ${
              emailStatus === "sent"
                ? "text-green-600 no-underline"
                : emailStatus === "error"
                ? "text-red-500"
                : "text-brand-muted hover:text-brand-cta"
            }`}
          >
            {emailStatus === "idle" && "Send test email"}
            {emailStatus === "sending" && "Sending..."}
            {emailStatus === "sent" && "✓ Email sent!"}
            {emailStatus === "error" && "✗ Email failed"}
          </button>
          <span className="text-brand-border">|</span>
          <button
            onClick={() => { setLoading(true); fetchData(); }}
            className="text-xs text-brand-muted hover:text-brand-cta underline transition-colors"
          >
            Refresh
          </button>
        </div>
      </main>
    </>
  );
}

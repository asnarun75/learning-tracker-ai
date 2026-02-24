"use client";
import { useState } from "react";
import type { LearningTask } from "@/lib/sheets";

interface TaskCardProps {
  task: LearningTask;
  onComplete: (rowIndex: number) => Promise<void>;
}

export function TaskCard({ task, onComplete }: TaskCardProps) {
  const [state, setState] = useState<"idle" | "completing" | "done">(
    task.status === "Completed" ? "done" : "idle"
  );

  const handleComplete = async () => {
    if (state !== "idle") return;
    setState("completing");
    try {
      await onComplete(task.rowIndex);
    } catch {
      setState("idle");
      return;
    }
    setTimeout(() => setState("done"), 500);
  };

  const isLink = task.link.startsWith("http");
  const resourceUrl = isLink
    ? task.link
    : task.link
    ? `https://www.google.com/search?q=${encodeURIComponent(task.link)}`
    : null;

  return (
    <div
      className={`
        rounded-2xl border-2 p-5 transition-all duration-300
        ${state === "completing" ? "animate-pulse-yellow border-brand-border" : ""}
        ${
          state === "done"
            ? "border-green-400 bg-green-50"
            : "border-brand-border bg-brand-card hover:shadow-md"
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Done checkmark / pending circle */}
        <div className="mt-0.5 flex-shrink-0">
          {state === "done" ? (
            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full border-2 border-brand-border bg-white" />
          )}
        </div>

        {/* Task info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold bg-brand-border text-brand-text px-2 py-0.5 rounded-full">
              P{task.priority}
            </span>
            <span className="text-xs text-brand-muted font-medium">
              ⏱ {task.timeHours}h
            </span>
            {task.status === "In Progress" && (
              <span className="text-xs bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                In Progress
              </span>
            )}
          </div>

          <h3
            className={`font-semibold leading-snug ${
              state === "done"
                ? "line-through text-green-600"
                : "text-brand-text"
            }`}
          >
            {task.resource}
          </h3>

          {resourceUrl && (
            <a
              href={resourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-brand-cta underline hover:text-yellow-700 mt-1 inline-block"
            >
              {isLink ? "Open resource ↗" : `Search: "${task.link}" ↗`}
            </a>
          )}

          {task.notes && (
            <p className="text-xs text-brand-muted mt-1 italic">{task.notes}</p>
          )}
        </div>

        {/* CTA Button */}
        <button
          onClick={handleComplete}
          disabled={state !== "idle"}
          aria-label={state === "done" ? "Task completed" : "Mark as done"}
          className={`
            flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm
            transition-all duration-200 active:scale-95 whitespace-nowrap
            ${
              state === "done"
                ? "bg-green-500 text-white cursor-default"
                : state === "completing"
                ? "bg-brand-cta text-white opacity-70 cursor-wait"
                : "bg-brand-cta text-white hover:bg-yellow-700 shadow-sm hover:shadow-md"
            }
          `}
        >
          {state === "done" ? "✓ Done" : state === "completing" ? "..." : "Mark Done"}
        </button>
      </div>
    </div>
  );
}

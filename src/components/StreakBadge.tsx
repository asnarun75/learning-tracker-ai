interface StreakBadgeProps {
  streak: number;
  label?: string;
}

export function StreakBadge({ streak, label = "completed this week" }: StreakBadgeProps) {
  const hasStreak = streak > 0;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex items-center gap-2 px-4 py-3 rounded-2xl border-2 ${
          hasStreak
            ? "bg-orange-50 border-orange-300"
            : "bg-brand-card border-brand-border"
        }`}
      >
        <span className="text-2xl" role="img" aria-label="streak">
          {hasStreak ? "🔥" : "💤"}
        </span>
        <span className={`text-3xl font-black leading-none ${hasStreak ? "text-orange-500" : "text-brand-cta"}`}>
          {streak}
        </span>
      </div>
      <div className="text-xs text-brand-muted text-center max-w-[80px] leading-tight">
        {label}
      </div>
    </div>
  );
}

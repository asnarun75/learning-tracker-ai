interface StatusSummaryProps {
  notStarted: number;
  inProgress: number;
  completed: number;
  total: number;
}

export function StatusSummary({
  notStarted,
  inProgress,
  completed,
  total,
}: StatusSummaryProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip
        label="Not Started"
        count={notStarted}
        colorClass="bg-gray-100 text-gray-600 border-gray-200"
      />
      <Chip
        label="In Progress"
        count={inProgress}
        colorClass="bg-blue-50 text-blue-700 border-blue-200"
      />
      <Chip
        label="Done"
        count={completed}
        colorClass="bg-green-50 text-green-700 border-green-300"
      />
      <Chip
        label="Total"
        count={total}
        colorClass="bg-brand-border text-brand-text border-brand-border"
      />
    </div>
  );
}

function Chip({
  label,
  count,
  colorClass,
}: {
  label: string;
  count: number;
  colorClass: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                  text-xs font-semibold border ${colorClass}`}
    >
      <span className="font-black">{count}</span>
      {label}
    </span>
  );
}

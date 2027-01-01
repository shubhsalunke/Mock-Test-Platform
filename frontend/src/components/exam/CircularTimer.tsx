export function CircularTimer({
  remainingSeconds,
  totalSeconds,
  warningOrange = 10,
  warningRed = 5,
  unitLabel = "sec",
}: {
  remainingSeconds: number;
  totalSeconds: number;
  warningOrange?: number;
  warningRed?: number;
  unitLabel?: string;
}) {
  const safeTotal = Math.max(1, totalSeconds);
  const clamped = Math.max(0, Math.min(safeTotal, remainingSeconds));
  const ratio = clamped / safeTotal;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const isRed = clamped <= warningRed;
  const isOrange = !isRed && clamped <= warningOrange;

  const strokeColor = isRed
    ? "stroke-rose-600 dark:stroke-rose-400"
    : isOrange
      ? "stroke-[#F59E0B]"
      : "stroke-[#4F46E5] dark:stroke-indigo-400";
  const textColor = isRed
    ? "text-rose-600 dark:text-rose-400"
    : isOrange
      ? "text-[#B45309] dark:text-[#F59E0B]"
      : "text-[#0F172A] dark:text-white";

  return (
    <div
      className="relative flex items-center justify-center w-16 h-16 shrink-0"
      aria-label={`${Math.ceil(clamped)} ${unitLabel} remaining`}
    >
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={strokeColor}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`text-lg font-bold tabular-nums ${textColor}`}>
          {Math.ceil(clamped)}
        </span>
        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {unitLabel}
        </span>
      </div>
    </div>
  );
}

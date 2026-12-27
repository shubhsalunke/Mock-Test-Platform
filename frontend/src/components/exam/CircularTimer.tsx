export function CircularTimer({
  remainingSeconds,
  totalSeconds,
  warningOrange = 10,
  warningRed = 5,
}: {
  remainingSeconds: number;
  totalSeconds: number;
  warningOrange?: number;
  warningRed?: number;
}) {
  const safeTotal = Math.max(1, totalSeconds);
  const clamped = Math.max(0, Math.min(safeTotal, remainingSeconds));
  const ratio = clamped / safeTotal;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const isRed = clamped <= warningRed;
  const isOrange = !isRed && clamped <= warningOrange;

  const strokeColor = isRed
    ? "stroke-rose-500"
    : isOrange
      ? "stroke-amber-500"
      : "stroke-emerald-500";
  const textColor = isRed
    ? "text-rose-600 dark:text-rose-400"
    : isOrange
      ? "text-amber-600 dark:text-amber-400"
      : "text-emerald-600 dark:text-emerald-400";

  return (
    <div
      className={`relative flex items-center justify-center w-20 h-20 shrink-0 ${
        isRed && clamped > 0 ? "timer-critical" : ""
      }`}
      aria-label={`उरलेला वेळ ${Math.ceil(clamped)} सेकंद`}
    >
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`${strokeColor} transition-[stroke-dashoffset] duration-150 ease-linear`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`text-xl font-bold tabular-nums ${textColor}`}>
          {Math.ceil(clamped)}
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          सेकंद
        </span>
      </div>
    </div>
  );
}

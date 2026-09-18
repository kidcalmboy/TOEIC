type ScoreItemProps = {
  label: string;
  score: number;
};

export function ScoreItem({ label, score }: ScoreItemProps) {
  return (
    <div className="rounded-2xl border border-[#e3e9ec] bg-[#f8fafb] p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-extrabold text-[#3a4b54]">{label}</span>
        <span className="text-lg font-black tabular-nums text-[#24333b]">{score}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#dfe7ea]" aria-hidden>
        <div
          className="result-score-bar h-full rounded-full bg-[#f2c63d]"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

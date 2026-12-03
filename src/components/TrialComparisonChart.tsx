import type { ComparisonBarItem } from "../data/carvedilolData";

interface TrialComparisonChartProps {
  bars: ComparisonBarItem[];
  trialCode: string;
}

export function TrialComparisonChart({ bars, trialCode }: TrialComparisonChartProps) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
      <div className="flex items-center justify-between gap-4 mb-4">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
          Количественное сравнение · {trialCode}
        </span>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-700 inline-block" aria-hidden="true" />
            Карведилол
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" aria-hidden="true" />
            Контроль / Сравнение
          </span>
        </div>
      </div>

      <div className="space-y-5">
        {bars.map((item) => {
          const maxVal = Math.max(item.carvedilolValue, item.comparatorValue, 100);
          const carvWidth = Math.max(6, Math.round((item.carvedilolValue / maxVal) * 100));
          const compWidth = Math.max(6, Math.round((item.comparatorValue / maxVal) * 100));
          const delta = item.carvedilolValue - item.comparatorValue;
          const deltaFormatted =
            delta > 0 ? `+${delta} ${item.unit}` : `${delta} ${item.unit}`;

          return (
            <div key={item.label} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-slate-800">{item.label}</p>
                <span className="text-xs font-mono tabular-nums text-emerald-700 font-medium whitespace-nowrap">
                  {item.direction === "lower-better" ? "Разница: " : "Преимущество: "}
                  {deltaFormatted}
                </span>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-[150px_1fr_76px] items-center gap-3">
                  <span className="text-xs font-medium text-slate-900 truncate">
                    Карведилол
                  </span>
                  <div className="h-6 bg-white border border-slate-200 rounded overflow-hidden">
                    <div
                      className="h-full bg-blue-700 transition-transform duration-200 origin-left"
                      style={{ width: `${carvWidth}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-900 text-right">
                    {item.carvedilolValue} {item.unit}
                  </span>
                </div>

                <div className="grid grid-cols-[150px_1fr_76px] items-center gap-3">
                  <span className="text-xs text-slate-600 truncate">
                    {item.comparatorLabel}
                  </span>
                  <div className="h-6 bg-white border border-slate-200 rounded overflow-hidden">
                    <div
                      className="h-full bg-slate-400 transition-transform duration-200 origin-left"
                      style={{ width: `${compWidth}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-700 text-right">
                    {item.comparatorValue} {item.unit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

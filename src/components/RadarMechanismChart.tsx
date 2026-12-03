import { useState } from "react";
import { RADAR_AXES } from "../data/carvedilolData";

type ComparatorMode = "all" | "metoprolol" | "propranolol";

export function RadarMechanismChart() {
  const [comparator, setComparator] = useState<ComparatorMode>("all");
  const [hoveredAxis, setHoveredAxis] = useState<number | null>(null);

  const size = 340;
  const center = size / 2;
  const radius = 108;
  const levels = [25, 50, 75, 100];

  const getPoint = (index: number, value: number): [number, number] => {
    const angle = (Math.PI * 2 * index) / RADAR_AXES.length - Math.PI / 2;
    const r = (value / 100) * radius;
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)];
  };

  const buildPolygonPoints = (
    extractor: (axis: (typeof RADAR_AXES)[number]) => number
  ): string =>
    RADAR_AXES.map((axis, idx) => getPoint(idx, extractor(axis)).join(",")).join(
      " "
    );

  const labelOffsets: Array<{ dx: number; dy: number; anchor: "middle" | "start" | "end" }> = [
    { dx: 0, dy: -14, anchor: "middle" },
    { dx: 12, dy: 4, anchor: "start" },
    { dx: 10, dy: 16, anchor: "start" },
    { dx: -10, dy: 16, anchor: "end" },
    { dx: -12, dy: 4, anchor: "end" },
  ];

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
            Профиль рецепторной активности
          </p>
          <h3 className="text-base font-semibold text-slate-900 mt-0.5">
            Сравнение фармакодинамики
          </h3>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg"
          role="group"
          aria-label="Выбор препарата сравнения"
        >
          <button
            type="button"
            onClick={() => setComparator("all")}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              comparator === "all"
                ? "bg-blue-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Все классы
          </button>
          <button
            type="button"
            onClick={() => setComparator("metoprolol")}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              comparator === "metoprolol"
                ? "bg-blue-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            vs Метопролол
          </button>
          <button
            type="button"
            onClick={() => setComparator("propranolol")}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              comparator === "propranolol"
                ? "bg-blue-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            vs Пропранолол
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <svg
          viewBox="0 0 380 330"
          className="w-full max-w-[380px] h-auto overflow-visible"
          role="img"
          aria-label="Полигональный радар фармакодинамических свойств карведилола"
        >
          <g transform="translate(20, -4)">
            {levels.map((lvl) => (
              <polygon
                key={lvl}
                points={buildPolygonPoints(() => lvl)}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray={lvl === 100 ? undefined : "2 3"}
              />
            ))}

            {RADAR_AXES.map((axis, idx) => {
              const [x2, y2] = getPoint(idx, 100);
              const offset = labelOffsets[idx] || { dx: 0, dy: 0, anchor: "middle" };
              const isHovered = hoveredAxis === idx;
              return (
                <g
                  key={axis.label}
                  onMouseEnter={() => setHoveredAxis(idx)}
                  onMouseLeave={() => setHoveredAxis(null)}
                  className="cursor-crosshair"
                >
                  <line
                    x1={center}
                    y1={center}
                    x2={x2}
                    y2={y2}
                    stroke={isHovered ? "#1D4ED8" : "#CBD5E1"}
                    strokeWidth={isHovered ? "1.5" : "1"}
                  />
                  <text
                    x={x2 + offset.dx}
                    y={y2 + offset.dy}
                    textAnchor={offset.anchor}
                    className={`text-[11px] font-medium ${
                      isHovered ? "fill-blue-700 font-semibold" : "fill-slate-600"
                    }`}
                  >
                    {axis.label}
                  </text>
                </g>
              );
            })}

            {(comparator === "all" || comparator === "metoprolol") && (
              <polygon
                points={buildPolygonPoints((a) => a.metoprolol)}
                fill="rgba(100, 116, 139, 0.12)"
                stroke="#64748B"
                strokeWidth="1.75"
                strokeDasharray="4 3"
              />
            )}

            {(comparator === "all" || comparator === "propranolol") && (
              <polygon
                points={buildPolygonPoints((a) => a.propranolol)}
                fill="rgba(217, 119, 6, 0.10)"
                stroke="#B45309"
                strokeWidth="1.75"
                strokeDasharray="2 2"
              />
            )}

            <polygon
              points={buildPolygonPoints((a) => a.carvedilol)}
              fill="rgba(29, 78, 216, 0.16)"
              stroke="#1D4ED8"
              strokeWidth="2.25"
            />

            {RADAR_AXES.map((axis, idx) => {
              const [cx, cy] = getPoint(idx, axis.carvedilol);
              return (
                <circle
                  key={axis.label}
                  cx={cx}
                  cy={cy}
                  r={hoveredAxis === idx ? 5 : 3.5}
                  fill="#1D4ED8"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Explicit legend (never hue-only) */}
      <div className="mt-2 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
            <span className="w-4 h-0.5 bg-blue-700 inline-block" aria-hidden="true" />
            Карведилол (β₁ + β₂ + α₁ + AOX)
          </span>
          {(comparator === "all" || comparator === "metoprolol") && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-4 h-0 border-t-2 border-dashed border-slate-500 inline-block"
                aria-hidden="true"
              />
              Метопролол (β₁)
            </span>
          )}
          {(comparator === "all" || comparator === "propranolol") && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-4 h-0 border-t-2 border-dotted border-amber-700 inline-block"
                aria-hidden="true"
              />
              Пропранолол (β₁ + β₂)
            </span>
          )}
        </div>

        {hoveredAxis !== null && (
          <div className="font-mono tabular-nums text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-0.5">
            {RADAR_AXES[hoveredAxis].label}: {RADAR_AXES[hoveredAxis].carvedilol}/100
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useId } from "react";

/* Drawn map of Kozhikode for the delivery screens (Figma 1546:8197). Everything is
   one SVG, so routes, stops and faces keep their places at any size. */

const STREETS: [number, number, number, string][] = [
  [12, 148.2, -10, "M1.7 0C-8.2 90 27.7 170 11.7 360"],
  [12, -10, 150, "M0 26L150 26L440 26L830 0"],
  [9, 340, -10, "M0 0C10 100-10 230 20 360"],
  [9, 558.2, -10, "M1.8 0C-10.1 110 41.8 240 21.8 360"],
  [7, 140, 30, "M0 30C160 10 360 20 680 0"],
  [7, 150, 306, "M0 0C170 24 410-6 670 12"],
  [7, 719.1, -10, "M.9 0C-7 110 40.9 230 24.9 360"],
];
export type RouteLine = { d: string; x: number; y: number; color: string; dashed?: boolean };
export type Dot = { x: number; y: number; color: string; n?: number; todo?: boolean };
export type Pin = { x: number; y: number; name: string; photo?: string; dark?: boolean };

export function RouteMap({ w = 804, h = 340, scale = 1, dx = 0, dy = 0, routes = [], dots = [], pins = [], label }: { w?: number; h?: number; scale?: number; dx?: number; dy?: number; routes?: RouteLine[]; dots?: Dot[]; pins?: Pin[]; label: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label={label} style={{ fontFamily: "inherit" }}>
      <rect x={-w} y={-h} width={w * 3} height={h * 3} fill="#f6f1e4" />
      <g transform={`translate(${dx} ${dy}) scale(${scale})`}>
        <path d="M0 0L96 0C84 50 120 90 104 140C90 190 128 230 108 280C102 300 112 324 118 340L118 700L-400 700L-400-300L96-300L96 0Z" fill="#dce8ea" />
        <path transform="translate(603.5 141.9)" d="M6.4 8C46.4-11.9 96.4 8 112.4 38C120.4 64 76.4 78 46.4 68C16.4 62-13.5 28 6.4 8Z" fill="#dde8d0" />
        <path transform="translate(218.3 81.5)" d="M11.7 8.5C43.7-9.4 101.7 2.5 105.7 30.5C107.7 58.5 61.7 68.5 31.7 60.5C3.7 52.5-12.2 24.5 11.7 8.5Z" fill="#dde8d0" />
        {STREETS.map(([s, x, y, d]) => <path key={d} transform={`translate(${x} ${y})`} d={d} fill="none" stroke="#fff" strokeWidth={s} strokeLinecap="round" />)}
      </g>
      {routes.map((r) => (
        <g key={r.d} transform={`translate(${r.x} ${r.y})`} fill="none" strokeLinecap="round">
          {!r.dashed && <path d={r.d} stroke="#fff" strokeWidth="12" />}
          <path d={r.d} stroke={r.color} strokeWidth="6" {...(r.dashed ? { strokeDasharray: "2 12", className: "fx-fade" } : { className: "fx-draw", pathLength: 1 })} />
        </g>
      ))}
      {dots.map((d, i) =>
        d.n ? (
          <g key={i} className="fx-fade"><circle cx={d.x} cy={d.y} r="15" fill={d.color} stroke="#fff" strokeWidth="3" /><text x={d.x} y={d.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill={d.color === "#fac02e" ? "#17181a" : "#fff"}>{d.n}</text></g>
        ) : (
          <circle key={i} className="fx-fade" cx={d.x} cy={d.y} r="8" fill={d.todo ? "#fff" : d.color} stroke={d.todo ? d.color : "#fff"} strokeWidth="3.5" />
        ),
      )}
      {pins.map((p, i) => {
        const width = (p.photo ? 50 : 26) + p.name.length * 7.6;
        return (
          <g key={p.name} transform={`translate(${p.x} ${p.y})`} style={{ filter: "drop-shadow(0 4px 8px #3d2b0f30)" }}>
            {p.name && <rect x={p.photo ? -20 : -width / 2} y="-18" width={width} height="36" rx="18" fill={p.dark ? "#17181a" : "#fff"} />}
            {p.photo && (
              <>
                <clipPath id={`${id}${i}`}><circle r={p.name ? 16 : 26} /></clipPath>
                {!p.name && <circle r="29" fill="#fac02e" />}
                <image href={`/app/people/${p.photo}.webp`} x={p.name ? -16 : -26} y={p.name ? -16 : -26} width={p.name ? 32 : 52} height={p.name ? 32 : 52} clipPath={`url(#${id}${i})`} />
              </>
            )}
            <text x={p.photo ? 22 : 0} y="4.5" textAnchor={p.photo ? "start" : "middle"} fontSize="13" fontWeight="700" fill={p.dark ? "#fff" : "#17181a"}>{p.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

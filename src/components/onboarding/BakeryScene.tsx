import { cn } from "@/components/ui/cn";

export type CrewTag = { initials: string; name: string; role: string };

export type SceneProps = {
  /** "empty" shows the reserved plot; "shop" shows the bakery. */
  mode: "empty" | "shop";
  /** Small line above the name on the sign. */
  signTop?: string;
  /** The bakery name on the sign; null shows a faded "Your bakery name". */
  signName?: string | null;
  /** Name on the "Reserved for" signpost (empty plot only). */
  reservedFor?: string | null;
  address?: string | null;
  stocked?: boolean;
  open?: boolean;
  /** Label painted on the van; null hides the van. */
  van?: string | null;
  crew?: CrewTag[];
  /** Evening scene with lights and confetti for "Open for business". */
  night?: boolean;
  caption: { title: string; text: string };
};

const ESPRESSO = "#2E1D13";
const AMBER = "#F7BE2F";
const CREAM = "#FFF7E8";
const WOOD = "#8A4A28";
const WOOD_DARK = "#5A3524";

/**
 * The live bakery preview behind the onboarding card. Every sign, address,
 * van label and crew tag comes from what the owner typed; before they type,
 * the sign shows a faded placeholder, never a made-up bakery.
 */
export function BakeryScene(props: SceneProps) {
  const { night, caption } = props;
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 overflow-hidden transition-colors duration-700",
        night ? "bg-gradient-to-b from-[#3d2d4a] via-[#6e4a55] to-[#a9725e]" : "bg-gradient-to-b from-[#fdf3e1] to-[#f8e4c0]",
      )}
    >
      {/* Sun / moon */}
      <div
        className={cn(
          "absolute top-[8%] right-[18%] size-[100px] rounded-full xl:size-[120px]",
          night ? "bg-[#fdf1c7] shadow-[0_0_80px_20px_rgba(253,241,199,0.45)]" : "bg-[#fde3a0]",
        )}
      />
      <div className={cn("absolute top-[22%] right-[30%] h-8 w-32 rounded-full", night ? "bg-white/15" : "bg-white/70")} />

      {/* Hills and ground */}
      <svg className="absolute inset-x-0 bottom-[25%] h-[22%] w-full" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path
          d="M0 120 C 240 40, 420 40, 640 100 S 1100 20, 1440 70 L1440 200 L0 200 Z"
          fill={night ? "#7a5550" : "#f4d9a6"}
        />
      </svg>
      <div className={cn("absolute inset-x-0 bottom-0 h-[26%]", night ? "bg-[#5e4538]" : "bg-[#e3c695]")}>
        <div className={cn("h-3", night ? "bg-[#4b362c]" : "bg-[#d4b380]")} />
      </div>

      {night && <Confetti />}

      {/* Stage: right of the card on desktop, a banner on phones */}
      <div className="absolute bottom-[26%] left-1/2 w-[250px] -translate-x-1/2 sm:w-[min(420px,70vw)] lg:left-[42%] lg:w-[min(600px,42vw)] lg:translate-x-0">
        {props.mode === "empty" ? <EmptyPlot reservedFor={props.reservedFor} /> : <Shop {...props} />}
      </div>

      {/* Caption */}
      <div className="absolute bottom-[9%] left-[42%] hidden pr-8 lg:block">
        <p className={cn("h-display text-[clamp(24px,2.4vw,36px)]", night ? "text-[#fff6e6]" : "text-espresso")}>
          {caption.title}
        </p>
        <p className={cn("mt-1 text-sm", night ? "text-[#f1dcc6]" : "text-cocoa")}>{caption.text}</p>
      </div>
    </div>
  );
}

function EmptyPlot({ reservedFor }: { reservedFor?: string | null }) {
  return (
    <div className="relative flex items-end">
      <div className="grid aspect-square w-[62%] place-items-center rounded-sm border-2 border-dashed border-[#a07a55]">
        <p className="h-display text-center text-[clamp(20px,2vw,30px)] leading-tight text-[#a07a55]">
          Your bakery
          <br />
          goes here
        </p>
      </div>
      {reservedFor && (
        <div className="anim-pop absolute right-[2%] bottom-0 flex flex-col items-center" key={reservedFor}>
          <div className="-rotate-3 rounded-lg border-2 border-[#8a5a3a] bg-[#fff8ea] px-4 py-2 text-center shadow-md">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-cocoa">RESERVED FOR</p>
            <p className="h-display max-w-[180px] truncate text-lg">{reservedFor}</p>
          </div>
          <div className="h-24 w-2 bg-[#8a4a28]" />
        </div>
      )}
    </div>
  );
}

function Shop({ signTop = "EST. 2026", signName, address, stocked, open, van, crew = [], night }: SceneProps) {
  return (
    <div className="relative">
      <svg viewBox="0 0 640 520" className="w-full overflow-visible">
        {/* Sign */}
        <g className="anim-pop" key={signName ?? "placeholder"}>
          <rect x="85" y="0" width="300" height="80" rx="12" fill={ESPRESSO} />
          <text x="235" y="26" textAnchor="middle" fontSize="10" letterSpacing="3" fontWeight="600" fill="#F3E5C8">
            {signTop}
          </text>
          <text
            x="235"
            y="60"
            textAnchor="middle"
            fontSize={signName && signName.length > 18 ? 20 : 27}
            fontWeight="800"
            letterSpacing="-0.5"
            fill={signName ? AMBER : "#7a6555"}
          >
            {signName ? truncate(signName, 26) : "Your bakery name"}
          </text>
        </g>
        {/* Lights along the roof */}
        <rect x="0" y="80" width="470" height="24" rx="4" fill={WOOD_DARK} />
        {night &&
          Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={18 + i * 39} cy="92" r="5" fill="#FFE59A" style={{ filter: "drop-shadow(0 0 6px #ffd76a)" }} />
          ))}
        {/* Walls */}
        <rect x="18" y="150" width="434" height="320" fill={night ? "#f3dfc1" : "#f6e8cf"} />
        {/* Awning */}
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d={`M${4 + i * 58} 104 h58 v34 a29 29 0 0 1 -58 0 Z`}
            fill={i % 2 === 0 ? AMBER : CREAM}
            stroke={i % 2 === 0 ? "none" : "#efdcbc"}
          />
        ))}
        {/* Window */}
        <rect x="45" y="180" width="235" height="215" rx="8" fill={night ? "#a8865e" : "#3a2418"} stroke={WOOD} strokeWidth="6" />
        <rect x="50" y="258" width="225" height="5" fill="#c08a55" />
        <rect x="50" y="330" width="225" height="5" fill="#c08a55" />
        {stocked && <ShelfGoods />}
        {/* Door */}
        <path d="M305 470 V250 a55 55 0 0 1 110 0 V470 Z" fill={WOOD} />
        <path d="M325 300 V255 a35 35 0 0 1 70 0 V300 Z" fill={night || open ? "#f5c26b" : "#3a2418"} />
        <g key={open ? "open" : "closed"} className="anim-pop">
          <rect x="320" y="340" width="56" height="22" rx="3" fill={CREAM} transform={open ? "" : "rotate(-4 348 351)"} />
          <text
            x="348"
            y="355"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            letterSpacing="1"
            fill={open ? "#1e7a46" : WOOD}
            transform={open ? "" : "rotate(-4 348 351)"}
          >
            {open ? "OPEN" : "CLOSED"}
          </text>
        </g>
        <circle cx="400" cy="365" r="4" fill={AMBER} />
        {/* Address plate */}
        {address && (
          <g className="anim-pop" key={address}>
            <rect x="60" y="410" width="160" height="24" rx="4" fill={CREAM} />
            <text x="140" y="426" textAnchor="middle" fontSize="10" fill={ESPRESSO}>
              {truncate(address, 28)}
            </text>
          </g>
        )}
        {/* Base and plants */}
        <rect x="0" y="470" width="470" height="40" fill={WOOD} />
        <Plant x={0} />
        <Plant x={430} />
        {van && <Van label={van} />}
      </svg>

      {/* Crew tags float beside the shop */}
      <div className="absolute top-[42%] right-[2%] flex flex-col items-end gap-3">
        {crew.slice(0, 4).map((c, i) => (
          <div
            key={c.name + i}
            className="anim-pop flex items-center gap-2 rounded-full bg-white py-1 pr-3.5 pl-1 text-xs shadow-md"
            style={{ animationDelay: `${i * 120}ms`, transform: `rotate(${i % 2 ? 3 : -2}deg)`, marginRight: i % 2 ? -18 : 0 }}
          >
            <span className="grid size-6 place-items-center rounded-full bg-[#f8c95a] text-[9px] font-bold">{c.initials}</span>
            <span className="font-semibold">{c.name}</span>
            <span className="text-cocoa">{c.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShelfGoods() {
  const tag = (x: number, y: number, t: string) => (
    <g key={t + x}>
      <rect x={x} y={y} width="34" height="15" rx="2" fill={CREAM} />
      <text x={x + 17} y={y + 11} textAnchor="middle" fontSize="8.5" fontWeight="600" fill={ESPRESSO}>
        {t}
      </text>
    </g>
  );
  return (
    <g className="anim-pop">
      {[85, 162, 239].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="243" rx="28" ry="14" fill="#e3994a" />
          <path d={`M${cx - 10} 236 l-6 12 M${cx + 2} 236 l-6 12 M${cx + 14} 236 l-6 12`} stroke="#fff3df" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {tag(68, 270, "₹40")}
      {tag(145, 270, "₹45")}
      {tag(222, 270, "₹60")}
      {[70, 95, 120, 145].map((cx) => (
        <circle key={cx} cx={cx} cy="315" r="12" fill="#e7a85a" />
      ))}
      <ellipse cx="190" cy="318" rx="22" ry="10" fill="#d98a3a" />
      <rect x="232" y="300" width="36" height="28" rx="14" fill="#f6dcc0" />
      <path d="M232 312 a18 12 0 0 1 36 0 Z" fill="#e4626b" />
      {tag(78, 343, "₹10")}
      {tag(232, 343, "₹320")}
    </g>
  );
}

function Plant({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x + 22} cy="432" r="26" fill="#6b8f3d" />
      <rect x={x + 6} y="440" width="34" height="50" rx="4" fill="#c06a3a" />
    </g>
  );
}

function Van({ label }: { label: string }) {
  return (
    <g className="anim-drive" key={label}>
      <rect x="480" y="410" width="150" height="72" rx="10" fill={CREAM} />
      <rect x="480" y="410" width="104" height="72" rx="10" fill={CREAM} />
      <rect x="596" y="428" width="28" height="22" rx="4" fill="#9fc3d6" />
      <rect x="480" y="458" width="150" height="8" fill={AMBER} />
      <text x="494" y="440" fontSize={label.length > 14 ? 10 : 13} fontWeight="800" fill={ESPRESSO}>
        {truncate(label, 20)}
      </text>
      <circle cx="510" cy="488" r="13" fill={ESPRESSO} />
      <circle cx="510" cy="488" r="5" fill={AMBER} />
      <circle cx="600" cy="488" r="13" fill={ESPRESSO} />
      <circle cx="600" cy="488" r="5" fill={AMBER} />
    </g>
  );
}

function Confetti() {
  const colors = ["#F7BE2F", "#f08a5d", "#fff1c7", "#e4626b", "#f9d77e"];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[70%]">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="anim-fall absolute block rounded-[2px]"
          style={{
            left: `${35 + ((i * 37) % 63)}%`,
            top: `${(i * 13) % 30}%`,
            width: i % 3 ? 6 : 9,
            height: i % 3 ? 10 : 9,
            borderRadius: i % 3 ? 2 : 999,
            background: colors[i % colors.length],
            animationDelay: `${(i % 12) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? ""))).toUpperCase();
}

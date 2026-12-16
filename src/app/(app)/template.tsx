/** Re-mounts on every owner screen change. The dark shell stays put; only the light panel eases in (see Page). */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="min-h-full bg-[#22252a] lg:h-full">{children}</div>;
}

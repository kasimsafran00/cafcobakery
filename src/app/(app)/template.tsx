/** Re-mounts on every owner screen change. The menu stays put; only the cards ease in (see Screen). */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="min-h-full lg:h-full">{children}</div>;
}

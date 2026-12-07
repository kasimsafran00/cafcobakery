/** Re-mounts on every owner screen change, so each screen eases in. */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="fx-page min-h-full lg:h-full">{children}</div>;
}

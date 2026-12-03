import { Chip } from "@/components/ui/Feedback";
import type { Employee } from "@/lib/onboarding/types";

export function EmployeeCard({
  employee,
  index,
  onEdit,
  onRemove,
}: {
  employee: Employee;
  index: number;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  const rows: [string, React.ReactNode][] = [
    ["Full name", employee.name],
    ["Contact", employee.contact],
    ["Role", <Chip key="r">{employee.role}</Chip>],
  ];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-card-line bg-white px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-ink">Employee {index}</p>
        {(onEdit || onRemove) && (
          <div className="flex items-center gap-2 text-[11px] font-semibold text-brand-ink">
            {onEdit && (
              <button type="button" onClick={onEdit} className="hover:underline" aria-label={`Edit ${employee.name}`}>
                Edit
              </button>
            )}
            {onEdit && onRemove && <span aria-hidden>|</span>}
            {onRemove && (
              <button type="button" onClick={onRemove} className="hover:underline" aria-label={`Remove ${employee.name}`}>
                Remove
              </button>
            )}
          </div>
        )}
      </div>
      <dl className="flex flex-col gap-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center gap-2">
            <dt className="w-[76px] shrink-0 text-[11px] text-muted-2">{k}</dt>
            <dd className="min-w-0 truncate text-[13px] font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

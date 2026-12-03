import { Logo } from "@/components/onboarding/Logo";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, Card, Chip, Divider, FormHeading, StepPills } from "@/components/ui/Feedback";
import { EmployeeCard } from "@/components/onboarding/EmployeeCard";
import { ROLES } from "@/lib/onboarding/types";

export const metadata = { title: "CAFCO design system" };

const colors = [
  ["brand", "#FAC02E", "Primary actions, focus, active step"],
  ["brand-soft", "#FFF4D2", "Active pill, role badge"],
  ["brand-tint", "#FFF0C2", "Icon tiles"],
  ["brand-ink", "#8F660A", "Text links on white"],
  ["ink", "#202326", "Headings, body text"],
  ["label", "#26203B", "Form labels"],
  ["muted", "#747474", "Helper text"],
  ["placeholder", "#9C9AA5", "Placeholders"],
  ["line", "#D9D9D9", "Dividers, inactive pills"],
  ["shell", "#0C0E0F", "App frame, sidebar"],
  ["danger", "#C62828", "Errors, overdue"],
  ["success", "#1E7A46", "Paid, confirmed"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-card-line py-8">
      <h2 className="mb-5 text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function Styleguide() {
  return (
    <div className="min-h-dvh bg-shell p-2">
      <div className="rounded-[18px] bg-white px-6 py-8 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
            <Logo />
            <p className="text-sm text-muted">Design system · v0.1 · from Figma “CAFCO — Bakery”</p>
          </div>

          <Section title="Colour">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {colors.map(([name, hex, use]) => (
                <div key={name} className="overflow-hidden rounded-xl border border-card-line">
                  <div className="h-16" style={{ background: hex }} />
                  <div className="px-3 py-2">
                    <p className="text-[13px] font-semibold">{name}</p>
                    <p className="font-mono text-xs text-muted">{hex}</p>
                    <p className="mt-0.5 text-xs text-muted-2">{use}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="brand-gradient mt-3 flex h-20 items-end rounded-xl p-3 text-xs font-semibold text-white">
              Brand panel gradient
            </div>
          </Section>

          <Section title="Typography — Inter">
            <div className="space-y-3">
              <FormHeading title="Page title · 32 Bold" subtitle="Subtitle · 16 Regular" />
              <p className="text-[30px] font-extrabold">Brand headline · 30 ExtraBold</p>
              <p className="text-sm font-bold text-label">Field label · 14 Bold</p>
              <p className="text-sm">Body / input · 14 Regular</p>
              <p className="text-xs text-muted">Helper · 12 Regular</p>
              <p className="font-wordmark text-[34px] leading-none">CAFCO — Jaro wordmark</p>
            </div>
          </Section>

          <Section title="Buttons">
            <div className="grid gap-4 sm:grid-cols-2">
              <Button fullWidth arrow>
                Continue
              </Button>
              <Button fullWidth loading>
                Saving
              </Button>
              <Button fullWidth variant="secondary">
                Save and invite later
              </Button>
              <Button fullWidth variant="outline" size="md">
                Add products later
              </Button>
              <Button fullWidth variant="social" size="md" icon="/icons/google.svg">
                Continue with Google
              </Button>
              <Button fullWidth disabled arrow>
                Disabled
              </Button>
              <div className="flex items-center gap-6">
                <Button variant="link">Skip for now</Button>
                <Button variant="outline" size="sm">
                  Browse files
                </Button>
              </div>
            </div>
          </Section>

          <Section title="Form fields">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Business / bakery name" placeholder="e.g. Sunrise Bakers" />
              <TextField label="PIN code" defaultValue="67" error="Enter a valid 6-digit PIN code" />
              <TextField label="Password" type="password" defaultValue="secret-pass" hint="Minimum 8 characters" />
              <SelectField label="Assign role" placeholder="Select a role" options={ROLES} defaultValue="" />
              <TextField label="Disabled" defaultValue="Read only value" disabled />
              <TextField label="GSTIN" optional placeholder="15-character GSTIN" />
            </div>
          </Section>

          <Section title="Status & progress">
            <div className="flex flex-wrap gap-2">
              <Chip>Billing staff</Chip>
              <Chip tone="neutral">Draft</Chip>
              <Chip tone="success">Paid</Chip>
              <Chip tone="warning">Due today</Chip>
              <Chip tone="danger">Overdue</Chip>
            </div>
            <div className="mt-5 space-y-3">
              <StepPills steps={["Account", "Business", "Products", "Team"]} current={2} />
              <Divider label="Or sign up with" />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Alert tone="error" title="Couldn't save">
                Check your connection and try again. Your details are kept.
              </Alert>
              <Alert tone="info">3 rows have errors and will be skipped.</Alert>
              <Alert tone="success">42 products ready to import.</Alert>
            </div>
          </Section>

          <Section title="Cards">
            <div className="grid gap-3 sm:grid-cols-2">
              <EmployeeCard
                index={1}
                employee={{ id: "a", name: "Amina Rahman", contact: "amina@example.com", role: "Billing staff", status: "draft" }}
              />
              <Card>
                <p className="text-sm font-bold">Generic card</p>
                <p className="mt-1 text-[13px] text-muted">12px radius, #E0E3E8 border, 16/12 padding.</p>
              </Card>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

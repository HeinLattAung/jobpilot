interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="bg-card rounded-xl border p-4 shadow-sm">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-tight">{value}</dd>
      {hint && <dd className="text-muted-foreground mt-1 text-xs">{hint}</dd>}
    </div>
  );
}

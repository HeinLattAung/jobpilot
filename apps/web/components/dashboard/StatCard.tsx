interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="bg-card p-4 md:px-6 md:py-5">
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-2 text-5xl font-light tracking-[-0.03em]">{value}</dd>
      <dd className="text-muted-foreground mt-0.5 text-sm">{hint}</dd>
    </div>
  );
}

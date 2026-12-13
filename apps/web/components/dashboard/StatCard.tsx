interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="-mt-px -ml-px border-t border-l p-5 md:px-7 md:py-6">
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-2 text-5xl font-light md:text-6xl tracking-[-0.03em]">{value}</dd>
      <dd className="text-muted-foreground mt-0.5 text-sm">{hint}</dd>
    </div>
  );
}

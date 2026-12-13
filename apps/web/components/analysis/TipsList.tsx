export function TipsList({ tips }: { tips: string[] }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-medium">Tips for this application</h3>
      <ol className="marker:text-muted-foreground grid max-w-prose list-decimal gap-1.5 pl-5 text-sm">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ol>
    </section>
  );
}

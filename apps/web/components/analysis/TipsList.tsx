export function TipsList({ tips }: { tips: string[] }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">How to improve your application</h3>
      <ul className="marker:text-primary grid max-w-prose list-disc gap-2 pl-4 text-sm">
        {tips.map((tip) => (
          <li key={tip} className="pl-1 text-pretty">
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}

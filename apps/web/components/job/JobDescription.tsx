const BULLET = /^\s*[-•*–]\s+/;

/** Shows pasted text with its bullet points and headings, without changing any words. */
export function JobDescription({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: { type: 'heading' | 'text' | 'list'; lines: string[] }[] = [];
  lines.forEach((line, index) => {
    const last = blocks.at(-1);
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, '');
      if (last?.type === 'list') last.lines.push(item);
      else blocks.push({ type: 'list', lines: [item] });
    } else if (!line.trim()) {
      blocks.push({ type: 'text', lines: [] });
    } else if (line.trim().length < 60 && BULLET.test(lines[index + 1] ?? '')) {
      blocks.push({ type: 'heading', lines: [line.trim()] });
    } else if (last?.type === 'text') {
      last.lines.push(line);
    } else {
      blocks.push({ type: 'text', lines: [line] });
    }
  });

  return (
    <div className="grid max-w-prose gap-3 text-[0.9375rem] leading-relaxed break-words">
      {blocks
        .filter((block) => block.lines.length > 0)
        .map((block, index) => {
          if (block.type === 'heading') {
            return (
              <h3 key={index} className="mt-3 font-semibold first:mt-0">
                {block.lines[0]}
              </h3>
            );
          }
          if (block.type === 'list') {
            return (
              <ul key={index} className="marker:text-muted-foreground grid list-disc gap-1 pl-5">
                {block.lines.map((line, item) => (
                  <li key={item}>{line}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={index} className="whitespace-pre-wrap">
              {block.lines.join('\n')}
            </p>
          );
        })}
    </div>
  );
}

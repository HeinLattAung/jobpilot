/** Runs a task for each item, a few at a time, and leaves out the ones that fail. */
export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[][] = items.map(() => []);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = [await task(items[index] as T)];
      } catch {
        // Left out.
      }
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results.flat();
}

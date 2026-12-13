const TIMEOUT_MS = 8000;

/** Gets JSON from a job site. Nothing about the user is sent besides the search itself. */
export async function fetchJson(url: URL): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'job-tracker' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${url.host} answered ${response.status}`);
  return response.json();
}

'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  isSearchCountry,
  JOB_SEARCH_LIMITS,
  type FoundJob,
  type SearchCountry,
} from '@jobpilot/shared';
import { ExternalLink, Plus, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useJobs } from '@/hooks/useJobs';
import { useJobSearch } from '@/hooks/useJobSearch';
import { jobSiteLinks } from '@/lib/job-sites';
import { FoundJobItem } from './FoundJobItem';
import { SearchForm } from './SearchForm';

/** The search is in the address, so "back" returns to the same results. */
export function FindJobsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const query = (params.get('q') ?? '').trim().slice(0, JOB_SEARCH_LIMITS.queryMax);
  const code = params.get('country');
  const country = isSearchCountry(code) ? code : null;

  const search = (q: string, where: SearchCountry | null) =>
    router.push(`/find-jobs?${new URLSearchParams({ q, ...(where && { country: where }) })}`);

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        title="Find jobs"
        description="Search remote job sites and the career pages of companies like Accor Hotels, Agoda and Grab at once."
      >
        <Button variant="outline" asChild>
          <Link href="/jobs/new">
            <Plus aria-hidden /> Add job
          </Link>
        </Button>
      </PageHeader>
      <SearchForm
        // Another search in the address, for example after "back", fills the form again.
        key={`${query} ${country}`}
        query={query}
        country={country}
        onSearch={search}
      />
      {query.length >= JOB_SEARCH_LIMITS.queryMin ? (
        <>
          <OtherSites query={query} country={country} />
          <Results query={query} country={country} />
        </>
      ) : (
        <Suggestions onPick={(title) => search(title, country)} />
      )}
    </div>
  );
}

/** Titles from the board, as a first search. */
function Suggestions({ onPick }: { onPick: (title: string) => void }) {
  const { data: jobs = [] } = useJobs();
  const titles = [...new Set(jobs.map(({ title }) => title))].slice(0, 5);
  if (titles.length === 0) return null;
  return (
    <section aria-labelledby="suggestions" className="grid gap-3">
      <h2 id="suggestions" className="text-muted-foreground">
        Search for titles from your board
      </h2>
      <div className="flex flex-wrap gap-2">
        {titles.map((title) => (
          <Button
            key={title}
            variant="outline"
            className="h-auto min-h-10 max-w-full whitespace-normal"
            onClick={() => onPick(title.slice(0, JOB_SEARCH_LIMITS.queryMax))}
          >
            {title}
          </Button>
        ))}
      </div>
    </section>
  );
}

function OtherSites({ query, country }: { query: string; country: SearchCountry | null }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <p className="text-muted-foreground">Same search on</p>
      {jobSiteLinks(query, country).map(({ name, url }) => (
        <a
          key={name}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-visible:ring-ring inline-flex min-h-9 items-center gap-1.5 rounded underline underline-offset-4 outline-none focus-visible:ring-2"
        >
          {name}
          <ExternalLink className="size-3.5" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
      <Link
        href="/jobs/new#save-button"
        className="text-muted-foreground hover:text-foreground hidden underline-offset-4 hover:underline md:inline"
      >
        How to save jobs from these sites
      </Link>
    </div>
  );
}

function Results({ query, country }: { query: string; country: SearchCountry | null }) {
  const { data, error, refetch, isFetching } = useJobSearch(query, country);
  if (error && !isFetching) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!data) {
    return <Skeleton className="h-[32rem] rounded-[1.75rem]" aria-busy aria-label="Searching" />;
  }
  const missing = data.unavailable.length > 0 && (
    <p className="text-muted-foreground" role="status">
      {new Intl.ListFormat('en').format(data.unavailable)} did not answer this time.
    </p>
  );
  if (data.jobs.length + data.weakJobs.length === 0) {
    return (
      <div className="grid gap-4">
        {missing}
        <div className="glass">
          <EmptyState
            icon={SearchX}
            text="No job found here. Try fewer words or any country, or open the same search on the sites above."
          />
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <section aria-labelledby="results" className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <h2 id="results" className="text-2xl font-normal tracking-[-0.01em]" aria-live="polite">
          {data.jobs.length === 1 ? '1 job' : `${data.jobs.length} jobs`}
        </h2>
        {missing}
        {data.jobs.length > 0 ? (
          <JobList jobs={data.jobs} />
        ) : (
          <p className="text-muted-foreground max-w-prose">
            No job title or company name has all these words. Open the same search on the sites
            above to find more.
          </p>
        )}
      </section>
      {data.weakJobs.length > 0 && (
        <section aria-labelledby="weak" className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <div>
            <h2 id="weak" className="text-2xl font-normal tracking-[-0.01em]">
              May not fit
            </h2>
            <p className="text-muted-foreground">
              The title and company name of these jobs do not have all your words.
            </p>
          </div>
          <JobList jobs={data.weakJobs} />
        </section>
      )}
    </div>
  );
}

function JobList({ jobs }: { jobs: FoundJob[] }) {
  return (
    <ul className="glass divide-y px-5 md:px-7">
      {jobs.map((job) => (
        <FoundJobItem key={job.id} job={job} />
      ))}
    </ul>
  );
}

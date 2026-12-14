import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import type { IJobSource } from '../../../domain/ports/job-source.port';
import { askAll, type ICompanyPages } from './company-listing';

/** The openings that companies publish on their own career pages, for jobs on site as well. */
export class CompanySitesAdapter implements IJobSource {
  readonly name = 'Company sites';

  constructor(private readonly pages: ICompanyPages[]) {}

  search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    return askAll(this.pages, (pages) => pages.search(query, country));
  }
}

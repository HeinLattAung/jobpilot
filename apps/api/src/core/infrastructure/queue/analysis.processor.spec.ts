import type { Job } from 'bullmq';
import type { FailAnalysisUseCase } from '../../application/analysis/use-cases/fail-analysis.use-case';
import type { ProcessAnalysisUseCase } from '../../application/analysis/use-cases/process-analysis.use-case';
import { AnalysisProcessor } from './analysis.processor';
import type { AnalysisJobData } from './bullmq-analysis-queue.adapter';

describe('AnalysisProcessor', () => {
  const fail = { execute: jest.fn().mockResolvedValue(undefined) };
  const process = { execute: jest.fn().mockResolvedValue(undefined) };
  const processor = new AnalysisProcessor(
    process as unknown as ProcessAnalysisUseCase,
    fail as unknown as FailAnalysisUseCase,
  );
  const job = (changes: Partial<Job>) =>
    ({ data: { analysisId: 'a1' }, opts: { attempts: 3 }, ...changes }) as Job<AnalysisJobData>;

  beforeEach(() => jest.clearAllMocks());

  it.each([
    [0, false],
    [2, true],
  ])('after %i failed attempts, last attempt is %s', async (attemptsMade, isLast) => {
    await processor.process(job({ attemptsMade }));
    expect(process.execute).toHaveBeenCalledWith('a1', isLast);
  });

  it('marks the analysis as failed only when the queue gives up', async () => {
    const error = new Error('job stalled more than allowable limit');
    await processor.onFailed(undefined, error);
    await processor.onFailed(job({}), error);
    expect(fail.execute).not.toHaveBeenCalled();
    await processor.onFailed(job({ finishedOn: 1 }), error);
    expect(fail.execute).toHaveBeenCalledWith('a1');
  });
});

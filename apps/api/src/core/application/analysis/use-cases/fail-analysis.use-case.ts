import { Inject, Injectable } from '@nestjs/common';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';

/** For work the queue gave up on before ProcessAnalysisUseCase could save the failure itself. */
@Injectable()
export class FailAnalysisUseCase {
  constructor(@Inject('IAnalysisRepository') private readonly analyses: IAnalysisRepository) {}

  execute(analysisId: string): Promise<void> {
    return this.analyses.fail(analysisId, 'The analysis failed');
  }
}

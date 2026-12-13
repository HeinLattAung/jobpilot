import { Module } from '@nestjs/common';
import { CreateJobUseCase } from '../../core/application/job/use-cases/create-job.use-case';
import { DeleteJobUseCase } from '../../core/application/job/use-cases/delete-job.use-case';
import { GetJobUseCase } from '../../core/application/job/use-cases/get-job.use-case';
import { ListJobsUseCase } from '../../core/application/job/use-cases/list-jobs.use-case';
import { MoveJobUseCase } from '../../core/application/job/use-cases/move-job.use-case';
import { UpdateJobUseCase } from '../../core/application/job/use-cases/update-job.use-case';
import { PrismaJobRepository } from '../../core/infrastructure/repositories/prisma-job.repository';
import { AnalysisModule } from '../analysis/analysis.module';
import { AuthModule } from '../auth/auth.module';
import { JobsController } from './jobs.controller';

@Module({
  imports: [AnalysisModule, AuthModule],
  controllers: [JobsController],
  providers: [
    { provide: 'IJobRepository', useClass: PrismaJobRepository },
    CreateJobUseCase,
    ListJobsUseCase,
    GetJobUseCase,
    UpdateJobUseCase,
    MoveJobUseCase,
    DeleteJobUseCase,
  ],
  exports: ['IJobRepository'],
})
export class JobsModule {}

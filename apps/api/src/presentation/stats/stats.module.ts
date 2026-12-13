import { Module } from '@nestjs/common';
import { GetStatsUseCase } from '../../core/application/stats/use-cases/get-stats.use-case';
import { PrismaStatsRepository } from '../../core/infrastructure/repositories/prisma-stats.repository';
import { StatsController } from './stats.controller';

@Module({
  controllers: [StatsController],
  providers: [{ provide: 'IStatsRepository', useClass: PrismaStatsRepository }, GetStatsUseCase],
})
export class StatsModule {}

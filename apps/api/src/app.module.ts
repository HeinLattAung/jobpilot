import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { Request } from 'express';
import { validateEnv, type Env } from './common/config/env.validation';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { createValidationPipe } from './common/pipes/validation.pipe';
import { clientIp } from './common/utils/client-ip';
import { PrismaModule } from './core/infrastructure/prisma/prisma.module';
import { AnalysisModule } from './presentation/analysis/analysis.module';
import { AuthModule } from './presentation/auth/auth.module';
import { EmailModule } from './presentation/email/email.module';
import { HealthController } from './presentation/health/health.controller';
import { InterviewModule } from './presentation/interview/interview.module';
import { JobSearchModule } from './presentation/job-search/job-search.module';
import { JobsModule } from './presentation/jobs/jobs.module';
import { ResumeModule } from './presentation/resume/resume.module';
import { ResumeReviewModule } from './presentation/resume-review/resume-review.module';
import { StatsModule } from './presentation/stats/stats.module';
import { TasksModule } from './presentation/tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env'], validate: validateEnv }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
        return {
          throttlers: [{ limit: 100, ttl: 60_000 }],
          errorMessage: 'Too many requests, please try again in a minute',
          getTracker: (request) => clientIp(request as Request, isProduction),
        };
      },
    }),
    PrismaModule,
    AuthModule,
    ResumeModule,
    JobsModule,
    JobSearchModule,
    AnalysisModule,
    EmailModule,
    InterviewModule,
    ResumeReviewModule,
    StatsModule,
    TasksModule,
  ],
  controllers: [HealthController],
  providers: [
    // Guards run in this order: rate limit first, then authentication.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_PIPE, useFactory: createValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}

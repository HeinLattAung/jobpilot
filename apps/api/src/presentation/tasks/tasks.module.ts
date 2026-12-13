import { Module } from '@nestjs/common';
import { GetCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/get-calendar-feed.use-case';
import { ReadCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/read-calendar-feed.use-case';
import { SetCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/set-calendar-feed.use-case';
import { CreateTaskUseCase } from '../../core/application/task/use-cases/create-task.use-case';
import { DeleteTaskUseCase } from '../../core/application/task/use-cases/delete-task.use-case';
import { ListTasksUseCase } from '../../core/application/task/use-cases/list-tasks.use-case';
import { UpdateTaskUseCase } from '../../core/application/task/use-cases/update-task.use-case';
import { PrismaCalendarFeedRepository } from '../../core/infrastructure/repositories/prisma-calendar-feed.repository';
import { PrismaTaskRepository } from '../../core/infrastructure/repositories/prisma-task.repository';
import { AuthModule } from '../auth/auth.module';
import { JobsModule } from '../jobs/jobs.module';
import { CalendarFeedController } from './calendar-feed.controller';
import { TasksController } from './tasks.controller';

@Module({
  imports: [AuthModule, JobsModule],
  controllers: [TasksController, CalendarFeedController],
  providers: [
    { provide: 'ITaskRepository', useClass: PrismaTaskRepository },
    { provide: 'ICalendarFeedRepository', useClass: PrismaCalendarFeedRepository },
    GetCalendarFeedUseCase,
    SetCalendarFeedUseCase,
    ReadCalendarFeedUseCase,
    ListTasksUseCase,
    CreateTaskUseCase,
    UpdateTaskUseCase,
    DeleteTaskUseCase,
  ],
})
export class TasksModule {}

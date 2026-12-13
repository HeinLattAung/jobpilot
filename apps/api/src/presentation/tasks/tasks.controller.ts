import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { TaskView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CreateTaskDto, UpdateTaskDto } from '../../core/application/task/dtos/task.dto';
import { CreateTaskUseCase } from '../../core/application/task/use-cases/create-task.use-case';
import { DeleteTaskUseCase } from '../../core/application/task/use-cases/delete-task.use-case';
import { ListTasksUseCase } from '../../core/application/task/use-cases/list-tasks.use-case';
import { UpdateTaskUseCase } from '../../core/application/task/use-cases/update-task.use-case';

@ApiTags('tasks')
@ApiBearerAuth()
@Controller()
export class TasksController {
  constructor(
    private readonly listTasks: ListTasksUseCase,
    private readonly createTask: CreateTaskUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase,
  ) {}

  @Get('tasks')
  @ApiOperation({ summary: 'List the to-dos and interviews of all jobs, by date' })
  list(@AuthUser() user: CurrentUser): Promise<TaskView[]> {
    return this.listTasks.execute(user.id);
  }

  @Post('jobs/:jobId/tasks')
  @ResponseMessage('Added')
  @ApiOperation({ summary: 'Add a to-do or an interview to a job' })
  create(
    @AuthUser() user: CurrentUser,
    @Param('jobId') jobId: string,
    @Body() dto: CreateTaskDto,
  ): Promise<TaskView> {
    return this.createTask.execute(user.id, jobId, dto);
  }

  @Patch('tasks/:id')
  @ResponseMessage('Saved')
  @ApiOperation({ summary: 'Check off, rename or move a to-do or an interview' })
  update(
    @AuthUser() user: CurrentUser,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskView> {
    return this.updateTask.execute(user.id, id, dto);
  }

  @Delete('tasks/:id')
  @ResponseMessage('Deleted')
  @ApiOperation({ summary: 'Delete a to-do or an interview' })
  async remove(@AuthUser() user: CurrentUser, @Param('id') id: string): Promise<null> {
    await this.deleteTask.execute(user.id, id);
    return null;
  }
}

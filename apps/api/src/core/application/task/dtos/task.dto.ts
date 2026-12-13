import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  TASK_LIMITS,
  TaskKind,
  type CreateTaskInput,
  type UpdateTaskInput,
} from '@jobpilot/shared';
import {
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { CleanText } from '../../../../common/utils/clean-text';

/** "2026-12-20T03:00:00.000Z": always UTC, so the server never guesses a time zone. */
const UTC_MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z$/;

export class CreateTaskDto implements CreateTaskInput {
  @ApiProperty({ enum: TaskKind })
  @IsEnum(TaskKind)
  kind!: TaskKind;

  @ApiProperty({ example: 'Send my portfolio' })
  @CleanText()
  @IsString()
  @IsNotEmpty()
  @MaxLength(TASK_LIMITS.title)
  title!: string;

  @ApiProperty({ type: String, nullable: true, example: '2026-12-20T03:00:00.000Z' })
  @ValidateIf((dto: CreateTaskDto) => dto.dueAt !== null)
  @Matches(UTC_MOMENT)
  @IsISO8601({ strict: true })
  dueAt!: string | null;
}

export class UpdateTaskDto implements UpdateTaskInput {
  @ApiPropertyOptional()
  @CleanText()
  @ValidateIf((dto: UpdateTaskDto) => dto.title !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(TASK_LIMITS.title)
  title?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @ValidateIf((dto: UpdateTaskDto) => dto.dueAt !== undefined && dto.dueAt !== null)
  @Matches(UTC_MOMENT)
  @IsISO8601({ strict: true })
  dueAt?: string | null;

  @ApiPropertyOptional()
  @ValidateIf((dto: UpdateTaskDto) => dto.done !== undefined)
  @IsBoolean()
  done?: boolean;
}

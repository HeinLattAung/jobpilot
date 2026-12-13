import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import {
  JOB_LIMITS,
  JobStatus,
  type CreateJobInput,
  type ListJobsQuery,
  type MoveJobInput,
  type UpdateJobInput,
} from '@jobpilot/shared';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CleanOptionalText, CleanText } from '../../../../common/utils/clean-text';

export class CreateJobDto implements CreateJobInput {
  @ApiProperty({ example: 'Acme Co.' })
  @CleanText()
  @IsString()
  @IsNotEmpty()
  @MaxLength(JOB_LIMITS.name)
  company!: string;

  @ApiProperty({ example: 'Full Stack Developer' })
  @CleanText()
  @IsString()
  @IsNotEmpty()
  @MaxLength(JOB_LIMITS.name)
  title!: string;

  @ApiProperty({ minLength: JOB_LIMITS.descriptionMin, maxLength: JOB_LIMITS.descriptionMax })
  @CleanText()
  @IsString()
  @MinLength(JOB_LIMITS.descriptionMin)
  @MaxLength(JOB_LIMITS.descriptionMax)
  description!: string;

  // Only web links: the URL is shown as a clickable link, so "javascript:" must not get through.
  @ApiPropertyOptional({ type: String, nullable: true, example: 'https://example.com/jobs/1' })
  @CleanOptionalText()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(JOB_LIMITS.url)
  url?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'Bangkok' })
  @CleanOptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(JOB_LIMITS.detail)
  location?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '45,000 THB' })
  @CleanOptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(JOB_LIMITS.detail)
  salary?: string | null;

  @ApiPropertyOptional({ enum: JobStatus, default: JobStatus.SAVED })
  @IsOptional()
  @IsEnum(JobStatus)
  status?: JobStatus;
}

/** `skipNullProperties: false` keeps `company: null` invalid; only the optional fields can be cleared. */
export class UpdateJobDto
  extends PartialType(OmitType(CreateJobDto, ['status'] as const), { skipNullProperties: false })
  implements UpdateJobInput
{
  @ApiPropertyOptional({ type: String, nullable: true })
  @CleanOptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(JOB_LIMITS.notes)
  notes?: string | null;
}

export class MoveJobDto implements MoveJobInput {
  @ApiProperty({ enum: JobStatus })
  @IsEnum(JobStatus)
  status!: JobStatus;

  @ApiPropertyOptional({ description: 'The card directly below the new place' })
  @IsOptional()
  @IsString()
  beforeId?: string;

  @ApiPropertyOptional({ description: 'The card directly above the new place' })
  @IsOptional()
  @IsString()
  afterId?: string;
}

export class ListJobsDto implements ListJobsQuery {
  @ApiPropertyOptional({ description: 'Searches company and title' })
  @CleanText()
  @IsOptional()
  @IsString()
  @MaxLength(JOB_LIMITS.search)
  q?: string;

  @ApiPropertyOptional({ enum: JobStatus })
  @IsOptional()
  @IsEnum(JobStatus)
  status?: JobStatus;
}

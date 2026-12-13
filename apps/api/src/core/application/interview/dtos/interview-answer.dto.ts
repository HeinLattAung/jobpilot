import { ApiProperty } from '@nestjs/swagger';
import { ANSWER_LIMITS, type InterviewAnswerInput } from '@jobpilot/shared';
import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class InterviewAnswerDto implements InterviewAnswerInput {
  @ApiProperty({ minLength: ANSWER_LIMITS.min, maxLength: ANSWER_LIMITS.max })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(ANSWER_LIMITS.min, ANSWER_LIMITS.max)
  answer!: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { RESUME_MAX_CHARS, RESUME_MIN_CHARS, type ResumeTextInput } from '@jobpilot/shared';
import { IsString, MaxLength } from 'class-validator';

export class PasteResumeDto implements ResumeTextInput {
  // The minimum is checked by the use case, which reports RESUME_TOO_SHORT.
  @ApiProperty({ minLength: RESUME_MIN_CHARS, maxLength: RESUME_MAX_CHARS })
  @IsString()
  @MaxLength(RESUME_MAX_CHARS)
  text!: string;
}

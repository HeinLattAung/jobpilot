import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EMAIL_LIMITS, EmailKind, Tone, type EmailInput } from '@jobpilot/shared';
import { Transform } from 'class-transformer';
import { IsEnum, IsString, Length, MaxLength, ValidateIf } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class EmailDto implements EmailInput {
  @ApiProperty({ enum: EmailKind })
  @IsEnum(EmailKind)
  kind!: EmailKind;

  @ApiProperty({ enum: Tone })
  @IsEnum(Tone)
  tone!: Tone;

  @ApiProperty({ maxLength: EMAIL_LIMITS.notes, description: 'What to say; may be empty' })
  @Transform(trim)
  @IsString()
  @MaxLength(EMAIL_LIMITS.notes)
  notes!: string;

  @ApiPropertyOptional({ description: 'The email to answer, required for REPLY' })
  @ValidateIf(({ kind }: EmailDto) => kind === EmailKind.REPLY)
  @Transform(trim)
  @IsString()
  @Length(EMAIL_LIMITS.receivedMin, EMAIL_LIMITS.received)
  received?: string;
}

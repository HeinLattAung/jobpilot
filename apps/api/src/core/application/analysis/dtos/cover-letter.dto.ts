import { ApiProperty } from '@nestjs/swagger';
import { Length, Tone, type CoverLetterOptions } from '@jobpilot/shared';
import { IsEnum } from 'class-validator';

export class CoverLetterDto implements CoverLetterOptions {
  @ApiProperty({ enum: Tone })
  @IsEnum(Tone)
  tone!: Tone;

  @ApiProperty({ enum: Length })
  @IsEnum(Length)
  length!: Length;
}

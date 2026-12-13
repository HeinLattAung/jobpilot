import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JOB_SEARCH_LIMITS, SEARCH_COUNTRIES, type SearchCountry } from '@jobpilot/shared';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CleanText } from '../../../../common/utils/clean-text';

const COUNTRY_CODES = Object.keys(SEARCH_COUNTRIES);

export class SearchJobsDto {
  @ApiProperty({ example: 'react developer' })
  @CleanText()
  @IsString()
  @MinLength(JOB_SEARCH_LIMITS.queryMin)
  @MaxLength(JOB_SEARCH_LIMITS.queryMax)
  q!: string;

  @ApiPropertyOptional({ enum: COUNTRY_CODES })
  @IsOptional()
  @IsIn(COUNTRY_CODES)
  country?: SearchCountry;
}

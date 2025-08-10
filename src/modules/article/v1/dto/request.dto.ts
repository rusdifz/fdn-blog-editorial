import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNumber, IsString } from 'class-validator';

import { PaginationDTO } from 'src/common/dto/pagination.dto';

export class QueryArticleDetailDTO extends PaginationDTO {}

export class ReqQueryArticleListDTO extends PaginationDTO {
  @ApiPropertyOptional({ example: 'made-in-indonesia' })
  @IsString()
  @Transform(({ value }) => value.trim().replace(/-/g, '_'))
  cat_slug?: string;

  @ApiPropertyOptional()
  @IsString()
  date_from?: string;

  @ApiPropertyOptional()
  @IsString()
  date_until?: string;

  @ApiPropertyOptional({ example: 'biore' })
  @IsString()
  @Transform(({ value }) => value.trim().toLowerCase())
  search?: string;

  @IsBoolean()
  no_sponsored?: boolean = false;

  @IsNumber()
  device: number = 1;
}

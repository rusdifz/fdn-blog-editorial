import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsNumber } from 'class-validator';

import { paginationDefault } from '../const/pagination.const';

export class PaginationDTO {
  @ApiPropertyOptional()
  @IsOptional()
  sort?: string = paginationDefault.sort;

  @ApiPropertyOptional()
  @IsOptional()
  order?: string = paginationDefault.order;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  limit?: number = 10;
}

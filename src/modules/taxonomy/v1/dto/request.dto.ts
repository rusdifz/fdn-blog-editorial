import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { PaginationDTO } from 'src/common/dto/pagination.dto';
import { TaxonomyTypeEnum } from 'src/modules/taxonomy/enums/taxonomy.enum';

export class ReqGetBlogOptions {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  keyword: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(TaxonomyTypeEnum, { message: 'Value type must be in list enum' })
  type: TaxonomyTypeEnum;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  limit?: number = 5;
}

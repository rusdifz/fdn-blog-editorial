import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

import { PaginationDTO } from 'src/common/dto/pagination.dto';

export class QueryArticleDetailDTO extends PaginationDTO {}

export class ReqGetQueryArticleListDTO extends PaginationDTO {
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

export class ReqGetQueryArticlePopularDTO extends PaginationDTO {}

export class ReqGetQueryArticleListByTagDTO extends PaginationDTO {}

export class ReqGetQueryArticleListByTagsDTO extends PaginationDTO {
  @ApiProperty({ example: 'fashion' })
  @IsNotEmpty({ message: 'slugs is empty' })
  @Transform(({ value }) => value.trim().replace(/-/g, '_').split(','))
  slugs: string[];
}

export class ReqGetQueryArticleListByCategoryDTO extends PaginationDTO {
  @ApiPropertyOptional({ example: 'fashion' })
  @IsOptional()
  tag?: string;
}

export class ReqGetQueryArticleCategoriesDTO extends PaginationDTO {
  @ApiProperty({ example: 'made-in-indonesia' })
  @IsNotEmpty({ message: 'slugs is empty' })
  @Transform(({ value }) => value.trim().replace(/-/g, '_').split(','))
  slugs: string[];
}

export class ReqGetQueryArticleReviewPageDTO extends PaginationDTO {
  @ApiPropertyOptional({ example: 'made-in-indonesia' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value.trim().replace(/-/g, '_'))
  cat_slug?: string;

  @ApiPropertyOptional({ example: 'biore' })
  @IsString()
  @Transform(({ value }) => value.trim().toLowerCase())
  search?: string;
}

export class ReqGetQueryArticleListByAuthorDTO extends PaginationDTO {}

export class ReqGetQueryArticleListByDateDTO extends PaginationDTO {
  @ApiProperty()
  @IsNotEmpty({ message: 'year is empty' })
  @IsString()
  year: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => o.date)
  @IsNotEmpty({ message: 'month is empty' })
  @IsString()
  month: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  date: string;
}

export class ReqGetArticleByTagBrandSlug extends PaginationDTO {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brands_slug: string;
}

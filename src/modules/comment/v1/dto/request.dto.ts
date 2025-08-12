import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { PaginationDTO } from 'src/common/dto/pagination.dto';

export class ReqGetQueryCommentArticleListDTO extends PaginationDTO {
  @ApiPropertyOptional()
  @IsOptional()
  sort: string = 'comment_ID';

  @ApiPropertyOptional()
  @IsOptional()
  order: string = 'desc';

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value.trim()))
  id: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => Number(value.trim()))
  article_id: number;
}

export class ReqBodyCreateCommentArticleDTO {
  @IsNotEmpty()
  @IsNumber()
  article_id: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(1024, {
    message: 'maximum 1024 characters',
  })
  content: string;
}

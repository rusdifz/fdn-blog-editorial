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

  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(1024, {
    message: 'maximum 1024 characters',
  })
  content: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDTO } from 'src/common/dto/pagination.dto';

export class QueryListSyncData extends PaginationDTO {
  @IsOptional()
  @IsString()
  post_status?: string;

  @IsOptional()
  @IsString()
  post_date?: string;

  @IsOptional()
  year?: number;

  @IsOptional()
  month?: number;
}

export class ReqBodyWebhookWordpress {
  @ApiProperty()
  post: {
    ID: number;
    post_parent: number;
    post_name: string;
    post_date: string;
    post_status: string;
  };

  @ApiProperty()
  @IsNumber()
  post_id: number;
}

import { IsOptional, IsString } from "class-validator"
import { PaginationDTO } from "src/common/dto/pagination.dto"

export class QueryListSyncData extends PaginationDTO {
    @IsOptional()
    @IsString()
    post_status: string

    @IsOptional()
    @IsString()
    post_date: string
}
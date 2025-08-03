import { Transform } from "class-transformer"
import {  
    IsNumber,  
    IsNotEmpty
} from "class-validator"

export class ArrangeCategoryDTO {
    
    @IsNotEmpty()
    @IsNumber()
    @Transform(({value}) => parseInt(value))
    limit: number = 10

    @IsNotEmpty()
    @IsNumber()
    @Transform(({value}) => parseInt(value))
    page: number = 1

    @IsNotEmpty()
    // @IsNumber()
    // @Transform(({value}) => parseInt(value))
    category_id: number[]

}
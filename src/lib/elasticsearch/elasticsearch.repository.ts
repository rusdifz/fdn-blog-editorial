import { HttpException } from "@nestjs/common";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { ESBody } from "./elasticsearch.interface";
import { mapDataList, mapDataOne } from "./elasticsearch.helper";

export class BaseElasticSearchRepository {
    constructor(
        private readonly elasticsearch: ElasticsearchService
    ){}

    async paginate(from: number, size: number) {
        return {
            from: from,
            size: size
        }
    }

    async sort(sort: string, order: string) {
        return {
            sort: [{
                [sort]: {
                    order: order
                }
            }]
        }
    }

    //function for search bulk data ES
    async finds<T>(index: string, body: ESBody, type:string = 'doc'): Promise<{ data: T[], count: number}>{
        try {  
            const search = await this.elasticsearch.search({ index, body, type})             
            return await mapDataList(search)

        } catch (error) {  
            console.log('err ES',error);
            throw new HttpException(error.meta.message, error.meta.statusCode);
        }
    }

    //function for search single data ES
    async findOne<T>(index: string, id: string, type:string = 'doc'): Promise<T>{
        try {

            const search = await this.elasticsearch.get({index, id, type})
            
            return await mapDataOne(search)
        
        } catch (error) {
            if(error.meta.statusCode == 404){
                return null
            }
            throw new HttpException(error.meta.body.found, error.meta.statusCode);
        }
    }

    //function for create or update data ES
    async upsert(index: string, id: string, type: string, body: { [key: string]: any }): Promise<any>{
        
        const inputData = await this.elasticsearch.index({
            index, 
            type, 
            id: id, 
            body
        })
        
        await this.elasticsearch.indices.refresh({ index })

        return inputData
    }

    //function for delete data ES
    async delete(index: string, id: string, type: string){
        const deleteId = await this.elasticsearch.delete({ index, id: id, type })
        return deleteId
    }

    async deleteByQuery(index: string, body: ESBody, type:string = 'doc'){
        return await this.elasticsearch.deleteByQuery({ index, body, type})
    }

}
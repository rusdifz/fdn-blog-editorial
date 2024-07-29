//implement from libs api
import { 
    CallHandler, 
    ExecutionContext, 
    Injectable, 
    NestInterceptor
} from "@nestjs/common";
import { map, Observable } from "rxjs";
// import { isRabbitContext } from "@golevelup/nestjs-rabbitmq";

import { httpStatusOK } from "../../common/helpers/http";
import { paginationDefault } from "../../common/const/pagination.const";

@Injectable()
export class ResponseSuccessInterceptor implements NestInterceptor {
    async intercept(
        context: ExecutionContext, 
        next: CallHandler<any>
    ): Promise<Observable<any>> {
        const ctx = context.switchToHttp();
        const query = ctx.getRequest().query
        
        return next.handle().pipe(
            map(async response => {
                const resp = await response
                
                // // rabbitmq exception, because of different payload
                // if(isRabbitContext(context)) {
                //     return next.handle()
                // }
                
                // if no data, return null on response data
                if(!resp) {       
                    context.switchToHttp().getResponse().status(404)             
                    return httpStatusOK(404, resp)
                }
                
                context.switchToHttp().getResponse().status(200)

                // default response, data is directly on resp
                let httpSuccess = httpStatusOK(200, resp)
               
                // list response, resp has data & paginataion, so the data is on resp.data
                if(Array.isArray(resp.data)) {
                    
                    // assign query page with default or requested value
                    let page = paginationDefault.page
                        
                    if(query.page) {
                        page = parseInt(query.page)
                    }

                    // assign query limit with default or requested value
                    let limit = paginationDefault.limit
                    
                    if(query.limit) {
                        limit = parseInt(query.limit)
                    }

                    // build pagination response
                    let pagination = {
                        page: page,
                        total: response.count,
                        total_page: Math.ceil(response.count/limit)
                    }

                    //overwrite httpSuccess variable
                    httpSuccess = httpStatusOK(200, resp.data)

                    // assign pagination property to response object
                    Object.assign(httpSuccess, { pagination })
                    
                }
                
                return httpSuccess
                
            })
        )
    }
}
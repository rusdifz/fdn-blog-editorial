import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { google } from "googleapis"
const q = require("q");

import { dayjs } from "../../common/helper/date.helper";

@Injectable()
export class BaseGoogleAnalyticRepository {
    constructor(){}

    async findPopularsFromGoogleAnalytics(id_ga: string, filters: string){
        
        try {
            
            const def = q.defer();

            const gAnalytics = google.analytics("v3");
           
            const key = __dirname.replace("dist/lib/google-analytic", "key.pem")
            
            const authClient = new google.auth.JWT(
                process.env.AUTH_EMAIL_GOOGLE,
                key,
                null,
                ["https://www.googleapis.com/auth/analytics.readonly"]
            )

            authClient.authorize((err, tokens)=>{
                
                if(err){ 
                    console.log("err is: " + err); 
                }
                
                const params = {
                    ids: id_ga,
                    auth: authClient,
                    metrics: "ga:pageviews",
                    sort: "-ga:pageviews",
                    dimensions: "ga:pagePath",
                    filters: filters,
                    "start-date": dayjs().subtract(7,'d').format('YYYY-MM-DD'),
                    "end-date": dayjs().format('YYYY-MM-DD'),
                    "max-results": 20
                }
                
                gAnalytics.data.ga.get(params, (err,data)=>{
                    console.log('data pop', data.data.rows);
                    
                    if(err){
                        def.reject(err)
                    }else{ 
                        def.resolve(data.data.rows);
                    }

                })

            })

            return def.promise;
            
        } catch (error) {
            console.log('Error google analytics ', error);
            throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }

    }

}

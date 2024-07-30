const { BetaAnalyticsDataClient } = require('@google-analytics/data');
import { readFileSync } from "fs";
import { dayjs } from "./date";
import * as credentialAnalytic from "../../../credential-analytic.json"

export async function googleAnalyticPopularArticle() {
  
  // const keyFilePath = __dirname.replace("dist/common/helpers", "credential-analytic.json")
  
  // const keyFile = JSON.parse(readFileSync(keyFilePath, 'utf8'));
  
  const analyticsDataClient = new BetaAnalyticsDataClient({ credentials: credentialAnalytic});
   
  const [response] = await analyticsDataClient.runReport({
    property: process.env.GA_PROPERTY_ID,
    dateRanges: [
      {
        startDate: dayjs().subtract(7,'d').format('YYYY-MM-DD'),
        endDate: dayjs().format('YYYY-MM-DD')
      },
    ],
    dimensions: [
      {
        name: 'pagePath'
      }
    ],
    metrics: [
      {
        name: 'screenPageViews',
      },
    ],
    dimensionFilter: {
      filter: {
        fieldName: 'hostName',
        stringFilter: {
          matchType: 'EXACT',
          value: process.env.GA_FILTER_HOSTNAME,
        },
      },
    },
    orderBys: [
      {
        metric: {
          metricName: 'screenPageViews'
        },
        desc: true

      },
    ],
    limit: 10,
    
  });

  let slugs:any[] = []

  if(response.rows.length > 0){

    for (const row of response.rows) {

      let slug = row.dimensionValues[0].value.split('/')

      if(slug[slug.length - 1]){
        slugs.push(slug[slug.length - 1]) 
      }
             
    }
    
  }

  return slugs
      
}
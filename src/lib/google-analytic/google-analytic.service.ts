import { Injectable } from '@nestjs/common';
const { BetaAnalyticsDataClient } = require('@google-analytics/data');
import { readFileSync } from 'fs';

import { dayjs } from 'src/common/helpers/date';
import * as credentialAnalytic from 'credential-analytic.json';

@Injectable()
export class GoogleAnalyticService {
  // private keyFilePath = __dirname.replace(
  //   'dist/lib/google-analytic',
  //   'credential-analytic.json',
  // );
  // private credentials = JSON.parse(readFileSync(this.keyFilePath, 'utf8'));
  private analyticsDataClient = new BetaAnalyticsDataClient({
    credentials: credentialAnalytic,
  });

  constructor() {}

  async getPopularArticle() {
    const [response] = await this.analyticsDataClient.runReport({
      property: process.env.GA_PROPERTY_ID,
      dateRanges: [
        {
          startDate: dayjs().subtract(7, 'd').format('YYYY-MM-DD'),
          endDate: dayjs().format('YYYY-MM-DD'),
        },
      ],
      dimensions: [
        {
          name: 'pagePath',
        },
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
            metricName: 'screenPageViews',
          },
          desc: true,
        },
      ],
      limit: 10,
    });

    let slugs: any[] = [];

    if (response.rows.length > 0) {
      for (const row of response.rows) {
        let slug = row.dimensionValues[0].value.split('/');

        if (slug[slug.length - 1]) {
          slugs.push(slug[slug.length - 1]);
        }
      }
    }

    return slugs;
  }
}

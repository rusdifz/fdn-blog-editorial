import { ApiResponse } from '@elastic/elasticsearch';

export async function mapDataList<T>(
  data: ApiResponse<any, any>,
): Promise<{ data: T[]; count: number }> {
  const respData =
    data.body.hits.total > 0
      ? data.body.hits.hits.map((d: any) => {
          return d._source;
        })
      : [];
  const respCount = data.body.hits.total;

  return {
    data: respData,
    count: respCount,
  };
}

export async function mapDataOne(data: any): Promise<any> {
  return data.body._source;
}

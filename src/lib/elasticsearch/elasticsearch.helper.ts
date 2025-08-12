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

export async function mapDataOne<T>(data: any): Promise<T> {
  return data.body._source;
}

export async function validateKeyword(q, wildcard) {
  let keyword = q
    .replace(/([\u0300-\u036f]|[^0-9a-zA-Z])/g, ' ')
    .replace(/-{2,}/g, ' ');
  if (keyword[keyword.length - 1] == '-') {
    keyword = keyword.substring(0, keyword.length - 1);
  }
  if (keyword[0] == '-') {
    keyword = keyword.substring(1, keyword.length);
  }

  if (wildcard) {
    keyword = keyword.split(' ').join('* *');
    return '*' + keyword.toLowerCase() + '*';
  }

  return keyword + '~';
}

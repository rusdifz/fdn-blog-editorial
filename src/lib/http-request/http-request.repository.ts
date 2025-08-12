import axios, {
  AxiosBasicCredentials,
  AxiosInstance,
  AxiosRequestConfig,
} from 'axios';
import axiosRetry from 'axios-retry';
import { stringify } from 'qs';

enum httpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
}

export interface requestProps {
  endpoint?: string;
  config?: {
    headers?: any;
    auth?: AxiosBasicCredentials;
  };
  query?: { [key: string]: any };
  data?: any;
}

export class HttpRequestRepository {
  private axios: AxiosInstance;

  constructor() {
    this.axios = axios.create();
    this.axiosRetryInit(this.axios);
  }

  private axiosRetryInit(axios: AxiosInstance) {
    return axiosRetry(axios, {
      retries: 3,
      retryCondition: (error) =>
        axiosRetry.isNetworkOrIdempotentRequestError(error) ||
        error.code === 'ECONNABORTED' ||
        error.code === 'ENOTFOUND',
      retryDelay: () => 1000,
    });
  }

  private async send(method: httpMethod, reqProps: requestProps) {
    const header = reqProps?.config?.headers || {};
    const options: AxiosRequestConfig = {
      timeout: 90 * 1000, // timeout in ms
      url: reqProps?.endpoint || '/',
      method,
      headers: {
        'Content-type': 'application/json',
        device: 3,
        version: 1.5,
        key: 'client03-TSbs94s3q5H9PP2yNPBr',
        ...header,
      },
      params: reqProps?.query,
      data: reqProps?.data,
      paramsSerializer: (params) => stringify(params),
      auth: reqProps?.config?.auth,
    };
    const result = await this.axios.request(options);
    return result.data;
  }

  async GET<Response>(requestProps?: requestProps): Promise<Response> {
    return await this.send(httpMethod.GET, requestProps);
  }

  async POST<Response>(requestProps?: requestProps): Promise<Response> {
    return await this.send(httpMethod.POST, requestProps);
  }

  async PUT<Response>(requestProps?: requestProps): Promise<Response> {
    return await this.send(httpMethod.PUT, requestProps);
  }

  async PATCH<Response>(requestProps?: requestProps): Promise<Response> {
    return await this.send(httpMethod.PATCH, requestProps);
  }

  DELETE<Response>(requestProps?: requestProps): Promise<Response> {
    return this.send(httpMethod.DELETE, requestProps);
  }
}

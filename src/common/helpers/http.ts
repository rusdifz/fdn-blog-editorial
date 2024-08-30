import { HttpException } from '@nestjs/common'
import axios, { AxiosRequestConfig } from 'axios'
import { HttpMethod } from '../enums/http.enum'

const headersGlobal = {
    'Content-type': 'application/json',
    device: 3,
    version: 1.5,
    key: 'client03-TSbs94s3q5H9PP2yNPBr',
}

export async function httpGet(host: string, path: string, query: object = null, headers: object = null, timeout: number = 25000): Promise<any>{
   
    const configAxios: AxiosRequestConfig = {
        baseURL: host,
        url: path, // this is endpoint not base url,
        method: HttpMethod.GET,
        headers: headers ? headersGlobal : { ...headersGlobal, ...headers } ,
        params: query ? query : undefined,
        timeout: timeout,
        validateStatus(status) {
            return status >= 200 && status < 500 // default response
        }
    }

    return await httpRequestSend(configAxios)
// 
}

export async function httpPost(host: string, path: string, body: object, authorization: string = null,  csrf_token: string = null, timeout: number = 25000){

    const configAxios: AxiosRequestConfig = {
        baseURL: host,
        url: path, // this is endpoint not base url,
        method: HttpMethod.POST,
        headers: headersGlobal,
        data: body? body : undefined,
        timeout: timeout,
        validateStatus(status) {
            return status >= 200 && status < 500 // default response
        }
    }

    configAxios['headers']['Authorization'] = authorization
    configAxios['headers']['csrf-token'] = csrf_token

    return await httpRequestSend(configAxios)

}

// export async function httpPut(){

// }

// export async function httpDelete(){

// }

async function httpRequestSend(configHttp: AxiosRequestConfig) {
    try {
        const requestData = await axios.request(configHttp)
        return requestData.data
    } catch (error) {      
        if(error.code == 'ECONNABORTED'){
            return ''
        }  
        throw new HttpException(error, error.response ? error.response.status : 500)
    }
}

export function httpStatusOK(code: number, data: any) {
    return {
        meta: {
            code: code ? code : 200,
            msg: 'success'
        },
        data: data
    }
}

export function httpStatusError(code: number, msg: string, err: any) {
    return {
        meta: {
            code: code,
            msg: msg
        },
        data: null,
        error: err.errorMessage,
        error_data: err.errorData
    }
}
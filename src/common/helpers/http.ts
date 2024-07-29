import { HttpException } from '@nestjs/common'
import axios, { AxiosRequestConfig } from 'axios'
import { HttpMethod } from '../enums/http.enum'

const optionsAxios: AxiosRequestConfig = {
    headers: {
        'Content-type': 'application/json',
        device: 3,
        version: 1.5,
        key: 'client03-TSbs94s3q5H9PP2yNPBr',
    },
    validateStatus(status) {
        return status >= 200 && status < 500 // default response
    }
}

export async function httpGet(host: string, path: string, query: object, headers: object = null, timeout: number = 25000): Promise<any>{
   
    Object.assign(optionsAxios, { 
        baseURL: host,
        url: path, // this is endpoint not base url
        method: HttpMethod.GET,
        params: query,
        timeout: timeout
    })

    if(headers){
        Object.assign(optionsAxios.headers, headers)
    }

    return await httpRequestSend()

}

export async function httpPost(host: string, path: string, body: object, authorization: string = null,  csrf_token: string = null, timeout: number = 25000){

    Object.assign(optionsAxios, { 
        baseURL: host,
        url: path, // this is endpoint not base url
        method: HttpMethod.POST,
        data: body,
        timeout: timeout
    })

    optionsAxios['headers']['Authorization'] = authorization
    optionsAxios['headers']['csrf-token'] = csrf_token

    return await httpRequestSend()

}

// export async function httpPut(){

// }

// export async function httpDelete(){

// }

async function httpRequestSend() {
    try {
        const requestData = await axios.request(optionsAxios)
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
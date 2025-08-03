import { Injectable } from '@nestjs/common';
import { HttpRequestRepository } from '../http-request.repository';
import {
    ResponseDecodeTokenNew,
    ResponseDecodeTokenOld,
} from './http-request.interface';

@Injectable()
export class AuthGuardHttpService {
    private readonly authUrl = process.env.AUTH_SERVICE;
    constructor(private httpRequestRepository: HttpRequestRepository) {}

    async verifyUserJWTNew(
        token: string,
        headers: { key: any; version: any; device: any },
    ): Promise<ResponseDecodeTokenNew> {
        return await this.httpRequestRepository.POST<ResponseDecodeTokenNew>({
            endpoint: this.authUrl,
            config: { headers: headers },
            data: { type: 'decode', token: token },
        });
    }

    async verifyUserJWTOld(
        token: string,
        headers: { key: any; version: any; device: any },
    ): Promise<ResponseDecodeTokenOld> {
        return await this.httpRequestRepository.POST<ResponseDecodeTokenOld>({
            endpoint: this.authUrl,
            config: { headers: headers },
            data: { type: 'decode', token: token },
        });
    }
}

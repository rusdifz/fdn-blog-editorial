import { Injectable } from '@nestjs/common';
import { HttpRequestRepository } from '../http-request.repository';

@Injectable()
export class CSRFHttpService {
    private readonly csrfUrl = process.env.CSRF_SERVICE;
    constructor(private httpRequestRepository: HttpRequestRepository) {}

    async verifyCSRF(
        data: { module: string },
        headers: {
            key: any;
            version: any;
            device: any;
            Authorization: string;
            'csrf-token': any;
        },
    ): Promise<any> {
        return await this.httpRequestRepository.POST<any>({
            endpoint: this.csrfUrl,
            config: { headers: headers },
            data: data,
        });
    }
}

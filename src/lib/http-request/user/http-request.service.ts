import { Injectable } from '@nestjs/common';

import { HttpRequestRepository } from '../http-request.repository';
import { ResHttpCommonFDN } from '../http-request.interface';

@Injectable()
export class UserHttpService {
  private readonly fdnApiProfile = process.env.FDN_API_PROFILE;

  constructor(private httpRequestRepository: HttpRequestRepository) {}

  async getProfile(username: string): Promise<ResHttpCommonFDN<any>> {
    return await this.httpRequestRepository.GET<ResHttpCommonFDN<any>>({
      endpoint: `${this.fdnApiProfile}/${username}`,
    });
  }
}

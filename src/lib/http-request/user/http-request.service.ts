import { Injectable } from '@nestjs/common';

import { HttpRequestRepository } from '../http-request.repository';

@Injectable()
export class UserHttpService {
  private readonly fdnApiProfile = process.env.FDN2_V2_URL + '/user/profile';
  constructor(private httpRequestRepository: HttpRequestRepository) {}

  async getProfile(username: string): Promise<any> {
    return await this.httpRequestRepository.GET({
      endpoint: `${this.fdnApiProfile}/${username}`,
    });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { createHash } from 'crypto';

import { UserHttpService } from 'src/lib/http-request/user/http-request.service';

import { ResAuthorEditorialV1 } from './dto/response.dto';

import { UserMappingV1 } from './mappings/user.mapping';
import { UserRepository } from '../user.repository';

@Injectable()
export class UserServiceV1 {
  constructor(
    private readonly repository: UserRepository,
    private readonly userMappingV1: UserMappingV1,
    private readonly userHttpService: UserHttpService,
  ) {}

  async getAuthorByUsername(username: string): Promise<ResAuthorEditorialV1> {
    const author = await this.repository.findOneByUsername(username);

    if (!author) {
      throw new NotFoundException('author not found');
    }

    let userImage = `https://secure.gravatar.com/avatar/${createHash('md5').update(author.user_email).digest('hex')}?s=192&d=mm&r=g`;

    const getProfileFD = await this.userHttpService.getProfile(
      author.user_login,
    );

    if (getProfileFD?.data?.picture?.medium) {
      userImage = getProfileFD.data.picture.medium;
    }

    return await this.userMappingV1.mapToResAuthor(author, userImage);
  }
}

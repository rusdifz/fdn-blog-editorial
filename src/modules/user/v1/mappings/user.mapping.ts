import { Injectable } from '@nestjs/common';

import { WpUsers } from '../../entities/user.entitty';
import { ResAuthorEditorialV1 } from '../dto/response.dto';

@Injectable()
export class UserMappingV1 {
  constructor() {}

  async mapToResAuthor(
    dt: WpUsers,
    user_image: string,
  ): Promise<ResAuthorEditorialV1> {
    return {
      id: Number(dt.ID),
      email: dt.user_email ?? '',
      username: dt.user_login,
      name: dt.display_name,
      image: user_image,
      bio: dt.userMeta[0]?.meta_value ?? '',
    };
  }
}

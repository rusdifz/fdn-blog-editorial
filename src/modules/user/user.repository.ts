import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository } from 'typeorm';

import { WpUserMeta, WpUsers } from './entities/user.entitty';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(WpUsers) private readonly userDB: Repository<WpUsers>,
    @InjectRepository(WpUserMeta)
    private readonly userMetaDB: Repository<WpUserMeta>,
  ) {}

  async findOneByUsername(username: string): Promise<WpUsers> {
    const query: FindOneOptions<WpUsers> = {
      where: {
        user_login: username,
      },
      relations: {
        userMeta: true,
      },
    };

    const user = await this.userDB.findOne(query);

    if (user) {
      user['userMeta'] = user.userMeta.filter(
        (dt) => dt.meta_key === 'description',
      );
    }

    return user;
  }
}

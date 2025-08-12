import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HttpRequestModule } from 'src/lib/http-request/http-request.module';

import { WpUserMeta, WpUsers } from './entities/user.entitty';

import { UserRepository } from './user.repository';
import { UserMappingV1 } from './v1/mappings/user.mapping';
import { UserServiceV1 } from './v1/user.service-v1';
import { UserControllerV1 } from './v1/user.controller-v1';

@Module({
  imports: [TypeOrmModule.forFeature([WpUsers, WpUserMeta]), HttpRequestModule],
  providers: [UserRepository, UserMappingV1, UserServiceV1],
  controllers: [UserControllerV1],
  exports: [UserServiceV1],
})
export class UserModule {}

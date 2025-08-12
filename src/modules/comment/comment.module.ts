import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WpComments } from './entities/comment.entity';

import { CommentUpsertMappingV1 } from './v1/mappings/upsert.mapping';
import { CommentViewMappingV1 } from './v1/mappings/view.mapping';
import { CommentRepository } from './comment.repository';
import { CommentServiceV1 } from './v1/comment.service-v1';
import { CommentControllerV1 } from './v1/comment.controller-v1';

@Module({
  imports: [TypeOrmModule.forFeature([WpComments])],
  providers: [
    CommentUpsertMappingV1,
    CommentViewMappingV1,
    CommentRepository,
    CommentServiceV1,
  ],
  controllers: [CommentControllerV1],
})
export class CommentModule {}

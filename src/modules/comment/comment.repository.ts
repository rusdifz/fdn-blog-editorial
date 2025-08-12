import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
} from 'typeorm';

import { BaseRepository } from 'src/common/repositories/base.repository';

import { WpComments } from './entities/comment.entity';
import { ReqGetQueryCommentArticleListDTO } from './v1/dto/request.dto';

@Injectable()
export class CommentRepository extends BaseRepository {
  constructor(
    @InjectRepository(WpComments)
    private readonly comment: Repository<WpComments>,
  ) {
    super();
  }

  async findOne(where: FindOptionsWhere<WpComments>): Promise<WpComments> {
    const query: FindOneOptions<WpComments> = {
      relations: {
        user: true,
      },
      where: {},
    };

    Object.assign(query.where, { ...where });

    return await this.comment.findOne(query);
  }

  async findList(
    props: ReqGetQueryCommentArticleListDTO,
  ): Promise<{ data: WpComments[]; count: number }> {
    const query: FindManyOptions<WpComments> = {
      relations: {
        user: true,
      },
      where: {},
    };

    if (props.id) {
      Object.assign(query.where, { comment_ID: props.id });
    }

    if (props.article_id) {
      Object.assign(query.where, { comment_post_ID: props.article_id });
    }

    const search = await this.comment.findAndCount(query);

    return { data: search[0], count: search[1] };
  }

  async createComment(payload: Partial<WpComments>): Promise<WpComments> {
    return await this.comment.save(payload);
  }
}

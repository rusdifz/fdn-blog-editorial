import { Injectable, NotFoundException } from '@nestjs/common';

import { UserHttpService } from 'src/lib/http-request/user/http-request.service';

import { WpComments } from '../entities/comment.entity';

import { ResCommentArticleV1 } from './dto/response.dto';
import {
  ReqBodyCreateCommentArticleDTO,
  ReqGetQueryCommentArticleListDTO,
} from './dto/request.dto';

import { CommentRepository } from '../comment.repository';
import { CommentViewMappingV1 } from './mappings/view.mapping';
import { CommentUpsertMappingV1 } from './mappings/upsert.mapping';
import { IJwtUser } from 'src/common/interfaces/jwt.interface';

@Injectable()
export class CommentServiceV1 {
  constructor(
    private readonly repository: CommentRepository,
    private readonly viewMappingV1: CommentViewMappingV1,
    private readonly upsertMappingV1: CommentUpsertMappingV1,
  ) {}

  async getCommentDetail(id: number): Promise<ResCommentArticleV1> {
    const comment = await this.repository.findOne({ commentId: id });

    if (!comment) {
      throw new NotFoundException('Not Found');
    }

    return await this.viewMappingV1.mapDbToDetail(comment);
  }

  async getCommentList(
    props: ReqGetQueryCommentArticleListDTO,
  ): Promise<{ data: ResCommentArticleV1[]; count: number }> {
    const searchData = await this.repository.findList(props);
    let resp = [];

    if (searchData.data.length > 0) {
      resp = await this.viewMappingV1.mapDbToList(searchData.data);
    }

    return {
      data: resp,
      count: searchData.count,
    };
  }

  async createComment(
    body: ReqBodyCreateCommentArticleDTO,
    userData: IJwtUser,
  ): Promise<WpComments> {
    const mapData = await this.upsertMappingV1.mapDtoToDb(body, userData);

    return await this.repository.createComment(mapData);
  }
}

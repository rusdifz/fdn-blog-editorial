import { Injectable } from '@nestjs/common';

import { dayjs } from 'src/common/helpers/date';
import { IJwtUser } from 'src/common/interfaces/jwt.interface';

import { WpComments } from '../../entities/comment.entity';

import { ReqBodyCreateCommentArticleDTO } from '../dto/request.dto';

@Injectable()
export class CommentUpsertMappingV1 {
  constructor() {}

  async mapDtoToDb(
    payload: ReqBodyCreateCommentArticleDTO,
    userData: IJwtUser,
  ): Promise<Partial<WpComments>> {
    return {
      commentPostId: Number(payload.article_id),
      commentContent: payload.content,
      commentAuthor: userData.post.username,
      commentAuthorEmail: userData.post.email,
      commentDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      commentDateGmt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };
  }
}

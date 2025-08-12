import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

import { WpComments } from '../../entities/comment.entity';
import { ResCommentArticleV1 } from '../dto/response.dto';

@Injectable()
export class CommentViewMappingV1 {
  constructor() {}

  async mapDbToList(data: WpComments[]): Promise<ResCommentArticleV1[]> {
    const resp: ResCommentArticleV1[] = data.map((dt) => {
      return {
        id: Number(dt.commentId),
        article_id: Number(dt.commentPostId),
        parent_id: Number(dt.commentParent),
        content: dt.commentContent,
        author: {
          username: dt.user.user_login ?? '',
          name: dt.commentAuthor,
          email: dt.commentAuthorEmail,
          url: dt.commentAuthorUrl,
          avatar: `https://secure.gravatar.com/avatar/${createHash('md5').update(dt.commentAuthorEmail).digest('hex')}`,
          user_wp_id: Number(dt.userId),
        },
        created_at: dt.commentDateGmt,
      };
    });

    return resp;
  }

  async mapDbToDetail(dt: WpComments): Promise<ResCommentArticleV1> {
    return {
      id: Number(dt.commentId),
      article_id: Number(dt.commentPostId),
      parent_id: Number(dt.commentParent),
      content: dt.commentContent,
      author: {
        username: dt.user.user_login ?? '',
        name: dt.commentAuthor,
        email: dt.commentAuthorEmail,
        url: dt.commentAuthorUrl,
        avatar: `https://secure.gravatar.com/avatar/${createHash('md5').update(dt.commentAuthorEmail).digest('hex')}`,
        user_wp_id: Number(dt.userId),
      },
      created_at: dt.commentDateGmt,
    };
  }
}

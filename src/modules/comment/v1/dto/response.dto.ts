import { ApiProperty } from '@nestjs/swagger';
import { ICommentArticle } from '../../interfaces/comment.interface';

export class ResCommentArticleV1 implements ICommentArticle {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 101 })
  article_id: number;

  @ApiProperty({ example: 0 })
  parent_id: number;

  @ApiProperty({ example: 'This is a comment.' })
  content: string;

  @ApiProperty({
    example: {
      username: 'johndoe',
      name: 'John Doe',
      email: 'john@example.com',
      url: 'https://example.com',
      avatar: 'https://example.com/avatar.jpg',
      user_wp_id: 123,
    },
  })
  author: {
    username: string;
    name: string;
    email: string;
    url: string;
    avatar: string;
    user_wp_id: number;
  };

  @ApiProperty({ example: '2024-06-01T12:34:56Z' })
  created_at: string;
}

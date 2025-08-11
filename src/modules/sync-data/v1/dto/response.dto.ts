import { ApiProperty } from '@nestjs/swagger';

import { IArticleEditorialES } from 'src/modules/article/interfaces/article.interface';
import { IAuthorEditorial } from 'src/modules/user/interfaces/user.interface';
import { ResAuthorEditorialV1 } from 'src/modules/user/v1/dto/response.dto';

export class ResSyncDataArticleV1 implements IArticleEditorialES {
  @ApiProperty()
  id: number;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  excerpt: string;

  @ApiProperty()
  content: string;

  @ApiProperty({ type: [String] })
  rendered_content: string[];

  @ApiProperty({ type: [Object], required: false })
  audio?: any[];

  @ApiProperty({ type: [Object], required: false })
  quiz?: any[];

  @ApiProperty()
  image: string;

  @ApiProperty({ type: [String] })
  parent_category_slugs: string[];

  @ApiProperty({ type: [String] })
  category_slugs: string[];

  @ApiProperty({ type: [String] })
  tag_slugs: string[];

  @ApiProperty()
  url: string;

  @ApiProperty()
  comment_count: number;

  @ApiProperty({ type: () => ResAuthorEditorialV1 })
  author: IAuthorEditorial;

  @ApiProperty({
    type: 'object',
    properties: {
      title: { type: 'string' },
      description: { type: 'string' },
      created_at: { type: 'string' },
      updated_at: { type: 'string' },
      og: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          image: { type: 'string' },
          image_source: { type: 'string' },
          image_meta: { type: 'string' },
        },
      },
      twitter: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          image: { type: 'string' },
          image_source: { type: 'string' },
        },
      },
    },
  })
  seo_meta: {
    title: string;
    description: string;
    created_at: string;
    updated_at: string;
    og: {
      title: string;
      description: string;
      image: string;
      image_source: string;
      image_meta: string;
    };
    twitter: {
      title: string;
      description: string;
      image: string;
      image_source: string;
    };
  };

  @ApiProperty()
  pages: number;

  @ApiProperty()
  current_page: number;

  @ApiProperty()
  created_at: string;

  @ApiProperty()
  updated_at: string;

  @ApiProperty()
  created_at_num: number;
}

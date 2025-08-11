import { IAuthorEditorial } from 'src/modules/user/interfaces/user.interface';
import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
} from '../../interfaces/article.interface';
import { ApiProperty } from '@nestjs/swagger';

export class ResArticleV1 implements IArticleEditorialES {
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

  @ApiProperty()
  rendered_content: string[];

  @ApiProperty()
  audio?: any[];

  @ApiProperty()
  quiz?: any[];

  @ApiProperty()
  image: string;

  @ApiProperty()
  parent_category_slugs: string[];

  @ApiProperty()
  category_slugs: string[];

  @ApiProperty()
  tag_slugs: string[];

  @ApiProperty()
  url: string;

  @ApiProperty()
  comment_count: number;

  @ApiProperty()
  author: IAuthorEditorial;

  @ApiProperty()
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

export class ResArticleListV1 implements Partial<IArticleEditorialES> {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  author: IAuthorEditorial;

  @ApiProperty()
  image: string;

  @ApiProperty()
  excerpt: string;

  @ApiProperty()
  comment_count: number;

  @ApiProperty()
  parent_category_slugs: string[];

  @ApiProperty()
  category_slugs: string[];

  @ApiProperty()
  tag_slugs: string[];

  @ApiProperty()
  category_slug: string;

  @ApiProperty()
  category: {
    slug: string;
    name: string;
  }[];

  @ApiProperty()
  parent_category: {
    slug: string;
    name: string;
  }[];

  @ApiProperty()
  created_at: string;

  @ApiProperty()
  updated_at: string;
}

export class ResArticlePopularV1 implements IArticlePopularEditorialEs {
  @ApiProperty()
  id: number;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  excerpt: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  image: string;

  @ApiProperty()
  author: IAuthorEditorial;

  @ApiProperty()
  parent_category_slugs: string[];

  @ApiProperty()
  category_slug: string;

  @ApiProperty()
  sort: number;

  @ApiProperty()
  created_at: string;

  @ApiProperty()
  updated_at: string;
}

export class ResArticleSynergyMediaV1 {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  image: string;

  @ApiProperty()
  primary_category: {
    name: string;
    slug: string;
  };

  @ApiProperty()
  url: {
    article: string;
    category: string;
  };

  @ApiProperty()
  created_at: string;
}

export class ResArticleTagsV1 {
  [tag_slug: string]: ResArticleListV1[];
}

export class ResArticleCategoriesV1 {
  [category_slug: string]: ResArticleListV1[];
}

export class ResArticleBrandsSimilar {
  @ApiProperty()
  id: number;

  @ApiProperty()
  post_date: string;

  @ApiProperty()
  post_title: string;

  @ApiProperty()
  guid: string;

  @ApiProperty()
  date_slug: string;

  @ApiProperty()
  post_name: string;

  @ApiProperty()
  thumbnail: string;

  @ApiProperty()
  slug2: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  thumbsquare: string;
}

export class ResArticleVideoBlog {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  thumbnail: string;

  @ApiProperty()
  link: string;

  @ApiProperty()
  channel_id: string;

  @ApiProperty({ type: [Object] })
  parent_category: {
    slug: string;
    name: string;
  }[];

  @ApiProperty({ type: [Object] })
  category: {
    slug: string;
    name: string;
  }[];

  @ApiProperty({ type: [String] })
  tags: string[];

  @ApiProperty({ type: [String] })
  tag_slug: string[];

  @ApiProperty()
  point: number;

  @ApiProperty()
  created_at: string;

  @ApiProperty()
  created_at_timestamp: number;
}

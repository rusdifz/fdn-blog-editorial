import { WpTermRelationships } from 'src/modules/taxonomy/entities/term-relationships.entity';
import { WpYoastIndexable } from 'src/common/entities';
import { WpUsers } from 'src/modules/user/entities/user.entitty';

import { ITaxonomy } from 'src/modules/taxonomy/interfaces/taxonomy.interface';
import { IAuthorEditorial } from 'src/modules/user/interfaces/user.interface';

import { PostStatus } from 'src/common/enums/posts.enum';

export interface IArticleEditorialES {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  rendered_content: string[];
  audio?: any[];
  quiz?: []
  image?: string;
  parent_category_slugs: string[];
  category_slugs: string[];
  tag_slugs: string[];
  url?: string;
  comment_count: number;
  author: IAuthorEditorial;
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
  pages: number;
  current_page: number;
  created_at: string;
  updated_at: string;
  created_at_num: number;
}

export interface IArticlePopularEditorialEs {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  url: string;
  image: string;
  author: IAuthorEditorial;
  category_slug: string;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface IArticleDB {
  ID: number;
  post_author: number;
  post_date: string;
  post_date_gmt: string;
  post_content: string;
  post_title: string;
  post_excerpt: string;
  post_status: PostStatus;
  comment_status: string;
  ping_status: string;
  post_password: string;
  post_name: string;
  to_ping: string;
  pinged: string;
  post_modified: string;
  post_modified_gmt: string;
  post_content_filtered: string;
  post_parent: number;
  guid: string;
  menu_order: number;
  post_type: string;
  post_mime_type: string;
  comment_count: number;
  author?: WpUsers;
  meta_id?: number;
  meta_key?: string;
  meta_value?: string;
  term_relationships?: WpTermRelationships;
  primary_category_id?: number;
  yoast?: WpYoastIndexable;
}

export interface MapDataContent {
    primary_category: ITaxonomy;
    categories: ITaxonomy[];
    tags: ITaxonomy[];
    thumbnail: string;
    rendered_content: string[];
    pages: number;
    current_page: number
    audio: any
}

// export interface IArticlePopularEditorialEs {
//   id: number;
//   slug: string;
//   title: string;
//   excerpt: string;
//   url: string;
//   image: string;
//   author: IAuthorEditorial;
//   // comment_count: number;
//   // parent_category_slugs: string[];
//   // parent_category: ICategoryArticleEditorial[];
//   // category_slugs: string[];
//   // category: ICategoryArticleEditorial[];
//   category_slug: string;
//   // tag_slugs: string[];
//   sort: number;
//   created_at: string;
//   updated_at: string;
// }

// interface ICategoryArticleEditorial {
//   slug: string;
//   name: string;
// }


// export interface IArticleEditorialESOld {
//   id: number;
//   slug: string;
//   title: string;
//   post_date: string;
//   post_modified: string;
//   excerpt: string;
//   content: string;
//   rendered_content: string[];
//   quiz?: string[];
//   audio?: any[];
//   thumbnail: string;
//   url?: string;
//   image?: string;
//   comment_count: number;
//   author: IAuthorArticleEditorial;
//   parent_cat_slugs: string;
//   parent_category_slugs: string[];
//   cat_slugs: string;
//   category_slugs: string[];
//   tag_slugs: string[];
//   seo_meta: {
//     title: string;
//     description: string;
//     created_at: string;
//     updated_at: string;
//     og: {
//       title: string;
//       description: string;
//       image: string;
//       image_source: string;
//       image_meta: string;
//     };
//     twitter: {
//       title: string;
//       description: string;
//       image: string;
//       image_source: string;
//     };
//   };
//   pages: number;
//   created_at: string;
//   updated_at: string;
//   created_at_num: number;
// }

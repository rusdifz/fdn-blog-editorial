import { Injectable } from '@nestjs/common';
import { IArticleEditorialES } from '../../interfaces/article.interface';
import { ResArticleListV1 } from '../dto/response.dto';

import { generateCat } from '../../helper/article.helper';

@Injectable()
export class ArticleMappingV1 {
  constructor() {}

  async mapEsToArticleList(
    data: IArticleEditorialES[],
  ): Promise<ResArticleListV1[]> {
    const resp: ResArticleListV1[] = data.map((dt) => {
      return {
        id: dt.id,
        title: dt.title,
        slug: dt.slug,
        excerpt: dt.excerpt,
        url: dt.url,
        image: dt.image,
        comment_count: dt.comment_count,
        author: {
          id: dt.author.id,
          email: dt.author.email,
          username: dt.author.username,
          name: dt.author.name,
        },
        parent_category_slugs: dt.parent_category_slugs,
        category_slugs: dt.category_slugs,
        tag_slugs: dt.tag_slugs,
        category:
          dt.category_slugs.length > 0 ? generateCat(dt.category_slugs) : [],
        parent_category:
          dt.parent_category_slugs.length > 0
            ? generateCat(dt.parent_category_slugs)
            : [],
        category_slug: dt.category_slugs.length > 0 ? dt.category_slugs[0] : '',
        created_at: dt.created_at,
        updated_at: dt.updated_at,
      };
    });

    return resp;
  }
}

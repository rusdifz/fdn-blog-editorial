import { Injectable } from '@nestjs/common';
import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
} from '../../interfaces/article.interface';
import {
  ResArticleListV1,
  ResArticleSynergyMediaV1,
} from '../dto/response.dto';

import { generateCat } from '../../helper/article.helper';
import { dayjs } from 'src/common/helpers/date';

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
        category_slug: dt.category_slugs.length > 0 ? dt.category_slugs[0] : '',
        parent_category:
          dt.parent_category_slugs.length > 0
            ? generateCat(dt.parent_category_slugs)
            : [],
        category:
          dt.category_slugs.length > 0 ? generateCat(dt.category_slugs) : [],
        tag_slugs: dt.tag_slugs,
        created_at: dt.created_at,
        updated_at: dt.updated_at,
      };
    });

    return resp;
  }

  async mapEsToArticleSynergyMedia(
    data: IArticleEditorialES[],
  ): Promise<ResArticleSynergyMediaV1[]> {
    const resp: ResArticleSynergyMediaV1[] = data.map((dt) => {
      return {
        id: dt.id,
        title: dt.title,
        slug: dt.slug,
        image: dt.image,
        primary_category: {
          name: dt.parent_category_slugs[0].replace(/_/g, ' '),
          slug: dt.parent_category_slugs[0],
        },
        url: {
          article: `/${dayjs(dt.created_at).format('YYYY/MM/DD')}/${dt.slug}`,
          category: `/category/${dt.parent_category_slugs[0]}`,
        },
        created_at: dt.created_at,
      };
    });

    return resp;
  }

  async mapEsPopularToArticleSynergyMedia(
    data: IArticlePopularEditorialEs[],
  ): Promise<ResArticleSynergyMediaV1[]> {
    const resp: ResArticleSynergyMediaV1[] = data.map((dt) => {
      return {
        id: dt.id,
        title: dt.title,
        slug: dt.slug,
        image: dt.image,
        primary_category: {
          name: dt.parent_category_slugs[0].replace(/_/g, ' '),
          slug: dt.parent_category_slugs[0],
        },
        url: {
          article: `/${dayjs(dt.created_at).format('YYYY/MM/DD')}/${dt.slug}`,
          category: `/category/${dt.parent_category_slugs[0]}`,
        },
        created_at: dt.created_at,
      };
    });

    return resp;
  }

  async mapDbToResArticleOld(db: any[]): Promise<any[]> {
    const resp = db.map((dt) => {
      dt.thumbnail = dt.thumbnail.replace('http://', 'https://');

      dt['url'] = (
        dt.guid.substr(0, dt.guid.lastIndexOf('/')) +
        '/blog' +
        '/' +
        dt.date_slug +
        '/' +
        dt.post_name
      ).replace('http://', 'https://');

      dt['thumbsquare'] = (
        dt.thumbnail.substr(0, dt.thumbnail.lastIndexOf('.')) +
        '-150x150' +
        dt.thumbnail.substr(dt.thumbnail.lastIndexOf('.'))
      ).replace('http://', 'https://');

      return dt;
    });

    return resp;
  }
}

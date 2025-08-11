import { Injectable } from '@nestjs/common';
import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
} from '../../interfaces/article.interface';
import {
  ResArticleBrandsSimilar,
  ResArticleListV1,
  ResArticleSynergyMediaV1,
} from '../dto/response.dto';

import { extractFirstUrl, generateCat } from '../../helper/article.helper';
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
        url: dt.url ?? '',
        image: dt.image ?? '',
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

  async mapEsToArticleVideoBlog(data: IArticleEditorialES[]): Promise<any[]> {
    const resp: any[] = data.map((dt) => {
      let channelId = '';

      let yTubeUrl = '';
      let isShortLink = false;

      if (dt.content.includes('https://www.youtube.com/')) {
        yTubeUrl = 'https://www.youtube.com/';
      } else if (dt.content.includes('https://youtu.be/')) {
        isShortLink = true;
        yTubeUrl = 'https://youtu.be/';
      }

      let link = extractFirstUrl(yTubeUrl, dt.content);

      if (link.includes('\n')) {
        link = link.split('\n')[0];
      }

      let youtubeId = isShortLink ? link.split('/')[3] : link.split('=')[1];

      if (link.includes('embed')) {
        if (link.includes('watch?v')) {
          const toarr = link.split('/');
          const getafterUrl = toarr.indexOf(toarr[2]);
          if (getafterUrl > 0) {
            youtubeId = link
              .split('/')
              [getafterUrl + 1].replace('watch?v=', '')
              .replace('[', '');
          }
        } else {
          if (isShortLink) {
            youtubeId = youtubeId.replace('[', '');
          } else {
            youtubeId = link.split('/')[4];
          }
        }
      }

      if (link.includes('watch')) {
        var queryUrl = link.split('?')[1];

        var queryUrlArr = [];

        if (queryUrl.includes('&amp;')) {
          queryUrlArr = queryUrl.split('&amp;');
        } else if (queryUrl.includes('&')) {
          queryUrlArr = queryUrl.split('&');
        }

        for (var i in queryUrlArr) {
          var query = queryUrlArr[i].split('=');
          if (query[0] == 'v') {
            youtubeId = query[1];
            break;
          }
        }
      }

      let thumbnail = youtubeId
        ? `https://img.youtube.com/vi/${youtubeId.split('?')[0]}/0.jpg`
        : 'https://img.youtube.com/vi/0.jpg';

      return {
        id: dt.id,
        title: dt.title,
        thumbnail,
        link,
        channel_id: channelId,
        parent_category:
          dt.parent_category_slugs.length > 0
            ? generateCat(dt.parent_category_slugs)
            : [],
        category:
          dt.category_slugs.length > 0 ? generateCat(dt.category_slugs) : [],
        tags: dt.tag_slugs,
        tag_slug: dt.tag_slugs,
        point: 0,
        created_at: dt.created_at,
        created_at_timestamp: dt.created_at_num,
      };
    });

    return resp;
  }

  async mapDbToResArticleBrandsSimilar(
    db: any[],
  ): Promise<ResArticleBrandsSimilar[]> {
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

import { dayjs } from 'src/common/helpers/date';

import {
  ReqGetArticleCategoryVideo,
  ReqGetQueryArticleListByAuthorDTO,
  ReqGetQueryArticleListByCategoryDTO,
  ReqGetQueryArticleListByDateDTO,
  ReqGetQueryArticleListDTO,
  ReqGetQueryArticleReviewPageDTO,
} from 'src/modules/article/v1/dto/request.dto';

import { ESQuery } from '../elasticsearch.interface';
import { validateKeyword } from '../elasticsearch.helper';

export class ArticleElasticSearchRepository {
  constructor() {}

  async queryOneBySlug(slug: string): Promise<ESQuery> {
    const query: ESQuery = {
      match_phrase: {
        slug: slug,
      },
    };

    return query;
  }

  async queryOneForPopular(slug: string): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match_phrase: {
              slug: slug,
            },
          },
        ],
        must_not: [
          {
            term: {
              tag_slugs: 'sponsored_post',
            },
          },
          {
            term: {
              category_slugs: 'sponsored_post',
            },
          },
        ],
      },
    };

    return query;
  }

  async queryList(props: ReqGetQueryArticleListDTO): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [],
        must_not: [],
        filter: [],
      },
    };

    if (props.date_from && props.date_until) {
      query.bool.filter.push({
        range: {
          created_at_num: {
            gte: dayjs(props.date_from).unix(),
            lte: dayjs(props.date_until).unix(),
            boost: 2.0,
          },
        },
      });
    }

    if (props.cat_slug) {
      query.bool.must.push({
        terms: { category_slugs: [props.cat_slug] },
      });
    }

    if (props.no_sponsored) {
      query.bool.must_not.push({
        match: { category_slugs: 'sponsored_post' },
      });
    }

    if (props.device !== 3) {
      query.bool.must_not.push({
        match: { category_slugs: 'quiz' },
      });
    }

    return query;
  }

  async queryListWithSearch(
    props: ReqGetQueryArticleListDTO,
  ): Promise<ESQuery> {
    const oneMonth = await dayjs()
      .subtract(30, 'days')
      .format('YYYY-MM-DD HH:mm:ss');
    const oneYear = await dayjs()
      .subtract(1, 'years')
      .format('YYYY-MM-DD HH:mm:ss');
    const twoYear = await dayjs()
      .subtract(2, 'years')
      .format('YYYY-MM-DD HH:mm:ss');

    const query: ESQuery = {
      function_score: {
        query: {
          bool: {
            must: [],
            must_not: [],
            should: [
              {
                query_string: {
                  query: await validateKeyword(props.search, false),
                  fuzziness: 'AUTO',
                  fields: [
                    'title^5.0',
                    'content^3.0',
                    'tag_slugs^4.0',
                    'category_slugs^4.0',
                    'author.name^2.0',
                    'author.username^2.0',
                  ],
                  minimum_should_match: '100%',
                  default_operator: 'AND',
                  analyze_wildcard: true,
                },
              },
              {
                query_string: {
                  query: await validateKeyword(props.search, true),
                  fuzziness: 'AUTO',
                  fields: [
                    'title^4.0',
                    'content^2.0',
                    'tag_slugs^3.0',
                    'category_slugs^3.0',
                    'author.name^1.0',
                    'author.username^1.0',
                  ],
                  minimum_should_match: '100%',
                  default_operator: 'AND',
                  analyze_wildcard: true,
                },
              },
            ],
            filter: [],
            boost: 1,
          },
        },
        functions: [
          {
            filter: {
              range: { 'created_at.keyword': { gte: oneMonth } },
            },
            weight: 30,
          },
          {
            filter: {
              range: { 'created_at.keyword': { lt: oneMonth, gte: oneYear } },
            },
            weight: 20,
          },
          {
            filter: {
              range: { 'created_at.keyword': { lt: oneYear, gte: twoYear } },
            },
            weight: 10,
          },
          {
            filter: {
              range: { 'created_at.keyword': { lt: twoYear } },
            },
            weight: 1,
          },
        ],
        max_boost: 30,
        score_mode: 'max',
        boost_mode: 'sum',
        min_score: 2,
      },
    };

    if (props.device !== 3) {
      query.function_score.query.bool.must_not.push({
        match: { category_slugs: 'quiz' },
      });
    }

    if (props.no_sponsored) {
      query.function_score.query.bool.must_not.push({
        match: { category_slugs: 'sponsored_post' },
      });
    }

    if (props.date_from && props.date_until) {
      query.function_score.query.bool.filter.push({
        range: {
          created_at_num: {
            gte: dayjs(props.date_from).unix(),
            lte: dayjs(props.date_until).unix(),
            boost: 2.0,
          },
        },
      });
    }

    if (props.cat_slug) {
      query.function_score.query.bool.must.push({
        terms: { category_slugs: [props.cat_slug] },
      });
    }

    return query;
  }

  async querySynergyMedia(): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match_phrase: { tag_slugs: 'sister_site_spotlight' },
          },
          {
            range: {
              'updated_at.keyword': {
                gte: dayjs().add(-2, 'day'),
                format: 'YYYY-MM-DD HH:mm:ss',
              },
            },
          },
        ],
      },
    };

    return query;
  }

  async queryTagSlug(tag_slug: string): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match: { tag_slugs: tag_slug.trim().replace(/-/g, '_') },
          },
        ],
      },
    };

    return query;
  }

  async queryArticleReview(
    props: ReqGetQueryArticleReviewPageDTO,
  ): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match: { tag_slugs: 'review' },
          },
        ],
        must_not: [
          {
            match: { tag_slugs: 'quiz' },
          },
        ],
      },
    };

    if (props.cat_slug) {
      query.bool.must.push({
        match: { tag_slugs: [props.cat_slug] },
      });
    }

    if (props.search && props.search !== '') {
      query['prefix'] = {
        match: { title: props.search },
      };
    }

    return query;
  }

  async queryCategorySlug(
    props: ReqGetQueryArticleListByCategoryDTO,
    category_slug: string,
  ): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match: { category_slugs: category_slug.trim().replace(/-/g, '_') },
          },
        ],
      },
    };

    if (props.tag) {
      query.bool.must.push({
        match: { tag_slugs: props.tag },
      });
    }

    return query;
  }

  async queryByAuthor(
    props: ReqGetQueryArticleListByAuthorDTO,
    author: string,
  ): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match: { 'author.username': author },
          },
        ],
      },
    };

    return query;
  }

  async queryByDate(props: ReqGetQueryArticleListByDateDTO): Promise<ESQuery> {
    let startDate = '';
    let endDate = '';

    if (props.year && props.month && props.date) {
      startDate = dayjs(props.year)
        .month(Number(props.month) - 1)
        .date(props.date);

      endDate = dayjs(props.year)
        .month(Number(props.month) - 1)
        .date(props.date)
        .endOf('day');
    } else if (props.year && props.month) {
      startDate = dayjs(props.year).month(Number(props.month) - 1);

      endDate = dayjs(props.year)
        .month(Number(props.month) - 1)
        .endOf('month');
    } else {
      //just query by year
      startDate = dayjs(props.year);

      endDate = dayjs(props.year).endOf('year');
    }

    const query: ESQuery = {
      range: {
        created_at: {
          gte: startDate,
          lte: endDate,
          boost: 2.0,
        },
      },
    };

    return query;
  }

  async queryVideoBlog(props: ReqGetArticleCategoryVideo): Promise<ESQuery> {
    const query: ESQuery = {
      bool: {
        must: [
          {
            match_phrase: {
              parent_category_slugs: 'video_blog',
            },
          },
        ],
      },
    };

    if (props.tag_slug) {
      query.bool.must.push({
        term: {
          tag_slugs: props.tag_slug,
        },
      });
    }

    if (props.search) {
      Object.assign(query, {
        wildcard: {
          title: await validateKeyword(props.search, true),
        },
      });
    }

    return query;
  }
}

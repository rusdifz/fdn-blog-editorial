import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  In,
  Repository,
} from 'typeorm';

import { WpPosts, WpPostMeta } from '../article/entities/posts.entity';

// import { WpTerms } from '../taxonomy/entities/terms.entity';
// import { WpTermTaxonomy } from '../taxonomy/entities/term-taxonomy.entity';
// import { WpTermRelationships } from '../taxonomy/entities/term-relationships.entity';

import { WpUsers } from 'src/modules/user/entities/user.entitty';

import { WpYoastIndexable } from '../../common/entities/yoast.entity';

import { PostStatus } from 'src/common/enums/posts.enum';
import { dayjs } from 'src/common/helpers/date';
import { ArrangeCategoryDTO } from './v1/dto/request.dto';
import { IArticleDB } from '../article/interfaces/article.interface';
import { BaseRepository } from 'src/common/repositories/base.repository';
// import { SlugOrId } from '../../common/custom-type/detail.type';

@Injectable()
export class SyncDataRepository extends BaseRepository {
  constructor(
    @InjectRepository(WpPosts) private readonly posts: Repository<WpPosts>,
    @InjectRepository(WpPostMeta)
    private readonly postMeta: Repository<WpPostMeta>,
    @InjectRepository(WpUsers) private readonly users: Repository<WpUsers>,
    @InjectRepository(WpYoastIndexable)
    private readonly yoast: Repository<WpYoastIndexable>,
  ) {
    super();
  }

  async findOnePost(where: FindOptionsWhere<WpPosts>): Promise<WpPosts> {
    const query: FindOneOptions<WpPosts> = {
      select: {
        ID: true,
        post_author: true,
        post_name: true,
        post_title: true,
        post_content: true,
        post_date: true,
        post_modified: true,
        post_excerpt: true,
        post_date_gmt: true,
        post_modified_gmt: true,
        author: {
          ID: true,
          user_email: true,
          user_nicename: true,
          user_login: true,
          display_name: true,
        },
        yoast: {
          open_graph_title: true,
          open_graph_description: true,
          open_graph_image_id: true,
          open_graph_image_source: true,
          open_graph_image_meta: true,
          twitter_title: true,
          twitter_image: true,
          twitter_description: true,
          twitter_image_id: true,
          twitter_image_source: true,
          title: true,
          description: true,
          created_at: true,
          updated_at: true,
        },
      },
      relations: {
        author: true,
        yoast: true,
      },
      where: {
        post_parent: 0,
        post_type: 'post',
      },
    };

    Object.assign(query.where, { ...where });

    const article = await this.posts.findOne(query);

    return article;
  }

  async findListPost(props: any) {
    let query: FindManyOptions<WpPosts> = {
      select: {
        ID: true,
        post_author: true,
        post_name: true,
        post_title: true,
        post_content: true,
        post_date: true,
        post_modified: true,
        post_excerpt: true,
        post_date_gmt: true,
        post_modified_gmt: true,
        author: {
          ID: true,
          user_email: true,
          user_nicename: true,
          user_login: true,
          display_name: true,
        },
        yoast: {
          open_graph_title: true,
          open_graph_description: true,
          open_graph_image_id: true,
          open_graph_image_source: true,
          open_graph_image_meta: true,
          twitter_title: true,
          twitter_image: true,
          twitter_description: true,
          twitter_image_id: true,
          twitter_image_source: true,
          title: true,
          description: true,
          created_at: true,
          updated_at: true,
        },
      },
      relations: {
        author: true,
        yoast: true,
      },
      where: {
        post_parent: 0,
        post_type: 'post',
      },
      order: {
        post_modified: 'DESC',
      },
    };

    // sort & order query
    query = await this.sort(query, props);

    // pagination query
    query = await this.pagination(query, props);

    if (props.post_status) {
      Object.assign(query.where, { post_status: props.post_status });
    }

    if (props.post_date) {
      Object.assign(query.where, { post_date: props.post_date });
    }

    return await this.posts.find(query);
  }

  async getThumbnail(post_id: number): Promise<IArticleDB> {
    const queryThumbnail = this.postMeta
      .createQueryBuilder('mt')
      .select('p.guid')
      .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
      .where('mt.post_id = :id', { id: post_id })
      .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' });

    return await queryThumbnail.getRawOne();
  }

  async getPrimaryCategoryId(post_id: number): Promise<WpPostMeta[]> {
    const query: FindManyOptions<WpPostMeta> = {
      select: {
        meta_id: true,
        meta_value: true,
        meta_key: true,
      },
      where: {
        post_id,
        meta_key: '_yoast_wpseo_primary_category',
      },
      order: {
        meta_key: 'DESC',
      },
    };

    return await this.postMeta.find(query);
  }

  async checkPostScheduled(): Promise<IArticleDB[]> {
    console.log('date now', dayjs().format('YYYY-MM-DD HH:mm:ss'));

    const queryList: FindManyOptions<WpPosts> = {
      select: {
        ID: true,
        post_author: true,
        post_name: true,
        post_title: true,
        post_content: true,
        post_date: true,
        post_modified: true,
        post_excerpt: true,
        post_date_gmt: true,
        post_modified_gmt: true,
      },
      where: {
        post_status: PostStatus.FUTURE_POST,
        post_parent: 0,
        post_type: 'post',
        post_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      },
      take: 10,
      order: {
        post_modified: 'DESC',
      },
    };

    let findArticles = await this.posts.find(queryList);

    let articles: IArticleDB[] = [];

    if (findArticles) {
      for (const article of findArticles) {
        //query get author
        const queryAuthor: FindOneOptions<WpUsers> = {
          select: {
            ID: true,
            user_email: true,
            user_nicename: true,
            user_login: true,
            display_name: true,
          },
          where: {
            ID: article.post_author,
          },
        };

        //query get meta value for primary category
        const queryMetaPost: FindManyOptions<WpPostMeta> = {
          select: {
            meta_value: true,
          },
          where: {
            post_id: article.ID,
            meta_key: '_yoast_wpseo_primary_category',
          },
          order: {
            meta_key: 'DESC',
          },
        };

        //query for get data yoast SEO
        const queryYoast: FindManyOptions<WpYoastIndexable> = {
          select: {
            open_graph_title: true,
            open_graph_description: true,
            open_graph_image_id: true,
            open_graph_image_source: true,
            open_graph_image_meta: true,
            twitter_title: true,
            twitter_image: true,
            twitter_description: true,
            twitter_image_id: true,
            twitter_image_source: true,
            title: true,
            description: true,
            created_at: true,
            updated_at: true,
          },
          where: {
            object_id: article.ID,
          },
          order: {
            id: 'DESC',
          },
        };

        //query for get featured image
        const queryThumbnail = this.postMeta
          .createQueryBuilder('mt')
          .select('p.guid as image')
          .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
          .where('mt.post_id = :id', { id: article.ID })
          .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' });

        //execute query author, meta value, thumbnail
        const [author, metaPost, thumbnail, yoast] = await Promise.all([
          this.users.findOne(queryAuthor),
          this.postMeta.find(queryMetaPost),
          queryThumbnail.getRawOne(),
          this.yoast.find(queryYoast),
        ]);

        article.guid = thumbnail[0] ? thumbnail.image : '';

        Object.assign(article, {
          author,
          yoast: yoast[0],
          primary_category_id: Number(metaPost[0].meta_value),
        });

        articles.push(article);
      }
    }

    return articles;
  }

  async changeStatusPublishFuturePost(post_id: number) {
    const queryUpdate = this.posts
      .createQueryBuilder()
      .update()
      .set({
        post_status: PostStatus.PUBLISH,
      })
      .where(' ID = :id ', { id: post_id });

    return await queryUpdate.execute();
  }

  async findForArrangeCat(post_id: number) {
    const queryList: FindOneOptions<WpPosts> = {
      select: {
        ID: true,
        post_author: true,
        post_name: true,
        post_title: true,
        post_content: true,
        post_date: true,
        post_modified: true,
        post_excerpt: true,
        post_date_gmt: true,
        post_modified_gmt: true,
      },
      where: {
        post_status: PostStatus.PUBLISH,
        post_parent: 0,
        post_type: 'post',
        ID: post_id,
      },
    };

    let article = await this.posts.findOne(queryList);

    if (article) {
      //query get author
      const queryAuthor: FindOneOptions<WpUsers> = {
        select: {
          ID: true,
          user_email: true,
          user_nicename: true,
          user_login: true,
          display_name: true,
        },
        where: {
          ID: article.post_author,
        },
      };

      //query get meta value for primary category
      const queryMetaPost: FindManyOptions<WpPostMeta> = {
        select: {
          meta_value: true,
        },
        where: {
          post_id: article.ID,
          meta_key: '_yoast_wpseo_primary_category',
        },
        order: {
          meta_key: 'DESC',
        },
      };

      //query for get data yoast SEO
      const queryYoast: FindManyOptions<WpYoastIndexable> = {
        select: {
          open_graph_title: true,
          open_graph_description: true,
          open_graph_image_id: true,
          open_graph_image_source: true,
          open_graph_image_meta: true,
          twitter_title: true,
          twitter_image: true,
          twitter_description: true,
          twitter_image_id: true,
          twitter_image_source: true,
          description: true,
          created_at: true,
          updated_at: true,
        },
        where: {
          object_id: article.ID,
        },
        order: {
          id: 'DESC',
        },
      };

      //query for get featured image
      const queryThumbnail = this.postMeta
        .createQueryBuilder('mt')
        .select('p.guid as image')
        .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
        .where('mt.post_id = :id', { id: article.ID })
        .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' });

      //execute query author, meta value, thumbnail
      const [author, metaPost, thumbnail, yoast] = await Promise.all([
        this.users.findOne(queryAuthor),
        this.postMeta.find(queryMetaPost),
        queryThumbnail.getRawOne(),
        this.yoast.find(queryYoast),
      ]);

      console.log('yoast', yoast);

      article.guid = thumbnail ? thumbnail.image : '';

      Object.assign(article, {
        author,
        yoast: yoast[0],
        primary_category_id: Number(metaPost[0].meta_value),
      });

      // articles.push(article)
      return article;
    }

    return null;
    // return articles
  }

  async findArticleByCategoryId(props: ArrangeCategoryDTO) {
    const queryList: FindManyOptions<WpPosts> = {
      select: {
        ID: true,
        post_author: true,
        post_name: true,
        post_title: true,
        post_content: true,
        post_date: true,
        post_modified: true,
        post_excerpt: true,
        post_date_gmt: true,
        post_modified_gmt: true,
        term_relationships: {
          object_id: true,
          term_taxonomy_id: true,
          term_taxonomy: {
            taxonomy: true,
          },
        },
        author: {
          ID: true,
          user_email: true,
          user_nicename: true,
          user_login: true,
          display_name: true,
        },
      },
      relations: {
        term_relationships: {
          term_taxonomy: true,
        },
        author: true,
      },
      where: {
        post_status: PostStatus.PUBLISH,
        post_parent: 0,
        post_type: 'post',
        term_relationships: {
          term_taxonomy_id: In(props.category_id),
          term_taxonomy: {
            taxonomy: 'category',
          },
        },
      },
      order: {
        post_modified: 'DESC',
      },
      take: props.limit,
      skip: (props.page - 1) * props.limit,
    };

    const findArticles = await this.posts.find(queryList);

    let articles: IArticleDB[] = [];

    if (findArticles) {
      for (const article of findArticles) {
        //query get meta value for primary category
        const queryMetaPost: FindManyOptions<WpPostMeta> = {
          select: {
            meta_value: true,
          },
          where: {
            post_id: article.ID,
            meta_key: '_yoast_wpseo_primary_category',
          },
          order: {
            meta_key: 'DESC',
          },
        };

        //query for get data yoast SEO
        const queryYoast: FindManyOptions<WpYoastIndexable> = {
          select: {
            open_graph_title: true,
            open_graph_description: true,
            open_graph_image_id: true,
            open_graph_image_source: true,
            open_graph_image_meta: true,
            twitter_title: true,
            twitter_image: true,
            twitter_description: true,
            twitter_image_id: true,
            twitter_image_source: true,
            title: true,
            description: true,
            created_at: true,
            updated_at: true,
          },
          where: {
            object_id: article.ID,
          },
          order: {
            id: 'DESC',
          },
        };

        //query for get featured image
        const queryThumbnail = this.postMeta
          .createQueryBuilder('mt')
          .select('p.guid as image')
          .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
          .where('mt.post_id = :id', { id: article.ID })
          .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' });

        // //execute query author, meta value, thumbnail
        // const [metaPost, thumbnail, yoast] = await Promise.all([
        //     this.postMeta.find(queryMetaPost),
        //     queryThumbnail.getRawOne(),
        //     this.yoast.find(queryYoast)
        // ])

        //execute query author, meta value, thumbnail
        const [thumbnail, yoast] = await Promise.all([
          queryThumbnail.getRawOne(),
          this.yoast.find(queryYoast),
        ]);

        article.guid = thumbnail ? thumbnail.image : '';

        Object.assign(article, {
          yoast: yoast[0],
          // primary_category_id: Number(metaPost[0].meta_value)
          primary_category_id: 1041,
        });

        articles.push(article);
      }
    }

    return articles;
  }
}

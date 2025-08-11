import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  In,
  Repository,
} from 'typeorm';
import { escape } from 'querystring';

import { BaseRepository } from 'src/common/repositories/base.repository';

import { WpKnrPlayer } from 'src/common/entities/knr-player.entity';
import { WpPosts, WpPostMeta } from './entities/posts.entity';
import { IArticleDB } from './interfaces/article.interface';

@Injectable()
export class ArticleRepository extends BaseRepository {
  constructor(
    @InjectRepository(WpPosts) private readonly posts: Repository<WpPosts>,
    @InjectRepository(WpPostMeta)
    private readonly postMeta: Repository<WpPostMeta>,
    @InjectRepository(WpKnrPlayer)
    private readonly knrPlayer: Repository<WpKnrPlayer>,
  ) {
    super();
  }

  async findOne(where: FindOptionsWhere<WpPosts>): Promise<WpPosts> {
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
          userMeta: true,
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

    if (article) {
      article['author']['userMeta'] = article.author.userMeta.filter(
        (dt) => dt.meta_key === 'description',
      );
    }

    return article;
  }

  async findThumbnailPost(post_id: number): Promise<IArticleDB> {
    const queryThumbnail = this.postMeta
      .createQueryBuilder('mt')
      .select('p.guid')
      .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
      .where('mt.post_id = :id', { id: post_id })
      .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' });

    return await queryThumbnail.getRawOne();
  }

  async findPrimaryCategoryIdPost(post_id: number): Promise<WpPostMeta[]> {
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

  async findAudioPost(ids: number[]): Promise<Object[]> {
    const query: FindManyOptions<WpKnrPlayer> = {
      select: {
        id: true,
        data: true,
      },
      where: {
        id: In(ids),
      },
    };

    const findData = await this.knrPlayer.find(query);

    return findData.length > 0
      ? findData.map((dt: any) => {
          let detailAudio: any = {};

          for (const key in dt.data) {
            if (key === 'audio') {
              for (const childKey in dt.data[key]) {
                detailAudio = dt.data[key][childKey];
                detailAudio['id'] = childKey;
              }
            }
          }

          return {
            playlist: dt.data.playlist,
            skin: dt.data.skin,
            author: detailAudio.author,
            volume: detailAudio.volume,
            id: dt.id,
            src: detailAudio.src.includes('https')
              ? detailAudio.src
              : detailAudio.src.replace('http', 'https'),
            autoplay: detailAudio.autoplay === 'false' ? false : true,
            image:
              detailAudio.image.includes('https:') ||
              detailAudio.image.includes('http:')
                ? detailAudio.image
                : 'https:' + detailAudio.image,
            title: detailAudio.title,
            info: detailAudio.info,
          };
        })
      : [];
  }

  async findPostsByTagBrandSlug(tagSlug: string, page: number, limit: number) {
    const queryBuilder = this.posts
      .createQueryBuilder('wp')
      .innerJoin('wp2_postmeta', 'wp3', 'wp.id = wp3.post_id')
      .innerJoin('wp2_posts', 'wp2', 'wp3.meta_value = wp2.id')
      .select([
        'wp.id AS id',
        'wp.post_date AS post_date',
        'wp.post_title AS post_title',
        'wp.guid AS guid',
        `DATE_FORMAT(wp.post_date, '%Y/%m/%d') AS date_slug`,
        'wp.post_name AS post_name',
        'wp2.guid AS thumbnail',
        'term_tag.slug AS slug2',
      ])
      .where('wp3.meta_key = :metaKey', { metaKey: '_thumbnail_id' })
      .andWhere('wp.post_status = :status', { status: 'publish' });

    if (tagSlug) {
      queryBuilder.innerJoin(
        (subQuery) =>
          subQuery
            .select(['wtr.object_id', 'wt.slug'])
            .from('wp2_term_relationships', 'wtr')
            .innerJoin(
              'wp2_term_taxonomy',
              'wtt',
              'wtr.term_taxonomy_id = wtt.term_taxonomy_id',
            )
            .innerJoin('wp2_terms', 'wt', 'wtt.term_id = wt.term_id')
            .where('wt.slug = :tagSlug', { tagSlug: escape(tagSlug) })
            .andWhere('wtt.taxonomy = :taxonomy', { taxonomy: 'post_tag' }),
        'term_tag',
        'wp.id = term_tag.object_id',
      );
    }

    queryBuilder
      .orderBy('wp.post_date', 'DESC')
      .take(limit)
      .skip((page - 1) * limit);

    return queryBuilder.getManyAndCount();
  }
}

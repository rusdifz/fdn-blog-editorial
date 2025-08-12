import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  In,
  Repository,
} from 'typeorm';

import { PostStatus } from 'src/common/enums/posts.enum';
import { BaseRepository } from 'src/common/repositories/base.repository';

import { WpKnrPlayer } from 'src/common/entities/knr-player.entity';
import { WpPosts, WpPostMeta } from '../article/entities/posts.entity';
import { IArticleDB } from '../article/interfaces/article.interface';

import { QueryListSyncData } from './v1/dto/request.dto';

@Injectable()
export class SyncDataRepository extends BaseRepository {
  constructor(
    @InjectRepository(WpPosts) private readonly posts: Repository<WpPosts>,
    @InjectRepository(WpPostMeta)
    private readonly postMeta: Repository<WpPostMeta>,
    @InjectRepository(WpKnrPlayer)
    private readonly knrPlayer: Repository<WpKnrPlayer>,
  ) {
    super();
  }

  async findPost(where: FindOptionsWhere<WpPosts>): Promise<WpPosts> {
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
        comment_count: true,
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
        author: {
          userMeta: true,
        },
        yoast: true,
      },
      where: {
        post_parent: 0,
        post_type: 'post',
      },
    };

    Object.assign(query.where, { ...where });

    const article = await this.posts.findOne(query);

    if (article && article?.author?.userMeta.length > 0) {
      article.author.userMeta = article.author.userMeta.filter(
        (dt) => dt.meta_key === 'description',
      );
    }

    return article;
  }

  async findPostList(props: QueryListSyncData): Promise<WpPosts[]> {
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
        author: {
          userMeta: true,
        },
        yoast: true,
      },
      where: {
        post_parent: 0,
        post_type: 'post',
        post_sync_elasticsearch: false,
      },
      // order: {
      //   post_modified: 'DESC',
      // },
      order: {
        ID: 'ASC',
      },
    };

    // pagination query
    query = await this.pagination(query, props);

    if (props.post_status) {
      Object.assign(query.where, { post_status: props.post_status });
    }

    if (props.post_date) {
      Object.assign(query.where, { post_date: props.post_date });
    }

    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (props.year && props.month) {
      // Filter tahun & bulan
      startDate = new Date(props.year, props.month - 1, 1, 0, 0, 0);
      endDate = new Date(props.year, props.month, 0, 23, 59, 59);
    } else if (props.year) {
      // Filter hanya tahun
      startDate = new Date(props.year, 0, 1, 0, 0, 0);
      endDate = new Date(props.year, 11, 31, 23, 59, 59);
    }

    if (startDate && endDate) {
      Object.assign(query.where, { post_date: Between(startDate, endDate) });
    }

    let posts = await this.posts.find(query);

    if (posts.length > 0) {
      posts = posts.map((post) => {
        if (post?.author?.userMeta.length > 0) {
          post.author.userMeta = post.author.userMeta.filter(
            (dt) => dt.meta_key === 'description',
          );
        }
        return post;
      });
    }

    return posts;
  }

  async findThumbnailPost(post_id: number): Promise<IArticleDB> {
    const queryThumbnail = this.postMeta
      .createQueryBuilder('mt')
      .select('guid')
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

  async changeStatusDoneSyncElasticsearch(post_id: number) {
    const queryUpdate = this.posts
      .createQueryBuilder()
      .update()
      .set({
        post_sync_elasticsearch: true,
      })
      .where(' ID = :id ', { id: post_id });

    return await queryUpdate.execute();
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
}

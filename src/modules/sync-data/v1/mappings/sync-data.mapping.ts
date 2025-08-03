import { Injectable } from '@nestjs/common';

import { dayjs, globalDate } from 'src/common/helpers/date';
import { replaceImage } from 'Src/common/helpers/image';
import { getImageUrl } from 'src/common/const/image.const';
import { toTitleCase } from 'src/common/helpers/string-manipulation';

import { ITaxonomy } from 'src/modules/taxonomy/interfaces/taxonomy.interface';
import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
} from 'src/modules/article/interfaces/article.interface';
import { WpPosts } from 'src/modules/article/entities/posts.entity';

@Injectable()
export class SyncDataMappingV1 {
  constructor() {}

  async mapDbToES(
    postEntity: WpPosts,
    categories: ITaxonomy[],
    tags: ITaxonomy[],
    parent_category: ITaxonomy,
    rendered_content: any[],
  ): Promise<IArticleEditorialES> {
    let seoMeta = {
      title: postEntity.post_title,
      description: postEntity.post_title,
      created_at: globalDate(postEntity.post_date),
      updated_at: globalDate(postEntity.post_modified),
      og: {
        title: postEntity.post_title,
        description: postEntity.post_title,
        image: '',
        image_source: '',
        image_meta: '',
      },
      twitter: {
        title: postEntity.post_title,
        description: postEntity.post_title,
        image: '',
        image_source: '',
      },
    };

    if (postEntity.yoast) {
      let ogImageMeta = null;

      if (postEntity.yoast?.open_graph_image_meta) {
        ogImageMeta = JSON.parse(postEntity.yoast.open_graph_image_meta);
      }

      seoMeta = {
        title: postEntity.yoast.title
          ? postEntity.yoast.title
          : postEntity.post_title,
        description: postEntity.yoast?.description
          ? postEntity.yoast.description
          : postEntity.post_title,
        created_at: globalDate(postEntity.yoast.created_at),
        updated_at: globalDate(postEntity.yoast.updated_at),
        og: {
          title: postEntity.yoast.open_graph_title
            ? postEntity.yoast.open_graph_title
            : postEntity.yoast.title,
          description: postEntity.yoast.open_graph_description
            ? postEntity.yoast.open_graph_description
            : postEntity.yoast.description,
          image: postEntity.yoast.open_graph_image_id
            ? replaceImage(postEntity.yoast.open_graph_image_id)
            : '',
          image_source: postEntity.yoast.open_graph_image_source
            ? postEntity.yoast.open_graph_image_source
            : '',
          image_meta: ogImageMeta
            ? JSON.stringify({
                ...ogImageMeta,
                url: replaceImage(ogImageMeta.url),
              })
            : '',
        },
        twitter: {
          title: postEntity.yoast.twitter_title
            ? postEntity.yoast.twitter_title
            : postEntity.yoast.title,
          description: postEntity.yoast.twitter_description
            ? postEntity.yoast.twitter_description
            : postEntity.yoast.description,
          image: postEntity.yoast.twitter_image
            ? replaceImage(postEntity.yoast.twitter_image)
            : '',
          image_source: postEntity.yoast.twitter_image_source
            ? postEntity.yoast.twitter_image_source
            : '',
        },
      };
    }

    return {
      id: Number(postEntity.ID),
      slug: postEntity.post_name,
      title: postEntity.post_title,
      post_date: globalDate(postEntity.post_date),
      post_modified: globalDate(postEntity.post_modified),
      excerpt: postEntity.post_excerpt,
      content: postEntity.post_content,
      rendered_content,
      thumbnail: postEntity.guid,
      comment_count: postEntity.comment_count,
      author: {
        id: Number(postEntity.author.ID),
        email: postEntity.author.user_email,
        username: postEntity.author.user_login,
        name: postEntity.author.display_name,
      },
      parent_cat_slugs: parent_category.slug,
      parent_category_slugs: [parent_category.slug],
      cat_slugs: categories
        .map((dt) => {
          return dt.slug;
        })
        .toString(),
      category_slugs: categories.map((dt) => {
        return dt.slug;
      }),
      tag_slugs: tags.map((dt) => {
        return dt.slug;
      }),
      seo_meta: seoMeta,
      created_at: globalDate(postEntity.post_date),
      updated_at: globalDate(postEntity.post_modified),
      created_at_num: dayjs(postEntity.post_date).unix(),
    };
  }

  async mapDbToEsPopular(
    postEntity: WpPosts,
    categories: ITaxonomy[],
    tags: ITaxonomy[],
    parent_category: ITaxonomy,
    sort: number,
  ): Promise<IArticlePopularEditorialEs> {
    return {
      id: Number(postEntity.ID),
      slug: postEntity.post_name,
      title: postEntity.post_title,
      excerpt: postEntity.post_excerpt,
      url:
        process.env.BLOG_HOSTNAME +
        '/blog/' +
        dayjs(postEntity.post_date).format('YYYY/MM/DD') +
        '/' +
        postEntity.post_name,
      image: getImageUrl(postEntity.guid)
        .replace('http://', 'https://')
        .replace(
          'imgcdn.femaledaily.com',
          'editorial.femaledaily.com/wp-content/uploads',
        ),
      author: {
        id: Number(postEntity.author.ID),
        email: postEntity.author.user_email,
        username: postEntity.author.user_login,
        name: postEntity.author.display_name,
      },
      comment_count: Number(postEntity.comment_count),
      parent_category_slugs: [parent_category.slug],
      category_slugs: categories.map((dt) => {
        return dt.slug;
      }),
      parent_category: parent_category
        ? [
            {
              name: toTitleCase(parent_category.slug.replace(/_/g, ' ')),
              slug: parent_category.slug,
            },
          ]
        : [],
      category:
        categories.length > 0
          ? categories.map((dt) => {
              return {
                name: toTitleCase(dt.slug.replace(/_/g, ' ')),
                slug: dt.slug,
              };
            })
          : [],
      category_slug: categories.length > 0 ? categories[0].slug : '',
      tag_slugs: tags.map((dt) => {
        return dt.slug;
      }),
      sort,
      created_at: dayjs(postEntity.post_date).toISOString(),
      updated_at: dayjs(postEntity.post_modified).toISOString(),
    };
  }
}

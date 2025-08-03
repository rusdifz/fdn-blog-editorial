import { toTitleCase } from '../../../../common/helpers/string-manipulation';
import { getImageUrl } from '../../../../common/const/image.const';
import { dayjs } from '../../../../common/helpers/date';
import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
} from '../../interfaces/article.interface';

export async function mapEsToArticlePopular(
  dt: IArticleEditorialES,
  sort: number,
): Promise<IArticlePopularEditorialEs> {
  return {
    id: Number(dt.id),
    slug: dt.slug,
    title: dt.title,
    excerpt: dt.excerpt,
    url:
      process.env.BLOG_HOSTNAME +
      '/blog/' +
      dayjs(dt.post_date).format('YYYY/MM/DD') +
      '/' +
      dt.slug,
    image: getImageUrl(dt.thumbnail)
      .replace('http://', 'https://')
      .replace(
        'imgcdn.femaledaily.com',
        'editorial.femaledaily.com/wp-content/uploads',
      ),
    author: {
      id: Number(dt.author.id),
      email: dt.author.email,
      username: dt.author.username,
      name: dt.author.name,
    },
    comment_count: Number(dt.comment_count),
    parent_category_slugs: dt.parent_category_slugs,
    category_slugs: dt.category_slugs,
    parent_category: dt.parent_category_slugs
      ? dt.parent_category_slugs.map((slug) => {
          return {
            name: toTitleCase(slug.replace(/_/g, ' ')),
            slug: slug,
          };
        })
      : [],
    category: dt.category_slugs
      ? dt.category_slugs.map((slug) => {
          return {
            name: toTitleCase(slug.replace(/_/g, ' ')),
            slug: slug,
          };
        })
      : [],
    category_slug: dt.category_slugs[0],
    tag_slugs: dt.tag_slugs,
    sort,
    created_at: dayjs(dt.created_at).toISOString(),
    updated_at: dayjs(dt.updated_at).toISOString(),
  };
}

import { IAuthorEditorial } from "src/modules/user/interfaces/user.interface";
import { IArticleEditorialES } from "../../interfaces/article.interface";

export class ResArticleDetail implements IArticleEditorialES{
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
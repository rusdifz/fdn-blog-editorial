import { PostJoinTable } from "../../../modules/article/entities/posts.entity"
import { ITaxonomy } from "../../../modules/taxonomy/interfaces/taxonomy.interface"
import { RespEditorialES } from "../dto/response.dto"

import { dayjs, globalDate} from "../../../common/helper/date.helper"
import { replaceImage } from "../../../common/helper/image.helper"

export async function mapDbToES(postEntity: PostJoinTable, categories: ITaxonomy[], tags: ITaxonomy[], parent_category: ITaxonomy): Promise<RespEditorialES> { 
    console.log();
    
    return {
        id:  postEntity.ID,
        slug: postEntity.post_name,
        title: postEntity.post_title,
        post_date: globalDate(postEntity.post_date),
        post_modified: globalDate(postEntity.post_modified),
        excerpt: postEntity.post_excerpt,
        content: postEntity.post_content,
        rendered_content: postEntity.rendered_content,
        thumbnail: postEntity.guid,
        comment_count: postEntity.comment_count,
        author: {
            id: postEntity.author.ID,
            email: postEntity.author.user_email,
            username: postEntity.author.user_login,
            name: postEntity.author.display_name
        },
        parent_cat_slugs: parent_category.slug,
        parent_category_slugs: [parent_category.slug],
        cat_slugs: categories.map(dt => { return dt.slug}).toString(),
        category_slugs: categories.map(dt => { return dt.slug}),
        tag_slugs: tags.map(dt=>{ return dt.slug }),
        seo_meta: {
            title: postEntity.yoast.title,
            description: postEntity.yoast.description,
            created_at: globalDate(postEntity.yoast.created_at),
            updated_at: globalDate(postEntity.yoast.updated_at),
            og: {
                title: postEntity.yoast.open_graph_title,
                description: postEntity.yoast.open_graph_description,
                image: postEntity.yoast.open_graph_image_id ? replaceImage(postEntity.yoast.open_graph_image_id) : '',
                image_source: postEntity.yoast.open_graph_image_source,
                image_meta: postEntity.yoast.open_graph_image_meta
            },
            twitter: {
                title: postEntity.yoast.twitter_title,
                description: postEntity.yoast.twitter_description,
                image: postEntity.yoast.twitter_image ? replaceImage(postEntity.yoast.twitter_image) : '',
                image_source: postEntity.yoast.twitter_image_source,
            }
        },
        created_at: globalDate(postEntity.post_date),
        updated_at: globalDate(postEntity.post_modified),
        created_at_num: dayjs(postEntity.post_date).unix()
    }

}
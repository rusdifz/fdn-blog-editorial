import { PostJoinTable } from "../../../modules/article/entities/posts.entity"
import { ITaxonomy } from "../../../modules/taxonomy/interfaces/taxonomy.interface"
import { RespEditorialES } from "../dto/response.dto"

import { dayjs, globalDate} from "../../../common/helpers/date"
import { replaceImage } from "../../../common/helpers/image"

export async function mapDbToES(postEntity: PostJoinTable, categories: ITaxonomy[], tags: ITaxonomy[], parent_category: ITaxonomy): Promise<RespEditorialES> { 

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
            image_meta: ''
        },
        twitter: {
            title: postEntity.post_title,
            description: postEntity.post_title,
            image: '',
            image_source: '',
        }
    }

    if(postEntity.yoast){

        let ogImageMeta = null

        if(postEntity.yoast?.open_graph_image_meta){
            ogImageMeta = JSON.parse(postEntity.yoast.open_graph_image_meta)
        }
        
        seoMeta = {
            title: postEntity.yoast.title ? postEntity.yoast.title : postEntity.post_title,
            description: postEntity.yoast?.description ? postEntity.yoast.description : postEntity.post_title,
            created_at: globalDate(postEntity.yoast.created_at),
            updated_at: globalDate(postEntity.yoast.updated_at),
            og: {
                title: postEntity.yoast.open_graph_title ? postEntity.yoast.open_graph_title : postEntity.yoast.title ,
                description: postEntity.yoast.open_graph_description ? postEntity.yoast.open_graph_description : postEntity.yoast.description,
                image: postEntity.yoast.open_graph_image_id ? replaceImage(postEntity.yoast.open_graph_image_id) : '',
                image_source: postEntity.yoast.open_graph_image_source ? postEntity.yoast.open_graph_image_source : '',
                image_meta: ogImageMeta ? JSON.stringify({ ...ogImageMeta, url: replaceImage(ogImageMeta.url )}) : ''
            },
            twitter: {
                title: postEntity.yoast.twitter_title ? postEntity.yoast.twitter_title : postEntity.yoast.title,
                description: postEntity.yoast.twitter_description ? postEntity.yoast.twitter_description : postEntity.yoast.description,
                image: postEntity.yoast.twitter_image ? replaceImage(postEntity.yoast.twitter_image) : '',
                image_source: postEntity.yoast.twitter_image_source ? postEntity.yoast.twitter_image_source : '',
            }
        }
    }

    return {
        id: Number(postEntity.ID),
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
            id: Number(postEntity.author.ID),
            email: postEntity.author.user_email,
            username: postEntity.author.user_login,
            name: postEntity.author.display_name
        },
        parent_cat_slugs: parent_category.slug,
        parent_category_slugs: [parent_category.slug],
        cat_slugs: categories.map(dt => { return dt.slug}).toString(),
        category_slugs: categories.map(dt => { return dt.slug}),
        tag_slugs: tags.map(dt=>{ return dt.slug }),
        seo_meta: seoMeta,
        created_at: globalDate(postEntity.post_date),
        updated_at: globalDate(postEntity.post_modified),
        created_at_num: dayjs(postEntity.post_date).unix()
    }

}
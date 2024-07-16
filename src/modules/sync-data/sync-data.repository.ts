import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    FindManyOptions,
    FindOneOptions,
    Repository,
} from 'typeorm';

import { 
    WpPosts, 
    WpPostMeta, 
    PostJoinTable 
} from '../article/entities/posts.entity';

import { WpUsers } from '../../common/entities/author.entity';

import { WpYoastIndexable } from '../../common/entities/yoast.entity';

import { PostStatus } from 'src/common/helper/enums/posts.enum';
import { dayjs } from 'src/common/helper/date.helper';
// import { SlugOrId } from '../../common/custom-type/detail.type';

@Injectable()
export class SyncDataRepository {
    constructor(
        @InjectRepository(WpPosts) private readonly posts: Repository<WpPosts>,
        @InjectRepository(WpPostMeta) private readonly postMeta: Repository<WpPostMeta>,
        @InjectRepository(WpUsers) private readonly users: Repository<WpUsers>,
        @InjectRepository(WpYoastIndexable) private readonly yoast: Repository<WpYoastIndexable>,
    ){}

    async checkPostScheduled(): Promise<PostJoinTable[]>{
        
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
                post_modified_gmt: true
            },
            where: {
                post_status: PostStatus.FUTURE_POST,
                post_parent: 0,
                post_type: 'post',
                post_date: dayjs().format('YYYY-MM-DD HH:mm:ss')
            },
            take: 10, 
            order: {
                post_modified: 'DESC'
            }
        }        

        let findArticles = await this.posts.find(queryList)

        let articles: PostJoinTable[] = []

        if(findArticles){

            for (const article of findArticles) {
                
                //query get author
                const queryAuthor: FindOneOptions<WpUsers> = {
                    select: {
                        ID: true, 
                        user_email: true, 
                        user_nicename: true
                    },
                    where: {
                        ID: article.post_author
                    }
                }
                
                //query get meta value for primary category
                const queryMetaPost: FindManyOptions<WpPostMeta>  = {
                    select: {
                        meta_value: true
                    }, 
                    where: {
                        post_id: article.ID,
                        meta_key: '_yoast_wpseo_primary_category'
                    },
                    order: {
                        meta_key: 'DESC'
                    }
                }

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
                        updated_at: true
                    },
                    where: {
                        object_id: article.ID
                    },
                    order: {
                        id: 'DESC'
                    }
                }

                //query for get featured image
                const queryThumbnail = this.postMeta
                .createQueryBuilder('mt')
                .select('p.guid as image')
                .innerJoin(WpPosts, 'p', 'p.ID = mt.meta_value')
                .where('mt.post_id = :id', { id: article.ID })
                .andWhere('mt.meta_key = :meta_key', { meta_key: '_thumbnail_id' })

                //execute query author, meta value, thumbnail
                const [author, metaPost, thumbnail, yoast] = await Promise.all([
                    this.users.findOne(queryAuthor),
                    this.postMeta.find(queryMetaPost),
                    queryThumbnail.getRawOne(),
                    this.yoast.find(queryYoast)
                ])

                article.guid = thumbnail ? thumbnail.image : ''
                
                Object.assign(article, {
                    author,
                    yoast: yoast,
                    primary_category_id: Number(metaPost[0].meta_value)
                })

                articles.push(article)
                
            }

        }

        return articles

    }

    async changeStatusPublishFuturePost(post_id: number){

        const queryUpdate = this.posts
        .createQueryBuilder()
        .update()
        .set({
            post_status: PostStatus.PUBLISH
        })
        .where(" ID = :id ", { id: post_id })

        return await queryUpdate.execute()

    }
    
}


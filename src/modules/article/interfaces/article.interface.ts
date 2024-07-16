export interface IEditorialES {
    id:  number
    slug: string
    title: string
    post_date: string
    post_modified: string
    excerpt: string
    content: string
    rendered_content: string[]
    thumbnail: string
    comment_count: number
    author: {
        id: number
        email: string
        username: string
        name: string
    }
    parent_cat_slugs: string
    parent_category_slugs: string[]
    cat_slugs: string
    category_slugs: string[]
    tag_slugs: string[]
    seo_meta: {
        title: string
        description: string
        created_at: string
        updated_at: string
        og: {
            title: string
            description: string
            image: string
            image_source: string
            image_meta: string
        },
        twitter: {
            title: string
            description: string
            image: string
            image_source: string
        }
    }
    created_at: string
    updated_at: string
    created_at_num: number
}

export interface IEditorialPopularES {
    popular: string
}
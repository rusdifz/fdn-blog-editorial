import { stripHtml } from "../../../common/helper/html.helper"
import { TaxonomyJoinTable } from "../entities/taxonomy.entity";
import { ITaxonomy } from "../interfaces/taxonomy.interface";

export async function mapDBtoResp(docs: any[]): Promise<ITaxonomy[]> {

    const data: ITaxonomy[] = docs.map( (dt: TaxonomyJoinTable) => {
        
        return {
            term_id: Number( dt.term_id),
            name: stripHtml(dt.name), 
            slug: dt.slug.replace(/[-]/g, "_"),
            slug_raw: dt.slug,
            parent: Number(dt.parent)
        }

    })

    return data
    
}

export async function mapDBtoRespDetail(dt: any): Promise<ITaxonomy> {
    return {
        term_id: Number( dt.term_id),
        name: stripHtml(dt.name), 
        slug: dt.slug.replace(/[-]/g, "_"),
        slug_raw: dt.slug,
        parent: Number(dt.parent)
    }
}
import { stripHtml } from 'src/common/helpers/html';
import { TaxonomyJoinTable } from '../entities/terms.entity';
import { ITaxonomy, ITaxonomyOptions } from '../interfaces/taxonomy.interface';

export class TaxonomyMappingv1 {
  constructor() {}

  async mapDBtoResp(docs: any[]): Promise<ITaxonomy[]> {
    const data: ITaxonomy[] = docs.map((dt: TaxonomyJoinTable) => {
      return {
        term_id: Number(dt.term_id),
        name: stripHtml(dt.name),
        slug: dt.slug.replace(/[-]/g, '_'),
        slug_raw: dt.slug,
        parent: Number(dt.parent),
      };
    });

    return data;
  }

  async mapDBtoRespDetail(dt: any): Promise<ITaxonomy> {
    return {
      term_id: Number(dt.term_id),
      name: stripHtml(dt.name),
      slug: dt.slug.replace(/[-]/g, '_'),
      slug_raw: dt.slug,
      parent: Number(dt.parent),
    };
  }

  async mapDbToRespOptions(
    db: TaxonomyJoinTable[],
  ): Promise<ITaxonomyOptions[]> {
    const resp = db.map((dt) => {
      return {
        taxonomy_id: dt.term_taxonomy_id,
        term_id: dt.term_id,
        name: dt.name,
        slug: dt.slug,
      };
    });

    return resp;
  }
}

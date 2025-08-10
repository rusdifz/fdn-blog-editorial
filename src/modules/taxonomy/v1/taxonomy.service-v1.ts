import { Injectable } from '@nestjs/common';

import {
  BreadcrumbDto,
  ITaxonomy,
  ITaxonomyOptions,
} from '../interfaces/taxonomy.interface';

import { TaxonomyMappingv1 } from '../mappings/taxonomy.mapping';
import { TaxonomyRepository } from '../taxonomy.repository';
import { ReqGetBlogOptions } from './dto/request.dto';

@Injectable()
export class TaxonomyServiceV1 {
  constructor(
    private readonly repository: TaxonomyRepository,
    private readonly taxonomyMappingV1: TaxonomyMappingv1,
  ) {}

  async getCategoriesByPostID(
    post_id: number,
  ): Promise<{ data: ITaxonomy[]; count: number }> {
    const findData = await this.repository.findTaxonomyListByPostID(
      post_id,
      'category',
    );

    const mapResp =
      findData.data.length > 0
        ? await this.taxonomyMappingV1.mapDBtoResp(findData.data)
        : [];

    return { data: mapResp, count: findData.count };
  }

  async getTagsByPostID(
    post_id: number,
  ): Promise<{ data: ITaxonomy[]; count: number }> {
    const findData = await this.repository.findTaxonomyListByPostID(
      post_id,
      'post_tag',
    );

    const mapResp =
      findData.data.length > 0
        ? await this.taxonomyMappingV1.mapDBtoResp(findData.data)
        : [];

    return { data: mapResp, count: findData.count };
  }

  async getTaxonomy(taxonomy_id: number): Promise<ITaxonomy> {
    if (taxonomy_id && taxonomy_id != 0) {
      const findData = await this.repository.findTaxonomyOne(taxonomy_id);
      return await this.taxonomyMappingV1.mapDBtoRespDetail(findData);
    }

    return null;
  }

  async getBreadcrumb(post_id: number, payload: any, parent_category: any) {
    // get data breadcrumb
    const findData = await this.repository.findBreadcrumb(
      post_id,
      payload.map((dt: any) => {
        return `'${dt.slug_raw}'`;
      }),
    );

    if (findData.length > 0) {
      let tempResp = null;
      let payloadData: any[] = [];

      for (const dt of findData) {
        const breadcrumbResp =
          await this.taxonomyMappingV1.mapDBtoRespDetail(dt);

        if (dt.term_id === parent_category.term_id) {
          delete breadcrumbResp.slug_raw;
          tempResp = breadcrumbResp;
        }

        payloadData.push(breadcrumbResp);
      }

      return this.childTaxonomy(
        payloadData,
        tempResp ? tempResp : parent_category,
      );
    }

    return null;
  }

  async getTaxonomyOptions(
    props: ReqGetBlogOptions,
  ): Promise<ITaxonomyOptions[]> {
    const findData = await this.repository.findOptions(
      props.keyword,
      props.type,
      props.limit,
    );

    return findData.length > 0
      ? await this.taxonomyMappingV1.mapDbToRespOptions(findData)
      : [];
  }

  private childTaxonomy(data: any[], parent: any): BreadcrumbDto {
    if (data.length > 0) {
      for (const dt of data) {
        if (parent.term_id == dt.parent) {
          if (!parent.parent) {
            parent['parent'] = 0;
          }

          parent['child'] = this.childTaxonomy(data, dt);
        }
      }
    }

    return parent;
  }
}

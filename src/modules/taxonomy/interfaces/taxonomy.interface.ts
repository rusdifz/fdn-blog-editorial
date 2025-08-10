export interface ITaxonomy {
  term_id?: number;
  name: string;
  slug: string;
  parent?: any;
  slug_raw?: any;
}

export class BreadcrumbDto {
  term_id: string;
  name: string;
  slug: string;
  parent: string;
  child?: BreadcrumbDto;
}

export interface ITaxonomyOptions {
  taxonomy_id: number;
  term_id: number;
  name: string;
  slug: string;
}

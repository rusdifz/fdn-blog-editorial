import { ApiProperty } from '@nestjs/swagger';

import {
  Meta,
  MetaNotFound,
  Pagination,
} from 'src/common/responses/common.response';

import {
  ResArticleCategoriesV1,
  ResArticleListV1,
  ResArticlePopularV1,
  ResArticleSynergyMediaV1,
  ResArticleTagsV1,
  ResArticleV1,
} from '../dto/response.dto';

import * as getArticleDetailDummy from '../dummy-json/current.get-article-detail.json';
import * as getArticleListDummy from '../dummy-json/current.get-article-list.json';
import * as getArticlePopularDummy from '../dummy-json/current.get-article-popular.json';
import * as getArticleSynergyMediaDummy from '../dummy-json/current.get-article-synergy-media.json';
import * as getArticleTagsDummy from '../dummy-json/current.get-article-tags.json';
import * as getArticleCategoriesDummy from '../dummy-json/current.get-article-categories.json';

export class SwgDetailArticleV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({ type: ResArticleV1, example: getArticleDetailDummy })
  data: ResArticleV1;
}

export class SwgDetailArticleNotFound {
  @ApiProperty()
  meta: MetaNotFound;

  @ApiProperty({ example: null })
  data: null | (() => ResArticleV1);
}

export class SwgListArticleV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({ type: [ResArticleListV1], example: getArticleListDummy })
  data: ResArticleListV1[];

  @ApiProperty()
  pagination: Pagination;
}

export class SwgArticlePopularV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({ type: [ResArticlePopularV1], example: getArticlePopularDummy })
  data: ResArticlePopularV1[];
}

export class SwgArticleSynergyMediaV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({
    type: [ResArticleSynergyMediaV1],
    example: getArticleSynergyMediaDummy,
  })
  data: ResArticleSynergyMediaV1[];
}

export class SwgArticleTagsV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({
    type: ResArticleTagsV1,
    example: getArticleTagsDummy,
  })
  data: ResArticleTagsV1;
}

export class SwgArticleCategoriesV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({
    type: ResArticleCategoriesV1,
    example: getArticleCategoriesDummy,
  })
  data: ResArticleCategoriesV1;
}

// export class SwgListArticleCampaignV1 {
//   @ApiProperty()
//   meta: Meta;

//   @ApiProperty({ type: [ResArticleCampaignV1], example: getArticleListDummy })
//   data: ResArticleCampaignV1[];

//   @ApiProperty()
//   pagination: Pagination;
// }

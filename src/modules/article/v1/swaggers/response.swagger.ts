import { ApiProperty } from '@nestjs/swagger';

import {
  Meta,
  MetaNotFound,
  Pagination,
} from 'src/common/responses/common.response';

import { ResArticleListV1, ResArticleV1 } from '../dto/response.dto';

import * as getArticleDetailDummy from '../dummy-json/current.get-article-detail.json';
import * as getArticleListDummy from '../dummy-json/current.get-article-list.json';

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

// export class SwgListArticleCampaignV1 {
//   @ApiProperty()
//   meta: Meta;

//   @ApiProperty({ type: [ResArticleCampaignV1], example: getArticleListDummy })
//   data: ResArticleCampaignV1[];

//   @ApiProperty()
//   pagination: Pagination;
// }

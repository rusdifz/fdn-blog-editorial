import { ApiProperty } from '@nestjs/swagger';

import { Meta } from 'src/common/responses/common.response';

import * as syncDataArticleDummy from '../dummy-json/current.sync-article.json';
import * as syncDataArticleBulkDummy from '../dummy-json/current.sync-article-bulk.json';
import { ResSyncDataArticleV1 } from '../dto/response.dto';

export class SwgSyncDataArticleV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({ type: ResSyncDataArticleV1, example: syncDataArticleDummy })
  data: ResSyncDataArticleV1;
}

export class SwgSyncDataArticleBulkV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({
    type: [ResSyncDataArticleV1],
    example: syncDataArticleBulkDummy,
  })
  data: ResSyncDataArticleV1[];
}

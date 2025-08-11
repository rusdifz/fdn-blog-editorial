import { ApiProperty } from '@nestjs/swagger';

import { Meta, MetaNotFound } from 'src/common/responses/common.response';
import { ResAuthorEditorialV1 } from '../dto/response.dto';

import * as getAuthorDetailDummy from '../dummy-json/current.get-author-detail.json';

export class SwgDetailAuthorV1 {
  @ApiProperty()
  meta: Meta;

  @ApiProperty({ type: ResAuthorEditorialV1, example: getAuthorDetailDummy })
  data: ResAuthorEditorialV1;
}

export class SwgDetailAuthorNotFound {
  @ApiProperty()
  meta: MetaNotFound;

  @ApiProperty({ example: null })
  data: null | (() => ResAuthorEditorialV1);
}

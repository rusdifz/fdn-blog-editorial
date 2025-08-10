import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { CommonHeaders } from 'src/common/decorators/header.decorator';
import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { TaxonomyServiceV1 } from './taxonomy.service-v1';
import { ReqGetBlogOptions } from './dto/request.dto';

@Controller({ path: 'taxonomy', version: '1' })
@UseGuards(HeaderGuard)
@CommonHeaders()
@ApiTags('Taxonomy')
export class TaxonomyControllerV1 {
  constructor(private readonly serviceV1: TaxonomyServiceV1) {}

  @ApiOperation({
    summary: 'Endpoint Get Options Blog',
    description: 'Endpoint get blog options',
  })
  // @ApiOkResponse(swgGetDetailArticleV1OK)
  // @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/options')
  async getArticleOptions(@Query() query: ReqGetBlogOptions) {
    return await this.serviceV1.getTaxonomyOptions(query);
  }
}

import {
  Controller,
  Get,
  Headers,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { HeadersDTO } from 'src/common/dto/headers.dto';

import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { CommonHeaders } from 'src/common/decorators/header.decorator';

import { ArticleServiceV1 } from './article.service-v1';
import {
  QueryArticleDetailDTO,
  ReqQueryArticleListDTO,
} from './dto/request.dto';

// import {
//   ReqGetArticleCampaignDTOV1,
//   ReqGetArticleHighlightDTOV1,
//   ReqGetArticleListDTOV1,
//   ReqGetArticleListPathDTOV1,
//   ReqGetArticleTrendingsDTOV1,
// } from './dto/request.dto';

import {
  swgGetDetailArticleNotFound,
  swgGetDetailArticleV1OK,
  swgGetListArticleV1OK,
  // swgGetListArticleCampaignOK,
} from './swaggers/endpoint.swagger';

//rusdi was here
@Controller({ path: 'article', version: '1' })
@UseGuards(HeaderGuard)
@CommonHeaders()
@ApiTags('Article')
export class ArticleControllerV1 {
  constructor(private readonly serviceV1: ArticleServiceV1) {}

  @ApiOperation({
    summary: 'Article List',
    description: 'Get Article List',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/')
  async getArticleList(
    @Query() query: ReqQueryArticleListDTO,
    @Headers() headers: HeadersDTO,
  ) {
    query.device = headers.device;

    return await this.serviceV1.getArticleList(query);
  }

  @ApiOperation({
    summary: 'Article List No Sponsored',
    description: 'Get Article List No Sponsored',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/no_sponsored')
  async getArticleListNoSponsored(
    @Query() query: ReqQueryArticleListDTO,
    @Headers() headers: HeadersDTO,
  ) {
    query.no_sponsored = true;
    query.device = headers.device;

    return await this.serviceV1.getArticleList(query);
  }

  @ApiOperation({
    summary: 'Article detail with slug or id',
    description: 'Get detail Article  with slug or id',
  })
  @ApiOkResponse(swgGetDetailArticleV1OK)
  @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/:slugorid')
  async getArticleDetail(
    @Param('slugorid') slugorid: string,
    @Headers() headers: HeadersDTO,
  ) {
    return await this.serviceV1.getArticleDetail(slugorid, headers.device);
  }
}

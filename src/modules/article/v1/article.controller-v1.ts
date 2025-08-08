import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { ArticleServiceV1 } from './article.service-v1';

// import {
//   ReqGetArticleCampaignDTOV1,
//   ReqGetArticleHighlightDTOV1,
//   ReqGetArticleListDTOV1,
//   ReqGetArticleListPathDTOV1,
//   ReqGetArticleTrendingsDTOV1,
// } from './dto/request.dto';

import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { CommonHeaders } from 'src/common/decorators/header.decorator';
// import {
//   swgGetDetailArticleNotFound,
//   swgGetDetailArticleOK,
//   swgGetListArticleOK,
//   swgGetListArticleCampaignOK,
// } from './swaggers/endpoint.swagger';
// import { SearchArticlesDTO } from '../dto/article.dto';

//rusdi was here
@Controller({ path: 'article', version: '1' })
@UseGuards(HeaderGuard)
@CommonHeaders()
@ApiTags('Article')
export class ArticleControllerV1 {
    constructor(
        private readonly serviceV1: ArticleServiceV1
    ){}

    @ApiOperation({
    summary: 'Article detail with parent category',
    description: 'Get detail Article  with parent category and child category',
  })
//   @ApiOkResponse(swgGetDetailArticleOK)
//   @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/:slugorid')
  async getArticleDetail(@Param('slugorid') slugorid: string, @Query() query: any) {
     if (query.html && query.html.trim() == "1") {
    //   return res.render("article_detail", {
    //     base_url: process.env.base_url,
    //     content: doc.content,
    //   });
    }
    return await this.serviceV1.getArticleDetail(slugorid);
    
  }

}

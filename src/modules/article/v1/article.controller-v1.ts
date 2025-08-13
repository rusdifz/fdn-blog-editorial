import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { HeadersDTO } from 'src/common/dto/headers.dto';
import { SlugOrId } from 'src/common/custom-type/detail.type';

import { HeaderGuard } from 'src/middleware/guard/header.guard';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import { ArticleServiceV1 } from './article.service-v1';

import {
  ReqGetQueryArticleListDTO,
  ReqGetQueryArticleListByTagDTO,
  ReqGetQueryArticlePopularDTO,
  ReqGetQueryArticleListByTagsDTO,
  ReqGetQueryArticleListByCategoryDTO,
  ReqGetQueryArticleCategoriesDTO,
  ReqGetQueryArticleListByAuthorDTO,
  ReqGetQueryArticleListByDateDTO,
  ReqGetArticleByTagBrandSlug,
  ReqGetArticleCategoryVideo,
} from './dto/request.dto';

import {
  swgGetArticlePopularV1OK,
  swgGetDetailArticleNotFound,
  swgGetDetailArticleV1OK,
  swgGetListArticleV1OK,
  swgGetArticleSynergyMediaV1OK,
  swgGetArticleTagsV1OK,
  swgGetArticleCategoriesV1OK,
  swgGetListEmptyNoContent,
  swgGetListArticleBrandsSimilarV1OK,
  swgGetListArticleVideoBlogV1OK,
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
    summary: 'Endpoint Article List',
    description: 'Get Article List',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/')
  async getArticleList(
    @Query() query: ReqGetQueryArticleListDTO,
    @Headers() headers: HeadersDTO,
  ) {
    query.device = headers.device;

    return await this.serviceV1.getArticleList(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article List No Sponsored',
    description: 'Get Article List No Sponsored',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/no_sponsored')
  async getArticleListNoSponsored(
    @Query() query: ReqGetQueryArticleListDTO,
    @Headers() headers: HeadersDTO,
  ) {
    query.no_sponsored = true;
    query.device = headers.device;

    return await this.serviceV1.getArticleList(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Popular',
    description: 'Get Article Popular',
  })
  @ApiOkResponse(swgGetArticlePopularV1OK)
  @Get('/popular')
  async getArticlePopular(@Query() query: ReqGetQueryArticlePopularDTO) {
    return await this.serviceV1.getArticlePopular(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Synergy Media',
    description: 'Get Article Synergy Media',
  })
  @ApiOkResponse(swgGetArticleSynergyMediaV1OK)
  @Get('/synergy_media')
  async getArticleSynergyMedia() {
    return await this.serviceV1.getArticleSynergyMedia();
  }

  @ApiOperation({
    summary: 'Endpoint Article By Tag',
    description: 'Get Article By Tag',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/tag/:tag_slug')
  async getArticleByTag(
    @Query() query: ReqGetQueryArticleListByTagDTO,
    @Param('tag_slug') tagSlug: string,
  ) {
    if (!tagSlug || tagSlug === undefined) {
      throw new BadRequestException('slug is empty');
    }

    return await this.serviceV1.getArticleListByTag(query, tagSlug);
  }

  @ApiOperation({
    summary: 'Endpoint Article By Tags Slugs',
    description: 'Get Article By Tags Slugs',
  })
  @ApiOkResponse(swgGetArticleTagsV1OK)
  @Get('/tags')
  async getArticleTags(@Query() query: ReqGetQueryArticleListByTagsDTO) {
    return await this.serviceV1.getArticleListByTags(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Review',
    description: 'Get Article On Review Page',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @ApiNoContentResponse(swgGetListEmptyNoContent)
  @Get('/review')
  async getArticleReviewPage(@Query() query: ReqGetQueryArticleListByTagsDTO) {
    return await this.serviceV1.getArticleReviewPage(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Video Blog',
    description: 'Endpoint get article video blog',
  })
  @ApiOkResponse(swgGetListArticleVideoBlogV1OK)
  @Get('/category/video')
  async getArticleCategoryVideo(@Query() query: ReqGetArticleCategoryVideo) {
    return await this.serviceV1.getArticleVideoBlog(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Video Blog with slug',
    description: 'Endpoint get article video blog with slug',
  })
  @ApiOkResponse(swgGetListArticleVideoBlogV1OK)
  @Get('/category/video/:slug')
  async getArticleCategoryVideoSlug(
    @Query() query: ReqGetArticleCategoryVideo,
  ) {
    return await this.serviceV1.getArticleVideoBlog(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Category Video Blog by Tag',
    description: 'Endpoint get article category video blog by tag',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/category/video/tag/:tag_slug')
  async getArticleCategoryVideoByTag(
    @Query() query: ReqGetArticleCategoryVideo,
    @Param('tag_slug') tag_slug: string,
  ) {
    if (!tag_slug || tag_slug === undefined) {
      throw new BadRequestException('Slug Tag Required');
    }

    query.tag_slug = tag_slug;

    return await this.serviceV1.getArticleVideoBlog(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article List Category',
    description: 'Get Article By Category Slug',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @Get('/category/:category_slug')
  async getArticleListByCategorySlug(
    @Query() query: ReqGetQueryArticleListByCategoryDTO,
    @Param('category_slug') category_slug: string,
  ) {
    if (!category_slug || category_slug === undefined) {
      throw new BadRequestException('slug is empty');
    }
    return await this.serviceV1.getArticleListByCategory(query, category_slug);
  }

  @ApiOperation({
    summary: 'Endpoint Article By Categories',
    description: 'Get Article By Categories Slugs',
  })
  @ApiOkResponse(swgGetArticleCategoriesV1OK)
  @Get('/categories')
  async getArticleCategories(@Query() query: ReqGetQueryArticleCategoriesDTO) {
    return await this.serviceV1.getArticleCategories(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article List Author',
    description: 'Get Article By Author Name',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @ApiNoContentResponse(swgGetListEmptyNoContent)
  @Get('/author/:author')
  async getArticleListByAuthorName(
    @Query() query: ReqGetQueryArticleListByAuthorDTO,
    @Param('author') author: string,
  ) {
    if (!author || author === undefined) {
      throw new BadRequestException('author is empty');
    }
    return await this.serviceV1.getArticleListByAuthor(query, author);
  }

  @ApiOperation({
    summary: 'Endpoint Article List Date',
    description: 'Get Article By Date',
  })
  @ApiOkResponse(swgGetListArticleV1OK)
  @ApiNoContentResponse(swgGetListEmptyNoContent)
  @Get('/date')
  async getArticleListByDate(@Query() query: ReqGetQueryArticleListByDateDTO) {
    return await this.serviceV1.getArticleListByDate(query);
  }

  //get preview article
  @ApiOperation({
    summary: 'Endpoint Article Preview',
    description: 'Endpoint to get article preview data before publishing',
  })
  @ApiOkResponse(swgGetDetailArticleV1OK)
  @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/preview/:id')
  async getPreviewArticle(@Param('id') slugorid: string) {
    return await this.serviceV1.getPreviewArticle(slugorid);
  }

  @ApiOperation({
    summary: 'Article detail with slug or id',
    description: 'Get detail Article  with slug or id',
  })
  @ApiOkResponse(swgGetDetailArticleV1OK)
  @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/:slugorid')
  async getArticleDetail(
    @Param('slugorid') slugorid: SlugOrId,
    @Headers() headers: HeadersDTO,
  ) {
    return await this.serviceV1.getArticleDetail(slugorid, headers.device);
  }

  @ApiOperation({
    summary: 'Endpoint Article Tag Brand Slug Method POST',
    description: 'Endpoint get article tag brand slug Method POST',
  })
  @ApiOkResponse(swgGetListArticleBrandsSimilarV1OK)
  @Post('/brands/similar_article')
  async getArticleSlugTagByBody(@Body() query: ReqGetArticleByTagBrandSlug) {
    return await this.serviceV1.getArticleByTagBrandSlug(query);
  }

  @ApiOperation({
    summary: 'Endpoint Article Tag Brand Slug Method GET',
    description: 'Endpoint get article tag brand slug Method GET',
  })
  @ApiOkResponse(swgGetDetailArticleV1OK)
  @ApiNotFoundResponse(swgGetDetailArticleNotFound)
  @Get('/brands/similar_article')
  async getArticleSlugTag(@Query() query: ReqGetArticleByTagBrandSlug) {
    return await this.serviceV1.getArticleByTagBrandSlug(query);
  }
}

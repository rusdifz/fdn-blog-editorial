import {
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
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { HeadersDTO } from 'src/common/dto/headers.dto';

import { HeaderGuard } from 'src/middleware/guard/header.guard';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import {
  ReqBodyCreateCommentArticleDTO,
  ReqGetQueryCommentArticleListDTO,
} from './dto/request.dto';

// import {
//   swgGetDetailCommentNotFound,
//   swgGetDetailCommentV1OK,
//   swgGetListCommentV1OK,
//   swgCreateCommentOK,
// } from './swaggers/endpoint.swagger';

import { CommentServiceV1 } from './comment.service-v1';

//rusdi was here
@Controller({ path: 'comment', version: '1' })
@UseGuards(HeaderGuard)
@CommonHeaders()
@ApiTags('Comments')
export class CommentControllerV1 {
  constructor(private readonly serviceV1: CommentServiceV1) {}

  @ApiOperation({
    summary: 'Endpoint Get List Comment',
    description: 'Get Comment List',
  })
  //   @ApiOkResponse(swgGetListCommentV1OK)
  @Get('/')
  async getCommentList(@Query() query: ReqGetQueryCommentArticleListDTO) {
    return await this.serviceV1.getCommentList(query);
  }

  @ApiOperation({
    summary: 'Endpoint Get Comment Detail',
    description: 'Get Comment Detail',
  })
  //   @ApiOkResponse(swgGetDetailCommentV1OK)
  //   @ApiNotFoundResponse(swgGetDetailCommentNotFound)
  @Get('/:comment_id')
  async getCommentDetail(@Param('comment_id') comment_id: string) {
    return await this.serviceV1.getCommentDetail(Number(comment_id));
  }

  @ApiOperation({
    summary: 'Endpoint Create Comment',
    description: 'Get Create Comment',
  })
  //   @ApiOkResponse(swgCreateCommentV1OK)
  @Post('/')
  async createComment(
    @Body() body: ReqBodyCreateCommentArticleDTO,
    @Headers() headers: HeadersDTO,
  ) {
    return await this.serviceV1.createComment(body, headers.user);
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
} from '@nestjs/common';

import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { HeaderGuard } from 'src/middleware/guard/header.guard';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import {
  swgGetDetailAuthorNotFound,
  swgGetDetailAuthorV1OK,
} from './swaggers/endpoint.swagger';

import { UserServiceV1 } from './user.service-v1';

//rusdi was here
@Controller({ path: 'author', version: '1' })
// @UseGuards(HeaderGuard)
@CommonHeaders()
@ApiTags('Author')
export class UserControllerV1 {
  constructor(private readonly serviceV1: UserServiceV1) {}

  @ApiOperation({
    summary: 'Get Author Detail',
    description: 'Get author detail by username',
  })
  @ApiOkResponse(swgGetDetailAuthorV1OK)
  @ApiNotFoundResponse(swgGetDetailAuthorNotFound)
  @Get('/:username')
  async getArticleDetail(@Param('username') username: string) {
    if (!username || username === '') {
      throw new BadRequestException('username must be exist');
    }
    return await this.serviceV1.getAuthorByUsername(username);
  }
}

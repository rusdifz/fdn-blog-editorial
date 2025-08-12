import { ApiResponseOptions } from '@nestjs/swagger';
import {
  SwgSyncDataArticleV1,
  SwgSyncDataArticleBulkV1,
} from './response.swagger';

export const swgSyncDataArticleV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgSyncDataArticleV1,
};

export const swgSyncDataArticleBulkV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgSyncDataArticleBulkV1,
};

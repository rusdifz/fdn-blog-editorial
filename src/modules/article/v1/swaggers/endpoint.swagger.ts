import { ApiResponseOptions } from '@nestjs/swagger';
import {
  SwgDetailArticleNotFound,
  SwgDetailArticleV1,
  // SwgListArticleCampaignV1,
  SwgListArticleV1,
} from './response.swagger';

export const swgGetDetailArticleNotFound: ApiResponseOptions = {
  description: 'Not Found',
  type: SwgDetailArticleNotFound,
};

export const swgGetDetailArticleV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgDetailArticleV1,
};

export const swgGetListArticleV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgListArticleV1,
};

// export const swgGetListArticleCampaignOK: ApiResponseOptions = {
//   description: 'success',
//   type: SwgListArticleCampaignV1,
// };

import { ApiResponseOptions } from '@nestjs/swagger';
import {
  SwgDetailArticleNotFound,
  SwgDetailArticleV1,
  SwgArticleSynergyMediaV1,
  SwgListArticleV1,
  SwgArticlePopularV1,
  SwgArticleTagsV1,
  SwgArticleCategoriesV1,
  SwgArticleListNoContent,
  SwgListArticleBrandsSimilarV1,
  SwgListArticleVideoBlogV1,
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

export const swgGetArticlePopularV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgArticlePopularV1,
};

export const swgGetArticleSynergyMediaV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgArticleSynergyMediaV1,
};

export const swgGetArticleTagsV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgArticleTagsV1,
};

export const swgGetArticleCategoriesV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgArticleCategoriesV1,
};

export const swgGetListEmptyNoContent: ApiResponseOptions = {
  description: 'List Empty',
  type: SwgArticleListNoContent,
};

export const swgGetListArticleBrandsSimilarV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgListArticleBrandsSimilarV1,
};

export const swgGetListArticleVideoBlogV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgListArticleVideoBlogV1,
};

// export const swgGetListArticleCampaignOK: ApiResponseOptions = {
//   description: 'success',
//   type: SwgListArticleCampaignV1,
// };

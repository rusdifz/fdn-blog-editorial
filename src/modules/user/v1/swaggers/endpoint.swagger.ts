import { ApiResponseOptions } from '@nestjs/swagger';

import { SwgDetailAuthorNotFound, SwgDetailAuthorV1 } from './response.swagger';

export const swgGetDetailAuthorNotFound: ApiResponseOptions = {
  description: 'Not Found',
  type: SwgDetailAuthorNotFound,
};

export const swgGetDetailAuthorV1OK: ApiResponseOptions = {
  description: 'success',
  type: SwgDetailAuthorV1,
};

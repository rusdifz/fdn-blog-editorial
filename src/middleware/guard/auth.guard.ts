import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { HttpStatusCode } from 'axios';

import { httpPost } from '../../common/helpers/http';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly authUrl = process.env.AUTH_SERVICE;
  private readonly csrfUrl = process.env.CSRF_SERVICE;

  constructor() {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authorization = request.headers.authorization;
    const csrfToken = request.headers['csrf-token'];

    if (!authorization) {
      throw new UnauthorizedException();
    }

    if (!csrfToken) {
      throw new HttpException('CSRF token error', 419);
    }

    const dataAuth = {
      type: 'decode',
      token: authorization,
    };

    const dataCsrf = {
      module: process.env.CSRF_MODULE_GB_COMMENT,
    };

    try {
      const [guardAuth, guardCsrf] = await Promise.all([
        httpPost(this.authUrl, '', dataAuth),
        httpPost(
          this.csrfUrl,
          '',
          dataCsrf,
          request.headers['authorization'],
          csrfToken,
        ),
      ]);

      // conditional before 498 is live on production :(
      if (process.env.ENV === 'development') {
        if (guardAuth.meta.code != 200) {
          throw new UnauthorizedException();
        }
        // get auth service response
        request.headers['user'] = guardAuth.data;
      } else {
        if (guardAuth.statusCode != 200) {
          throw new UnauthorizedException();
        }
        // get lambda response
        request.headers['user'] = guardAuth.body;
      }

      if (guardCsrf.meta.code != 200) {
        // console.log('resp csrf guard : ', guardCsrf);
        throw new HttpException('CSRF token error', 419);
      }

      return true;
    } catch (error) {
      console.log('error guard', error);

      if (error.response.status === HttpStatusCode.BadRequest) {
        throw new BadRequestException(
          error.response.data.error_data[0].message,
        );
      }

      if (error.response.status === HttpStatusCode.Unauthorized) {
        throw new UnauthorizedException();
      }

      if (error.response.status === 410 || error.response.status === 498) {
        throw new HttpException(
          error.response.data.meta.msg,
          error.response.status,
        );
      }

      if (error.status === 419) {
        console.log('csrf API err -> ');
        console.log(error);
        throw new HttpException('CSRF token error', 419);
      }

      throw new HttpException(error.response, error.status);
    }
  }
}

import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
  } from '@nestjs/common';
  import { Response } from 'express';
  import * as Sentry from '@sentry/node';

  import { httpStatusError } from '../../common/helpers/http';
//   import { httpStatus } from '../../common/const/http-status.const';
//   import { ErrorData } from '../../common/interfaces/error-data.interface';

  import { sentryException } from '../helpers/sentry';
  
  @Catch()
  export class ResponseErrorInterceptor implements ExceptionFilter {
   
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest();
        const response = ctx.getResponse<Response>();
        const message = exception.message;

        // check if exception has method getStatus
        let status: number;
        if (typeof exception.getStatus === 'function') {
            // get status code
            status = exception.getStatus();
        } else {
            // default status code
            status = 500;
        }

        // check if exception has method getResponse
        let error: any;
        if (typeof exception.getResponse === 'function') {
            // get error response
            const resException = exception.getResponse();

            // if error response is object, get from message property. if not object get from itself
            error =
                typeof resException === 'object'
                    ? resException['message']
                    : resException;
        } else {
            // default error response message
            error = message;
        }

        // print error
        console.log(exception);

        // breakdown exception on sentry
        Sentry.init({
            dsn: process.env.SENTRY_DSN,
            environment: process.env.ENV,
        });

        sentryException(request, message, status, exception);

        // build response
        response
            .status(status)
            .json(
                httpStatusError(
                    status,
                    status !== 500
                        ? message
                        : 'Something went wrong. Please try again.',
                    error,
                ),
            );
    }

  }
  
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// import { writeFileSync } from 'fs';
// import * as sentry from '@sentry/node';
import { ResponseSuccessInterceptor, ResponseErrorInterceptor } from '@fdn/api-lib-nest';
// import {
//   HeaderGuard,
//   ResponseErrorInterceptor,
//   ResponseSuccessInterceptor,
// } from '@fdn/api-lib';
import { AppModule } from './app.module';

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule);

  // sentry.init({
  //   dsn: process.env.SENTRY_DSN,
  //   environment: process.env.ENV,
  // });
  // app.use(sentry.Handlers.requestHandler());
  
  app.useGlobalPipes(
    new ValidationPipe({ 
      transform: true, 
      whitelist: true,
      validateCustomDecorators: true,
      transformOptions: { enableImplicitConversion: true } 
    }),
  );

  app.useGlobalInterceptors(new ResponseSuccessInterceptor());
  app.useGlobalFilters(new ResponseErrorInterceptor(process.env.SENTRY_DSN, process.env.ENV));

  app.setGlobalPrefix('blog');
  
  app.enableCors();

  await app.listen(3000);

}
bootstrap();

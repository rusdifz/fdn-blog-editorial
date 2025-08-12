import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'fs';
import * as sentry from '@sentry/node';

import { ResponseSuccessInterceptor } from './middleware/interceptor/response-success.interceptor';
import { ResponseErrorInterceptor } from './middleware/interceptor/response-error.interceptor';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.ENV,
  });

  app.use(sentry.Handlers.requestHandler());

  app.enableVersioning({
    type: VersioningType.URI,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      validateCustomDecorators: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new ResponseSuccessInterceptor());
  app.useGlobalFilters(new ResponseErrorInterceptor());

  app.setGlobalPrefix('blog');

  app.enableCors();

  // build docs, do not forget to change description
  const config = new DocumentBuilder()
    .setTitle('API Editorial Blog')
    .setDescription(
      `Editorial API description <br><br>
        **Base URL** <br><br>
        **Development** <br>https://api-dev-new.femaledaily.net <br><br>
        **Staging**     <br>https://api-canary-new.femaledaily.com <br><br>
        **Production**  <br>https://api-new.femaledaily.com <br><br>`,
    )
    .setVersion('1.0')
    .addServer('https://api-dev-new.femaledaily.net/app', 'Development')
    .addServer('https://api-canary-new.femaledaily.com/app', 'Staging')
    .addServer('https://api-new.femaledaily.com/app', 'Production')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);

  // generate docs on file
  writeFileSync('./fdn-blog-editorial.json', JSON.stringify(document, null, 2));

  await app.listen(3000);
}
bootstrap();

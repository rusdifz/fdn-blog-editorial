import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// import { writeFileSync } from 'fs';
import { ResponseSuccessInterceptor } from './middleware/interceptor/response-success.interceptor';
import { ResponseErrorInterceptor } from './middleware/interceptor/response-error.interceptor';

import { AppModule } from './app.module';

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(
    new ValidationPipe({ 
      transform: true, 
      whitelist: true,
      validateCustomDecorators: true,
      transformOptions: { enableImplicitConversion: true } 
    }),
  );

  app.useGlobalInterceptors(new ResponseSuccessInterceptor());
  app.useGlobalFilters(new ResponseErrorInterceptor());

  app.setGlobalPrefix('blog');
  
  app.enableCors();

  await app.listen(3000);

}
bootstrap();

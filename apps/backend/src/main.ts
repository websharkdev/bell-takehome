import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });

  app.setGlobalPrefix('api');

  const openApi = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('The Tech Library API')
      .setDescription('Product catalog and wishlist API')
      .setVersion('1.0')
      .build(),
  );

  app.use(
    '/docs',
    apiReference({
      content: openApi,
    }),
  );

  await app.listen(3000);
  console.log('Backend running on http://localhost:3000');
  console.log('API docs at http://localhost:3000/docs');
}
bootstrap();

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { API_PREFIX } from '@bell/shared';

/**
 * HTTP setup shared by `main.ts` and the HTTP-level tests, so tests exercise
 * the same prefix and validation rules as the running server.
 */
export function configureApp(app: INestApplication): void {
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });

  app.setGlobalPrefix(API_PREFIX);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
}

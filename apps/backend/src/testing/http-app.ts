import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { configureApp } from '../app.setup';

export type HttpTestApp = {
  app: INestApplication;
  request: (path: string, init?: RequestInit) => Promise<Response>;
  close: () => Promise<void>;
};

/** Boots a module on a random port with the same global setup as `main.ts`. */
export async function createHttpTestApp(
  module: Type<unknown>,
): Promise<HttpTestApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [module],
  }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();

  return {
    app,
    request: (path, init) => fetch(`${baseUrl}${path}`, init),
    close: () => app.close(),
  };
}

export function postJson(body: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

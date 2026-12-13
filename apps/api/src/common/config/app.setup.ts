import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { Env } from './env.validation';

/** HTTP-level setup shared by main.ts and the e2e tests. */
export function configureApp(app: NestExpressApplication): void {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  if (config.get('NODE_ENV', { infer: true }) === 'production') {
    // Render puts a proxy in front of the app. Without this, every visitor shares the proxy's IP
    // and therefore one rate limit.
    app.set('trust proxy', 1);
  }

  // Room for a maximum-length pasted resume in a 3-byte script such as Thai or Burmese.
  app.useBodyParser('json', { limit: '300kb' });

  app.use(
    helmet({
      // Swagger UI at /docs needs inline scripts/styles; everything else is JSON.
      contentSecurityPolicy: {
        directives: {
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'validator.swagger.io'],
        },
      },
    }),
  );

  const origins = config
    .get('WEB_ORIGIN', { infer: true })
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''));
  app.enableCors({ origin: origins, credentials: true });

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('JobPilot API')
      .setDescription(
        'AI job application tracker. Success: `{ success: true, message, data }`. Error: `{ success: false, code, message }`.',
      )
      .setVersion('0.1.0')
      .addBearerAuth()
      .build(),
  );
  SwaggerModule.setup('docs', app, document, { customSiteTitle: 'JobPilot API docs' });
}

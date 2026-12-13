import { Body, Controller, Get, Post } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { IsString, MinLength } from 'class-validator';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { Public } from '../src/common/decorators/public.decorator';
import { ResponseMessage } from '../src/common/decorators/response-message.decorator';
import { AppNotFoundException } from '../src/common/errors/app.exception';
import { ErrorCode } from '../src/common/errors/error-codes';

class EchoDto {
  @IsString()
  @MinLength(3)
  name!: string;
}

/** Test-only routes that exercise the global pipe, interceptor and filter. */
@Public()
@Controller('__test')
class TestController {
  @Post('echo')
  @ResponseMessage('Echoed')
  echo(@Body() dto: EchoDto): EchoDto {
    return dto;
  }

  @Get('missing-job')
  missing(): never {
    throw new AppNotFoundException(ErrorCode.JOB_NOT_FOUND, 'Job not found');
  }

  @Get('boom')
  boom(): never {
    throw new Error('secret internals');
  }
}

describe('App (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [TestController],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns the raw { ok: true }', async () => {
    await request(app.getHttpServer()).get('/health').expect(200).expect({ ok: true });
  });

  it('wraps successful responses in the envelope', async () => {
    const res = await request(app.getHttpServer())
      .post('/__test/echo')
      .send({ name: 'Acme' })
      .expect(201);
    expect(res.body).toEqual({ success: true, message: 'Echoed', data: { name: 'Acme' } });
  });

  it('returns VALIDATION_ERROR for an invalid body', async () => {
    const res = await request(app.getHttpServer())
      .post('/__test/echo')
      .send({ name: 'A', extra: true })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.message).toMatch(/name must be longer than or equal to 3 characters/);
    expect(res.body.message).toMatch(/property extra should not exist/);
  });

  it('returns typed error codes from AppException', async () => {
    await request(app.getHttpServer())
      .get('/__test/missing-job')
      .expect(404)
      .expect({ success: false, code: 'JOB_NOT_FOUND', message: 'Job not found' });
  });

  it('returns NOT_FOUND for unknown routes', async () => {
    const res = await request(app.getHttpServer()).get('/nope').expect(404);
    expect(res.body).toMatchObject({ success: false, code: 'NOT_FOUND' });
  });

  it('hides unexpected errors behind INTERNAL_ERROR', async () => {
    await request(app.getHttpServer())
      .get('/__test/boom')
      .expect(500)
      .expect({ success: false, code: 'INTERNAL_ERROR', message: 'Something went wrong' });
  });

  it('serves Swagger UI at /docs and the OpenAPI JSON', async () => {
    const html = await request(app.getHttpServer()).get('/docs').expect(200);
    expect(html.text).toContain('swagger-ui');
    const spec = await request(app.getHttpServer()).get('/docs-json').expect(200);
    expect(spec.body.info.title).toBe('JobPilot API');
    expect(spec.body.paths).toHaveProperty('/health');
  });

  it('sets security headers via helmet', async () => {
    const res = await request(app.getHttpServer()).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { configurarSwagger } from './common/swagger/swagger.config';
import { obterOrigensPermitidas } from './common/cors.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe());
  app.setGlobalPrefix('/v1/api');

  // CORS: necessário para o app Ionic (navegador e WebView do Android).
  app.enableCors({
    origin: obterOrigensPermitidas(process.env.CORS_ORIGINS),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  });

  // Documentação da API em http://localhost:3000/docs
  configurarSwagger(app);

  // Permite que o celular alcance a API pelo IPv4 do computador na rede local.
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
void bootstrap();

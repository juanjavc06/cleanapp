import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';


import * as dotenv from 'dotenv';
import { ValidationPipe } from '@nestjs/common';
import { FileStorageInterface } from './modules/storage/application/interfaces/file-storage.interface';
import { Express } from 'express';


dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // elimina propiedades no definidas en el DTO
      forbidNonWhitelisted: true, // lanza error si hay propiedades extra
      transform: true, // convierte tipos usando class-transformer
    }),
  );

  app.enableCors({
    // credentials
    origin: true,
    credentials: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    optionsSuccessStatus: 200
  });

  // Test storage adapter on startup
  const storage = app.get<FileStorageInterface>('FileStorageInterface');
  try {
    await storage.uploadFile(
      {
        fieldname: 'file',
        originalname: 'test.txt',
        encoding: '7bit',
        mimetype: 'text/plain',
        size: 0,
        buffer: Buffer.from(''),
        destination: '',
        filename: '',
        path: '',
        stream: undefined as any,
      } as Express.Multer.File,
      "",
      'test'
    );
  } catch (err) {
    console.error('Storage test failed:', err);
  }

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

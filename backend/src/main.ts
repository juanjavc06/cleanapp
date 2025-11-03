import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';

import * as dotenv from 'dotenv';
import { ValidationPipe } from '@nestjs/common';
import { FileStorageInterface } from './modules/storage/application/interfaces/file-storage.interface';
import { Express } from 'express';
import mongoose from 'mongoose';


dotenv.config();

async function bootstrap() {
  console.log("holaw");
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

  console.log(`Application is running on port ${process.env.PORT}`);
  await app.listen(process.env.PORT ?? 4000);
}

console.log("hola");
try {
  bootstrap();
} catch (error) {
  console.log(error);
}


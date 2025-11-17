import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';

import * as dotenv from 'dotenv';
import { ValidationPipe } from '@nestjs/common';
import { FileStorageInterface } from './modules/storage/application/interfaces/file-storage.interface';
import { Express } from 'express';
import mongoose from 'mongoose';
import { FieldTemplatesSeeder } from './seeds/templates/field-templates.seeder';
import { ProjectCategoryTemplatesSeeder } from './seeds/templates/category-project-templates.seeder';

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

  console.log(`Application is running on port ${process.env.PORT}`);

  // Seeder opcional de categorías + proyecto plantilla.
  // Modo 1 (recomendado): habilitar por variable de entorno solo cuando se requiera.
  if (process.env.SEED_CATEGORIES === 'true') {
    const catSeeder = app.get(ProjectCategoryTemplatesSeeder);
    await catSeeder.run();
  }

  // Modo 2 (manual, temporal): descomentar para ejecutar una sola vez y luego volver a comentar.
  // const catSeeder = app.get(ProjectCategoryTemplatesSeeder)
  // await catSeeder.run()

  // after app creation and before listen
  // const seeder = app.get(FieldTemplatesSeeder) 
  // await seeder.run() // optionally pass a specific projectId string
  await app.listen(process.env.PORT ?? 4000);
}

try {
  bootstrap();
} catch (error) {
  console.log(error);
}

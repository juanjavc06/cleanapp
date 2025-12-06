import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
// import { FieldTemplatesSeeder } from './templates/field-templates.seeder';
// import { ProjectCategoryTemplatesSeeder } from './templates/category-project-templates.seeder';
// import { TaskTemplatesSeeder } from './templates/task-templates.seeder';
import './seed';

// Método principal de seeds: aquí decides qué seeders ejecutar
export async function seed() {
    const app = await NestFactory.create(AppModule);

    // ==========================
    // SEEDERS DISPONIBLES
    // Descomenta SOLO los que quieras ejecutar.
    // ==========================

    // Seeder de categorías + proyectos plantilla
    // - Crea categorías base y proyectos plantilla asociados.
    // - Úsalo para tener categorías iniciales en entornos de desarrollo.
    // await app.get(ProjectCategoryTemplatesSeeder).run();

    // Seeder de definiciones/plantillas de campos, vistas y cuentas demo
    // - Crea campos base, una vista por defecto y cuentas demo.
    // - Úsalo para generar datos de demostración.
    // await app.get(FieldTemplatesSeeder).run(); // opcionalmente puedes pasar un projectId específico

    // Seeder de tareas opcionales
    // - Registra la tarea "project.create" en la colección de OptionalTask.
    // await app.get(TaskTemplatesSeeder).run();

    await app.close();
}

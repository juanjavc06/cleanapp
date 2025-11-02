import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FieldTemplateSchema } from './infrastructure/database/schemas/field-template.schema';
import { MongoFieldTemplateRepository } from './infrastructure/database/repositories/field-template.repository';
import { FieldTemplateRepository } from './domain/repositories/field-template.repository';
import { FieldTemplateService } from './application/services/field-template.service';
import { FieldTemplateController } from './presentation/controllers/field-template.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'FieldTemplate', schema: FieldTemplateSchema }]),
    AuthModule,
  ],
  controllers: [FieldTemplateController],
  providers: [
    FieldTemplateService,
    {
      provide: FieldTemplateRepository,
      useClass: MongoFieldTemplateRepository,
    },
  ],
  exports: [FieldTemplateService, FieldTemplateRepository],
})
export class FieldTemplateModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(FieldTemplateController);
  }
}

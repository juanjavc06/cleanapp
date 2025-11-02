import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomFieldSchema } from './infrastructure/database/schemas/custom-field.schema';
import { MongoCustomFieldRepository } from './infrastructure/database/repositories/custom-field.repository';
import { CustomFieldRepository } from './domain/repositories/custom-field.repository';
import { CustomFieldService } from './application/services/custom-field.service';
import { CustomFieldController } from './presentation/controllers/custom-field.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'CustomField', schema: CustomFieldSchema }]),
    AuthModule,
  ],
  controllers: [CustomFieldController],
  providers: [
    CustomFieldService,
    {
      provide: CustomFieldRepository,
      useClass: MongoCustomFieldRepository,
    },
  ],
  exports: [CustomFieldService, CustomFieldRepository],
})
export class CustomFieldModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(CustomFieldController);
  }
}

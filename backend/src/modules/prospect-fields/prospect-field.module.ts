import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProspectFieldSchema } from './infrastructure/database/schemas/prospect-field.schema';
import { MongoProspectFieldRepository } from './infrastructure/database/repositories/prospect-field.repository';
import { ProspectFieldRepository } from './domain/repositories/prospect-field.repository';
import { ProspectFieldService } from './application/services/prospect-field.service';
import { ProspectFieldController } from './presentation/controllers/prospect-field.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'ProspectField', schema: ProspectFieldSchema }]),
    AuthModule,
  ],
  controllers: [ProspectFieldController],
  providers: [
    ProspectFieldService,
    {
      provide: ProspectFieldRepository,
      useClass: MongoProspectFieldRepository,
    },
  ],
  exports: [ProspectFieldService, ProspectFieldRepository],
})
export class ProspectFieldModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(ProspectFieldController);
  }
}

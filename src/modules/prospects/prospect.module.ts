import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProspectSchema } from './infrastructure/database/schemas/prospect.schema';
import { MongoProspectRepository } from './infrastructure/database/repositories/prospect.repository';
import { ProspectRepository } from './domain/repositories/prospect.repository';
import { ProspectService } from './application/services/prospect.service';
import { ProspectController } from './presentation/controllers/prospect.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Prospect', schema: ProspectSchema }]),
    AuthModule,
  ],
  controllers: [ProspectController],
  providers: [
    ProspectService,
    {
      provide: ProspectRepository,
      useClass: MongoProspectRepository,
    },
  ],
  exports: [ProspectService, ProspectRepository],
})
export class ProspectModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(ProspectController);
  }
}

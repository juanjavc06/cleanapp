import { Module, MiddlewareConsumer, NestModule, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RoleSchema } from './infrastructure/database/schemas/role.schema';
import { RoleRepository } from './infrastructure/database/repositories/role.repository';
import { RoleService } from './application/services/role.service';
import { RoleController } from './presentation/controllers/role.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Role', schema: RoleSchema }
    ]),
    AuthModule,
  ],
  controllers: [RoleController],
  providers: [RoleService, RoleRepository],
})
export class RolesModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(RoleController);
  }
}

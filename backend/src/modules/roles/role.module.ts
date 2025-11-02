import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RoleSchema } from './infrastructure/database/schemas/role.schema';
import { MongoRoleRepository } from './infrastructure/database/repositories/role.repository';
import { RoleRepository } from './domain/repositories/role.repository';
import { RoleService } from './application/services/role.service';
import { RoleController } from './presentation/controllers/role.controller';
import { AuthModule } from '../auth/auth.module';
import { ValidateSessionMiddleware } from '../auth/application/middlewares/validate-session.middleware';
import { UserModule } from '../users/user.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Role', schema: RoleSchema }
    ]),
    AuthModule,
    UserModule,
  ],
  controllers: [RoleController],
  providers: [
    RoleService,
    {
      provide: RoleRepository,
      useClass: MongoRoleRepository,
    },
  ],
  exports: [RoleService, RoleRepository],
})
export class RolesModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ValidateSessionMiddleware).forRoutes(RoleController);
  }
}

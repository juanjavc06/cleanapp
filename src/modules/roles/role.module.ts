import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RoleSchema } from './infrastructure/database/schemas/role.schema';
import { RoleRepository } from './infrastructure/database/repositories/role.repository';
import { RoleService } from './application/services/role.service';
import { RoleController } from './presentation/controllers/role.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Role', schema: RoleSchema }
    ]),
  ],
  controllers: [RoleController],
  providers: [RoleService, RoleRepository],
})
export class RolesModule {}

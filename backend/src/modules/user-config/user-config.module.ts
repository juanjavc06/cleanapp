import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { UserConfigSchema } from './infrastructure/database/schemas/user-config.schema'
import { UserConfigController } from './presentation/controllers/user-config.controller'
import { UserConfigService } from './application/services/user-config.service'
import { UserConfigRepository } from './domain/repositories/user-config.repository'
import { MongoUserConfigRepository } from './infrastructure/database/repositories/user-config.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: 'UserConfig', schema: UserConfigSchema }])],
  controllers: [UserConfigController],
  providers: [UserConfigService, { provide: UserConfigRepository, useClass: MongoUserConfigRepository }],
  exports: [UserConfigService, UserConfigRepository],
})
export class UserConfigModule {}

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AccountSchema } from './infrastructure/database/schemas/account.schema';
import { AccountController } from './presentation/controllers/account.controller';
import { AccountService } from './application/services/account.service';
import { AccountRepository } from './domain/repositories/account.repository';
import { MongoAccountRepository } from './infrastructure/database/repositories/account.repository';
import { ProjectSchema } from '../projects/infrastructure/database/schemas/project.schema';
import { UserSchema } from '../users/infrastructure/database/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Account', schema: AccountSchema },
      { name: 'Project', schema: ProjectSchema },
      { name: 'User', schema: UserSchema },
    ]),
  ],
  controllers: [AccountController],
  providers: [
    AccountService,
    { provide: AccountRepository, useClass: MongoAccountRepository },
  ],
  exports: [AccountService, AccountRepository],
})
export class AccountsModule {}

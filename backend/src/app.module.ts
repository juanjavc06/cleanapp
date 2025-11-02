import { Module } from '@nestjs/common';
import { RolesModule } from './modules/roles/role.module';
import { StorageModule } from './modules/storage/storage.module';
import { UserModule } from './modules/users/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/project.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect'),
    RolesModule,
    StorageModule,
    UserModule,
    AuthModule,
    ProjectsModule,
  ],
})
export class AppModule {}

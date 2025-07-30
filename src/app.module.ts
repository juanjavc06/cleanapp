import { Module } from '@nestjs/common';
import { RolesModule } from './modules/roles/role.module';
import { StorageModule } from './modules/storage/storage.module';
import { UserModule } from './modules/users/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProspectModule } from './modules/prospects/prospect.module';
import { ProspectFieldModule } from './modules/prospect-fields/prospect-field.module';
import { CustomFieldModule } from './modules/custom-fields/custom-field.module';
import { FieldTemplateModule } from './modules/field-templates/field-template.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect'),
    RolesModule,
    StorageModule,
    UserModule,
    AuthModule,
    ProspectModule,
    ProspectFieldModule,
    CustomFieldModule,
    FieldTemplateModule,
  ],
})
export class AppModule {}

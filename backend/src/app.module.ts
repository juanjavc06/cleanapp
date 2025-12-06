import { Module } from '@nestjs/common';
import { RolesModule } from './modules/roles/role.module';
import { StorageModule } from './modules/storage/storage.module';
import { UserModule } from './modules/users/user.module';
import { AuthModule } from './modules/auth/auth.module';
// import { ProjectsModule } from './modules/projects/project.module';
import { MongooseModule } from '@nestjs/mongoose';
// import { FieldsModule } from './modules/fields/fields.module';
// import { FieldDefinitionsModule } from './modules/field-definitions/field-definitions.module';
// import { LeadsModule } from './modules/leads/leads.module';
// import { AccountsModule } from './modules/accounts/accounts.module';
// import { ViewsModule } from './modules/views/views.module';
// import { SeedsModule } from './seeds/seeds.module';
// import { ProjectCategoriesModule } from './modules/project-categories/project-categories.module';
// import { TasksModule } from './modules/tasks/task.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect'),
    RolesModule,
    StorageModule,
    UserModule,
    AuthModule,
    // ProjectsModule,
    // FieldsModule,
    // FieldDefinitionsModule,
    // AccountsModule,
    // SeedsModule,
    // ViewsModule,
    // ProjectCategoriesModule,
    // TasksModule,
  ],
})
export class AppModule {}

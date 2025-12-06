import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
// import { FieldDefinitionSchema } from '../modules/field-definitions/infrastructure/database/schemas/field-definition.schema';
// import { FieldSchema } from '../modules/fields/infrastructure/database/schemas/field.schema';
// import { ProjectSchema } from '../modules/projects/infrastructure/database/schemas/project.schema';
// import { FieldTemplatesSeeder } from './templates/field-templates.seeder';
// import { AccountSchema } from '../modules/accounts/infrastructure/database/schemas/account.schema';
// import { ViewSchema } from '../modules/views/infrastructure/database/schemas/view.schema';
// import { UserSchema } from '../modules/users/infrastructure/database/schemas/user.schema';
// import { ProjectCategorySchema } from '../modules/project-categories/infrastructure/database/schemas/project-category.schema';
// import { ProjectCategoryTemplatesSeeder } from './templates/category-project-templates.seeder';
// import { OptionalTaskSchema } from '../modules/tasks/infrastructure/database/schemas/optional-task.schema';
// import { TaskTemplatesSeeder } from './templates/task-templates.seeder';

@Module({
  imports: [
    MongooseModule.forFeature([
      // { name: 'FieldDefinition', schema: FieldDefinitionSchema },
      // { name: 'Field', schema: FieldSchema },
      // { name: 'Project', schema: ProjectSchema },
      // { name: 'Account', schema: AccountSchema },
      // { name: 'View', schema: ViewSchema },
      // { name: 'User', schema: UserSchema },
      // { name: 'ProjectCategory', schema: ProjectCategorySchema },
      // { name: 'OptionalTask', schema: OptionalTaskSchema },
    ]),
  ],
  providers: [
    // FieldTemplatesSeeder,
    // ProjectCategoryTemplatesSeeder,
    // TaskTemplatesSeeder,
  ],
})
export class SeedsModule {}


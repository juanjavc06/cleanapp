import { Module } from '@nestjs/common';
import { RolesModule } from './modules/roles/role.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect'),
    RolesModule,
  ],
})
export class AppModule {}

import { Module } from "@nestjs/common";
import { UserSchema } from "./infrastructure/database/schemas/user.schema";
import { MongooseModule } from "@nestjs/mongoose";
// import { RoleController } from "./presentation/controllers/role.controller";
// application/services/role.service
// import { RoleService } from "./application/services/role.service";
// import { RoleRepository } from "./infrastructure/database/repositories/role.repository";
import { UserController } from "./presentation/controllers/user.controller";
import { UserService } from "./application/services/user.service";
import { MongoUserRepository } from "./infrastructure/database/repositories/user.repository";
import { UserRepository } from "./domain/repositories/user.repository";
import { StorageModule } from "../storage/storage.module";
import { StorageLocations } from "../storage/storage-locations";


@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'User', schema: UserSchema }
        ]),
        StorageModule,
    ],
    controllers: [
        UserController,
    ],
    providers: [
        UserService,
        {
            provide: 'AVATAR_STORAGE_LOCATION',
            useValue: StorageLocations.User.Avatar,
        },
        {
            provide: UserRepository, // <- Interfaz (token)
            useClass: MongoUserRepository, // <- Implementación
        },
    ],
    exports: [UserService, UserRepository],
})
export class UserModule { }
import { Injectable, NotFoundException, Inject, ConflictException } from "@nestjs/common";
import { User } from "../../domain/entities/user.entity";
import { UserProps, UserUpdateProps } from "../../domain/interfaces/user-props.interface";
import { File } from "src/modules/storage/domain/entities/file.entity";
import { FileMetaDto } from "src/shared/application/dtos/file-meta.dto";
import { UserRepository } from "../../domain/repositories/user.repository";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { UserFiltersDto } from "../dto/user-filters.dto";
import { FileService } from "src/modules/storage/application/services/file.service";
import { hashPassword } from "src/shared/utils/password-hash";
import { UserAlreadyExistsError } from "../../domain/errors/userAlreadyExists.error";

@Injectable()
export class UserService {

    constructor(
        private readonly userRepository: UserRepository,
        private readonly fileService: FileService,
        @Inject('AVATAR_STORAGE_LOCATION')
        private readonly avatarLocation: string,
    ) { }

    async createUser(
        userProps: UserProps,
        file?: Express.Multer.File
    ): Promise<User> {
        
        let userExists = await this.userRepository.findByEmail(userProps.email);
        if (userExists != null) throw new ConflictException(new UserAlreadyExistsError().message)

        const hashed = await hashPassword(userProps.password);

        let userCreated = await this.userRepository.create(
            User.create({ ...userProps, password: hashed, }),
        );

        if (file != null) {
            const userAvatar = await this.setAvatar(userCreated._id, file);
            userCreated.avatar = userAvatar?.avatar ?? null
        }
        return userCreated;
    }

    async findAllUsers(): Promise<User[]> {
        return this.userRepository.findAll();
    }

    async getUsers(
        query: PaginationQueryDto<UserFiltersDto>,
    ): Promise<PaginatedResult<User>> {
        return this.userRepository.findPaginated(query);
    }

    async findUserById(id: string): Promise<User | null> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        return user;
    }


    async updateUser(id: string, data: UserUpdateProps, avatar?: Express.Multer.File): Promise<User | null> {
        const existingUser = await this.userRepository.findById(id);
        if (!existingUser) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }

        if (data.password) {
            data.password = await hashPassword(data.password);
        }

        console.log("DATA", data)
        console.log("avatar", avatar)

        // Si no hay un archivo y el avatar está vacio
        if ((avatar == undefined || avatar == null) && (data.avatar == undefined || data.avatar == null)) {
            try {                
                await this.deleteAvatar(id)
            } catch (error) {
                console.log("ERROR", error)
            }
        }
        
        //Si hay un archivo, se sustitye
        if (avatar != null) {
            await this.setAvatar(id, avatar);
        }

        const updated = await this.userRepository.update(id, data as Partial<User>);
        if (!updated) {
            throw new NotFoundException(`No se pudo actualizar el usuario ${id}`);
        }
        return updated;

    }


    async deleteUser(id: string): Promise<User | null> {
        try {
            await this.deleteAvatar(id);   
        } catch (error) {
            console.log("ERROR",error)
        }
        const deleted = await this.userRepository.delete(id);
        if (!deleted) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        return deleted;
    }


    async setAvatar(id: string, file: Express.Multer.File): Promise<User | null> {
        const user = await this.findUserById(id);

        if (user == null) throw new ConflictException("No existe el usuaior");

        if (user.avatar?._id) {
            const updatedFile = await this.fileService.updateFile({
                id: String((user.avatar as any)._id),
                bucket: this.avatarLocation,
                file,
                url: `/users/${user._id}/avatar`
            });
            const { createdAt, updatedAt, ...copy } = updatedFile as any;
            return this.userRepository.update(id, { avatar: copy });
        }

        const stored = await this.fileService.uploadFile({
            file,
            bucket: this.avatarLocation,
            path: "",
            url: `/users/${user._id}/avatar`
        });

        const { createdAt, updatedAt, ...copy } = stored as any;
        return this.userRepository.update(id, { avatar: copy });
    }

    async deleteAvatar(id: string): Promise<User | null> {
        const user = await this.findUserById(id);

        if (user == null) throw new NotFoundException(`No se encontró el usuario`);
        if (!user.avatar?._id) throw new NotFoundException(`User ${id} sin avatar`);

        try {
            await this.fileService.deleteFile(String((user.avatar as any)._id));

        } catch (error) {
            console.log("E", error)
        }
        return this.userRepository.update(id, { avatar: null });
    }

    async getAvatar(id: string) {
        const user = await this.findUserById(id);

        if (user == null) throw new ConflictException("El usuario no existe")
        if (!user.avatar?._id) throw new NotFoundException(`User ${id} sin avatar`);

        const fileId = String((user.avatar as any)._id);
        const meta = await this.fileService.getFile(fileId);
        if (!meta) throw new NotFoundException(`File ${fileId} not found`);
        const buffer = await this.fileService.downloadFile(fileId);

        return { buffer, extension: meta.extension };
    }
}

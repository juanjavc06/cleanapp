import { Injectable, NotFoundException, Inject, ConflictException } from "@nestjs/common";
import { User } from "../../domain/entities/user.entity";
import { UserProps } from "../../domain/interfaces/user-props.interface";
import { UserRepository } from "../../domain/repositories/user.repository";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { UserFiltersDto } from "../dto/user-filters.dto";
import { FileService } from "src/modules/storage/application/services/file.service";
import { hashPassword } from "src/shared/utils/password-hash";

@Injectable()
export class UserService {

    constructor(
        private readonly userRepository: UserRepository,
        private readonly fileService: FileService,
        @Inject('AVATAR_STORAGE_LOCATION')
        private readonly avatarLocation: string,
    ) {}

    async createUser(userProps: UserProps): Promise<User> {
        const hashed = await hashPassword(userProps.password);
        return this.userRepository.create(
            User.create({ ...userProps, password: hashed }),
        );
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


    async updateUser(id: string, data: Partial<UserProps>): Promise<User | null> {
        const existingUser = await this.userRepository.findById(id);
        if (!existingUser) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        if (data.password) {
            data.password = await hashPassword(data.password);
        }
        const updated = await this.userRepository.update(id, data);
        if (!updated) {
            throw new NotFoundException(`No se pudo actualizar el usuario ${id}`);
        }
        return updated;
    }


    async deleteUser(id: string): Promise<User | null> {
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

        await this.fileService.deleteFile(String((user.avatar as any)._id));
        return this.userRepository.update(id, { avatar: undefined });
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

import { RoleRepository } from "../../../domain/role/role.repository";
import { RoleEntity } from "../../../domain/role/role.entity";
import { RoleModel } from "../../modules/auth/models/role.model";
import { RoleNotFoundError } from "../../../domain/role/role.errors";

export class MongoRolRepository implements RoleRepository {

    async create(role: RoleEntity): Promise<RoleEntity> {
        const rolCreado = await RoleModel.create(role.toObject());
        return new RoleEntity(rolCreado.toObject());
    }

    async update(id: string, role: RoleEntity): Promise<RoleEntity> {
        const rolActualizado = await RoleModel.findByIdAndUpdate(id, role.toObject());
        if (!rolActualizado) {
            throw new RoleNotFoundError();
        }
        return new RoleEntity(rolActualizado.toObject());
    }

    async delete(id: string): Promise<void> {
        const rolEliminado = await RoleModel.findByIdAndDelete(id);
        if (!rolEliminado) {
            throw new RoleNotFoundError();
        }
    }

    async findById(id: string): Promise<RoleEntity | null> {
        const rolEncontrado = await RoleModel.findById(id);
        if (!rolEncontrado) {
            throw new RoleNotFoundError();
        }
        return new RoleEntity(rolEncontrado.toObject());
    }

    async findAll(): Promise<RoleEntity[]> {
        const roles = await RoleModel.find();
        return roles.map((rol: RoleDoc) => new RoleEntity(rol.toObject()));
        
    }
}
    


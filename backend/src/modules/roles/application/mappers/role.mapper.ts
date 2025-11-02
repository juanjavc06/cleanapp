import { CreateRoleDto } from '../dto/createRole.dto';
import { UpdateRoleDto } from '../dto/updateRole.dto';
import { Role } from '../../domain/entities/role.entity';

export const mapCreateRoleDtoToRole = (
dto: CreateRoleDto,
): Role => Role.create({
  name: dto.name,
  description: dto.description,
  type: dto.type,
  editable: dto.editable,
  permissions: dto.permissions,//?.map((perm) => Permission.create(<PermissionProps>perm)) ?? [],
});

export const mapUpdateRoleDtoToRole = (
  dto: UpdateRoleDto,
  existing: Role
): Role => Role.create({
  name: dto.name ?? "",
  description: dto.description,
  type: dto.type,
  editable: dto.editable,
  permissions: dto.permissions,
});

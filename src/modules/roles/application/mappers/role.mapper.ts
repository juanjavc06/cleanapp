import { CreateRoleDto } from '../dto/createRole.dto';
import { UpdateRoleDto } from '../dto/updateRole.dto';
import { Role } from '../../domain/interfaces/role.interface';

export const mapCreateDtoToRole = (dto: CreateRoleDto): Role => ({
  name: dto.name,
  description: dto.description,
  editable: dto.editable ?? true,
  required: dto.permissions?.map(p => p.required) ?? [],
  permissions: dto.permissions ?? [],
});

export const mapUpdateDtoToRole = (
  dto: UpdateRoleDto,
  existing: Role
): Role => ({
  ...existing,
  ...dto,
  permissions: dto.permissions ?? existing.permissions,
});

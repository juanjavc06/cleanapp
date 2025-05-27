import { CreatePermissionDto, CreateRoleDto } from '../dto/createRole.dto';
import { UpdateRoleDto } from '../dto/updateRole.dto';
import { Permission, Role } from '../../domain/interfaces/role.interface';

const mapPermissionDtoToPermission = (dto: CreatePermissionDto): Permission => ({
  name: dto.name,
  title: dto.title,
  description: dto.description,
  editable: dto.editable ?? true,
  type: dto.type,
  required: dto.required ?? [],
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? [],
});


export const mapUpdateRoleDtoToRole = (
  dto: UpdateRoleDto,
  existing: Role
): Role => ({
  ...existing,
  ...dto,
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? existing.permissions,
});

export const mapCreateRoleDtoToRole = (dto: CreateRoleDto): Role => ({
  ...dto,
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? [],
});
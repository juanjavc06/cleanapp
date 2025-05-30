import { CreatePermissionDto, CreateRoleDto } from '../dto/createRole.dto';
import { UpdateRoleDto } from '../dto/updateRole.dto';
import { Role } from '../../domain/entities/role.entity';
import { Permission } from '../../domain/entities/permission.entity';
import { PermissionProps } from '../../domain/interfaces/permission-props.interface';

export const mapPermissionDtoToPermission = (dto: CreatePermissionDto): PermissionProps => <PermissionProps>({
  name: dto.name,
  title: dto.title,
  description: dto.description,
  required: dto.required ? dto.required : [],
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? [],
});


export const mapUpdateRoleDtoToRole = (
  dto: UpdateRoleDto,
  existing: Role
): Role => <Role>({
  ...existing,
  ...dto,
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? existing.permissions,
});

export const mapCreateRoleDtoToRole = (dto: CreateRoleDto): Role => Role.create({
  ...dto,
  type: 0,
  permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? [],
});
//   <Role>({
//   ...dto,
//   type: 0,
//   permissions: dto.permissions?.map(mapPermissionDtoToPermission) ?? [],
// })
;
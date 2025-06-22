import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { RoleService } from '../../application/services/role.service';

// application/dto/CreateRole.dto
import { CreateRoleDto } from '../../application/dto/createRole.dto';
import { UpdateRoleDto } from '../../application/dto/updateRole.dto';
import { modulosPermisos } from '../../domain/entities/permissions.entity';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { Role } from '../../domain/entities/role.entity';
import { RoleFiltersDto } from '../../application/dto/role-filters.dto';
import { convertSortArrayToTuples } from 'src/shared/utils/convert-sort-array';

@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) { }


  @Get("/permissions")
  getPermissions() {
    return modulosPermisos;
  }

  @Post("")
  async getRoles(@Body() query: PaginationQueryDto<RoleFiltersDto>): Promise<PaginatedResult<Role>> {

    // console.log("query", query)
    // const mongoSorts: [string, 1 | -1][] = convertSortArrayToTuples(query.sorts)

    return this.roleService.getRoles(query);
  }

  @Post("/create")
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createRoleDto: CreateRoleDto) {
    const x = await this.roleService.createRole(createRoleDto);
    console.log("X", x)
    return x
  }

  @Get("")
  findAll() {
    return this.roleService.findAllRoles();
  }

  @Get("/:id")
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.roleService.findRoleById(id);
  }

  @Put("/:id")
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.updateRole(id, updateRoleDto);
  }

  @Delete("/:id")
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.roleService.deleteRole(id);
  }
}

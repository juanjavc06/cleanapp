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
  Query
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

@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) { }

  @Get()
  async getRoles(@Query() query: PaginationQueryDto): Promise<PaginatedResult<Role>> {
    return this.roleService.getRoles(query);
  }

  @Get("/permissions")
  getPermissions() {
    return modulosPermisos;
  }

  @Post("")
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRoleDto: CreateRoleDto) {
    console.log("RECIBIDO",createRoleDto);
    
    return this.roleService.createRole(createRoleDto)
      .then(e => {
        return e
      })
      .catch(e => {
        console.log("E",e.message);
        return e
      });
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

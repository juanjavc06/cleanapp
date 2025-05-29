import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { RoleService } from '../../application/services/role.service';

// application/dto/CreateRole.dto
import { CreateRoleDto } from '../../application/dto/createRole.dto';
import { UpdateRoleDto } from '../../application/dto/updateRole.dto';

@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) { }

  @Post("")
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.createRole(createRoleDto);
  }

  @Get("")
  findAll() {
    return this.roleService.findAllRoles();
  }

  @Get("/:id")
  findOne(@Param('id') id: string) {
    return this.roleService.findRoleById(id);
  }

  @Put("/:id")
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.updateRole(id, updateRoleDto);
  }

  @Delete("/:id")
  remove(@Param('id') id: string) {
    return this.roleService.deleteRole(id);
  }
}

import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common'
import { UserConfigService } from '../../application/services/user-config.service'
import { UserConfig } from '../../domain/entities/user-config.entity'
import { UserConfigProps, UserConfigUpdateProps } from '../../domain/interfaces/user-config-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('user-config')
export class UserConfigController {
  constructor(private readonly service: UserConfigService) {}

  @Post()
  async create(@Body() dto: UserConfigProps): Promise<UserConfig> { return this.service.create(dto) }

  @Get()
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<UserConfig>> { return this.service.list(q) }

  @Get(':id')
  async get(@Param('id') id: string): Promise<UserConfig> { return this.service.getById(id) }

  @Get('user/:userId')
  async getByUser(@Param('userId') userId: string): Promise<UserConfig> { return this.service.getByUserId(userId) }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UserConfigUpdateProps): Promise<UserConfig> { return this.service.update(id, dto) }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<UserConfig> { return this.service.remove(id) }
}

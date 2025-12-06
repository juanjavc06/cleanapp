import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common'
import { ServiceService } from '../../application/services/service.service'
import { Service } from '../../domain/entities/service.entity'
import { ServiceProps, ServiceUpdateProps } from '../../domain/interfaces/service-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('services')
export class ServiceController {
  constructor(private readonly service: ServiceService) {}

  @Post()
  async create(@Body() dto: ServiceProps): Promise<Service> { return this.service.create(dto) }

  @Get()
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<Service>> { return this.service.list(q) }

  @Get(':id')
  async get(@Param('id') id: string): Promise<Service> { return this.service.getById(id) }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: ServiceUpdateProps): Promise<Service> { return this.service.update(id, dto) }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<Service> { return this.service.remove(id) }
}
